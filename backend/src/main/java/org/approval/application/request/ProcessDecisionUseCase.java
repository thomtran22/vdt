package org.approval.application.request;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.approval.domain.model.*;
import org.approval.domain.repository.*;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@RequiredArgsConstructor
public class ProcessDecisionUseCase {

    private final RequestRepository requestRepository;
    private final WorkflowStepRepository workflowStepRepository;
    private final RequestApprovalRepository requestApprovalRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    public void execute(Long userId, Long requestId, ApprovalAction action, String comment) {
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn yêu cầu"));

        if (RequestStatus.PENDING != request.getStatus()) {
            throw new RuntimeException("Đơn yêu cầu này không ở trạng thái chờ duyệt");
        }

        Long currentStepId = request.getCurrentStepId();
        if (currentStepId == null) {
            throw new RuntimeException("Đơn yêu cầu không nằm ở bước phê duyệt hợp lệ");
        }

        WorkflowStep currentStep = workflowStepRepository.findById(currentStepId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy cấu hình bước duyệt hiện tại"));

        Long assignedApproverId = getAssignedApproverFromFormData(request.getFormData(), (long) currentStep.getStepOrder());
        if (assignedApproverId == null || !userId.equals(assignedApproverId)) {
            throw new RuntimeException("Bạn không phải người được chỉ định phê duyệt bước này");
        }

        RequestApproval approval = RequestApproval.builder()
                .requestId(requestId)
                .stepId(currentStepId)
                .userId(userId)
                .action(action)
                .comment(comment)
                .processedAt(LocalDateTime.now())
                .build();
        requestApprovalRepository.save(approval);

        if (ApprovalAction.REJECTED == action) {
            request.setStatus(RequestStatus.REJECTED);
            request.setCurrentStepId(null);
        } else if (ApprovalAction.RETURNED == action) {
            request.setStatus(RequestStatus.RETURNED);
            request.setCurrentStepId(null);
        } else if (ApprovalAction.APPROVED == action) {
            List<WorkflowStep> steps = workflowStepRepository.findByWorkflowId(currentStep.getWorkflowId());
            steps.sort(Comparator.comparingInt(WorkflowStep::getStepOrder));

            boolean isOverHeadcount = checkOverHeadcount(request);

            WorkflowStep nextStep = findNextActiveStep(steps, currentStep.getStepOrder(), isOverHeadcount);

            if (nextStep != null) {
                request.setCurrentStepId(nextStep.getId());
            } else {
                request.setStatus(RequestStatus.APPROVED);
                request.setCurrentStepId(null);
            }
        }

        requestRepository.save(request);
    }

    private Long getAssignedApproverFromFormData(String formDataJson, Long stepOrder) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(formDataJson);
            JsonNode assigned = root.path("assignedApprovers");
            if (assigned.has(String.valueOf(stepOrder))) {
                return assigned.get(String.valueOf(stepOrder)).asLong();
            }
        } catch (Exception e) {
            // Lỗi parse
        }
        return null;
    }

    private boolean checkOverHeadcount(Request request) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(request.getFormData());
            int quantity = root.path("attributes").path("quantity").asInt(0);

            User creator = userRepository.findById(request.getUserId()).orElse(null);
            if (creator != null && creator.getDepartmentId() != null) {
                Department dept = departmentRepository.findById(creator.getDepartmentId()).orElse(null);
                if (dept != null) {
                    long currentCount = departmentRepository.countEmployeesInDepartment(dept.getId());
                    return (currentCount + quantity) > dept.getHeadcountLimit();
                }
            }
        } catch (Exception e) {
            // Bỏ qua
        }
        return false;
    }

    private WorkflowStep findNextActiveStep(List<WorkflowStep> steps, int currentOrder, boolean isOverHeadcount) {
        for (WorkflowStep step : steps) {
            if (step.getStepOrder() > currentOrder) {
                String rule = step.getEvaluationRule();
                if (rule != null && rule.contains("is_over_headcount == true")) {
                    if (!isOverHeadcount) {
                        continue;
                    }
                }
                return step;
            }
        }
        return null;
    }
}

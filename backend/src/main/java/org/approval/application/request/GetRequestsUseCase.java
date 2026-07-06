package org.approval.application.request;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Request;
import org.approval.domain.model.RequestStatus;
import org.approval.domain.model.WorkflowStep;
import org.approval.domain.repository.RequestRepository;
import org.approval.domain.repository.WorkflowStepRepository;
import org.approval.domain.repository.RequestApprovalRepository;
import java.util.List;

@RequiredArgsConstructor
public class GetRequestsUseCase {

    private final RequestRepository requestRepository;
    private final WorkflowStepRepository workflowStepRepository;
    private final RequestApprovalRepository requestApprovalRepository;

    public List<Request> execute(Long userId, String filter) {
        if ("mine".equalsIgnoreCase(filter)) {
            return requestRepository.findByUserId(userId);
        } else if ("pending".equalsIgnoreCase(filter)) {
            return requestRepository.findAll().stream()
                    .filter(req -> RequestStatus.PENDING == req.getStatus())
                    .filter(req -> {
                        Long currentStepId = req.getCurrentStepId();
                        if (currentStepId == null) return false;

                        WorkflowStep currentStep = workflowStepRepository.findById(currentStepId).orElse(null);
                        if (currentStep == null) return false;

                        Long assignedApproverId = getAssignedApprover(req.getFormData(), (long) currentStep.getStepOrder());
                        return userId.equals(assignedApproverId);
                    })
                    .toList();
        } else if ("processed".equalsIgnoreCase(filter)) {
            List<Long> approvedRequestIds = requestApprovalRepository.findApprovedRequestIdsByUserId(userId);
            return requestRepository.findAll().stream()
                    .filter(req -> approvedRequestIds.contains(req.getId()))
                    .toList();
        }
        return requestRepository.findAll();
    }

    private Long getAssignedApprover(String formDataJson, Long stepOrder) {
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
}

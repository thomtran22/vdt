package org.approval.application.request;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.approval.domain.model.*;
import org.approval.domain.repository.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@RequiredArgsConstructor
public class GetRequestDetailUseCase {

    private final RequestRepository requestRepository;
    private final UserRepository userRepository;
    private final RequestTypeRepository requestTypeRepository;
    private final WorkflowStepRepository workflowStepRepository;
    private final RequestApprovalRepository requestApprovalRepository;
    private final AttachmentRepository attachmentRepository;

    public RequestDetailResponseDto execute(Long requestId, Long loggedInUserId) {
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn yêu cầu"));

        User creator = userRepository.findById(request.getUserId()).orElse(null);
        String requesterName = (creator != null) ? creator.getFullName() : "N/A";

        RequestType type = requestTypeRepository.findById(request.getRequestTypeId()).orElse(null);
        String typeName = (type != null) ? type.getName() : "N/A";

        String currentStepName = "Hoàn thành quy trình";
        WorkflowStep currentStep = null;
        if (request.getCurrentStepId() != null) {
            currentStep = workflowStepRepository.findById(request.getCurrentStepId()).orElse(null);
            if (currentStep != null) {
                currentStepName = currentStep.getStepName();
            }
        }

        List<Attachment> attachments = attachmentRepository.findByRequestId(requestId);
        Attachment mainAttachment = attachments.isEmpty() ? null : attachments.get(0);

        List<RequestApproval> approvals = requestApprovalRepository.findByRequestId(requestId);
        List<RequestDetailResponseDto.HistoryDto> historyList = new ArrayList<>();

        for (RequestApproval app : approvals) {
            WorkflowStep step = workflowStepRepository.findById(app.getStepId()).orElse(null);
            String stepName = (step != null) ? step.getStepName() : "N/A";

            User approver = userRepository.findById(app.getUserId()).orElse(null);
            String approverName = (approver != null) ? approver.getFullName() : "N/A";

            historyList.add(new RequestDetailResponseDto.HistoryDto(
                    app.getId(),
                    stepName,
                    approverName,
                    app.getAction().name(),
                    app.getComment(),
                    app.getProcessedAt()
            ));
        }

        boolean isApprover = false;
        if (request.getStatus() == RequestStatus.PENDING && currentStep != null) {
            Long assignedApproverId = getAssignedApprover(request.getFormData(), (long) currentStep.getStepOrder());
            isApprover = loggedInUserId.equals(assignedApproverId);
        }

        return new RequestDetailResponseDto(
                request.getId(),
                request.getTitle(),
                typeName,
                requesterName,
                request.getFormData(),
                request.getStatus(),
                currentStepName,
                mainAttachment,
                historyList,
                isApprover
        );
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

    @lombok.Value
    public static class RequestDetailResponseDto {
        Long id;
        String title;
        String requestTypeName;
        String requesterName;
        String formData;
        RequestStatus status;
        String currentStepName;
        Attachment attachment;
        List<HistoryDto> history;
        boolean isApprover;

        @lombok.Value
        public static class HistoryDto {
            Long id;
            String stepName;
            String approverName;
            String action;
            String comment;
            LocalDateTime processedAt;
        }
    }
}

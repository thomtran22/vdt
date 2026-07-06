package org.approval.presentation.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.approval.domain.model.RequestStatus;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestDetailResponse {
    private Long id;
    private String title;
    private String requestTypeName;
    private String requesterName;
    private String formData;
    private RequestStatus status;
    private String currentStepName;
    private AttachmentResponse attachment;
    private List<ApprovalHistoryItem> history;

    @JsonProperty("isApprover")
    private boolean isApprover;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AttachmentResponse {
        private Long id;
        private String fileName;
        private String fileType;
        private long fileSize;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApprovalHistoryItem {
        private Long id;
        private String stepName;
        private String approverName;
        private String action;
        private String comment;
        private LocalDateTime processedAt;
    }
}

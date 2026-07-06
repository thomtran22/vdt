package org.approval.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestApproval {
    private Long id;
    private Long requestId;
    private Long stepId;
    private Long userId;
    private ApprovalAction action; // Enum
    private String comment;
    private LocalDateTime processedAt;
}

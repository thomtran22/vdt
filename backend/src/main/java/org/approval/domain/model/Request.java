package org.approval.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Request {
    private Long id;
    private Long userId;
    private Long requestTypeId;
    private String title;
    private String formData;
    private Long currentStepId;
    private RequestStatus status; // Enum
}

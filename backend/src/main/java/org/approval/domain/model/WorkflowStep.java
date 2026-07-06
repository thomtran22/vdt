package org.approval.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowStep {
    private Long id;
    private Long workflowId;
    private Integer stepOrder;
    private String stepName;
    private UserRole approverRole; // Enum
    private String evaluationRule;
}

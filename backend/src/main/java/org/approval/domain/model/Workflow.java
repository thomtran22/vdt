package org.approval.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Workflow {
    private Long id;
    private Long requestTypeId;
    private String name;
    private String description;
    private Boolean active;
}

package org.approval.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestType {
    private Long id;
    private String code;
    private String name;
    private String formSchema; // JSON schema representing configuration
    private boolean active;
    private String allowedRolesToCreate;
}

package org.approval.presentation.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.approval.domain.model.ApprovalAction;
import lombok.Data;

@Data
public class DecisionRequest {
    @NotNull(message = "Quyết định phê duyệt không được để trống")
    private ApprovalAction action;

    @NotBlank(message = "Ý kiến phê duyệt không được để trống")
    private String comment;
}

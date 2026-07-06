package org.approval.application.workflow;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Workflow;
import org.approval.domain.repository.WorkflowRepository;

@RequiredArgsConstructor
public class CreateWorkflowUseCase {
    private final WorkflowRepository workflowRepository;

    public Workflow execute(String name, String description, Long requestTypeId) {
        if (name == null || name.trim().isEmpty() || requestTypeId == null) {
            throw new RuntimeException("Tên quy trình và Loại đề xuất là bắt buộc!");
        }
        Workflow workflow = Workflow.builder()
                .name(name)
                .description(description)
                .requestTypeId(requestTypeId)
                .active(true)
                .build();
        return workflowRepository.save(workflow);
    }
}

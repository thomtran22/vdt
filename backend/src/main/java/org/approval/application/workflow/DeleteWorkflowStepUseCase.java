package org.approval.application.workflow;

import lombok.RequiredArgsConstructor;
import org.approval.domain.repository.WorkflowStepRepository;

@RequiredArgsConstructor
public class DeleteWorkflowStepUseCase {
    private final WorkflowStepRepository workflowStepRepository;

    public void execute(Long id) {
        workflowStepRepository.delete(id);
    }
}

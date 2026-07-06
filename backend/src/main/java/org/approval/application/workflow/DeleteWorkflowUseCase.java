package org.approval.application.workflow;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.WorkflowStep;
import org.approval.domain.repository.WorkflowRepository;
import org.approval.domain.repository.WorkflowStepRepository;
import java.util.List;

@RequiredArgsConstructor
public class DeleteWorkflowUseCase {
    private final WorkflowRepository workflowRepository;
    private final WorkflowStepRepository workflowStepRepository;

    public void execute(Long id) {
        List<WorkflowStep> steps = workflowStepRepository.findByWorkflowId(id);
        for (WorkflowStep step : steps) {
            workflowStepRepository.delete(step.getId());
        }
        workflowRepository.delete(id);
    }
}

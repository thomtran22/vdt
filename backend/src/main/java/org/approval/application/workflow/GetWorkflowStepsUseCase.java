package org.approval.application.workflow;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.WorkflowStep;
import org.approval.domain.repository.WorkflowStepRepository;
import java.util.List;

@RequiredArgsConstructor
public class GetWorkflowStepsUseCase {
    private final WorkflowStepRepository workflowStepRepository;

    public List<WorkflowStep> execute(Long workflowId) {
        return workflowStepRepository.findByWorkflowId(workflowId);
    }
}

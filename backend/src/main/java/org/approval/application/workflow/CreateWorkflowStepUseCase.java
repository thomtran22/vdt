package org.approval.application.workflow;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.UserRole;
import org.approval.domain.model.WorkflowStep;
import org.approval.domain.repository.WorkflowStepRepository;

@RequiredArgsConstructor
public class CreateWorkflowStepUseCase {
    private final WorkflowStepRepository workflowStepRepository;

    public WorkflowStep execute(Long workflowId, String stepName, Integer stepOrder, String approverRole, String evaluationRule) {
        if (stepName == null || stepName.trim().isEmpty() || stepOrder == null || approverRole == null) {
            throw new RuntimeException("Tên bước, thứ tự bước và vai trò duyệt là bắt buộc!");
        }
        WorkflowStep step = WorkflowStep.builder()
                .workflowId(workflowId)
                .stepName(stepName)
                .stepOrder(stepOrder)
                .approverRole(UserRole.valueOf(approverRole))
                .evaluationRule(evaluationRule)
                .build();
        return workflowStepRepository.save(step);
    }
}

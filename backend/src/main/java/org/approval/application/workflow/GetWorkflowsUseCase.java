package org.approval.application.workflow;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Workflow;
import org.approval.domain.repository.WorkflowRepository;
import java.util.List;

@RequiredArgsConstructor
public class GetWorkflowsUseCase {
    private final WorkflowRepository workflowRepository;

    public List<Workflow> execute(Long requestTypeId) {
        if (requestTypeId != null) {
            return workflowRepository.findAll().stream()
                    .filter(w -> w.getRequestTypeId().equals(requestTypeId) && w.getActive())
                    .toList();
        }
        return workflowRepository.findAll();
    }
}

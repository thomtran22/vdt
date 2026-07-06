package org.approval.domain.repository;

import org.approval.domain.model.WorkflowStep;
import java.util.List;
import java.util.Optional;

public interface WorkflowStepRepository {
    Optional<WorkflowStep> findById(Long id);
    List<WorkflowStep> findByWorkflowId(Long workflowId);
    WorkflowStep save(WorkflowStep workflowStep);
    void delete(Long id);
}

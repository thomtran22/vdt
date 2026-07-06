package org.approval.infrastructure.persistence.jpa;

import org.approval.infrastructure.persistence.entity.WorkflowStepEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JpaWorkflowStepRepository extends JpaRepository<WorkflowStepEntity, Long> {
    List<WorkflowStepEntity> findByWorkflowIdOrderByStepOrderAsc(Long workflowId);
}

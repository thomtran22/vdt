package org.approval.infrastructure.persistence.jpa;

import org.approval.infrastructure.persistence.entity.WorkflowEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface JpaWorkflowRepository extends JpaRepository<WorkflowEntity, Long> {
    Optional<WorkflowEntity> findByRequestTypeId(Long requestTypeId);
}

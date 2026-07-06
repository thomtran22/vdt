package org.approval.infrastructure.persistence.jpa;

import org.approval.domain.model.UserRole;
import org.approval.infrastructure.persistence.entity.RequestEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface JpaRequestRepository extends JpaRepository<RequestEntity, Long> {
    List<RequestEntity> findByUserId(Long userId);

    @Query("SELECT r FROM RequestEntity r " +
           "JOIN WorkflowStepEntity ws ON r.currentStepId = ws.id " +
           "WHERE r.status = 'PENDING' AND ws.approverRole = :role")
    List<RequestEntity> findPendingRequestsByApproverRole(@Param("role") UserRole role); // Changed to UserRole enum
}

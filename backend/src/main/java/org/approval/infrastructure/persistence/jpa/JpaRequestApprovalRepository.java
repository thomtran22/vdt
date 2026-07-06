package org.approval.infrastructure.persistence.jpa;

import org.approval.infrastructure.persistence.entity.RequestApprovalEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface JpaRequestApprovalRepository extends JpaRepository<RequestApprovalEntity, Long> {
    List<RequestApprovalEntity> findByRequestIdOrderByProcessedAtAsc(Long requestId);

    @Query("SELECT DISTINCT a.requestId FROM RequestApprovalEntity a WHERE a.userId = :userId")
    List<Long> findApprovedRequestIdsByUserId(@Param("userId") Long userId);
}

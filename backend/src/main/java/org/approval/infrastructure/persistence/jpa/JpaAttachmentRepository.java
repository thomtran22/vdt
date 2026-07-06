package org.approval.infrastructure.persistence.jpa;

import org.approval.infrastructure.persistence.entity.AttachmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JpaAttachmentRepository extends JpaRepository<AttachmentEntity, Long> {
    List<AttachmentEntity> findByRequestId(Long requestId);
}

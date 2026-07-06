package org.approval.domain.repository;

import org.approval.domain.model.Attachment;
import java.util.List;
import java.util.Optional;

public interface AttachmentRepository {
    Optional<Attachment> findById(Long id);
    List<Attachment> findByRequestId(Long requestId);
    Attachment save(Attachment attachment);
}

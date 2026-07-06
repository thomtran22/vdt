package org.approval.infrastructure.repository;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Attachment;
import org.approval.domain.repository.AttachmentRepository;
import org.approval.infrastructure.persistence.PersistenceMapper;
import org.approval.infrastructure.persistence.entity.AttachmentEntity;
import org.approval.infrastructure.persistence.jpa.JpaAttachmentRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class AttachmentRepositoryImpl implements AttachmentRepository {

    private final JpaAttachmentRepository jpaAttachmentRepository;

    @Override
    public Optional<Attachment> findById(Long id) {
        return jpaAttachmentRepository.findById(id).map(PersistenceMapper::toDomain);
    }

    @Override
    public List<Attachment> findByRequestId(Long requestId) {
        return jpaAttachmentRepository.findByRequestId(requestId).stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public Attachment save(Attachment attachment) {
        AttachmentEntity entity = PersistenceMapper.toEntity(attachment);
        AttachmentEntity savedEntity = jpaAttachmentRepository.save(entity);
        return PersistenceMapper.toDomain(savedEntity);
    }
}

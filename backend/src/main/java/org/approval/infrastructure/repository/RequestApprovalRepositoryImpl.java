package org.approval.infrastructure.repository;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.RequestApproval;
import org.approval.domain.repository.RequestApprovalRepository;
import org.approval.infrastructure.persistence.PersistenceMapper;
import org.approval.infrastructure.persistence.entity.RequestApprovalEntity;
import org.approval.infrastructure.persistence.jpa.JpaRequestApprovalRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class RequestApprovalRepositoryImpl implements RequestApprovalRepository {

    private final JpaRequestApprovalRepository jpaRequestApprovalRepository;

    @Override
    public Optional<RequestApproval> findById(Long id) {
        return jpaRequestApprovalRepository.findById(id).map(PersistenceMapper::toDomain);
    }

    @Override
    public List<RequestApproval> findByRequestId(Long requestId) {
        return jpaRequestApprovalRepository.findByRequestIdOrderByProcessedAtAsc(requestId).stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public RequestApproval save(RequestApproval requestApproval) {
        RequestApprovalEntity entity = PersistenceMapper.toEntity(requestApproval);
        RequestApprovalEntity savedEntity = jpaRequestApprovalRepository.save(entity);
        return PersistenceMapper.toDomain(savedEntity);
    }

    @Override
    public List<Long> findApprovedRequestIdsByUserId(Long userId) {
        return jpaRequestApprovalRepository.findApprovedRequestIdsByUserId(userId);
    }
}

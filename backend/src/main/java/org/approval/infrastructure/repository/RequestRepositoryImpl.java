package org.approval.infrastructure.repository;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Request;
import org.approval.domain.model.UserRole;
import org.approval.domain.repository.RequestRepository;
import org.approval.infrastructure.persistence.entity.RequestEntity;
import org.approval.infrastructure.persistence.entity.UserEntity;
import org.approval.infrastructure.persistence.jpa.JpaRequestRepository;
import org.approval.infrastructure.persistence.jpa.JpaUserRepository;
import org.approval.infrastructure.persistence.PersistenceMapper;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class RequestRepositoryImpl implements RequestRepository {

    private final JpaRequestRepository jpaRequestRepository;
    private final JpaUserRepository jpaUserRepository;

    @Override
    public Optional<Request> findById(Long id) {
        return jpaRequestRepository.findById(id).map(PersistenceMapper::toDomain);
    }

    @Override
    public Request save(Request request) {
        RequestEntity entity = PersistenceMapper.toEntity(request);
        RequestEntity savedEntity = jpaRequestRepository.save(entity);
        return PersistenceMapper.toDomain(savedEntity);
    }

    @Override
    public List<Request> findAll() {
        return jpaRequestRepository.findAll().stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<Request> findByUserId(Long userId) {
        return jpaRequestRepository.findByUserId(userId).stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<Request> findPendingByApproverRole(UserRole role) {
        return jpaRequestRepository.findPendingRequestsByApproverRole(role).stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<Request> findPendingByApproverUser(Long userId) {
        UserEntity approver = jpaUserRepository.findById(userId).orElse(null);
        if (approver == null) return List.of();

        UserRole role = approver.getRole();

        if (UserRole.DEPARTMENT_LEADER == role) {
            return jpaRequestRepository.findPendingRequestsByApproverRole(UserRole.DEPARTMENT_LEADER).stream()
                    .filter(req -> {
                        UserEntity requestor = jpaUserRepository.findById(req.getUserId()).orElse(null);
                        return requestor != null && approver.getDepartmentId().equals(requestor.getDepartmentId());
                    })
                    .map(PersistenceMapper::toDomain)
                    .collect(Collectors.toList());
        } else {
            return findPendingByApproverRole(role);
        }
    }
}

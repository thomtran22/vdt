package org.approval.infrastructure.repository;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.RequestType;
import org.approval.domain.repository.RequestTypeRepository;
import org.approval.infrastructure.persistence.PersistenceMapper;
import org.approval.infrastructure.persistence.entity.RequestTypeEntity;
import org.approval.infrastructure.persistence.jpa.JpaRequestTypeRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class RequestTypeRepositoryImpl implements RequestTypeRepository {

    private final JpaRequestTypeRepository jpaRequestTypeRepository;

    @Override
    public Optional<RequestType> findById(Long id) {
        return jpaRequestTypeRepository.findById(id).map(PersistenceMapper::toDomain);
    }

    @Override
    public Optional<RequestType> findByCode(String code) {
        return jpaRequestTypeRepository.findByCode(code).map(PersistenceMapper::toDomain);
    }

    @Override
    public RequestType save(RequestType requestType) {
        RequestTypeEntity entity = PersistenceMapper.toEntity(requestType);
        RequestTypeEntity savedEntity = jpaRequestTypeRepository.save(entity);
        return PersistenceMapper.toDomain(savedEntity);
    }

    @Override
    public List<RequestType> findAll() {
        return jpaRequestTypeRepository.findAll().stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }
}

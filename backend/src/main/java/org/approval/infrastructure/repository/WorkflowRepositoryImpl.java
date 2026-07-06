package org.approval.infrastructure.repository;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Workflow;
import org.approval.domain.repository.WorkflowRepository;
import org.approval.infrastructure.persistence.PersistenceMapper;
import org.approval.infrastructure.persistence.entity.WorkflowEntity;
import org.approval.infrastructure.persistence.jpa.JpaWorkflowRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class WorkflowRepositoryImpl implements WorkflowRepository {

    private final JpaWorkflowRepository jpaWorkflowRepository;

    @Override
    public Optional<Workflow> findById(Long id) {
        return jpaWorkflowRepository.findById(id).map(PersistenceMapper::toDomain);
    }


    @Override
    public List<Workflow> findAll() {
        return jpaWorkflowRepository.findAll().stream()
                .map(PersistenceMapper::toDomain)
                .toList();
    }

    @Override
    public Workflow save(Workflow workflow) {
        WorkflowEntity entity = PersistenceMapper.toEntity(workflow);
        WorkflowEntity savedEntity = jpaWorkflowRepository.save(entity);
        return PersistenceMapper.toDomain(savedEntity);
    }

    @Override
    public void delete(Long id) {
        jpaWorkflowRepository.deleteById(id);
    }
}

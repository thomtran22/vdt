package org.approval.infrastructure.repository;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.WorkflowStep;
import org.approval.domain.repository.WorkflowStepRepository;
import org.approval.infrastructure.persistence.PersistenceMapper;
import org.approval.infrastructure.persistence.entity.WorkflowStepEntity;
import org.approval.infrastructure.persistence.jpa.JpaWorkflowStepRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class WorkflowStepRepositoryImpl implements WorkflowStepRepository {

    private final JpaWorkflowStepRepository jpaWorkflowStepRepository;

    @Override
    public Optional<WorkflowStep> findById(Long id) {
        return jpaWorkflowStepRepository.findById(id).map(PersistenceMapper::toDomain);
    }

    @Override
    public List<WorkflowStep> findByWorkflowId(Long workflowId) {
        return jpaWorkflowStepRepository.findByWorkflowIdOrderByStepOrderAsc(workflowId).stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public WorkflowStep save(WorkflowStep workflowStep) {
        WorkflowStepEntity entity = PersistenceMapper.toEntity(workflowStep);
        WorkflowStepEntity savedEntity = jpaWorkflowStepRepository.save(entity);
        return PersistenceMapper.toDomain(savedEntity);
    }

    @Override
    public void delete(Long id) {
        jpaWorkflowStepRepository.deleteById(id);
    }
}

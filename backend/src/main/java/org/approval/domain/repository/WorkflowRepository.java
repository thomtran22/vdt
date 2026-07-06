package org.approval.domain.repository;

import org.approval.domain.model.Workflow;
import java.util.List;
import java.util.Optional;

public interface WorkflowRepository {
    Optional<Workflow> findById(Long id);
    List<Workflow> findAll();
    Workflow save(Workflow workflow);
    void delete(Long id);
}

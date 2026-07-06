package org.approval.infrastructure.persistence.jpa;

import org.approval.infrastructure.persistence.entity.RequestTypeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface JpaRequestTypeRepository extends JpaRepository<RequestTypeEntity, Long> {
    Optional<RequestTypeEntity> findByCode(String code);
}

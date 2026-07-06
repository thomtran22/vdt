package org.approval.infrastructure.persistence.jpa;

import org.approval.domain.model.UserRole;
import org.approval.infrastructure.persistence.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface JpaUserRepository extends JpaRepository<UserEntity, Long> {
    Optional<UserEntity> findByUsername(String username);
    List<UserEntity> findByDepartmentId(Long departmentId);
    List<UserEntity> findByRole(UserRole role); // Changed to UserRole enum
}

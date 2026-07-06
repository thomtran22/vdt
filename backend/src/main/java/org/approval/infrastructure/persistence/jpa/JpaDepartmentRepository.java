package org.approval.infrastructure.persistence.jpa;

import org.approval.infrastructure.persistence.entity.DepartmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface JpaDepartmentRepository extends JpaRepository<DepartmentEntity, Long> {
    Optional<DepartmentEntity> findByCode(String code);

    @Query("SELECT COUNT(u) FROM UserEntity u WHERE u.departmentId = :deptId AND u.status = 'ACTIVE'")
    long countActiveEmployees(@Param("deptId") Long deptId);
}

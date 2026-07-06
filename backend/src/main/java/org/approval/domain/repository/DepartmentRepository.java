package org.approval.domain.repository;

import org.approval.domain.model.Department;
import java.util.List;
import java.util.Optional;

public interface DepartmentRepository {
    Optional<Department> findById(Long id);
    Optional<Department> findByCode(String code);
    Department save(Department department);
    List<Department> findAll();
    long countEmployeesInDepartment(Long departmentId);
    void deleteById(Long id);
}

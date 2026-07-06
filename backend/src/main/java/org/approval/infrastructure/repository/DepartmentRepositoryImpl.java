package org.approval.infrastructure.repository;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Department;
import org.approval.domain.repository.DepartmentRepository;
import org.approval.infrastructure.persistence.PersistenceMapper;
import org.approval.infrastructure.persistence.entity.DepartmentEntity;
import org.approval.infrastructure.persistence.jpa.JpaDepartmentRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class DepartmentRepositoryImpl implements DepartmentRepository {

    private final JpaDepartmentRepository jpaDepartmentRepository;

    @Override
    public Optional<Department> findById(Long id) {
        return jpaDepartmentRepository.findById(id).map(PersistenceMapper::toDomain);
    }

    @Override
    public Optional<Department> findByCode(String code) {
        return jpaDepartmentRepository.findByCode(code).map(PersistenceMapper::toDomain);
    }

    @Override
    public Department save(Department department) {
        DepartmentEntity entity = PersistenceMapper.toEntity(department);
        DepartmentEntity savedEntity = jpaDepartmentRepository.save(entity);
        return PersistenceMapper.toDomain(savedEntity);
    }

    @Override
    public List<Department> findAll() {
        return jpaDepartmentRepository.findAll().stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public long countEmployeesInDepartment(Long departmentId) {
        return jpaDepartmentRepository.countActiveEmployees(departmentId);
    }

    @Override
    public void deleteById(Long id) {
        jpaDepartmentRepository.deleteById(id);
    }
}

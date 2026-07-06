package org.approval.application.department;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Department;
import org.approval.domain.repository.DepartmentRepository;
import java.util.List;

@RequiredArgsConstructor
public class GetDepartmentsUseCase {
    private final DepartmentRepository departmentRepository;

    public List<Department> execute() {
        return departmentRepository.findAll();
    }
}

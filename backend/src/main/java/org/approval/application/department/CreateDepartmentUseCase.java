package org.approval.application.department;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Department;
import org.approval.domain.repository.DepartmentRepository;

@RequiredArgsConstructor
public class CreateDepartmentUseCase {
    private final DepartmentRepository departmentRepository;

    public Department execute(String name, String code, Integer headcountLimit, Long parentId) {
        if (name == null || name.trim().isEmpty() || code == null || code.trim().isEmpty() || headcountLimit == null) {
            throw new RuntimeException("Tên phòng, mã phòng và giới hạn định biên là bắt buộc!");
        }
        if (departmentRepository.findByCode(code).isPresent()) {
            throw new RuntimeException("Mã phòng ban đã tồn tại trên hệ thống!");
        }
        Department dept = Department.builder()
                .name(name)
                .code(code)
                .headcountLimit(headcountLimit)
                .parentId(parentId)
                .build();
        return departmentRepository.save(dept);
    }
}

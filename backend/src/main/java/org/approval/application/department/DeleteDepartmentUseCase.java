package org.approval.application.department;

import lombok.RequiredArgsConstructor;
import org.approval.domain.repository.DepartmentRepository;

@RequiredArgsConstructor
public class DeleteDepartmentUseCase {
    private final DepartmentRepository departmentRepository;

    public void execute(Long id) {
        try {
            departmentRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("Không thể xóa phòng ban này vì đang có nhân sự trực thuộc hoặc có phòng ban con liên kết!");
        }
    }
}

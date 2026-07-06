package org.approval.presentation.controller;

import lombok.RequiredArgsConstructor;
import org.approval.application.department.GetDepartmentsUseCase;
import org.approval.application.department.CreateDepartmentUseCase;
import org.approval.application.department.DeleteDepartmentUseCase;
import org.approval.domain.model.Department;
import org.approval.domain.repository.DepartmentRepository;
import org.approval.presentation.response.DepartmentResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final GetDepartmentsUseCase getDepartmentsUseCase;
    private final CreateDepartmentUseCase createDepartmentUseCase;
    private final DeleteDepartmentUseCase deleteDepartmentUseCase;
    private final DepartmentRepository departmentRepository;

    @GetMapping
    public ResponseEntity<List<DepartmentResponse>> getAllDepartments() {
        List<DepartmentResponse> list = getDepartmentsUseCase.execute().stream()
                .map(dept -> DepartmentResponse.builder()
                        .id(dept.getId())
                        .name(dept.getName())
                        .parentId(dept.getParentId())
                        .code(dept.getCode())
                        .headcountLimit(dept.getHeadcountLimit())
                        .currentEmployeeCount(departmentRepository.countEmployeesInDepartment(dept.getId()))
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DepartmentResponse> createDepartment(@Valid @RequestBody Map<String, Object> payload) {
        String name = (String) payload.get("name");
        String code = (String) payload.get("code");
        
        Object headcountLimitObj = payload.get("headcountLimit");
        Integer headcountLimit = null;
        if (headcountLimitObj instanceof Number) {
            headcountLimit = ((Number) headcountLimitObj).intValue();
        }

        Object parentIdObj = payload.get("parentId");
        Long parentId = null;
        if (parentIdObj instanceof Number) {
            parentId = ((Number) parentIdObj).longValue();
        }

        Department savedDept = createDepartmentUseCase.execute(name, code, headcountLimit, parentId);

        DepartmentResponse response = DepartmentResponse.builder()
                .id(savedDept.getId())
                .name(savedDept.getName())
                .code(savedDept.getCode())
                .headcountLimit(savedDept.getHeadcountLimit())
                .parentId(savedDept.getParentId())
                .currentEmployeeCount(0)
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteDepartment(@PathVariable Long id) {
        deleteDepartmentUseCase.execute(id);
        return ResponseEntity.ok().build();
    }
}

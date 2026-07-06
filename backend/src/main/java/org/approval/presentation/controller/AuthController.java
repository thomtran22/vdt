package org.approval.presentation.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.approval.application.user.LoginUseCase;
import org.approval.application.user.GetUserProfileUseCase;
import org.approval.domain.model.Department;
import org.approval.domain.model.User;
import org.approval.domain.model.UserRole;
import org.approval.domain.repository.DepartmentRepository;
import org.approval.presentation.request.TokenRequest;
import org.approval.presentation.response.TokenResponse;
import org.approval.presentation.response.UserProfileResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final LoginUseCase loginUseCase;
    private final GetUserProfileUseCase getUserProfileUseCase;
    private final DepartmentRepository departmentRepository;

    @PostMapping("/tokens")
    public ResponseEntity<TokenResponse> createToken(@Valid @RequestBody TokenRequest request) {
        String token = loginUseCase.execute(request.getUsername(), request.getPassword());
        
        TokenResponse response = TokenResponse.builder()
                .message("Đăng nhập thành công")
                .accessToken(token)
                .build();
                
        return ResponseEntity.ok(response);
    }

    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getProfile() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = getUserProfileUseCase.execute(username);

        Department department = null;
        if (user.getDepartmentId() != null) {
            department = departmentRepository.findById(user.getDepartmentId()).orElse(null);
        }

        UserProfileResponse response = UserProfileResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .departmentId(user.getDepartmentId())
                .departmentName(department != null ? department.getName() : "Chưa phân phòng")
                .role(user.getRole().name())
                .isAdmin(UserRole.ADMIN == user.getRole())
                .isLeader(UserRole.DEPARTMENT_LEADER == user.getRole())
                .build();

        return ResponseEntity.ok(response);
    }
}

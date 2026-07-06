package org.approval.presentation.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.approval.application.user.CreateUserUseCase;
import org.approval.application.user.GetActiveUsersUseCase;
import org.approval.application.user.DeleteUserUseCase;
import org.approval.domain.model.User;
import org.approval.presentation.request.UserCreationRequest;
import org.approval.presentation.response.UserResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final CreateUserUseCase createUserUseCase;
    private final GetActiveUsersUseCase getActiveUsersUseCase;
    private final DeleteUserUseCase deleteUserUseCase;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> createUser(@Valid @RequestBody UserCreationRequest request) {
        User createdUser = createUserUseCase.execute(
                request.getUsername(),
                request.getPassword(),
                request.getEmail(),
                request.getFullName(),
                request.getRole(),
                request.getDepartmentId()
        );
        
        UserResponse response = UserResponse.builder()
                .id(createdUser.getId())
                .username(createdUser.getUsername())
                .email(createdUser.getEmail())
                .fullName(createdUser.getFullName())
                .departmentId(createdUser.getDepartmentId())
                .role(createdUser.getRole().name())
                .build();
                
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> list = getActiveUsersUseCase.execute().stream()
                .map(u -> UserResponse.builder()
                        .id(u.getId())
                        .username(u.getUsername())
                        .email(u.getEmail())
                        .fullName(u.getFullName())
                        .departmentId(u.getDepartmentId())
                        .role(u.getRole().name())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        deleteUserUseCase.execute(id);
        return ResponseEntity.ok().build();
    }
}

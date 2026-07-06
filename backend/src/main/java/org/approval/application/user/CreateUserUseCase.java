package org.approval.application.user;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.User;
import org.approval.domain.model.UserRole;
import org.approval.domain.model.UserStatus;
import org.approval.domain.repository.UserRepository;
import org.approval.domain.security.PasswordEncoder;

@RequiredArgsConstructor
public class CreateUserUseCase {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User execute(String username, String password, String email, String fullName, UserRole role, Long departmentId) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("Tên đăng nhập đã tồn tại trong hệ thống");
        }

        String hashedPassword = passwordEncoder.encode(password);

        User newUser = User.builder()
                .username(username)
                .passwordHash(hashedPassword)
                .email(email)
                .fullName(fullName)
                .departmentId(departmentId)
                .status(UserStatus.ACTIVE)
                .role(role)
                .build();

        return userRepository.save(newUser);
    }
}

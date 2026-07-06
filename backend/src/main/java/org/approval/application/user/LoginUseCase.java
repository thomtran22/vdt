package org.approval.application.user;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.User;
import org.approval.domain.model.UserStatus;
import org.approval.domain.repository.UserRepository;
import org.approval.domain.security.PasswordEncoder;
import org.approval.domain.security.TokenProvider;

@RequiredArgsConstructor
public class LoginUseCase {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenProvider tokenProvider;

    public String execute(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Tên đăng nhập hoặc mật khẩu không chính xác"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Tên đăng nhập hoặc mật khẩu không chính xác");
        }

        if (UserStatus.ACTIVE != user.getStatus()) {
            throw new RuntimeException("Tài khoản của bạn đã bị khóa");
        }

        return tokenProvider.generateToken(user.getUsername());
    }
}

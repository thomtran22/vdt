package org.approval.application.user;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.User;
import org.approval.domain.repository.UserRepository;

@RequiredArgsConstructor
public class GetUserProfileUseCase {

    private final UserRepository userRepository;

    public User execute(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin người dùng"));
    }
}

package org.approval.application.user;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.User;
import org.approval.domain.model.UserStatus;
import org.approval.domain.repository.UserRepository;
import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
public class GetActiveUsersUseCase {

    private final UserRepository userRepository;

    public List<User> execute() {
        return userRepository.findAll().stream()
                .filter(u -> UserStatus.ACTIVE == u.getStatus())
                .collect(Collectors.toList());
    }
}

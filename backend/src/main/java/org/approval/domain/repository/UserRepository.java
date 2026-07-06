package org.approval.domain.repository;

import org.approval.domain.model.User;
import org.approval.domain.model.UserRole;
import java.util.List;
import java.util.Optional;

public interface UserRepository {
    Optional<User> findById(Long id);
    Optional<User> findByUsername(String username);
    List<User> findByDepartmentId(Long departmentId);
    List<User> findByRole(UserRole role); // Changed to UserRole enum
    User save(User user);
    List<User> findAll();
    void deleteById(Long id);
}

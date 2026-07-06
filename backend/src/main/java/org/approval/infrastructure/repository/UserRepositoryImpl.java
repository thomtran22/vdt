package org.approval.infrastructure.repository;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.User;
import org.approval.domain.model.UserRole;
import org.approval.domain.repository.UserRepository;
import org.approval.infrastructure.persistence.jpa.JpaUserRepository;
import org.approval.infrastructure.persistence.entity.UserEntity;
import org.approval.infrastructure.persistence.PersistenceMapper;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class UserRepositoryImpl implements UserRepository {

    private final JpaUserRepository jpaUserRepository;

    @Override
    public Optional<User> findById(Long id) {
        return jpaUserRepository.findById(id).map(PersistenceMapper::toDomain);
    }

    @Override
    public Optional<User> findByUsername(String username) {
        return jpaUserRepository.findByUsername(username).map(PersistenceMapper::toDomain);
    }

    @Override
    public List<User> findByDepartmentId(Long departmentId) {
        return jpaUserRepository.findByDepartmentId(departmentId).stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<User> findByRole(UserRole role) {
        return jpaUserRepository.findByRole(role).stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public User save(User user) {
        UserEntity entity = PersistenceMapper.toEntity(user);
        UserEntity savedEntity = jpaUserRepository.save(entity);
        return PersistenceMapper.toDomain(savedEntity);
    }

    @Override
    public List<User> findAll() {
        return jpaUserRepository.findAll().stream()
                .map(PersistenceMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteById(Long id) {
        jpaUserRepository.deleteById(id);
    }
}

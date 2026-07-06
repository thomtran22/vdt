package org.approval.domain.repository;

import org.approval.domain.model.Request;
import org.approval.domain.model.UserRole;
import java.util.List;
import java.util.Optional;

public interface RequestRepository {
    Optional<Request> findById(Long id);
    Request save(Request request);
    List<Request> findAll();
    List<Request> findByUserId(Long userId);
    List<Request> findPendingByApproverRole(UserRole role); // Changed to UserRole enum
    List<Request> findPendingByApproverUser(Long userId);
}

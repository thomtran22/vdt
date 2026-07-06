package org.approval.domain.repository;

import org.approval.domain.model.RequestApproval;
import java.util.List;
import java.util.Optional;

public interface RequestApprovalRepository {
    Optional<RequestApproval> findById(Long id);
    List<RequestApproval> findByRequestId(Long requestId);
    RequestApproval save(RequestApproval requestApproval);
    List<Long> findApprovedRequestIdsByUserId(Long userId);
}

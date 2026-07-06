package org.approval.domain.repository;

import org.approval.domain.model.RequestType;
import java.util.List;
import java.util.Optional;

public interface RequestTypeRepository {
    Optional<RequestType> findById(Long id);
    Optional<RequestType> findByCode(String code);
    RequestType save(RequestType requestType);
    List<RequestType> findAll();
}

package org.approval.application.requesttype;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.RequestType;
import org.approval.domain.repository.RequestTypeRepository;
import java.util.List;

@RequiredArgsConstructor
public class GetRequestTypesUseCase {
    private final RequestTypeRepository requestTypeRepository;

    public List<RequestType> execute() {
        return requestTypeRepository.findAll().stream()
                .filter(RequestType::isActive)
                .toList();
    }
}

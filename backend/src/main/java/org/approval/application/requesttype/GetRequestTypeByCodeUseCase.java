package org.approval.application.requesttype;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.RequestType;
import org.approval.domain.repository.RequestTypeRepository;

@RequiredArgsConstructor
public class GetRequestTypeByCodeUseCase {
    private final RequestTypeRepository requestTypeRepository;

    public RequestType execute(String code) {
        return requestTypeRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy loại đề xuất: " + code));
    }
}

package org.approval.application.requesttype;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.RequestType;
import org.approval.domain.repository.RequestTypeRepository;

@RequiredArgsConstructor
public class UpdateRequestTypePermissionsUseCase {
    private final RequestTypeRepository requestTypeRepository;

    public void execute(Long id, String allowedRoles) {
        RequestType rt = requestTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy loại đề xuất"));
        rt.setAllowedRolesToCreate(allowedRoles);
        requestTypeRepository.save(rt);
    }
}

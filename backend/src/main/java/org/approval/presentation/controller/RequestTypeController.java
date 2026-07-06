package org.approval.presentation.controller;

import lombok.RequiredArgsConstructor;
import org.approval.application.requesttype.GetRequestTypesUseCase;
import org.approval.application.requesttype.GetRequestTypeByCodeUseCase;
import org.approval.application.requesttype.UpdateRequestTypePermissionsUseCase;
import org.approval.domain.model.RequestType;
import org.approval.presentation.response.RequestTypeResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/request-types")
@RequiredArgsConstructor
public class RequestTypeController {

    private final GetRequestTypesUseCase getRequestTypesUseCase;
    private final GetRequestTypeByCodeUseCase getRequestTypeByCodeUseCase;
    private final UpdateRequestTypePermissionsUseCase updateRequestTypePermissionsUseCase;

    @GetMapping
    public ResponseEntity<List<RequestTypeResponse>> getAllActiveRequestTypes() {
        List<RequestTypeResponse> list = getRequestTypesUseCase.execute().stream()
                .map(rt -> RequestTypeResponse.builder()
                        .id(rt.getId())
                        .code(rt.getCode())
                        .name(rt.getName())
                        .formSchema(rt.getFormSchema())
                        .active(rt.isActive())
                        .allowedRolesToCreate(rt.getAllowedRolesToCreate())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{code}")
    public ResponseEntity<RequestTypeResponse> getRequestTypeByCode(@PathVariable String code) {
        RequestType rt = getRequestTypeByCodeUseCase.execute(code);
        
        RequestTypeResponse response = RequestTypeResponse.builder()
                .id(rt.getId())
                .code(rt.getCode())
                .name(rt.getName())
                .formSchema(rt.getFormSchema())
                .active(rt.isActive())
                .allowedRolesToCreate(rt.getAllowedRolesToCreate())
                .build();
                
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/permissions")
    public ResponseEntity<Void> updateRequestTypePermissions(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload
    ) {
        String allowedRoles = payload.get("allowedRoles");
        updateRequestTypePermissionsUseCase.execute(id, allowedRoles);
        return ResponseEntity.ok().build();
    }
}

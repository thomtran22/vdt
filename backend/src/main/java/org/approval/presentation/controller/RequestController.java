package org.approval.presentation.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.approval.application.request.CreateRequestUseCase;
import org.approval.application.request.GetRequestDetailUseCase;
import org.approval.application.request.GetRequestsUseCase;
import org.approval.application.request.ProcessDecisionUseCase;
import org.approval.domain.model.Attachment;
import org.approval.domain.model.Request;
import org.approval.domain.model.RequestType;
import org.approval.domain.model.User;
import org.approval.domain.repository.AttachmentRepository;
import org.approval.domain.repository.RequestTypeRepository;
import org.approval.domain.repository.UserRepository;
import org.approval.presentation.request.DecisionRequest;
import org.approval.presentation.response.RequestDetailResponse;
import org.approval.presentation.response.RequestResponse;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/requests")
@RequiredArgsConstructor
public class RequestController {

    private final CreateRequestUseCase createRequestUseCase;
    private final ProcessDecisionUseCase processDecisionUseCase;
    private final GetRequestDetailUseCase getRequestDetailUseCase;
    private final GetRequestsUseCase getRequestsUseCase;
    private final UserRepository userRepository;
    private final RequestTypeRepository requestTypeRepository;
    private final AttachmentRepository attachmentRepository;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<RequestResponse> createRequest(
            @RequestParam("title") String title,
            @RequestParam("requestTypeId") Long requestTypeId,
            @RequestParam("workflowId") Long workflowId,
            @RequestParam("formData") String formData,
            @RequestPart(value = "file", required = false) MultipartFile file
    ) throws IOException {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Người dùng chưa được xác thực"));

        Request request = createRequestUseCase.execute(user.getId(), requestTypeId, workflowId, title, formData, file);

        RequestType type = requestTypeRepository.findById(request.getRequestTypeId()).orElse(null);
        String typeName = (type != null) ? type.getName() : "N/A";

        RequestResponse response = RequestResponse.builder()
                .id(request.getId())
                .title(request.getTitle())
                .requestTypeName(typeName)
                .requesterName(user.getFullName())
                .status(request.getStatus())
                .currentStepName("Khởi động quy trình")
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<RequestResponse>> getRequests(@RequestParam(value = "filter", required = false) String filter) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Người dùng chưa được xác thực"));

        List<RequestResponse> list = getRequestsUseCase.execute(user.getId(), filter).stream()
                .map(req -> {
                    User creator = userRepository.findById(req.getUserId()).orElse(null);
                    String creatorName = (creator != null) ? creator.getFullName() : "N/A";

                    RequestType type = requestTypeRepository.findById(req.getRequestTypeId()).orElse(null);
                    String typeName = (type != null) ? type.getName() : "N/A";

                    return RequestResponse.builder()
                            .id(req.getId())
                            .title(req.getTitle())
                            .requestTypeName(typeName)
                            .requesterName(creatorName)
                            .status(req.getStatus())
                            .build();
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RequestDetailResponse> getRequestDetail(@PathVariable Long id) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Người dùng chưa được xác thực"));

        GetRequestDetailUseCase.RequestDetailResponseDto detail = getRequestDetailUseCase.execute(id, user.getId());

        RequestDetailResponse.AttachmentResponse attachmentResp = null;
        if (detail.getAttachment() != null) {
            attachmentResp = RequestDetailResponse.AttachmentResponse.builder()
                    .id(detail.getAttachment().getId())
                    .fileName(detail.getAttachment().getFileName())
                    .fileType(detail.getAttachment().getContentType())
                    .fileSize(detail.getAttachment().getFileSize())
                    .build();
        }

        List<RequestDetailResponse.ApprovalHistoryItem> historyResp = detail.getHistory().stream()
                .map(h -> RequestDetailResponse.ApprovalHistoryItem.builder()
                        .id(h.getId())
                        .stepName(h.getStepName())
                        .approverName(h.getApproverName())
                        .action(h.getAction())
                        .comment(h.getComment())
                        .processedAt(h.getProcessedAt())
                        .build())
                .collect(Collectors.toList());

        RequestDetailResponse response = RequestDetailResponse.builder()
                .id(detail.getId())
                .title(detail.getTitle())
                .requestTypeName(detail.getRequestTypeName())
                .requesterName(detail.getRequesterName())
                .formData(detail.getFormData())
                .status(detail.getStatus())
                .currentStepName(detail.getCurrentStepName())
                .attachment(attachmentResp)
                .history(historyResp)
                .isApprover(detail.isApprover())
                .build();

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/decisions")
    public ResponseEntity<Void> processDecision(@PathVariable Long id, @Valid @RequestBody DecisionRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Người dùng chưa được xác thực"));

        processDecisionUseCase.execute(user.getId(), id, request.getAction(), request.getComment());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/attachments/{fileId}")
    public ResponseEntity<Resource> downloadAttachment(@PathVariable Long id, @PathVariable Long fileId) {
        Attachment attachment = attachmentRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tệp đính kèm"));

        try {
            Path filePath = Paths.get(attachment.getFilePath());
            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() || resource.isReadable()) {
                String contentType = attachment.getContentType();
                if (contentType == null) {
                    contentType = "application/octet-stream";
                }

                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + attachment.getFileName() + "\"")
                        .body(resource);
            } else {
                throw new RuntimeException("Không thể đọc tệp tin");
            }
        } catch (MalformedURLException e) {
            throw new RuntimeException("Đường dẫn tệp tin không hợp lệ", e);
        }
    }
}

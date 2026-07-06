package org.approval.application.request;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.Attachment;
import org.approval.domain.model.Request;
import org.approval.domain.model.RequestStatus;
import org.approval.domain.model.RequestType;
import org.approval.domain.model.User;
import org.approval.domain.model.Workflow;
import org.approval.domain.model.WorkflowStep;
import org.approval.domain.repository.AttachmentRepository;
import org.approval.domain.repository.RequestRepository;
import org.approval.domain.repository.RequestTypeRepository;
import org.approval.domain.repository.UserRepository;
import org.approval.domain.repository.WorkflowRepository;
import org.approval.domain.repository.WorkflowStepRepository;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;

@RequiredArgsConstructor
public class CreateRequestUseCase {

    private final RequestRepository requestRepository;
    private final WorkflowRepository workflowRepository;
    private final WorkflowStepRepository workflowStepRepository;
    private final AttachmentRepository attachmentRepository;
    private final RequestTypeRepository requestTypeRepository;
    private final UserRepository userRepository;

    public Request execute(Long userId, Long requestTypeId, Long workflowId, String title, String formData, MultipartFile file) throws IOException {
        // 1. Kiểm tra sự tồn tại của loại đề xuất và người tạo
        RequestType requestType = requestTypeRepository.findById(requestTypeId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy loại đề xuất này"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin nhân sự tạo đơn"));

        // 2. Kiểm tra phân quyền tạo phía Backend
        if (requestType.getAllowedRolesToCreate() != null && !requestType.getAllowedRolesToCreate().isEmpty()) {
            List<String> allowedRoles = List.of(requestType.getAllowedRolesToCreate().split(","));
            if (!allowedRoles.contains(user.getRole().name())) {
                throw new RuntimeException("Tài khoản của bạn không có quyền khởi tạo loại đề xuất này!");
            }
        }

        // 3. Tìm mẫu quy trình phê duyệt được chỉ định
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Chưa cấu hình quy trình duyệt cho loại đề xuất này"));

        List<WorkflowStep> steps = workflowStepRepository.findByWorkflowId(workflow.getId());
        if (steps.isEmpty()) {
            throw new RuntimeException("Quy trình duyệt chưa được cấu hình các bước");
        }

        WorkflowStep firstStep = steps.stream()
                .filter(s -> s.getStepOrder() == 1)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bước duyệt đầu tiên"));

        Request request = Request.builder()
                .userId(userId)
                .requestTypeId(requestTypeId)
                .title(title)
                .formData(formData)
                .currentStepId(firstStep.getId())
                .status(RequestStatus.PENDING)
                .build();

        Request savedRequest = requestRepository.save(request);

        if (file != null && !file.isEmpty()) {
            Path uploadPath = Paths.get("./uploads");
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String originalName = file.getOriginalFilename();
            String uniqueName = System.currentTimeMillis() + "_" + originalName;
            Path targetPath = uploadPath.resolve(uniqueName);

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            Attachment attachment = Attachment.builder()
                    .requestId(savedRequest.getId())
                    .fileName(originalName)
                    .filePath(targetPath.toString())
                    .fileSize(file.getSize())
                    .contentType(file.getContentType())
                    .uploadedAt(LocalDateTime.now())
                    .build();

            attachmentRepository.save(attachment);
        }

        return savedRequest;
    }
}

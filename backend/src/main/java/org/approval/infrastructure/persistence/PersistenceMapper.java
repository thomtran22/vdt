package org.approval.infrastructure.persistence;

import org.approval.domain.model.*;
import org.approval.infrastructure.persistence.entity.*;

public class PersistenceMapper {

    // User mapping
    public static User toDomain(UserEntity entity) {
        if (entity == null) return null;
        return User.builder()
                .id(entity.getId())
                .username(entity.getUsername())
                .passwordHash(entity.getPasswordHash())
                .email(entity.getEmail())
                .fullName(entity.getFullName())
                .departmentId(entity.getDepartmentId())
                .status(entity.getStatus())
                .role(entity.getRole())
                .build();
    }

    public static UserEntity toEntity(User domain) {
        if (domain == null) return null;
        return UserEntity.builder()
                .id(domain.getId())
                .username(domain.getUsername())
                .passwordHash(domain.getPasswordHash())
                .email(domain.getEmail())
                .fullName(domain.getFullName())
                .departmentId(domain.getDepartmentId())
                .status(domain.getStatus())
                .role(domain.getRole())
                .build();
    }

    // Department mapping
    public static Department toDomain(DepartmentEntity entity) {
        if (entity == null) return null;
        return Department.builder()
                .id(entity.getId())
                .name(entity.getName())
                .parentId(entity.getParentId())
                .code(entity.getCode())
                .headcountLimit(entity.getHeadcountLimit())
                .build();
    }

    public static DepartmentEntity toEntity(Department domain) {
        if (domain == null) return null;
        return DepartmentEntity.builder()
                .id(domain.getId())
                .name(domain.getName())
                .parentId(domain.getParentId())
                .code(domain.getCode())
                .headcountLimit(domain.getHeadcountLimit())
                .build();
    }

    // RequestType mapping
    public static RequestType toDomain(RequestTypeEntity entity) {
        if (entity == null) return null;
        return RequestType.builder()
                .id(entity.getId())
                .code(entity.getCode())
                .name(entity.getName())
                .formSchema(entity.getFormSchema())
                .active(entity.isActive())
                .allowedRolesToCreate(entity.getAllowedRolesToCreate())
                .build();
    }

    public static RequestTypeEntity toEntity(RequestType domain) {
        if (domain == null) return null;
        return RequestTypeEntity.builder()
                .id(domain.getId())
                .code(domain.getCode())
                .name(domain.getName())
                .formSchema(domain.getFormSchema())
                .active(domain.isActive())
                .allowedRolesToCreate(domain.getAllowedRolesToCreate())
                .build();
    }

    // Workflow mapping
    public static Workflow toDomain(WorkflowEntity entity) {
        if (entity == null) return null;
        return Workflow.builder()
                .id(entity.getId())
                .requestTypeId(entity.getRequestTypeId())
                .name(entity.getName())
                .description(entity.getDescription())
                .active(entity.getActive())
                .build();
    }

    public static WorkflowEntity toEntity(Workflow domain) {
        if (domain == null) return null;
        return WorkflowEntity.builder()
                .id(domain.getId())
                .requestTypeId(domain.getRequestTypeId())
                .name(domain.getName())
                .description(domain.getDescription())
                .active(domain.getActive())
                .build();
    }

    // WorkflowStep mapping
    public static WorkflowStep toDomain(WorkflowStepEntity entity) {
        if (entity == null) return null;
        return WorkflowStep.builder()
                .id(entity.getId())
                .workflowId(entity.getWorkflowId())
                .stepOrder(entity.getStepOrder())
                .stepName(entity.getStepName())
                .approverRole(entity.getApproverRole())
                .evaluationRule(entity.getEvaluationRule())
                .build();
    }

    public static WorkflowStepEntity toEntity(WorkflowStep domain) {
        if (domain == null) return null;
        return WorkflowStepEntity.builder()
                .id(domain.getId())
                .workflowId(domain.getWorkflowId())
                .stepOrder(domain.getStepOrder())
                .stepName(domain.getStepName())
                .approverRole(domain.getApproverRole())
                .evaluationRule(domain.getEvaluationRule())
                .build();
    }

    // Request mapping
    public static Request toDomain(RequestEntity entity) {
        if (entity == null) return null;
        return Request.builder()
                .id(entity.getId())
                .userId(entity.getUserId())
                .requestTypeId(entity.getRequestTypeId())
                .title(entity.getTitle())
                .formData(entity.getFormData())
                .currentStepId(entity.getCurrentStepId())
                .status(entity.getStatus())
                .build();
    }

    public static RequestEntity toEntity(Request domain) {
        if (domain == null) return null;
        return RequestEntity.builder()
                .id(domain.getId())
                .userId(domain.getUserId())
                .requestTypeId(domain.getRequestTypeId())
                .title(domain.getTitle())
                .formData(domain.getFormData())
                .currentStepId(domain.getCurrentStepId())
                .status(domain.getStatus())
                .build();
    }

    // RequestApproval mapping
    public static RequestApproval toDomain(RequestApprovalEntity entity) {
        if (entity == null) return null;
        return RequestApproval.builder()
                .id(entity.getId())
                .requestId(entity.getRequestId())
                .stepId(entity.getStepId())
                .userId(entity.getUserId())
                .action(entity.getAction())
                .comment(entity.getComment())
                .processedAt(entity.getProcessedAt())
                .build();
    }

    public static RequestApprovalEntity toEntity(RequestApproval domain) {
        if (domain == null) return null;
        return RequestApprovalEntity.builder()
                .id(domain.getId())
                .requestId(domain.getRequestId())
                .stepId(domain.getStepId())
                .userId(domain.getUserId())
                .action(domain.getAction())
                .comment(domain.getComment())
                .processedAt(domain.getProcessedAt())
                .build();
    }

    // Attachment mapping
    public static Attachment toDomain(AttachmentEntity entity) {
        if (entity == null) return null;
        return Attachment.builder()
                .id(entity.getId())
                .requestId(entity.getRequestId())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .fileSize(entity.getFileSize())
                .contentType(entity.getContentType())
                .uploadedAt(entity.getUploadedAt())
                .build();
    }

    public static AttachmentEntity toEntity(Attachment domain) {
        if (domain == null) return null;
        return AttachmentEntity.builder()
                .id(domain.getId())
                .requestId(domain.getRequestId())
                .fileName(domain.getFileName())
                .filePath(domain.getFilePath())
                .fileSize(domain.getFileSize())
                .contentType(domain.getContentType())
                .uploadedAt(domain.getUploadedAt())
                .build();
    }
}

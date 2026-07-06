package org.approval.infrastructure.config;

import org.approval.application.department.CreateDepartmentUseCase;
import org.approval.application.department.DeleteDepartmentUseCase;
import org.approval.application.department.GetDepartmentsUseCase;
import org.approval.application.request.CreateRequestUseCase;
import org.approval.application.request.GetRequestDetailUseCase;
import org.approval.application.request.GetRequestsUseCase;
import org.approval.application.request.ProcessDecisionUseCase;
import org.approval.application.requesttype.GetRequestTypeByCodeUseCase;
import org.approval.application.requesttype.GetRequestTypesUseCase;
import org.approval.application.requesttype.UpdateRequestTypePermissionsUseCase;
import org.approval.application.user.CreateUserUseCase;
import org.approval.application.user.DeleteUserUseCase;
import org.approval.application.user.GetActiveUsersUseCase;
import org.approval.application.user.GetUserProfileUseCase;
import org.approval.application.user.LoginUseCase;
import org.approval.application.workflow.CreateWorkflowStepUseCase;
import org.approval.application.workflow.CreateWorkflowUseCase;
import org.approval.application.workflow.DeleteWorkflowStepUseCase;
import org.approval.application.workflow.DeleteWorkflowUseCase;
import org.approval.application.workflow.GetWorkflowStepsUseCase;
import org.approval.application.workflow.GetWorkflowsUseCase;
import org.approval.domain.repository.*;
import org.approval.domain.security.PasswordEncoder;
import org.approval.domain.security.TokenProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class UseCaseConfig {

    // --- DEPARTMENT USE CASES ---
    @Bean
    public CreateDepartmentUseCase createDepartmentUseCase(DepartmentRepository departmentRepository) {
        return new CreateDepartmentUseCase(departmentRepository);
    }

    @Bean
    public DeleteDepartmentUseCase deleteDepartmentUseCase(DepartmentRepository departmentRepository) {
        return new DeleteDepartmentUseCase(departmentRepository);
    }

    @Bean
    public GetDepartmentsUseCase getDepartmentsUseCase(DepartmentRepository departmentRepository) {
        return new GetDepartmentsUseCase(departmentRepository);
    }

    // --- REQUEST USE CASES ---
    @Bean
    public CreateRequestUseCase createRequestUseCase(
            RequestRepository requestRepository,
            WorkflowRepository workflowRepository,
            WorkflowStepRepository workflowStepRepository,
            AttachmentRepository attachmentRepository,
            RequestTypeRepository requestTypeRepository,
            UserRepository userRepository
    ) {
        return new CreateRequestUseCase(
                requestRepository,
                workflowRepository,
                workflowStepRepository,
                attachmentRepository,
                requestTypeRepository,
                userRepository
        );
    }

    @Bean
    public GetRequestDetailUseCase getRequestDetailUseCase(
            RequestRepository requestRepository,
            UserRepository userRepository,
            RequestTypeRepository requestTypeRepository,
            WorkflowStepRepository workflowStepRepository,
            RequestApprovalRepository requestApprovalRepository,
            AttachmentRepository attachmentRepository
    ) {
        return new GetRequestDetailUseCase(
                requestRepository,
                userRepository,
                requestTypeRepository,
                workflowStepRepository,
                requestApprovalRepository,
                attachmentRepository
        );
    }

    @Bean
    public GetRequestsUseCase getRequestsUseCase(
            RequestRepository requestRepository,
            WorkflowStepRepository workflowStepRepository,
            RequestApprovalRepository requestApprovalRepository
    ) {
        return new GetRequestsUseCase(
                requestRepository,
                workflowStepRepository,
                requestApprovalRepository
        );
    }

    @Bean
    public ProcessDecisionUseCase processDecisionUseCase(
            RequestRepository requestRepository,
            WorkflowStepRepository workflowStepRepository,
            RequestApprovalRepository requestApprovalRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository
    ) {
        return new ProcessDecisionUseCase(
                requestRepository,
                workflowStepRepository,
                requestApprovalRepository,
                userRepository,
                departmentRepository
        );
    }

    // --- REQUEST TYPE USE CASES ---
    @Bean
    public GetRequestTypeByCodeUseCase getRequestTypeByCodeUseCase(RequestTypeRepository requestTypeRepository) {
        return new GetRequestTypeByCodeUseCase(requestTypeRepository);
    }

    @Bean
    public GetRequestTypesUseCase getRequestTypesUseCase(RequestTypeRepository requestTypeRepository) {
        return new GetRequestTypesUseCase(requestTypeRepository);
    }

    @Bean
    public UpdateRequestTypePermissionsUseCase updateRequestTypePermissionsUseCase(RequestTypeRepository requestTypeRepository) {
        return new UpdateRequestTypePermissionsUseCase(requestTypeRepository);
    }

    // --- USER USE CASES ---
    @Bean
    public CreateUserUseCase createUserUseCase(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        return new CreateUserUseCase(userRepository, passwordEncoder);
    }

    @Bean
    public DeleteUserUseCase deleteUserUseCase(UserRepository userRepository) {
        return new DeleteUserUseCase(userRepository);
    }

    @Bean
    public GetActiveUsersUseCase getActiveUsersUseCase(UserRepository userRepository) {
        return new GetActiveUsersUseCase(userRepository);
    }

    @Bean
    public GetUserProfileUseCase getUserProfileUseCase(UserRepository userRepository) {
        return new GetUserProfileUseCase(userRepository);
    }

    @Bean
    public LoginUseCase loginUseCase(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            TokenProvider tokenProvider
    ) {
        return new LoginUseCase(userRepository, passwordEncoder, tokenProvider);
    }

    // --- WORKFLOW USE CASES ---
    @Bean
    public CreateWorkflowStepUseCase createWorkflowStepUseCase(
            WorkflowStepRepository workflowStepRepository
    ) {
        return new CreateWorkflowStepUseCase(workflowStepRepository);
    }

    @Bean
    public CreateWorkflowUseCase createWorkflowUseCase(
            WorkflowRepository workflowRepository
    ) {
        return new CreateWorkflowUseCase(workflowRepository);
    }

    @Bean
    public DeleteWorkflowStepUseCase deleteWorkflowStepUseCase(WorkflowStepRepository workflowStepRepository) {
        return new DeleteWorkflowStepUseCase(workflowStepRepository);
    }

    @Bean
    public DeleteWorkflowUseCase deleteWorkflowUseCase(
            WorkflowRepository workflowRepository,
            WorkflowStepRepository workflowStepRepository
    ) {
        return new DeleteWorkflowUseCase(workflowRepository, workflowStepRepository);
    }

    @Bean
    public GetWorkflowStepsUseCase getWorkflowStepsUseCase(WorkflowStepRepository workflowStepRepository) {
        return new GetWorkflowStepsUseCase(workflowStepRepository);
    }

    @Bean
    public GetWorkflowsUseCase getWorkflowsUseCase(
            WorkflowRepository workflowRepository
    ) {
        return new GetWorkflowsUseCase(workflowRepository);
    }
}

package org.approval.infrastructure.persistence;

import lombok.RequiredArgsConstructor;
import org.approval.domain.model.UserRole;
import org.approval.domain.model.UserStatus;
import org.approval.infrastructure.persistence.entity.*;
import org.approval.infrastructure.persistence.jpa.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final JpaUserRepository jpaUserRepository;
    private final JpaDepartmentRepository jpaDepartmentRepository;
    private final JpaRequestTypeRepository jpaRequestTypeRepository;
    private final JpaWorkflowRepository jpaWorkflowRepository;
    private final JpaWorkflowStepRepository jpaWorkflowStepRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (jpaDepartmentRepository.count() == 0) {
            seedDepartments();
        }

        if (jpaUserRepository.count() == 0) {
            seedUsers();
        }

        if (jpaRequestTypeRepository.count() == 0) {
            seedWorkflows();
        }

        // Tự động di chuyển cấu hình job_title từ select sang text nhập tay tự do cho database hiện tại
        jpaRequestTypeRepository.findByCode("RECRUITMENT").ifPresent(type -> {
            if (type.getFormSchema().contains("\"type\":\"select\"")) {
                String newSchema = "[" +
                        "{\"name\":\"job_title\",\"label\":\"Vị trí tuyển dụng\",\"type\":\"text\",\"required\":true}," +
                        "{\"name\":\"quantity\",\"label\":\"Số lượng cần tuyển\",\"type\":\"number\",\"required\":true}," +
                        "{\"name\":\"salary_min\",\"label\":\"Lương tối thiểu (VNĐ)\",\"type\":\"number\",\"required\":true}," +
                        "{\"name\":\"salary_max\",\"label\":\"Lương tối đa (VNĐ)\",\"type\":\"number\",\"required\":true}," +
                        "{\"name\":\"reason_type\",\"label\":\"Lý do tuyển dụng\",\"type\":\"radio\",\"required\":true,\"options\":[\"Tuyển mới mở rộng\",\"Tuyển thay thế nhân sự nghỉ\"]}," +
                        "{\"name\":\"target_date\",\"label\":\"Hạn chót nhân sự đi làm\",\"type\":\"date\",\"required\":true}" +
                        "]";
                type.setFormSchema(newSchema);
                jpaRequestTypeRepository.save(type);
            }
        });
    }

    private void seedDepartments() {
        DepartmentEntity itDept = DepartmentEntity.builder()
                .name("Phòng Công nghệ Thông tin")
                .code("IT")
                .headcountLimit(15)
                .build();

        DepartmentEntity hrDept = DepartmentEntity.builder()
                .name("Phòng Nhân sự")
                .code("HR")
                .headcountLimit(5)
                .build();

        jpaDepartmentRepository.saveAll(List.of(itDept, hrDept));
    }

    private void seedUsers() {
        String defaultHashedPassword = passwordEncoder.encode("password123");

        UserEntity admin = UserEntity.builder()
                .username("admin")
                .passwordHash(defaultHashedPassword)
                .email("admin@company.com")
                .fullName("Quản trị viên Hệ thống")
                .status(UserStatus.ACTIVE)
                .role(UserRole.ADMIN)
                .build();

        jpaUserRepository.save(admin);
    }

    private void seedWorkflows() {
        // 1. Đề xuất tuyển dụng (RECRUITMENT)
        String recruitmentFormSchema = "[" +
                "{\"name\":\"job_title\",\"label\":\"Vị trí tuyển dụng\",\"type\":\"text\",\"required\":true}," +
                "{\"name\":\"quantity\",\"label\":\"Số lượng cần tuyển\",\"type\":\"number\",\"required\":true}," +
                "{\"name\":\"salary_min\",\"label\":\"Lương tối thiểu (VNĐ)\",\"type\":\"number\",\"required\":true}," +
                "{\"name\":\"salary_max\",\"label\":\"Lương tối đa (VNĐ)\",\"type\":\"number\",\"required\":true}," +
                "{\"name\":\"reason_type\",\"label\":\"Lý do tuyển dụng\",\"type\":\"radio\",\"required\":true,\"options\":[\"Tuyển mới mở rộng\",\"Tuyển thay thế nhân sự nghỉ\"]}," +
                "{\"name\":\"target_date\",\"label\":\"Hạn chót nhân sự đi làm\",\"type\":\"date\",\"required\":true}" +
                "]";

        RequestTypeEntity recruitmentType = RequestTypeEntity.builder()
                .code("RECRUITMENT")
                .name("Đề xuất tuyển dụng nhân sự")
                .formSchema(recruitmentFormSchema)
                .allowedRolesToCreate("DEPARTMENT_LEADER,HR_SPECIALIST,HR_MANAGER,DIRECTOR")
                .active(true)
                .build();

        RequestTypeEntity savedRecruitmentType = jpaRequestTypeRepository.save(recruitmentType);

        WorkflowEntity recruitmentWorkflow = WorkflowEntity.builder()
                .requestTypeId(savedRecruitmentType.getId())
                .name("Quy trình Đề xuất Tuyển dụng Nhân sự")
                .description("Quy trình phê duyệt tuyển nhân viên mới gồm 3 cấp duyệt tùy điều kiện định biên.")
                .active(true)
                .build();

        WorkflowEntity savedRecruitmentWorkflow = jpaWorkflowRepository.save(recruitmentWorkflow);

        WorkflowStepEntity recruitmentStep1 = WorkflowStepEntity.builder()
                .workflowId(savedRecruitmentWorkflow.getId())
                .stepOrder(1)
                .stepName("Thẩm định mô tả công việc (JD)")
                .approverRole(UserRole.HR_SPECIALIST)
                .build();

        WorkflowStepEntity recruitmentStep2 = WorkflowStepEntity.builder()
                .workflowId(savedRecruitmentWorkflow.getId())
                .stepOrder(2)
                .stepName("Duyệt định biên & Ngân sách lương")
                .approverRole(UserRole.HR_MANAGER)
                .build();

        WorkflowStepEntity recruitmentStep3 = WorkflowStepEntity.builder()
                .workflowId(savedRecruitmentWorkflow.getId())
                .stepOrder(3)
                .stepName("Giám đốc phê duyệt đặc cách")
                .approverRole(UserRole.DIRECTOR)
                .evaluationRule("is_over_headcount == true")
                .build();

        jpaWorkflowStepRepository.saveAll(List.of(recruitmentStep1, recruitmentStep2, recruitmentStep3));

        // 2. Đề xuất nghỉ phép (LEAVE_REQUEST)
        String leaveFormSchema = "[" +
                "{\"name\":\"leave_type\",\"label\":\"Loại nghỉ phép\",\"type\":\"select\",\"required\":true,\"options\":[\"Nghỉ phép năm\",\"Nghỉ việc riêng\",\"Nghỉ ốm\"]}," +
                "{\"name\":\"start_date\",\"label\":\"Từ ngày\",\"type\":\"date\",\"required\":true}," +
                "{\"name\":\"end_date\",\"label\":\"Đến ngày\",\"type\":\"date\",\"required\":true}," +
                "{\"name\":\"reason\",\"label\":\"Lý do nghỉ cụ thể\",\"type\":\"text\",\"required\":true}" +
                "]";

        RequestTypeEntity leaveType = RequestTypeEntity.builder()
                .code("LEAVE_REQUEST")
                .name("Đề xuất nghỉ phép năm")
                .formSchema(leaveFormSchema)
                .allowedRolesToCreate("EMPLOYEE,DEPARTMENT_LEADER,HR_SPECIALIST,HR_MANAGER,DIRECTOR")
                .active(true)
                .build();

        RequestTypeEntity savedLeaveType = jpaRequestTypeRepository.save(leaveType);

        WorkflowEntity leaveWorkflow = WorkflowEntity.builder()
                .requestTypeId(savedLeaveType.getId())
                .name("Quy trình Đề xuất Nghỉ phép")
                .description("Quy trình phê duyệt nghỉ phép gồm 2 cấp duyệt.")
                .active(true)
                .build();

        WorkflowEntity savedLeaveWorkflow = jpaWorkflowRepository.save(leaveWorkflow);

        WorkflowStepEntity leaveStep1 = WorkflowStepEntity.builder()
                .workflowId(savedLeaveWorkflow.getId())
                .stepOrder(1)
                .stepName("Trưởng phòng bộ phận phê duyệt")
                .approverRole(UserRole.DEPARTMENT_LEADER)
                .build();

        WorkflowStepEntity leaveStep2 = WorkflowStepEntity.builder()
                .workflowId(savedLeaveWorkflow.getId())
                .stepOrder(2)
                .stepName("Chuyên viên nhân sự xác nhận")
                .approverRole(UserRole.HR_SPECIALIST)
                .build();

        jpaWorkflowStepRepository.saveAll(List.of(leaveStep1, leaveStep2));
    }
}

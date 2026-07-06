package org.approval.application.user;

import lombok.RequiredArgsConstructor;
import org.approval.domain.repository.UserRepository;

@RequiredArgsConstructor
public class DeleteUserUseCase {

    private final UserRepository userRepository;

    public void execute(Long id) {
        try {
            userRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("Không thể xóa nhân sự này vì họ đang có lịch sử hoạt động (gửi/phê duyệt đề xuất) trên hệ thống!");
        }
    }
}

package org.approval.infrastructure.persistence.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.approval.domain.model.ApprovalAction;
import java.time.LocalDateTime;

@Entity
@Table(name = "request_approvals")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestApprovalEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "request_id", nullable = false)
    private Long requestId;

    @Column(name = "step_id", nullable = false)
    private Long stepId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ApprovalAction action; // Enum mapped to string

    @Column(length = 255)
    private String comment;

    @Column(name = "processed_at", nullable = false)
    private LocalDateTime processedAt;
}

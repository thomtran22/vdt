package org.approval.infrastructure.persistence.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.approval.domain.model.RequestStatus;

@Entity
@Table(name = "requests")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "request_type_id", nullable = false)
    private Long requestTypeId;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(name = "form_data", columnDefinition = "TEXT")
    private String formData;

    @Column(name = "current_step_id")
    private Long currentStepId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RequestStatus status; // Enum mapped to string
}

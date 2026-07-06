package org.approval.infrastructure.persistence.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "request_types")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestTypeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "form_schema", columnDefinition = "TEXT")
    private String formSchema;

    @Column(nullable = false)
    private boolean active;

    @Column(name = "allowed_roles_to_create", length = 255)
    private String allowedRolesToCreate;
}

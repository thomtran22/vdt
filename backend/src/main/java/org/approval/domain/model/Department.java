package org.approval.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Department {
    private Long id;
    private String name;
    private Long parentId; // Mã phng ban cấp trên
    private String code; // Mã viết tắt của phòng ban
    private Integer headcountLimit; //Số lượng nhận viên tối đa
}

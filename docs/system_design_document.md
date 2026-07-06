# TÀI LIỆU THIẾT KẾ HỆ THỐNG CHI TIẾT (SYSTEM DESIGN DOCUMENT)
## HỆ THỐNG PHÊ DUYỆT NỘI BỘ V-OFFICE

> [!NOTE]
> Tài liệu này mô tả chi tiết kiến trúc giải pháp, thiết kế dữ liệu, thiết kế API và kiến trúc phân rã thành phần hệ thống V-Office.

---

## 1. KIẾN TRÚC GIẢI PHÁP (ARCHITECTURE PATTERN)

Hệ thống áp dụng mô hình kiến trúc **Clean Architecture** kết hợp phân tầng **Domain-Driven Design (DDD)** ở tầng Backend, tách biệt độc lập giữa tầng nghiệp vụ cốt lõi và tầng triển khai công nghệ.

```
       +---------------------------------------------+
       |          Tầng Presentation (REST)           |
       |  Nhận HTTP Request, validate tham số sơ bộ  |
       +----------------------o----------------------+
                              |
                              v
       +----------------------o----------------------+
       |           Tầng Application (UseCase)        |
       |  Thực thi luồng logic nghiệp vụ đơn lẻ     |
       +----------------------o----------------------+
                              |
                              v
       +----------------------o----------------------+
       |             Tầng Domain (Core)              |
       |  Thực thể nghiệp vụ (Entities), Interfaces  |
       +----------------------o----------------------+
                              |
                              v
       +----------------------o----------------------+
       |        Tầng Infrastructure (JPA, Security)  |
       |  Giao tiếp CSDL MySQL, JWT Filter, BCrypt   |
       +---------------------------------------------+
```

---

## 2. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE DESIGN)

Hệ thống sử dụng cơ sở dữ liệu quan hệ **MySQL** để quản lý các liên kết phòng ban, nhân sự, quy trình phê duyệt và phiếu đề xuất.

```mermaid
erDiagram
    DEPARTMENTS {
        bigint id PK
        varchar name "Tên phòng ban"
        varchar code "Mã phòng ban (Unique)"
        integer headcount_limit "Định biên nhân sự tối đa"
        bigint parent_id FK "Phòng ban cha (Self-reference)"
    }
    USERS {
        bigint id PK
        varchar username "Tên đăng nhập (Unique)"
        varchar password_hash "Mật khẩu mã hóa BCrypt"
        varchar email "Địa chỉ Email"
        varchar full_name "Họ và tên đầy đủ"
        varchar role "Vai trò hệ thống (ADMIN, EMPLOYEE...)"
        bigint department_id FK "Phòng ban trực thuộc"
    }
    REQUEST_TYPES {
        bigint id PK
        varchar code "Mã loại đơn (RECRUITMENT, LEAVE_REQUEST)"
        varchar name "Tên loại đơn đề xuất"
        text form_schema "JSON Schema cấu trúc biểu mẫu động"
        varchar allowed_roles_to_create "Các vai trò được phép tạo đơn"
        boolean active "Trạng thái hoạt động"
    }
    WORKFLOWS {
        bigint id PK
        bigint request_type_id FK "Liên kết loại đơn"
        varchar name "Tên mẫu quy trình"
        varchar description "Mô tả mẫu quy trình"
        boolean active "Trạng thái hoạt động"
    }
    WORKFLOW_STEPS {
        bigint id PK
        bigint workflow_id FK "Liên kết quy trình"
        integer step_order "Thứ tự bước duyệt (1, 2, 3...)"
        varchar step_name "Tên bước duyệt"
        varchar approver_role "Vai trò người phê duyệt bước này"
        varchar evaluation_rule "Quy tắc rẽ nhánh (is_over_headcount == true)"
    }
    REQUESTS {
        bigint id PK
        bigint user_id FK "Người tạo đơn"
        bigint request_type_id FK "Kiểu loại đơn"
        varchar title "Tiêu đề phiếu đề xuất"
        text form_data "JSON chứa dữ liệu nhập và danh sách người duyệt"
        bigint current_step_id FK "Bước duyệt hiện tại"
        varchar status "Trạng thái đơn (PENDING, APPROVED...)"
    }
    REQUEST_APPROVALS {
        bigint id PK
        bigint request_id FK "Liên kết phiếu đề xuất"
        bigint step_id FK "Liên kết bước duyệt"
        bigint user_id FK "Người xử lý duyệt"
        varchar action "Hành động (APPROVED, REJECTED, RETURNED)"
        text comment "Ý kiến phê duyệt"
        timestamp processed_at "Thời gian xử lý"
    }
    ATTACHMENTS {
        bigint id PK
        bigint request_id FK "Liên kết phiếu đề xuất"
        varchar file_name "Tên file gốc"
        varchar file_path "Đường dẫn file vật lý trên đĩa"
        bigint file_size "Dung lượng file"
        varchar content_type "Định dạng file (pdf, docx...)"
        timestamp uploaded_at "Thời gian tải lên"
    }

    DEPARTMENTS ||--o{ USERS : "chứa"
    DEPARTMENTS ||--o{ DEPARTMENTS : "phân cấp"
    REQUEST_TYPES ||--o{ WORKFLOWS : "áp dụng"
    WORKFLOWS ||--o{ WORKFLOW_STEPS : "gồm các bước"
    USERS ||--o{ REQUESTS : "tạo"
    REQUESTS ||--o{ REQUEST_APPROVALS : "timeline duyệt"
    REQUESTS ||--o{ ATTACHMENTS : "đính kèm"
```

---

## 3. THIẾT KẾ CÁC ENDPOINT API CỐT LÕI (RESTFUL APIS)

### 3.1 Bộ máy Xác thực & Tài khoản
*   `POST /api/auth/tokens`: Đăng nhập hệ thống, sinh mã JWT Token.
*   `GET /api/auth/profile`: Lấy thông tin cá nhân của tài khoản đang đăng nhập kèm phòng ban và vai trò.
*   `POST /api/users`: Tạo mới tài khoản nhân sự (Chỉ Admin).
*   `GET /api/users`: Lấy danh sách tài khoản đang hoạt động (Hỗ trợ lọc tìm kiếm).
*   `DELETE /api/users/{id}`: Xóa tài khoản nhân sự (Chỉ Admin).

### 3.2 Bộ máy Phòng ban & Quy trình
*   `GET /api/departments`: Tải cây danh sách cơ cấu tổ chức và định biên thực tế.
*   `POST /api/departments`: Tạo phòng ban mới, hỗ trợ chọn phòng ban cha (Chỉ Admin).
*   `DELETE /api/departments/{id}`: Xóa phòng ban an toàn (Chỉ Admin).
*   `PUT /api/request-types/{id}/permissions`: Cập nhật cấu hình phân quyền vai trò tạo đơn động (Chỉ Admin).
*   `GET /api/workflows?requestTypeId={id}`: Lấy danh sách mẫu quy trình phê duyệt của loại đơn.
*   `POST /api/workflows` & `DELETE /api/workflows/{id}`: CRUD quy trình phê duyệt (Chỉ Admin).
*   `POST /api/workflows/{id}/steps` & `DELETE /api/workflows/steps/{stepId}`: Cấu hình bước duyệt trên timeline (Chỉ Admin).

### 3.3 Bộ máy Phiếu Đề xuất & Ký duyệt
*   `POST /api/requests` (Multipart Form-Data): Tạo và gửi phiếu đề xuất kèm file đính kèm.
*   `GET /api/requests?filter={mine|pending|processed}`: Tải danh sách đơn theo bộ lọc (Đơn tôi tạo / Đơn chờ tôi duyệt / Đơn tôi đã duyệt).
*   `GET /api/requests/{id}`: Lấy chi tiết nội dung đơn, timeline lịch sử phê duyệt và trạng thái.
*   `POST /api/requests/{id}/decisions`: Gửi quyết định phê duyệt (Duyệt/Từ chối/Trả lại) kèm ý kiến.
*   `GET /api/requests/{id}/attachments/{attachmentId}`: Tải hoặc đọc trực tuyến file đính kèm (PDF/Ảnh) trên trình duyệt.

---

## 4. KIẾN TRÚC FRONTEND & LƯU CHUYỂN DỮ LIỆU (DATA FLOW)

### Sơ đồ luồng lưu chuyển dữ liệu Đơn đề xuất (Data Flow Diagram):
```
[User tạo đơn] ──(1) Gửi FormData + File ──> [Axios Client] 
                                                    │
                                             (2) Chèn JWT Token
                                                    │
                                                    ▼
[Tomcat Web Server] ──(3) JwtAuthFilter (Xác thực) ──> [RequestController]
                                                               │
                                                       (4) Gọi UseCase tương ứng
                                                               │
                                                               ▼
[Database Server] <──(6) Hibernate/JPA (Lưu) <── [Application Layer / Service]
                                                               │
                                                        (5) Kiểm tra định biên
```
*   **Axios Interceptor**: Đóng vai trò lớp bảo vệ ở Frontend, tự động đính kèm Token xác thực vào Header của mọi API.
*   **React Router Guard**: Component `ProtectedRoute` chặn và chuyển hướng người dùng chưa đăng nhập về trang `/login` trước khi render component giao diện chính.

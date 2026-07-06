# V-OFFICE
Tài liệu này cung cấp hướng dẫn kỹ thuật, xây dựng, kiến trúc phần mềm và các quy tắc phát triển trong kho lưu trữ mã nguồn của hệ thống **V-Office**.


## 1. TỔNG QUAN DỰ ÁN

*   **Tên hệ thống**: V-Office - Hệ thống phê duyệt nội bộ
*   **Nhiệm vụ**: Số hóa quy trình biểu mẫu thủ công (Đơn nghỉ phép, đề xuất tuyển dụng,...) sang quy trình duyệt.
*   **Cấu trúc**: 
    *   `/backend`: Mã nguồn phía máy chủ chạy trên nền Java & Spring Boot.
    *   `/frontend`: Mã nguồn giao diện người dùng chạy trên nền ReactJS & Vite.

## 2. HƯỚNG DẪN BUILD & CHẠY DỰ ÁN

Tất cả các lệnh được thực thi độc lập tại từng thư mục phân hệ của dự án.

### 2.1 Backend (Spring Boot Java)
Di chuyển vào thư mục [backend] và thực hiện các lệnh:
```bash
# Biên dịch lớp Java và kiểm tra cú pháp
./gradlew compileJava

# Khởi chạy máy chủ Backend ở chế độ phát triển (Cổng chạy: 8081)
./gradlew bootRun
```
*   **Lưu ý CSDL**: Backend kết nối cơ sở dữ liệu **MySQL** (Cổng: `3307`, Database: `approval_db`) thông qua cổng JDBC. Cần đảm bảo MySQL đang chạy trước khi kích hoạt `bootRun`.

### 2.2 Frontend (ReactJS + Vite)
Di chuyển vào thư mục [frontend]và thực hiện các lệnh:
```bash
# Cài đặt toàn bộ dependencies thư viện
npm install

# Khởi chạy Web Server cục bộ (Cổng mặc định: 5173, tự động proxy các yêu cầu /api tới :8081)
npm run dev

# Đóng gói sản phẩm tối ưu tài nguyên (Production build)
npm run build
```

### 2.3 Đóng gói và chạy toàn bộ bằng Docker Compose (Khuyên dùng cho Production)
Di chuyển vào thư mục [docker](file:///d:/Viettel/docker) và chạy lệnh:
```bash
# Khởi tạo và chạy ngầm toàn bộ 4 dịch vụ (MySQL, Backend, Frontend, Adminer)
docker compose up -d --build
```
*   **Địa chỉ truy cập**:
    *   Giao diện người dùng (Frontend): `http://localhost` (Cổng 80)
    *   Cổng API (Backend): `http://localhost:8081`
    *   Giao diện quản lý CSDL (Adminer): `http://localhost:8080`
*   **Persisted Volume**: Dữ liệu DB được lưu ở volume `mysql_data`, các tài liệu tải lên được lưu ở volume `uploads_data`.

---

## 3. CÔNG NGHỆ SỬ DỤNG

| Phân tầng | Công nghệ & Thư viện lựa chọn | Chi tiết phiên bản |
| :--- | :--- | :--- |
| **Backend Language** | Java | Java 17 |
| **Backend Framework** | Spring Boot | Spring Boot 4.1.0 (Spring Framework 6) |
| **ORM / JPA** | Spring Data JPA (Hibernate) | Quản lý thực thể và truy vấn CSDL |
| **Database** | MySQL | MySQL 8.x (Connector J) |
| **Bảo mật Backend** | Spring Security + JJWT | JWT token (jjwt-api:0.11.5) |
| **Frontend Framework** | React | React 19.2.7 + React DOM 19.2.7 |
| **Frontend Router** | React Router | React Router DOM 7.18.1 |
| **Frontend Style** | Tailwind CSS + Lucide Icons | Tailwind CSS v3.4.19 + Lucide React |
| **HTTP Client** | Axios | Axios 1.18.1 (có cấu hình Request Interceptor) |
| **Build Tools** | Gradle & npm | Quản lý dự án độc lập |

---

## 4. KIẾN TRÚC PHẦN MỀM

### 4.1 Backend: Clean Architecture & Domain-Driven Design (DDD)
Backend tuân thủ nghiêm ngặt mô hình phân rã 4 lớp dọc theo các nhóm nghiệp vụ (`user`, `department`, `workflow`, `requesttype`, `request`):

```
org.approval/
├── presentation/      # REST API Controllers (Mỏng, map payload Request sang DTO và phản hồi)
│   └── controller/    # AuthController, UserController, DepartmentController, RequestController...
├── application/       # Use Cases (Chứa đựng toàn bộ logic nghiệp vụ đơn lẻ, giữ ranh giới @Transactional)
│   ├── user/          # CreateUserUseCase, GetActiveUsersUseCase, LoginUseCase...
│   ├── department/    # GetDepartmentsUseCase, CreateDepartmentUseCase, DeleteDepartmentUseCase...
│   ├── workflow/      # GetWorkflowsUseCase, CreateWorkflowUseCase, CreateWorkflowStepUseCase...
│   ├── requesttype/   # GetRequestTypesUseCase, UpdateRequestTypePermissionsUseCase...
│   └── request/       # CreateRequestUseCase, GetRequestDetailUseCase, ProcessDecisionUseCase...
├── domain/            # Domain Core (Khách quan, không phụ thuộc vào framework bên ngoài)
│   ├── model/         # User, Department, Request, Workflow, RequestApproval (POJO nguyên bản)
│   └── repository/    # Cổng giao tiếp Repository (Interfaces định nghĩa hợp đồng)
└── infrastructure/    # Lớp kết nối vật lý và công nghệ (Security, JPA Database)
    ├── persistence/   # JpaRepositories, PersistenceMapper, Entity (Lưu trữ MySQL thực tế)
    └── security/      # JwtAuthenticationFilter, SecurityConfig, JwtTokenProvider
```

**Quy tắc Backend cốt lõi:**
Tầng trong không phụ thuộc tầng ngoài
### 4.2 Frontend: Component-Based & Modular Architecture
Mã nguồn ReactJS Frontend được tổ chức theo cơ chế module hóa để loại bỏ tệp đơn dài dòng:

```
frontend/src/
├── components/        # Các UI Component phụ trợ được tách nhỏ độc lập
│   ├── DepartmentForm.jsx   # Biểu mẫu tạo phòng ban của Admin
│   ├── OrgTree.jsx          # Vẽ sơ đồ cây phòng ban dạng đệ quy đa cấp
│   ├── UserForm.jsx         # Biểu mẫu tạo tài khoản (có chặn Autofill)
│   ├── UsersListTable.jsx   # Bảng danh sách nhân sự (độ rộng cột table-fixed cố định)
│   ├── WorkflowPermissions.jsx   # Checkbox phân quyền khởi tạo đơn động
│   ├── WorkflowTemplatesList.jsx # Quản lý mẫu quy trình
│   ├── WorkflowStepsConfig.jsx   # Cấu hình bước duyệt trên timeline đứng
│   ├── RequestFormFields.jsx     # Ô nhập thông tin chi tiết và đính kèm file tạo đơn
│   ├── WorkflowAssignment.jsx    # Gán người duyệt đích danh cho từng cấp duyệt
│   └── RequestPreviewModal.jsx   # Popup xem trước hồ sơ trước khi gửi
├── context/           # AuthContext (Quản lý State tài khoản đăng nhập toàn hệ thống)
├── services/          # api.js (Axios Interceptor tự động chèn header Bearer JWT token)
├── pages/             # Các Page Components chính của Router
│   ├── Login.jsx      # Màn hình đăng nhập tối giản
│   ├── Dashboard.jsx  # Trang chủ thống kê 3 nhóm thẻ & Sidebar phân quyền
│   ├── OrgChart.jsx   # Màn hình Quản trị đơn vị (điều hướng đệ quy)
│   ├── UsersManagement.jsx # Màn hình Quản lý nhân sự
│   ├── WorkflowConfig.jsx  # Màn hình Cấu hình quy trình phê duyệt
│   ├── CreateRequest.jsx   # Màn hình Tạo đề xuất mới
│   ├── MyRequests.jsx      # Màn hình Đề xuất đã tạo
│   ├── PendingApprovals.jsx # Màn hình Đề xuất đến (Tab Chờ xử lý / Đã xử lý)
│   └── RequestDetail.jsx   # Chi tiết đề xuất & Xử lý duyệt (có Stream xem file)
└── App.jsx            # Quản lý định tuyến và bảo vệ Route thông qua ProtectedRoute
```
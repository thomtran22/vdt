# Nhật ký & Trạng thái Dự án: Hệ thống Phê duyệt Nội bộ

Tài liệu này ghi lại chi tiết các phase, trạng thái hiện tại và toàn bộ kế hoạch triển khai cho các bước tiếp theo của dự án để bạn có thể theo dõi và thực hiện bất cứ lúc nào.

---

## 1. Tổng quan Dự án
*   **Tên dự án**: Hệ thống quản lý quy trình phê duyệt nội bộ (Internal Approval Workflow).
*   **Quy trình trọng tâm tiên phong**: **Đề xuất Tuyển dụng Nhân sự (Recruitment Request)**.
*   **Công nghệ sử dụng**:
    *   **Backend**: Java 17, Spring Boot 3.2.x, Gradle, Clean Architecture.
    *   **Database**: MySQL 8.0 (chạy trong Docker Container).
    *   **Frontend**: ReactJS (Vite + TypeScript + Tailwind CSS).

---

## 2. Trạng thái Hiện tại (Đã Hoàn Thành)

### 2.1. Thiết lập Môi trường & Database (Phase 1 & Phase 3)
*   **Docker Compose**: Đã cấu hình và chạy thành công dịch vụ MySQL và Adminer quản lý DB.
    *   MySQL chạy trên cổng **`3307`** (để tránh trùng cổng 3306 của máy local).
    *   Adminer chạy trên cổng **`8080`** (truy cập qua trình duyệt: `http://localhost:8080`).
*   **Cấu hình Spring Boot**: Đã cấu hình file `application.yml` kết nối tới MySQL Docker, tự động tạo bảng (Hibernate update DDL) và cổng chạy của Spring Boot là **`8081`** (tránh trùng cổng 8080 của Adminer).
*   **Tự động tạo bảng & Nạp dữ liệu mẫu**: Đã chạy thử thành công, MySQL tự động tạo đủ 8 bảng nghiệp vụ. Lớp `DatabaseSeeder` đã nạp thành công các tài khoản mẫu (`admin`, `staff_it`, `leader_it`, `recruiter_hr`, `manager_hr`, `director`) cùng quy trình tuyển dụng 3 bước.

### 2.2. Lớp Nghiệp vụ cốt lõi - Domain Layer (Phase 2)
*   Nằm tại package: `org.approval.domain`
*   Đã viết 8 thực thể nghiệp vụ thuần Java (Domain Models) trong `domain.model` và các cổng giao tiếp DB (Repository Ports) trong `domain.repository`.

### 2.3. Lớp Hạ tầng cơ sở dữ liệu - Infrastructure Persistence (Phase 3)
*   Nằm tại package: `org.approval.infrastructure.persistence` & `org.approval.infrastructure.repository`
*   Đã viết các JPA Entity map với bảng MySQL, Spring Data JpaRepository truy vấn dữ liệu, Mapper chuyển đổi thực thể và các Adapter thực hiện cổng DB của lớp Domain.

---

## 3. Hướng dẫn khởi động nhanh (Khi mở máy lên)

### Bước 1: Khởi động Database MySQL qua Docker
Mở Terminal (ngay trên IntelliJ hoặc Git Bash) và di chuyển vào thư mục chứa Docker:
```bash
cd d:/Viettel/docker
docker compose up -d
```

### Bước 2: Truy cập Giao diện Web quản lý Database (Adminer)
Mở trình duyệt truy cập: **`http://localhost:8080`**
*   **System**: `MySQL`
*   **Server**: `db` *(Lưu ý: nhập đúng chữ 'db' vì chạy trong mạng ảo Docker)*
*   **Username**: `approval_user`
*   **Password**: `approval_password`
*   **Database**: `approval_db`

### Bước 3: Chạy Backend Spring Boot
Mở file `org.approval.SystemApplication.java` trong IntelliJ và click nút **Run** (Play xanh). Cổng chạy API là `http://localhost:8081/api`.

---

## 4. Kế hoạch triển khai Chi tiết cho các Phase tiếp theo

Dưới đây là lộ trình chi tiết và danh sách file cần tạo/chỉnh sửa cho từng chặng tiếp theo của dự án để hoàn thiện hệ thống:

### 4.1. Phase 4: Security & Authentication (Bảo mật & Đăng nhập JWT)
Mục tiêu là bảo vệ các API không cho phép truy cập trái phép, chỉ cho phép user đã đăng nhập lấy Token JWT thực hiện yêu cầu.
*   **Bước 1: Tạo JWT Utility (`JwtTokenProvider.java`)**:
    *   *Nhiệm vụ*: Viết class chứa các hàm sinh token sau khi user đăng nhập đúng, giải mã token để lấy `username` và kiểm tra token hết hạn chưa.
    *   *Thư mục*: `infrastructure.security`
*   **Bước 2: Viết JWT Filter (`JwtAuthenticationFilter.java`)**:
    *   *Nhiệm vụ*: Bộ lọc chặn mọi request gửi lên, kiểm tra header xem có chứa `Authorization: Bearer <Token>` không, nếu có thì giải mã và cấp quyền truy cập.
    *   *Thư mục*: `infrastructure.security`
*   **Bước 3: Cấu hình Spring Security (`SecurityConfig.java`)**:
    *   *Nhiệm vụ*: Cấu hình cho phép API `/api/auth/login` truy cập tự do, các API còn lại đều phải xác thực qua JWT Filter. Cấu hình mã hóa mật khẩu `BCryptPasswordEncoder` bean.
    *   *Thư mục*: `infrastructure.security`
*   **Bước 4: Tạo DTO cho Đăng nhập (`LoginRequest.java`, `AuthResponse.java`)**:
    *   *Thư mục*: `application.dto`
*   **Bước 5: Viết Use Case Đăng nhập và Auth Controller**:
    *   *Nhiệm vụ*: Viết nghiệp vụ kiểm tra password và API `/api/auth/login` để trả về Token JWT và thông tin User hiện tại `/api/auth/me`.
    *   *Thư mục*: `application.usecase` và `presentation.controller`

### 4.2. Phase 5: Workflow Engine & API Đề xuất (Logic duyệt tự động)
Mục tiêu là xây dựng bộ máy xử lý quy trình duyệt tự động của dự án.
*   **Bước 1: Viết Use Case Tạo Yêu Cầu (`CreateRequestUseCase.java`)**:
    *   *Nhiệm vụ*: Tiếp nhận form dữ liệu tuyển dụng và file JD. Kiểm tra định biên nhân sự của phòng ban (`current_employees + quantity <= limit`). Tự động xác định bước duyệt đầu tiên của quy trình và lưu phiếu với trạng thái `PENDING`.
    *   *Thư mục*: `application.usecase`
*   **Bước 2: Viết Use Case Phê Duyệt / Từ Chối (`ProcessApprovalUseCase.java`)**:
    *   *Nhiệm vụ*: Người duyệt nhấn Duyệt hoặc Từ chối:
        *   *Nếu Duyệt*: Tìm bước tiếp theo của quy trình. Đánh giá điều kiện rẽ nhánh (nếu có `evaluation_rule` dạng `is_over_headcount == true`, kiểm tra xem phiếu có vượt định biên không để quyết định nhảy bước). Nếu hết bước duyệt, chuyển trạng thái phiếu sang `APPROVED`.
        *   *Nếu Từ chối*: Dừng quy trình lập tức, chuyển trạng thái sang `REJECTED`.
    *   *Thư mục*: `application.usecase`
*   **Bước 3: Viết REST Controllers kết nối API**:
    *   Tạo `/api/requests` (POST gửi đơn, GET danh sách đơn của tôi, GET đơn chờ duyệt).
    *   Tạo `/api/requests/{id}/approve` và `/api/requests/{id}/reject`.
    *   Tạo `/api/departments` (Lấy danh sách phòng ban để vẽ Org Chart).
    *   *Thư mục*: `presentation.controller`

### 4.3. Phase 6: Frontend Development (Giao diện ReactJS)
Khởi tạo và xây dựng giao diện tương tác người dùng trên ReactJS.
*   **Bước 1: Khởi tạo và thiết lập ReactJS**:
    *   Chạy lệnh khởi tạo React + Vite + TypeScript.
    *   Cấu hình Tailwind CSS cho giao diện.
    *   Thiết lập Axios Client kết nối với Backend Spring Boot (cấu hình Base URL: `http://localhost:8081/api`).
*   **Bước 2: Xây dựng Auth Context & Trang Đăng nhập**:
    *   Tạo `AuthContext` để lưu Token JWT vào LocalStorage.
    *   Thiết kế giao diện Đăng nhập sang trọng, có hiển thị logo công ty và form nhập tài khoản.
*   **Bước 3: Thiết kế Layout Dashboard & Sidebar**:
    *   Tạo Menu điều hướng: Dashboard, Gửi yêu cầu, Hộp thư duyệt, Quản lý quy trình (Admin).
*   **Bước 4: Thiết kế màn hình Nhân viên - Gửi yêu cầu tuyển dụng**:
    *   Đọc cấu hình JSON từ Backend để tự động vẽ các trường thông tin.
    *   Tích hợp upload file JD và hiển thị Widget cảnh báo Định biên thời gian thực (Headcount Widget).
*   **Bước 5: Thiết kế màn hình Phê duyệt (Approval Inbox)**:
    *   Danh sách các yêu cầu đang chờ duyệt.
    *   Xem chi tiết yêu cầu, tích hợp **Khung xem trước file JD PDF trực tuyến (PDF Preview)**.
    *   Nút Duyệt, Từ chối, Yêu cầu sửa đổi kèm ô nhập ý kiến phê duyệt.

### 4.4. Phase 7: Báo cáo & Thống kê trực quan
*   **Bước 1: API thống kê (Backend)**:
    *   Viết API thống kê số lượng đơn theo trạng thái (Pending, Approved, Rejected) và thời gian xử lý trung bình.
*   **Bước 2: Biểu đồ Dashboard (Frontend)**:
    *   Sử dụng thư viện Chart.js hoặc Recharts để vẽ biểu đồ so sánh: Định biên nhân sự tối đa vs. Nhân sự thực tế của từng phòng ban.
    *   Biểu đồ hình tròn phân tích trạng thái phê duyệt của các đề xuất.

### 4.5. Phase 8: Đóng gói Docker Production & Viết tài liệu
*   **Bước 1: Đóng gói Docker**:
    *   Viết `Dockerfile` cho backend (Spring Boot build sang jar).
    *   Viết `Dockerfile` cho frontend (React build sang file tĩnh chạy trên Nginx).
    *   Cấu hình file `docker-compose.yml` ở thư mục gốc để khởi chạy đồng thời cả 3 dịch vụ (MySQL + Backend + Frontend) chỉ bằng 1 lệnh duy nhất.
*   **Bước 2: Viết tài liệu**:
    *   **Tài liệu Thiết kế Hệ thống**: Sơ đồ các bảng dữ liệu (ERD), sơ đồ tuần tự (Sequence Diagram) luồng phê duyệt, đặc tả REST API.
    *   **Tài liệu Profile Hệ thống**: Hướng dẫn cài đặt, cấu hình, chạy Docker và thông tin các tài khoản mẫu để Hội đồng chấm điểm.

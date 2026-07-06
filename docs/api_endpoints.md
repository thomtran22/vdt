# Tài liệu Đặc tả REST API: Hệ thống Phê duyệt Nội bộ

Tài liệu này đặc tả chi tiết danh sách các Endpoint API của hệ thống Backend. Tất cả các URI được thiết kế tuân thủ nghiêm ngặt chuẩn **RESTful** (không sử dụng động từ trong URI) và sử dụng phương thức HTTP để mô tả hành động.

---

## 1. Cơ sở Kết nối (Base Configurations)
*   **Địa chỉ Base URL**: `http://localhost:8081/api`
*   **Định dạng dữ liệu**: `application/json` (trừ API upload file sử dụng `multipart/form-data`)
*   **Cơ chế bảo mật**: Sử dụng **JWT (JSON Web Token)** đính kèm tại Header:
    `Authorization: Bearer <mã_token>`

---

## 2. Danh sách các Endpoint API

### 2.1. Nhóm Xác thực & Thông tin cá nhân (Auth)

#### 1. Đăng nhập hệ thống (Yêu cầu cấp mã Token)
*   **HTTP Method**: `POST`
*   **URI**: `/auth/tokens`
*   **Mô tả**: Xác thực tài khoản nhân sự và cấp JWT Token sử dụng cho các request sau.
*   **Tham số đầu vào (JSON Body)**:
    ```json
    {
      "username": "leader_it",
      "password": "password123"
    }
    ```
*   **Dữ liệu trả về (JSON)**:
    ```json
    {
      "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
      "tokenType": "Bearer",
      "userId": 3,
      "username": "leader_it",
      "fullName": "Trần Văn Trưởng Phòng - IT",
      "role": "DEPARTMENT_LEADER"
    }
    ```

#### 2. Lấy thông tin tài khoản đăng nhập (Profile)
*   **HTTP Method**: `GET`
*   **URI**: `/auth/profile`
*   **Mô tả**: Lấy thông tin chi tiết của người đang đăng nhập từ token để vẽ Sidebar điều hướng và phân quyền ở Client.
*   **Dữ liệu trả về (JSON)**:
    ```json
    {
      "id": 3,
      "username": "leader_it",
      "email": "leader.it@company.com",
      "fullName": "Trần Văn Trưởng Phòng - IT",
      "departmentId": 1,
      "departmentName": "Phòng Công nghệ Thông tin",
      "role": "DEPARTMENT_LEADER",
      "isAdmin": false,
      "isLeader": true
    }
    ```

---

### 2.2. Nhóm Quản lý Nhân sự (Users)

#### 3. Tạo tài khoản nhân viên mới (Chỉ dành cho Admin)
*   **HTTP Method**: `POST`
*   **URI**: `/users`
*   **Mô tả**: Cho phép quản trị viên thêm tài khoản nhân viên mới vào cơ cấu công ty. Mật khẩu sẽ được tự động băm bảo mật.
*   **Tham số đầu vào (JSON Body)**:
    ```json
    {
      "username": "staff_it_new",
      "password": "password123",
      "email": "new.staff@company.com",
      "fullName": "Lê Văn Nhân Viên Mới",
      "role": "EMPLOYEE",
      "departmentId": 1
    }
    ```
*   **Dữ liệu trả về (JSON)**: Trả về thông tin user vừa tạo (ẩn mật khẩu).

#### 4. Lấy danh sách toàn bộ nhân viên hoạt động
*   **HTTP Method**: `GET`
*   **URI**: `/users`
*   **Mô tả**: Lấy danh sách nhân viên để người tạo phiếu chọn "Người bàn giao công việc" hoặc chọn "Chỉ định người duyệt cụ thể".

---

### 2.3. Nhóm Quản lý Phòng ban & Cây tổ chức (Departments)

#### 5. Lấy danh sách phòng ban vẽ cây sơ đồ tổ chức (Org Chart)
*   **HTTP Method**: `GET`
*   **URI**: `/departments`
*   **Mô tả**: Lấy toàn bộ các phòng ban. Mỗi phòng ban chứa ID cha (`parentId`) giúp giao diện vẽ mô hình cây phân cấp phòng ban của công ty.

#### 6. Thêm phòng ban mới vào cây tổ chức (Chỉ dành cho Admin)
*   **HTTP Method**: `POST`
*   **URI**: `/departments`
*   **Mô tả**: Tạo một nhánh phòng ban mới ở vị trí bất kỳ trên cây phân cấp.
*   **Tham số đầu vào (JSON Body)**:
    ```json
    {
      "name": "Tổ kiểm thử QA",
      "code": "QA",
      "headcountLimit": 5,
      "parentId": 1 // ID của phòng ban cha (ví dụ: Phòng IT)
    }
    ```

#### 7. Cập nhật nhánh phòng ban (Chỉ dành cho Admin)
*   **HTTP Method**: `PUT`
*   **URI**: `/departments/{id}`
*   **Mô tả**: Sửa tên, đổi hạn mức định biên nhân sự (`headcountLimit`) hoặc chuyển phòng ban sang nhánh cha khác (đổi `parentId`).

#### 8. Xóa một phòng ban (Chỉ dành cho Admin)
*   **HTTP Method**: `DELETE`
*   **URI**: `/departments/{id}`
*   **Mô tả**: Xóa phòng ban khỏi hệ thống.
*   **Ràng buộc bảo vệ**: Không cho phép xóa nếu phòng ban đang có nhân viên hoặc đang chứa các phòng ban con khác.

---

### 2.4. Nhóm cấu hình Quy trình & Biểu mẫu (Metadata)

#### 9. Lấy danh sách các loại đề xuất hoạt động
*   **HTTP Method**: `GET`
*   **URI**: `/request-types`
*   **Mô tả**: Lấy danh sách các loại phiếu (ví dụ: `RECRUITMENT`, `LEAVE`) để hiển thị menu lựa chọn tạo phiếu.

#### 10. Lấy cấu hình trường biểu mẫu (JSON Schema)
*   **HTTP Method**: `GET`
*   **URI**: `/request-types/{code}`
*   **Mô tả**: Trả về cấu trúc các trường thông tin biểu mẫu của loại yêu cầu tương ứng (ví dụ: tuyển dụng cần nhập Vị trí, Số lượng, Lương). ReactJS dùng schema này để vẽ form động.

#### 11. Xem trước mẫu quy trình duyệt & bước duyệt
*   **HTTP Method**: `GET`
*   **URI**: `/request-types/{code}/workflows`
*   **Mô tả**: Trả về cấu hình quy trình gồm các bước duyệt tương ứng. Giao diện dùng dữ liệu này để vẽ sơ đồ các bước và hiện dropdown cho người tạo đơn chọn đích danh người phê duyệt.

---

### 2.5. Nhóm gửi đề xuất & Phê duyệt (Requests & Workflow)

#### 12. Gửi phiếu đề xuất mới kèm tệp tin đính kèm
*   **HTTP Method**: `POST`
*   **URI**: `/requests`
*   **Content-Type**: `multipart/form-data`
*   **Tham số đầu vào**:
    *   `title` (String): Tiêu đề phiếu.
    *   `requestTypeCode` (String): Mã loại (ví dụ: `RECRUITMENT`).
    *   `formData` (String - JSON): Dữ liệu form nhập liệu.
    *   `stepAssignees` (String - JSON): Danh sách người duyệt chỉ định cho từng bước, ví dụ: `[{"stepId": 1, "userId": 4}, {"stepId": 2, "userId": 5}]`.
    *   `files` (MultipartFile[]): Danh sách tệp tin mô tả công việc (JD) đính kèm.

#### 13. Lấy danh sách phiếu đề xuất (Tích hợp bộ lọc & tìm kiếm)
*   **HTTP Method**: `GET`
*   **URI**: `/requests`
*   **Tham số lọc (Query Params)**:
    *   `filter`: `mine` (mặc định - xem phiếu tôi gửi) hoặc `pending` (xem danh sách phiếu đang đợi tôi duyệt).
    *   `status` (Tùy chọn): Lọc theo trạng thái (`PENDING`, `APPROVED`, `REJECTED`, `RETURNED`).
    *   `title` (Tùy chọn): Tìm kiếm tương đối theo tiêu đề phiếu.

#### 14. Xem chi tiết phiếu và timeline phê duyệt
*   **HTTP Method**: `GET`
*   **URI**: `/requests/{id}`
*   **Mô tả**: Lấy đầy đủ thông tin biểu mẫu của phiếu, danh sách file và mảng lịch sử timeline duyệt qua các cấp để hiển thị chi tiết cho người dùng.

#### 15. Thực hiện duyệt / Từ chối / Trả lại phiếu đề xuất
*   **HTTP Method**: `POST`
*   **URI**: `/requests/{id}/decisions`
*   **Mô tả**: Người duyệt gửi ý kiến phê duyệt cho bước hiện tại.
*   **Tham số đầu vào (JSON Body)**:
    ```json
    {
      "action": "APPROVED", // APPROVED, REJECTED, RETURNED
      "comment": "Đồng ý tuyển dụng 2 vị trí Java Developer"
    }
    ```
*   **Tính năng đi kèm**: Backend tự động kiểm tra định biên phòng ban và rẽ nhánh bước tiếp theo của quy trình hoặc duyệt hoàn tất đơn.

#### 16. Xem / Tải file mô tả công việc (JD) trực tuyến
*   **HTTP Method**: `GET`
*   **URI**: `/requests/{requestId}/attachments/{fileId}`
*   **Mô tả**: Trả về dữ liệu nhị phân của tệp tin. Cấu hình header `inline` giúp trình duyệt có thể hiển thị trực tiếp tài liệu PDF hoặc hình ảnh (JD Preview) mà không cần tải về máy.

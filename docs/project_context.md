# V-OFFICE PROJECT CONTEXT

> Hệ thống số hóa biểu mẫu và tự động hóa quy trình phê duyệt nội bộ doanh nghiệp.

## 1. MÔ TẢ HỆ THỐNG

V-Office là nền tảng quản trị nội bộ cho phép doanh nghiệp số hóa và xử lý tự động các quy trình ký duyệt giấy tờ hành chính như: *Nghỉ phép năm, Đề xuất tuyển dụng*. 

Khi người dùng gửi yêu cầu đề xuất, hệ thống sẽ tự động phân tích dữ liệu đầu vào và luân chuyển hồ sơ qua các cấp phê duyệt tương ứng dựa trên mẫu quy trình đã được thiết lập sẵn, đảm bảo tính minh bạch, nhanh chóng và loại bỏ hoàn toàn giấy tờ vật lý.

## 2. CÁC CHỨC NĂNG CHÍNH

### 2.1 Đăng nhập và Phân quyền Người dùng
*   **Phân quyền dựa trên Vai trò**:
    *   `ADMIN`: Quản trị hệ thống, quản lý cơ cấu tổ chức, nhân sự và quy trình.
    *   `EMPLOYEE`: Nhân viên thường chỉ được tạo đơn và theo dõi lịch sử đơn cá nhân.
    *   `DEPARTMENT_LEADER`: Trưởng bộ phận, duyệt cấp 1 các đơn của nhân viên và tạo các đề xuất của bộ phận.
    *   `HR_SPECIALIST`: Chuyên viên nhân sự, kiểm tra hồ sơ và định mức liên quan đến HR.
    *   `HR_MANAGER`: Trưởng phòng nhân sự, duyệt định biên và ngân sách lương.
    *   `DIRECTOR`: Giám đốc, cấp duyệt tối cao đối với các đề xuất vượt hạn mức hoặc đặc cách.

### 2.2 Quản lý Phòng ban và Cơ cấu Tổ chức
*   **Phân cấp đệ quy đa cấp**: Cấu trúc sơ đồ tổ chức phòng ban dạng cây thư mục đệ quy (Parent-Child) lồng nhau vô hạn cấp sử dụng khóa ngoại tự tham chiếu `parent_id`.
*   **Kiểm soát định biên**: Mỗi phòng ban được gán một giới hạn định biên tối đa `headcount_limit` để hệ thống làm căn cứ tự động rẽ nhánh quy trình duyệt.
*   **Quản trị của Admin**: Cho phép Admin tạo mới phòng ban cấp con, xóa phòng ban an toàn (chặn xóa nếu phòng ban đang chứa nhân viên hoặc có phòng con trực thuộc).

### 2.3 Quản lý Loại yêu cầu Phê duyệt
*   **Định nghĩa Loại đơn**: Cho phép cấu hình các loại đề xuất nghiệp vụ khác nhau (Ví dụ: `RECRUITMENT` - Tuyển dụng, `LEAVE_REQUEST` - Nghỉ phép).
*   **Phân quyền khởi tạo**: Cấu hình thuộc tính `allowedRolesToCreate` để chỉ định chính xác các nhóm vai trò người dùng nào được phép nhìn thấy và tự khởi tạo loại đơn tương ứng.

### 2.4 Quản lý Biểu mẫu Yêu cầu
*   **Trình dựng biểu mẫu động (JSON Schema)**: Cấu trúc biểu mẫu của từng loại đơn được lưu dưới dạng chuỗi JSON Schema trong cơ sở dữ liệu.
*   **Các kiểu trường nhập liệu**: Hỗ trợ đa dạng định dạng trường nhập bao gồm: `text` (văn bản tự do), `number` (số lượng/tiền tệ), `select` (dropdown chọn lựa), `radio` (chọn một), và `date` (ngày tháng).
*   **Tự động dựng giao diện**: Frontend đọc chuỗi JSON Schema để dựng form nhập liệu tương ứng trên màn hình người dùng thời gian thực.

### 2.5 Cấu hình Workflow Phê duyệt
*   **Quyền hạn độc quyền của Admin**: `ADMIN` là vai trò duy nhất trong toàn hệ thống được phép thiết lập, sửa đổi và quản lý các luồng quy trình phê duyệt. Các tài khoản người dùng thông thường hay lãnh đạo chỉ có nhiệm vụ thực thi theo cấu hình này.
*   **Mẫu quy trình**: Admin có quyền liên kết một hoặc nhiều mẫu quy trình khác nhau cho từng loại đề xuất nghiệp vụ.
*   **Cấu hình bước duyệt động (Workflow Steps)**: Đối với mỗi quy trình, Admin trực tiếp cấu hình danh sách các bước duyệt tuần tự:
    *   Thứ tự thực hiện bước (`step_order` tăng dần từ 1, 2, 3...).
    *   Đặt tên nhãn gợi nhớ cho bước (Ví dụ: "Trưởng phòng duyệt", "Thẩm định định biên").
    *   Chỉ định bắt buộc vai trò chịu trách nhiệm duyệt (`approver_role` như `HR_SPECIALIST`, `HR_MANAGER`).
    *   Thiết lập quy tắc rẽ nhánh tự động (`evaluation_rule` như `is_over_headcount == true`).
*   **Giao diện Timeline trực quan**: Admin thao tác trực tiếp trên giao diện kéo thả/nhập liệu để thêm bước mới hoặc xóa bước cũ trên trục Timeline đứng. Các thay đổi này ngay lập tức áp dụng cho các đề xuất khởi tạo mới sau đó.

### 2.6 Tạo, Duyệt, Từ chối và Xử lý Yêu cầu
*   **Khởi tạo đề xuất**: Người dùng nhập thông tin đơn và **chỉ định đích danh tài khoản nhân sự xử lý** cho từng bước tương ứng của quy trình (Dữ liệu lưu vào cấu trúc JSON `assignedApprovers`).
*   **Xử lý phê duyệt**: Người duyệt thực hiện đưa ra các quyết định:
    *   `APPROVED` (Phê duyệt): Đơn chuyển sang cấp duyệt tiếp theo hoặc hoàn tất thành công.
    *   `REJECTED` (Từ chối): Đơn lập tức kết thúc ở trạng thái Bị từ chối.
    *   `RETURNED` (Trả lại): Đơn trả về trạng thái Bản nháp để người tạo sửa đổi thông tin và gửi lại.
*   **Rẽ nhánh phê duyệt tự động**: Khi duyệt đơn tuyển dụng, hệ thống tự động kiểm tra số lượng định biên. Nếu việc tuyển dụng **không vượt quá định biên** phòng ban, hệ thống tự động bỏ qua bước duyệt đặc cách của Giám đốc và đưa đơn về trạng thái hoàn thành.

### 2.7 Quản lý File đính kèm
*   **Tải lên (Upload)**: Cho phép đính kèm tệp tin tài liệu mô tả (PDF, Docx, Hình ảnh...) dung lượng tối đa 10MB khi tạo đề xuất. Hệ thống lưu tệp vật lý trực tiếp trên đĩa cứng máy chủ Backend (thư mục cấu hình `./uploads`) và mã hóa tên tệp bằng timestamp để chống trùng lặp.
*   **Đọc trực tuyến (Stream)**: Cấu hình Header `Content-Disposition: inline` để trình duyệt người dùng mở và đọc file PDF/ảnh trực tuyến ngay trên tab mới mà không ép buộc phải tải xuống máy.

### 2.8 Dashboard và Báo cáo (Dashboard & Statistics)
*   **Thống kê Vai trò Admin**: Hiển thị báo cáo thống kê toàn bộ hoạt động đề xuất trên toàn hệ thống (Tổng đơn, Đơn đang chờ duyệt, Đơn đã hoàn tất).
*   **Thống kê Nhân sự thường**: Hiển thị báo cáo thống kê cá nhân (Đơn tôi đã tạo, Đơn chờ tôi duyệt, Đơn tôi đã duyệt).
*   **Hộp thư Đề xuất đến hai Tab**: Cho phép người duyệt quản lý và chuyển đổi linh hoạt công việc thông qua hai tab: **Chờ xử lý** (Hồ sơ cần ký ngay) và **Đã xử lý** (Lịch sử hồ sơ đã xử lý kèm thông tin trạng thái hiện tại).

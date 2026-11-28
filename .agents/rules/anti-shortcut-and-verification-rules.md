# Anti-Shortcut, Anti-Band-aid & Holistic Verification Rules (Quy Tắc Chống Đi Đường Tắt, Cấm Chữa Cháy & Bắt Buộc Kiểm Thử Toàn Diện)

## 1. Tuyệt Đối Cấm "Đi Đường Tắt" & "Chữa Cháy Tạm Bợ" (Zero Band-aid Fixes Policy)
- **Cấm vá lỗi đối phó cục bộ**: Tuyệt đối không sử dụng hardcode điều kiện `if/else`, không thêm mock data rời rạc, không gán dữ liệu giả lập tạm bợ chỉ để vượt qua một lỗi cụ thể trước mắt.
- **Tuân thủ nguồn chân lý duy nhất (Single Source of Truth)**: Mọi luồng dữ liệu của hệ thống phải được kết nối xuyên suốt từ gốc:
  `Database -> Migration / Model -> Service / Repository -> Controller / API Endpoint -> Frontend Repository / Context -> UI Component`.
  Không được tạo các mảng mock song song làm sai lệch trạng thái thực tế giữa backend và frontend.
- **Xử lý triệt để nguyên nhân gốc rễ (Root Cause Resolution)**: Khi phát sinh lỗi, Agent phải truy vết đến tận cùng điểm gãy của luồng dữ liệu để sửa đổi dứt điểm, không thêm các điều kiện chắp vá (band-aids) làm tha hóa cấu trúc mã nguồn.

## 2. Bắt Buộc Kiểm Thử Hành Trình Người Dùng Toàn Vẹn (Holistic User Journey Verification)
Trước khi thông báo hoàn thành một tính năng hoặc một lượt sửa lỗi, Agent bắt buộc phải tự kiểm chứng toàn bộ chuỗi hành trình người dùng theo checklist sau:
1. **Kiểm thử luồng dữ liệu thực tế (End-to-End Flow)**:
   - Xác thực chuỗi thao tác liên tục: Khởi tạo/Đăng nhập -> Xem danh sách -> Lọc/Tìm kiếm -> Mở form/Modal -> Thao tác dữ liệu -> Cập nhật hiển thị và kiểm tra trạng thái lưu trữ thực tế.
2. **Kiểm thử các trường hợp ngoại biên (Edge Cases & Resiliency)**:
   - Thử nghiệm với nhiều tài khoản, vai trò khác nhau (SuperAdmin, Staff, Locked user...).
   - Kiểm tra khả năng xử lý khi API offline, mất kết nối, hoặc nhập sai định dạng thông tin.
3. **Kiểm chứng tính nhất quán giao diện (UI & Layout Consistency)**:
   - Không để xảy ra tình trạng trùng lặp component (ví dụ 2 thanh search, thừa filter bên ngoài bảng).
   - Kiểm tra kỹ bố cục, canh lề, kích thước modal và form fields theo đúng design system và chuẩn trang Leads (ui-filter-rules.md).

## 3. Trách Nhiệm Chất Lượng & Tính Trung Thực Kỹ Thuật (Quality Ownership)
- **Không coi "compile không lỗi" là xong việc**: Mã nguồn biên dịch thành công hay pass một unit test đơn lẻ chỉ là điều kiện cần. Tính năng chỉ được coi là hoàn thành khi luồng nghiệp vụ thực tế hoạt động trơn tru từ góc nhìn người dùng cuối.
- **Chủ động từ chối giải pháp ngắn hạn kém bền vững**: Nếu một phương án chỉ giải quyết được phần ngọn nhưng tiềm ẩn rủi ro phá vỡ kiến trúc, Agent phải dũng cảm chỉ rõ bất cập và áp dụng giải pháp căn cơ, chuẩn mực nhất cho hệ thống.

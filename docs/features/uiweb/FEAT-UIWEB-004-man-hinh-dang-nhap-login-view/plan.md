---
id: features-uiweb-feat-uiweb-004-man-hinh-dang-nhap-login-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-004", "TASK-UIWEB-04", "memofit-web", "system_configurations", "/api/v1/auth/login", "man", "hinh", "dang", "nhap", "login", "view"]
related_code: ["memofit-web/src/features/auth/LoginModal.tsx", "memofit-web/src/stores/authStore.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-004-man-hinh-dang-nhap-login-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-004"
  - target: "[[features/uiweb/FEAT-UIWEB-004-man-hinh-dang-nhap-login-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-004"
---

# Implementation Plan: [FEAT-UIWEB-004] - Man hinh Dang Nhap Login View

- **Mã tính năng**: `FEAT-UIWEB-004`
- **Task ID**: `TASK-UIWEB-04`
- **Mục tiêu tính năng**: Man hinh Dang Nhap Login View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ONB-01, BR-SYS-01
> - Chênh lệch với đặc tả: Không. Lưu ý: học viên đăng nhập lại mà chưa từng chọn mục tiêu sẽ không được hỏi lại (xem FEAT-UIWEB-006).
> - Sai lệch với code: Không có LoginView / LoginForm / AuthLayout; màn thật là `features/auth/LoginModal.tsx`. Không có ô "Ghi nhớ đăng nhập": token luôn lưu localStorage (authStore.ts:23,47-49). Không có route /roadmap (web không dùng router, RoadmapView đã bị xóa): đăng nhập xong vào tab `foundation` (gameStore.ts:44) và không mở khảo sát (App.tsx:79-82), trái kịch bản test-spec cũ "Onboarding hoặc Saga Map". Đã sửa đường dẫn file, route, kịch bản test-spec mục 5.2.
> - Điểm chờ chốt: OQ-01

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Form đăng nhập học viên: nhớ mật khẩu, liên kết Quên mật khẩu, nút Đăng nhập với loading indicator, bảo mật và thẩm mỹ cao cấp.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-004 Man hinh Dang Nhap Login View
- **Frontend Pattern**: Controlled Form Pattern, Auth State Integration, Accessible Form Controls
- **Lý do lựa chọn & Cách áp dụng**: Tích hợp trực tiếp với authStore, lưu token an toàn và chuyển tiếp về trang đang học dở dang.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Dang Nhap Login View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Không có helperText thừa. Label ngắn gọn. Link 'Quên mật khẩu?' nằm ngay cạnh label 'Mật khẩu'..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View
- Tương tác với State Management: LoginModal: handleSubmit -> authService.login -> authStore.setAuth -> vào tab mặc định `foundation` (không dùng router).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/auth/LoginModal.tsx` | Đã có | Email, Mật khẩu, link Quên mật khẩu, nút quay lại bước OTP khi tài khoản chưa xác thực |
| `memofit-web/src/stores/authStore.ts` | Đã có | Lưu user và token vào localStorage `memofit-web-auth` |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-004 Man hinh Dang Nhap Login View
- **Tầng Trình Diễn**: Không có helperText thừa. Label ngắn gọn. Link 'Quên mật khẩu?' nằm ngay cạnh label 'Mật khẩu'..
- **Tầng Logic & State**: LoginModal: handleSubmit -> authService.login -> authStore.setAuth -> vào tab mặc định `foundation` (không dùng router).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-004 Man hinh Dang Nhap Login View

- Đặc tả kỹ thuật FEAT-UIWEB-004: endpoint `POST /api/v1/auth/login`; bảng `users`; file chính `memofit-web/src/features/auth/LoginModal.tsx`, `memofit-web/src/stores/authStore.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-004] [[features/uiweb/FEAT-UIWEB-004-man-hinh-dang-nhap-login-view/technical-spec|FEAT-UIWEB-004 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-004: 10 test case `TC-FEAT-UIWEB-004-01`…`TC-FEAT-UIWEB-004-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-004] [[features/uiweb/FEAT-UIWEB-004-man-hinh-dang-nhap-login-view/test-spec|FEAT-UIWEB-004 · test-spec]]).
- Lịch sử FEAT-UIWEB-004: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-004-man-hinh-dang-nhap-login-view/changelog|FEAT-UIWEB-004 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

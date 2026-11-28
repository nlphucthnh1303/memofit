---
id: features-auth-feat-auth-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02-plan
layer: 2-spoke
keywords: ["FEAT-AUTH-005", "TASK-P1-07", "memofit-web", "system_configurations", "users", "/api/v1/auth/otp/verify", "/api/v1/auth/otp", "giao", "dien", "luong", "xac", "thuc", "hoc", "vien", "react", "web", "auth"]
related_code: ["memofit-web/src/features/auth/RegisterModal.tsx", "memofit-web/src/features/auth/OtpVerificationModal.tsx", "memofit-web/src/stores/authStore.ts"]
ai_links:
  - target: "[[features/auth/FEAT-AUTH-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-005"
  - target: "[[features/auth/FEAT-AUTH-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AUTH-005"
---

# Implementation Plan: [FEAT-AUTH-005] - Giao dien va Luong Xac thuc Hoc vien React WEB-AUTH-01 WEB-AUTH-02

- **Mã tính năng**: `FEAT-AUTH-005`
- **Task ID**: `TASK-P1-07`
- **Mục tiêu tính năng**: Giao dien va Luong Xac thuc Hoc vien React WEB-AUTH-01 WEB-AUTH-02
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ONB-01, BR-ADM-10
> - Chênh lệch với đặc tả: BR-ONB-01: sau khi xác thực OTP, `memofit-web/src/App.tsx:70-73` mở khảo sát chỉ hỏi trình độ CEFR và số phút/ngày (`features/onboarding/OnboardingQuestionnaireModal.tsx:23-36`), không có bước chọn Hệ 2 / Hệ 4 kỹ năng; trạng thái đã khảo sát không lưu trên máy chủ (`stores/authStore.ts:45`).
> - Sai lệch với code: Trạng thái `Planned` trong khi code đã có. Không có `AuthModal.tsx`, `OtpVerificationStep.tsx`, `useAuth` (thực tế 4 modal riêng; `AuthManager.tsx` chỉ re-export và không được dùng); `LoginModal.tsx:51` coi mọi lỗi 403 là chưa xác thực nên tài khoản bị khóa (`ACCOUNT_DISABLED`) cũng được mời nhập OTP. Đã sửa tên file, endpoint.
> - Điểm chờ chốt: OQ-01, OQ-05 (hướng xử lý: FEAT-TOEIC-011)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Màn hình Đăng ký, Đăng nhập, Nhập OTP 6 số và Quên mật khẩu tối giản (Apple/Linear style) với Framer Motion.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Compound Component Pattern, Custom Hook (useAuth), Framer Motion Animation
- **Lý do lựa chọn & Cách áp dụng**: Phân chia form xác thực thành các bước mượt mà (Email -> OTP -> Mật khẩu) với hiệu ứng chuyển trang không gây giật lag.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien
Triển khai chức năng `Giao dien va Luong Xac thuc Hoc vien React WEB-AUTH-01 WEB-AUTH-02` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/auth/RegisterModal.tsx`, `LoginModal.tsx`, `ForgotPasswordModal.tsx` (không có `AuthModal.tsx`) | Tạo mới | Các modal Đăng ký / Đăng nhập / Quên mật khẩu, điều phối trong `memofit-web/src/App.tsx` |
| `memofit-web/src/features/auth/OtpVerificationModal.tsx` | Tạo mới | Ô nhập 6 số OTP tự động nhảy focus với hiệu ứng Framer Motion |
| `memofit-web/src/stores/authStore.ts` | Tạo mới/Sửa | Zustand store quản lý token và thông tin học viên |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien
- **Tầng Dữ Liệu**: Gọi API /api/v1/auth/register, /api/v1/auth/otp/send, /api/v1/auth/otp/verify, /api/v1/auth/login, /api/v1/auth/reset-password, /api/v1/auth/me. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

- Đặc tả kỹ thuật FEAT-AUTH-005: endpoint `POST /api/v1/auth/otp/verify`, `POST /api/v1/auth/otp/send`; bảng `system_configurations`, `users`; file chính `memofit-web/src/features/auth/RegisterModal.tsx`, `memofit-web/src/features/auth/OtpVerificationModal.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-005] [[features/auth/FEAT-AUTH-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02/technical-spec|FEAT-AUTH-005 · technical-spec]]).
- Kiểm thử FEAT-AUTH-005: 10 test case `TC-FEAT-AUTH-005-01`…`TC-FEAT-AUTH-005-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AUTH-005] [[features/auth/FEAT-AUTH-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02/test-spec|FEAT-AUTH-005 · test-spec]]).
- Lịch sử FEAT-AUTH-005: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/auth/FEAT-AUTH-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02/changelog|FEAT-AUTH-005 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

---
id: features-auth-feat-auth-004-xac-thuc-dang-nhap-admin-va-phan-quyen-routing-guard-plan
layer: 2-spoke
keywords: ["FEAT-AUTH-004", "TASK-P1-06", "memofit-admin", "system_configurations", "users", "/api/v1/auth/login", "/api/v1/auth/otp/verify", "/api/v1/auth/otp", "xac", "thuc", "dang", "nhap", "admin", "phan", "quyen", "routing", "guard"]
related_code: ["memofit-admin/src/app/guards/auth.guard.ts", "memofit-admin/src/app/interceptor/auth.interceptor.ts", "memofit-admin/src/app/components/login/login.ts"]
ai_links:
  - target: "[[features/auth/FEAT-AUTH-004-xac-thuc-dang-nhap-admin-va-phan-quyen-routing-guard/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-004"
  - target: "[[features/auth/FEAT-AUTH-004-xac-thuc-dang-nhap-admin-va-phan-quyen-routing-guard/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AUTH-004"
---

# Implementation Plan: [FEAT-AUTH-004] - Xac thuc Dang nhap Admin va Phan quyen Routing Guard

- **Mã tính năng**: `FEAT-AUTH-004`
- **Task ID**: `TASK-P1-06`
- **Mục tiêu tính năng**: Xac thuc Dang nhap Admin va Phan quyen Routing Guard
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-SYS-02, BR-PAY-01
> - Chênh lệch với đặc tả: Đặc tả chưa định nghĩa quyền của biên tập viên và quản trị viên. Code: `MODERATOR` chỉ vào nhóm màn nội dung, `ADMIN`/`SUPER_ADMIN` vào cả người dùng, gói cước, cấu hình (`memofit-admin/src/app/guards/role-routes.ts:1-48`), khớp đề xuất mặc định của OQ-18.
> - Sai lệch với code: Trạng thái `Planned` trong khi code đã có. File đăng nhập là `components/login/login.ts`; dùng chung `POST /api/v1/auth/login` và chỉ kiểm tra vai trò nhân viên ở client (`login.ts:44`); token lưu `localStorage`/`sessionStorage` (`login.ts:58-63`); interceptor không xử lý 401 hay token hết hạn (`interceptor/auth.interceptor.ts:10-22`); route `/change-password` không có guard (`app.routes.ts:37`). Sơ đồ technical-spec vẫn ghi "React (memofit-web)". Đã sửa tên file, cách lưu token, bảng endpoint.
> - Điểm chờ chốt: OQ-18

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bảo vệ các route quản trị Angular SSR: AuthGuard kiểm tra JWT, HttpInterceptor gắn Bearer token, điều hướng login khi hết hạn.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: CanActivateFn Route Guard, HTTP Interceptor Pattern, Angular Signals Store
- **Lý do lựa chọn & Cách áp dụng**: Đảm bảo tính toàn vẹn bảo mật phía client, ngăn chặn người dùng chưa xác thực truy cập trang quản trị.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen
Triển khai chức năng `Xac thuc Dang nhap Admin va Phan quyen Routing Guard` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/guards/auth.guard.ts` | Sửa đổi | Chặn route khi chưa có token hợp lệ, redirect về /login |
| `memofit-admin/src/app/interceptor/auth.interceptor.ts` | Sửa đổi | Tự động đính kèm Authorization: Bearer token vào mọi request API |
| `memofit-admin/src/app/components/login/login.ts` | Sửa đổi | Form đăng nhập Admin với Signals và validation |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen
- **Tầng Dữ Liệu**: Gửi request đăng nhập tới POST /api/v1/auth/login, lưu token vào localStorage/sessionStorage (`login.ts`).
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-AUTH-004 Xac thuc Dang nhap Admin va Phan quyen

- Đặc tả kỹ thuật FEAT-AUTH-004: endpoint `POST /api/v1/auth/login`, `POST /api/v1/auth/otp/verify`; bảng `system_configurations`, `users`; file chính `memofit-admin/src/app/guards/auth.guard.ts`, `memofit-admin/src/app/interceptor/auth.interceptor.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-004] [[features/auth/FEAT-AUTH-004-xac-thuc-dang-nhap-admin-va-phan-quyen-routing-guard/technical-spec|FEAT-AUTH-004 · technical-spec]]).
- Kiểm thử FEAT-AUTH-004: 10 test case `TC-FEAT-AUTH-004-01`…`TC-FEAT-AUTH-004-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AUTH-004] [[features/auth/FEAT-AUTH-004-xac-thuc-dang-nhap-admin-va-phan-quyen-routing-guard/test-spec|FEAT-AUTH-004 · test-spec]]).
- Lịch sử FEAT-AUTH-004: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/auth/FEAT-AUTH-004-xac-thuc-dang-nhap-admin-va-phan-quyen-routing-guard/changelog|FEAT-AUTH-004 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

---
id: features-profile-feat-profile-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02-plan
layer: 2-spoke
keywords: ["FEAT-PROFILE-001", "TASK-P4-06", "memofit-web", "system_configurations", "user_study_goals", "/api/v1/client/profile/goals", "/api/v1/client/profile/goals.", "/api/v1/user-profiles/goals", "thiet", "lap", "muc", "tieu", "hoc", "tap", "nhan", "gio", "nhac", "nho", "web", "prof"]
related_code: ["memofit-web/src/features/profile/StudyGoalSettings.tsx", "memofit-web/src/features/profile/DailyProgressRing.tsx"]
ai_links:
  - target: "[[features/profile/FEAT-PROFILE-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-PROFILE-001"
  - target: "[[features/profile/FEAT-PROFILE-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-PROFILE-001"
---

# Implementation Plan: [FEAT-PROFILE-001] - Thiet lap Muc tieu Hoc tap Ca nhan va Gio Nhac nho WEB-PROF-02

- **Mã tính năng**: `FEAT-PROFILE-001`
- **Task ID**: `TASK-P4-06`
- **Mục tiêu tính năng**: Thiet lap Muc tieu Hoc tap Ca nhan va Gio Nhac nho WEB-PROF-02
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: Thiết lập mục tiêu cá nhân (15 phút/ngày, 10 từ mới/ngày) và thời gian nhắc nhở học tập trong bảng user_study_goals.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Reactive Form Pattern, Optimistic UI Updates
- **Lý do lựa chọn & Cách áp dụng**: Lưu mục tiêu học tập của học viên tức thì, hiển thị thanh tiến độ hoàn thành mục tiêu ngày.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan
Triển khai chức năng `Thiet lap Muc tieu Hoc tap Ca nhan va Gio Nhac nho WEB-PROF-02` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/profile/StudyGoalSettings.tsx` | Tạo mới | Form chọn mục tiêu học tập và giờ thông báo |
| `memofit-web/src/features/profile/DailyProgressRing.tsx` | Tạo mới | Vòng tròn tiến độ hoàn thành mục tiêu ngày |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan
- **Tầng Dữ Liệu**: GET /api/v1/client/profile/goals, PUT /api/v1/client/profile/goals. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

- Đặc tả kỹ thuật FEAT-PROFILE-001: endpoint `GET /api/v1/client/profile/goals`, `PUT /api/v1/client/profile/goals.`; bảng `system_configurations`, `user_study_goals`; file chính `memofit-web/src/features/profile/StudyGoalSettings.tsx`, `memofit-web/src/features/profile/DailyProgressRing.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-PROFILE-001] [[features/profile/FEAT-PROFILE-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02/technical-spec|FEAT-PROFILE-001 · technical-spec]]).
- Kiểm thử FEAT-PROFILE-001: 10 test case `TC-FEAT-PROFILE-001-01`…`TC-FEAT-PROFILE-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-PROFILE-001] [[features/profile/FEAT-PROFILE-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02/test-spec|FEAT-PROFILE-001 · test-spec]]).
- Lịch sử FEAT-PROFILE-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/profile/FEAT-PROFILE-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02/changelog|FEAT-PROFILE-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

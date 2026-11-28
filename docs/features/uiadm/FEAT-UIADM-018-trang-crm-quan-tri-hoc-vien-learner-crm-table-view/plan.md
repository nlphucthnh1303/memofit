---
id: features-uiadm-feat-uiadm-018-trang-crm-quan-tri-hoc-vien-learner-crm-table-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-018", "TASK-UIADM-18", "memofit-admin", "system_configurations", "/api/v1/admin/users", "/api/v1/crm/learners", "/api/v1/dashboard/admin-summary", "trang", "crm", "quan", "tri", "hoc", "vien", "learner", "table", "view"]
related_code: ["memofit-admin/src/app/components/crm/users/users.ts", "memofit-admin/src/app/components/crm/users/users.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-018-trang-crm-quan-tri-hoc-vien-learner-crm-table-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-018"
  - target: "[[features/uiadm/FEAT-UIADM-018-trang-crm-quan-tri-hoc-vien-learner-crm-table-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-018"
---

# Implementation Plan: [FEAT-UIADM-018] - Trang CRM Quan Tri Hoc Vien Learner CRM Table View

- **Mã tính năng**: `FEAT-UIADM-018`
- **Task ID**: `TASK-UIADM-18`
- **Mục tiêu tính năng**: Trang CRM Quan Tri Hoc Vien Learner CRM Table View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ADM-10, OQ-18
> - Chênh lệch với đặc tả: không trái BR, nhưng thiếu thao tác khóa/mở khóa của BR-ADM-10 (chỉ mô tả ở FEAT-UIADM-019). Yêu cầu BR-ADM-10..13 được gom về [AUTO-SKIP] [[features/toeic/feat-toeic-012-quan-tri-hoc-vien-goi-han-muc-ai-nang-cap-ma-kich-hoat-va-thong-ke/plan|FEAT-TOEIC-012 · plan]].
> - Sai lệch với code: file thật `memofit-admin/src/app/components/crm/users/users.ts` (route `/dashboard/crm/users`, `memofit-admin/src/app/app.routes.ts:60`); `GET /api/users` chỉ nhận `page`, `limit` (`memofit-api/src/controllers/users.controller.js:31-56`), không có `q/status/is_pro`, không có `/api/v1/admin/users` hay `/api/v1/crm/learners`; Admin gọi không tham số nên chỉ thấy tối đa 100 tài khoản, không phân trang (`memofit-api/src/utils/pagination.js:6`); lọc theo tab vai trò USER/PRO_USER/ADMIN và tìm kiếm chạy ở client (`users.ts:30-35`, `:61-72`), danh sách lẫn tài khoản nhân viên; không có lọc ACTIVE/BANNED, không có nút Xuất Excel, không có nút khóa.
> - Điểm chờ chốt: OQ-18

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: CRM Quản trị học viên: Bảng danh sách khách hàng, tìm kiếm email/tên, lọc theo trạng thái (`ACTIVE`, `BANNED`), lọc theo gói (`FREE`, `PRO`), Nút 'Xuất Excel' trên Header.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM
- **Frontend Pattern**: CRM Customer Table, Status Badge Mapper, Filter Bar Standardization
- **Lý do lựa chọn & Cách áp dụng**: Phục vụ quản lý dữ liệu học viên toàn diện, tích hợp phân trang và lọc đa tiêu chí.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang CRM Quan Tri Hoc Vien Learner CRM Table View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Nút Xuất Excel nằm trên Header. Badge ACTIVE màu xanh, BANNED màu đỏ..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM
- Tương tác với State Management: `GET /api/users` (chỉ nhận `page`, `limit`; Admin gọi không tham số nên nhận tối đa 100 dòng, lọc và tìm kiếm làm ở client).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/crm/users/users.ts` | Đã có | Bảng CRM quản lý học viên |
| `memofit-admin/src/app/components/crm/users/users.html` | Đã có | Template bảng CRM học viên có toolbar lọc chuẩn |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM
- **Tầng Trình Diễn**: Nút Xuất Excel nằm trên Header. Badge ACTIVE màu xanh, BANNED màu đỏ..
- **Tầng Logic & State**: `GET /api/users` (chỉ nhận `page`, `limit`; Admin gọi không tham số nên nhận tối đa 100 dòng, lọc và tìm kiếm làm ở client).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-018 Trang CRM Quan Tri Hoc Vien Learner CRM

- Đặc tả kỹ thuật FEAT-UIADM-018: endpoint `GET /api/users` (chỉ nhận `page`, `limit`; Admin gọi không tham số nên nhận tối đa 100 dòng, lọc và tìm kiếm làm ở client); bảng `users`, `user_subscriptions`, `subscription_plans`; file chính `memofit-admin/src/app/components/crm/users/users.ts`, `memofit-admin/src/app/components/crm/users/users.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-018] [[features/uiadm/FEAT-UIADM-018-trang-crm-quan-tri-hoc-vien-learner-crm-table-view/technical-spec|FEAT-UIADM-018 · technical-spec]]).
- Kiểm thử FEAT-UIADM-018: 10 test case `TC-FEAT-UIADM-018-01`…`TC-FEAT-UIADM-018-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-018] [[features/uiadm/FEAT-UIADM-018-trang-crm-quan-tri-hoc-vien-learner-crm-table-view/test-spec|FEAT-UIADM-018 · test-spec]]).
- Lịch sử FEAT-UIADM-018: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-018-trang-crm-quan-tri-hoc-vien-learner-crm-table-view/changelog|FEAT-UIADM-018 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

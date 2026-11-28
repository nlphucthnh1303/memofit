---
id: features-uiadm-feat-uiadm-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-021", "TASK-UIADM-21", "memofit-admin", "system_configurations", "/api/v1/admin/subscriptions/active", "/api/v1/admin/subscriptions/:id/extend..", "/api/v1/billing/subscriptions", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "danh", "sach", "thue", "bao", "dang", "chay", "active", "subscriptions", "view"]
related_code: ["memofit-admin/src/app/components/billing/subscriptions/subscriptions.ts", "memofit-admin/src/app/components/billing/subscriptions/subscriptions.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-021"
  - target: "[[features/uiadm/FEAT-UIADM-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-021"
---

# Implementation Plan: [FEAT-UIADM-021] - Trang Quan Tri Danh Sach Thue Bao Dang Chay Active Subscriptions View

- **Mã tính năng**: `FEAT-UIADM-021`
- **Task ID**: `TASK-UIADM-21`
- **Mục tiêu tính năng**: Trang Quan Tri Danh Sach Thue Bao Dang Chay Active Subscriptions View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ADM-10, BR-ADM-12, BR-PAY-08, BR-LIM-04
> - Chênh lệch với đặc tả: không trái BR; chưa mô tả kích hoạt thủ công cho học viên chưa có gói và mã kích hoạt (BR-ADM-12). Các phần này gom về [AUTO-SKIP] [[features/toeic/feat-toeic-012-quan-tri-hoc-vien-goi-han-muc-ai-nang-cap-ma-kich-hoat-va-thong-ke/plan|FEAT-TOEIC-012 · plan]].
> - Sai lệch với code: file thật `memofit-admin/src/app/components/billing/subscriptions/subscriptions.ts` (route `/dashboard/billing/subscriptions`, `memofit-admin/src/app/app.routes.ts:58`); `GET /api/subscriptions/admin/active` chỉ trả thuê bao ACTIVE (`memofit-api/src/services/subscription.service.js:253-289`), không có EXPIRED; **không có gia hạn thủ công** (không có route `/extend`, `memofit-api/src/routes/subscription.route.js:27-41`), không có badge sắp hết hạn; có nút "Quét thuê bao hết hạn" gọi `POST /api/subscriptions/admin/cron-expire` (hạ role về USER, `subscription.service.js:334-366`); `limit=15` nhưng không có điều khiển phân trang (`subscriptions.ts:27-28`).
> - Điểm chờ chốt: OQ-17

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Theo dõi danh sách học viên đang dùng gói PRO: Ngày bắt đầu, Ngày hết hạn, Trạng thái (`ACTIVE`, `EXPIRED`), nút 'Gia hạn thủ công' hỗ trợ khách hàng.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
- **Frontend Pattern**: Subscription Lifecycle Table, Date Countdown Badge, Manual Extension Modal
- **Lý do lựa chọn & Cách áp dụng**: Phục vụ quản lý vận hành thuê bao và xử lý các trường hợp hỗ trợ khách hàng ngoại lệ.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Tri Danh Sach Thue Bao Dang Chay Active Subscriptions View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Các thuê bao sắp hết hạn trong 3 ngày có badge màu vàng cảnh báo..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
- Tương tác với State Management: `GET /api/subscriptions/admin/active` (chỉ thuê bao ACTIVE, có `search`), `POST /api/subscriptions/admin/cron-expire`; không có API gia hạn.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/billing/subscriptions/subscriptions.ts` | Đã có | Bảng quản lý thuê bao học viên |
| `memofit-admin/src/app/components/billing/subscriptions/subscriptions.html` | Đã có | Template bảng thuê bao có nút Gia hạn thủ công |
| `memofit-admin/src/app/components/billing/extend-subscription-dialog.component.ts` | Chưa có trong code (chưa có chức năng gia hạn thủ công) | Dialog chọn số ngày gia hạn thêm (7, 30, 90 ngày) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
- **Tầng Trình Diễn**: Các thuê bao sắp hết hạn trong 3 ngày có badge màu vàng cảnh báo..
- **Tầng Logic & State**: `GET /api/subscriptions/admin/active` (chỉ thuê bao ACTIVE, có `search`), `POST /api/subscriptions/admin/cron-expire`; không có API gia hạn.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang

- Đặc tả kỹ thuật FEAT-UIADM-021: endpoint `GET /api/subscriptions/admin/active` (chỉ thuê bao ACTIVE, có `search`), `POST /api/subscriptions/admin/cron-expire`; không có API gia hạn; bảng `user_subscriptions`, `users`, `subscription_plans`; file chính `memofit-admin/src/app/components/billing/subscriptions/subscriptions.ts`, `memofit-admin/src/app/components/billing/subscriptions/subscriptions.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-021] [[features/uiadm/FEAT-UIADM-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/technical-spec|FEAT-UIADM-021 · technical-spec]]).
- Kiểm thử FEAT-UIADM-021: 10 test case `TC-FEAT-UIADM-021-01`…`TC-FEAT-UIADM-021-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-021] [[features/uiadm/FEAT-UIADM-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/test-spec|FEAT-UIADM-021 · test-spec]]).
- Lịch sử FEAT-UIADM-021: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/changelog|FEAT-UIADM-021 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

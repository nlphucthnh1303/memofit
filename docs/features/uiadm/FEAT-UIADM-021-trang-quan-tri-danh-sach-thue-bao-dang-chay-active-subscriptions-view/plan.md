---
id: features-uiadm-feat-uiadm-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-021", "TASK-UIADM-21", "memofit-admin", "system_configurations", "/api/v1/admin/subscriptions/active", "/api/v1/admin/subscriptions/:id/extend..", "/api/v1/billing/subscriptions", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "danh", "sach", "thue", "bao", "dang", "chay", "active", "subscriptions", "view"]
related_code: ["memofit-admin/src/app/components/billing/active-subscription-table.component.ts", "memofit-admin/src/app/components/billing/active-subscription-table.component.html", "memofit-admin/src/app/components/billing/extend-subscription-dialog.component.ts"]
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
- Tương tác với State Management: GET /api/v1/admin/subscriptions/active, POST /api/v1/admin/subscriptions/:id/extend..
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
| `memofit-admin/src/app/components/billing/active-subscription-table.component.ts` | Tạo mới | Bảng quản lý thuê bao học viên |
| `memofit-admin/src/app/components/billing/active-subscription-table.component.html` | Tạo mới | Template bảng thuê bao có nút Gia hạn thủ công |
| `memofit-admin/src/app/components/billing/extend-subscription-dialog.component.ts` | Tạo mới | Dialog chọn số ngày gia hạn thêm (7, 30, 90 ngày) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang
- **Tầng Trình Diễn**: Các thuê bao sắp hết hạn trong 3 ngày có badge màu vàng cảnh báo..
- **Tầng Logic & State**: GET /api/v1/admin/subscriptions/active, POST /api/v1/admin/subscriptions/:id/extend..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-021 Trang Quan Tri Danh Sach Thue Bao Dang

- Đặc tả kỹ thuật FEAT-UIADM-021: endpoint `GET /api/v1/admin/subscriptions/active`, `POST /api/v1/admin/subscriptions/:id/extend..`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/billing/active-subscription-table.component.ts`, `memofit-admin/src/app/components/billing/active-subscription-table.component.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-021] [[features/uiadm/FEAT-UIADM-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/technical-spec|FEAT-UIADM-021 · technical-spec]]).
- Kiểm thử FEAT-UIADM-021: 10 test case `TC-FEAT-UIADM-021-01`…`TC-FEAT-UIADM-021-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-021] [[features/uiadm/FEAT-UIADM-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/test-spec|FEAT-UIADM-021 · test-spec]]).
- Lịch sử FEAT-UIADM-021: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/changelog|FEAT-UIADM-021 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

---
id: features-uiadm-feat-uiadm-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-025", "TASK-UIADM-25", "memofit-admin", "system_configurations", "/api/v1/admin/analytics/revenue", "/api/v1/admin/analytics/learning..", "/api/v1/dashboard/admin-summary", "dashboard", "bao", "cao", "doanh", "thu", "chi", "van", "hanh", "executive", "analytics", "view"]
related_code: ["memofit-admin/src/app/components/dashboard/executive-dashboard.component.ts", "memofit-admin/src/app/components/dashboard/executive-dashboard.component.html", "memofit-admin/src/app/components/dashboard/kpi-card.component.ts"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-025"
  - target: "[[features/uiadm/FEAT-UIADM-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-025"
---

# Implementation Plan: [FEAT-UIADM-025] - Dashboard Bao Cao Doanh Thu va Chi So Van Hanh Executive Analytics View

- **Mã tính năng**: `FEAT-UIADM-025`
- **Task ID**: `TASK-UIADM-25`
- **Mục tiêu tính năng**: Dashboard Bao Cao Doanh Thu va Chi So Van Hanh Executive Analytics View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Executive Dashboard: 4 thẻ KPI đầu trang (Tổng doanh thu PayOS, Tỷ lệ chuyển đổi PRO, Số học viên active, Số từ đã học hôm nay), Biểu đồ đường doanh thu, Biểu đồ cột phân bố Level CEFR.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So
- **Frontend Pattern**: Executive KPI Card Grid, Chart.js / ng2-charts Wrapper, Date Range Filter Header
- **Lý do lựa chọn & Cách áp dụng**: Trực quan hóa tức thì sức khỏe tài chính và giáo dục của toàn bộ nền tảng Memofit.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So
Xây dựng giao diện thực tế hoàn chỉnh cho `Dashboard Bao Cao Doanh Thu va Chi So Van Hanh Executive Analytics View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: 4 thẻ KPI trên cùng có tỷ lệ tương phản cao, biểu đồ màu sắc tinh tế, không dùng màu neon chói..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So
- Tương tác với State Management: GET /api/v1/admin/analytics/revenue, GET /api/v1/admin/analytics/learning..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/dashboard/executive-dashboard.component.ts` | Tạo mới/Sửa | Dashboard báo cáo điều hành tổng thể |
| `memofit-admin/src/app/components/dashboard/executive-dashboard.component.html` | Tạo mới/Sửa | Layout dashboard dạng thẻ KPI và biểu đồ Chart.js |
| `memofit-admin/src/app/components/dashboard/kpi-card.component.ts` | Tạo mới | Thẻ hiển thị chỉ số KPI có phần trăm tăng trưởng (+12%) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So
- **Tầng Trình Diễn**: 4 thẻ KPI trên cùng có tỷ lệ tương phản cao, biểu đồ màu sắc tinh tế, không dùng màu neon chói..
- **Tầng Logic & State**: GET /api/v1/admin/analytics/revenue, GET /api/v1/admin/analytics/learning..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

- Đặc tả kỹ thuật FEAT-UIADM-025: endpoint `GET /api/v1/admin/analytics/revenue`, `GET /api/v1/admin/analytics/learning..`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/dashboard/executive-dashboard.component.ts`, `memofit-admin/src/app/components/dashboard/executive-dashboard.component.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-025] [[features/uiadm/FEAT-UIADM-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view/technical-spec|FEAT-UIADM-025 · technical-spec]]).
- Kiểm thử FEAT-UIADM-025: 10 test case `TC-FEAT-UIADM-025-01`…`TC-FEAT-UIADM-025-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-025] [[features/uiadm/FEAT-UIADM-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view/test-spec|FEAT-UIADM-025 · test-spec]]).
- Lịch sử FEAT-UIADM-025: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view/changelog|FEAT-UIADM-025 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

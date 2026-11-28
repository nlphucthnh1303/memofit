---
id: features-analytics-feat-analytics-003-dashboard-thong-ke-doanh-thu-payos-va-tien-do-hoc-tap-adm-dash-01-adm-dash-02-plan
layer: 2-spoke
keywords: ["FEAT-ANALYTICS-003", "TASK-P5-09", "memofit-admin", "system_configurations", "/api/v1/admin/analytics/revenue", "/api/v1/admin/analytics/learning.", "/api/v1/analytics/executive", "/api/v1/analytics/heatmap", "dashboard", "thong", "doanh", "thu", "payos", "tien", "hoc", "tap", "adm", "dash"]
related_code: ["memofit-admin/src/app/components/overview/overview.ts", "memofit-admin/src/app/components/analytics/executive-analytics.ts", "memofit-admin/src/app/services/analytics.service.ts"]
ai_links:
  - target: "[[features/analytics/FEAT-ANALYTICS-003-dashboard-thong-ke-doanh-thu-payos-va-tien-do-hoc-tap-adm-dash-01-adm-dash-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-ANALYTICS-003"
  - target: "[[features/analytics/FEAT-ANALYTICS-003-dashboard-thong-ke-doanh-thu-payos-va-tien-do-hoc-tap-adm-dash-01-adm-dash-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-ANALYTICS-003"
---

# Implementation Plan: [FEAT-ANALYTICS-003] - Dashboard Thong ke Doanh thu PayOS va Tien do Hoc tap ADM-DASH-01 ADM-DASH-02

- **Mã tính năng**: `FEAT-ANALYTICS-003`
- **Task ID**: `TASK-P5-09`
- **Mục tiêu tính năng**: Dashboard Thong ke Doanh thu PayOS va Tien do Hoc tap ADM-DASH-01 ADM-DASH-02
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-ADM-13
> - Chênh lệch với đặc tả: Báo cáo doanh thu PayOS là "Báo cáo điều hành doanh thu" và "cổng PayOS thật" trong OQ-19. Tài liệu thiếu 2 chỉ số bắt buộc của BR-ADM-13: số câu hỏi theo từng Part và tổng lượt gọi AI theo ngày (code không ghi log lượt gọi AI). Thống kê vận hành theo đặc tả: FEAT-TOEIC-012.
> - Sai lệch với code: không có `components/dashboard/dashboard.component.*` (`dashboard.ts` là khung layout), không có `dashboard.service.ts`; thật là `components/overview/overview.ts` và `components/analytics/executive-analytics.ts`, cùng gọi `GET /api/v1/analytics/executive` qua `services/analytics.service.ts:16` (đã sửa). API chỉ trả số tổng: học viên, từ vựng, đề, thuê bao, đơn, tổng doanh thu PAID (`memofit-api/src/services/analytics.service.js:169-240`); không có doanh thu theo ngày, tỷ lệ Free → PRO, bộ lọc khoảng ngày; admin không cài thư viện biểu đồ (`memofit-admin/package.json`). Không có `/admin/analytics/revenue`, `/learning`. DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Báo cáo thống kê quản trị: biểu đồ doanh thu theo ngày/tháng, tỷ lệ chuyển đổi Free -> PRO, số lượng học viên active và tỷ lệ làm chủ từ vựng.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Analytics Dashboard Grid Pattern, Chart.js / ng2-charts wrapper, Date Range Filter
- **Lý do lựa chọn & Cách áp dụng**: Trực quan hóa chỉ số sức khỏe tài chính và giáo dục của toàn bộ nền tảng Memofit.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien
Triển khai chức năng `Dashboard Thong ke Doanh thu PayOS va Tien do Hoc tap ADM-DASH-01 ADM-DASH-02` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/overview/overview.ts` | Sửa đổi | Trang Tổng quan: tải số liệu tổng từ `GET /api/v1/analytics/executive` |
| `memofit-admin/src/app/components/analytics/executive-analytics.ts` | Sửa đổi | Báo Cáo Điều Hành: thẻ chỉ số KPI (chưa có biểu đồ, admin chưa cài thư viện biểu đồ) |
| `memofit-admin/src/app/services/analytics.service.ts` | Tạo mới | Service gọi API thống kê tổng hợp |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien
- **Tầng Dữ Liệu**: GET /api/v1/analytics/executive (STAFF_ADMIN). Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-ANALYTICS-003 Dashboard Thong ke Doanh thu PayOS va Tien

- Đặc tả kỹ thuật FEAT-ANALYTICS-003: endpoint `GET /api/v1/analytics/executive`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/overview/overview.ts`, `memofit-admin/src/app/components/analytics/executive-analytics.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-ANALYTICS-003] [[features/analytics/FEAT-ANALYTICS-003-dashboard-thong-ke-doanh-thu-payos-va-tien-do-hoc-tap-adm-dash-01-adm-dash-02/technical-spec|FEAT-ANALYTICS-003 · technical-spec]]).
- Kiểm thử FEAT-ANALYTICS-003: 10 test case `TC-FEAT-ANALYTICS-003-01`…`TC-FEAT-ANALYTICS-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-ANALYTICS-003] [[features/analytics/FEAT-ANALYTICS-003-dashboard-thong-ke-doanh-thu-payos-va-tien-do-hoc-tap-adm-dash-01-adm-dash-02/test-spec|FEAT-ANALYTICS-003 · test-spec]]).
- Lịch sử FEAT-ANALYTICS-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/analytics/FEAT-ANALYTICS-003-dashboard-thong-ke-doanh-thu-payos-va-tien-do-hoc-tap-adm-dash-01-adm-dash-02/changelog|FEAT-ANALYTICS-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

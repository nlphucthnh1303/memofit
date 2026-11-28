---
id: features-analytics-feat-analytics-002-bieu-do-nhiet-heatmap-streak-365-ngay-phong-cach-github-web-strk-01-plan
layer: 2-spoke
keywords: ["FEAT-ANALYTICS-002", "TASK-P4-05", "memofit-web", "system_configurations", "/api/v1/analytics/heatmap", "bieu", "nhiet", "heatmap", "streak", "365", "ngay", "phong", "cach", "github", "web", "strk"]
related_code: ["memofit-web/src/features/profile/StreakHeatmap.tsx", "memofit-web/src/features/profile/UserProfileView.tsx"]
ai_links:
  - target: "[[features/analytics/FEAT-ANALYTICS-002-bieu-do-nhiet-heatmap-streak-365-ngay-phong-cach-github-web-strk-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-ANALYTICS-002"
  - target: "[[features/analytics/FEAT-ANALYTICS-002-bieu-do-nhiet-heatmap-streak-365-ngay-phong-cach-github-web-strk-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-ANALYTICS-002"
---

# Implementation Plan: [FEAT-ANALYTICS-002] - Bieu do Nhiet Heatmap Streak 365 Ngay Phong cach GitHub WEB-STRK-01

- **Mã tính năng**: `FEAT-ANALYTICS-002`
- **Task ID**: `TASK-P4-05`
- **Mục tiêu tính năng**: Bieu do Nhiet Heatmap Streak 365 Ngay Phong cach GitHub WEB-STRK-01
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-ONB-02 (liên quan, xem FEAT-TOEIC-011)
> - Chênh lệch với đặc tả: Biểu đồ nhiệt streak thuộc OQ-19.
> - Sai lệch với code: không có `features/streak/StreakHeatmap.tsx`, `StreakBadge.tsx`; thật là `memofit-web/src/features/profile/StreakHeatmap.tsx`, render tại `UserProfileView.tsx:211` (tab Hồ sơ), số ngày streak cũng hiển thị trong `UserProfileView.tsx` (đã sửa). Endpoint thật `GET /api/v1/analytics/heatmap?year=` (`memofit-web/src/services/analyticsService.ts:67`). Lưới vẽ theo năm dương lịch bằng phần tử HTML, không dùng SVG (`StreakHeatmap.tsx:34-40`). e2e `e2e/specs/06-profile-and-streak-heatmap.spec.ts` có nhưng chưa có bằng chứng đã chạy. DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Biểu đồ nhiệt Streak phong cách GitHub trên Profile/Dashboard: hiển thị ô vuông 365 ngày với sắc độ xanh tùy theo cường độ học.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: SVG Grid Matrix Pattern, Tooltip Overlay Pattern, Framer Motion Hover
- **Lý do lựa chọn & Cách áp dụng**: Hiển thị trực quan thói quen học tập bền bỉ, hover vào từng ô hiển thị ngày và số lượng bài học.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong
Triển khai chức năng `Bieu do Nhiet Heatmap Streak 365 Ngay Phong cach GitHub WEB-STRK-01` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/profile/StreakHeatmap.tsx` | Tạo mới | Vẽ lưới ô ngày (7 hàng theo tuần) của năm dương lịch bằng phần tử HTML |
| `memofit-web/src/features/profile/UserProfileView.tsx` | Sửa đổi | Tab Hồ sơ: hiển thị số ngày streak và render `StreakHeatmap` |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong
- **Tầng Dữ Liệu**: Gọi API GET /api/v1/analytics/heatmap?year= và GET /api/v1/analytics/streak. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-ANALYTICS-002 Bieu do Nhiet Heatmap Streak 365 Ngay Phong

- Đặc tả kỹ thuật FEAT-ANALYTICS-002: endpoint `GET /api/v1/analytics/heatmap`; bảng `system_configurations`; file chính `memofit-web/src/features/profile/StreakHeatmap.tsx`, `memofit-web/src/features/profile/UserProfileView.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-ANALYTICS-002] [[features/analytics/FEAT-ANALYTICS-002-bieu-do-nhiet-heatmap-streak-365-ngay-phong-cach-github-web-strk-01/technical-spec|FEAT-ANALYTICS-002 · technical-spec]]).
- Kiểm thử FEAT-ANALYTICS-002: 10 test case `TC-FEAT-ANALYTICS-002-01`…`TC-FEAT-ANALYTICS-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-ANALYTICS-002] [[features/analytics/FEAT-ANALYTICS-002-bieu-do-nhiet-heatmap-streak-365-ngay-phong-cach-github-web-strk-01/test-spec|FEAT-ANALYTICS-002 · test-spec]]).
- Lịch sử FEAT-ANALYTICS-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/analytics/FEAT-ANALYTICS-002-bieu-do-nhiet-heatmap-streak-365-ngay-phong-cach-github-web-strk-01/changelog|FEAT-ANALYTICS-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

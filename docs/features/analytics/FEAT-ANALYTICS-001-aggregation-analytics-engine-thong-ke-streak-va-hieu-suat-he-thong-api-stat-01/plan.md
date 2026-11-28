---
id: features-analytics-feat-analytics-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01-plan
layer: 2-spoke
keywords: ["FEAT-ANALYTICS-001", "TASK-P4-04", "memofit-api", "system_configurations", "user_streak_history", "/api/v1/client/analytics/streak.", "/api/v1/analytics/streak", "/api/v1/analytics/heatmap", "aggregation", "analytics", "engine", "thong", "streak", "hieu", "suat", "api", "stat"]
related_code: ["memofit-api/src/services/analytics.service.js", "memofit-api/src/services/analytics.service.js", "memofit-api/src/controllers/analytics.controller.js", "memofit-api/src/routes/analytics.route.js"]
ai_links:
  - target: "[[features/analytics/FEAT-ANALYTICS-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-ANALYTICS-001"
  - target: "[[features/analytics/FEAT-ANALYTICS-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-ANALYTICS-001"
---

# Implementation Plan: [FEAT-ANALYTICS-001] - Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01

- **Mã tính năng**: `FEAT-ANALYTICS-001`
- **Task ID**: `TASK-P4-04`
- **Mục tiêu tính năng**: Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-ONB-02, BR-ONB-04, BR-ADM-13 (liên quan, tài liệu này chưa phủ)
> - Chênh lệch với đặc tả: Streak và biểu đồ nhiệt thuộc OQ-19. Bảng điều khiển theo mảng (BR-ONB-02) và bản đồ điểm yếu (BR-ONB-04) không nằm ở đây, xem FEAT-TOEIC-011. test-spec đặt quy tắc "học đủ 15 phút mới tăng streak", không có trong đặc tả lẫn code.
> - Sai lệch với code: không có `streak.service.js`, `analytics.routes.js`; thật là `memofit-api/src/services/analytics.service.js` (`recordDailyActivity`, dòng 103), `controllers/analytics.controller.js`, `routes/analytics.route.js` (đã sửa). Endpoint thật `GET /api/v1/analytics/streak`, `GET /analytics/heatmap?year=`, `POST /analytics/record`, `GET /analytics/executive` (STAFF_ADMIN) (`analytics.route.js:14-17`); không có `/client/analytics/streak`. Không có bảng `streaks`, `daily_study_logs`, `user_streaks`, `learning_sessions`; dữ liệu ở `users.current_streak/longest_streak` và `user_streak_history` (`schema.prisma:143-153`). Ngày học tính theo giờ máy chủ, không theo múi giờ học viên (`analytics.service.js:12`); heatmap theo năm dương lịch, không phải 365 ngày gần nhất (`:68-72`). Không có `HEATMAP_CACHE_HOURS`. `POST /analytics/record` cho client tự khai số từ và thời gian học. DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Tổng hợp dữ liệu học tập: tính chuỗi ngày học liên tục (Streak), tổng hợp biểu đồ nhiệt 365 ngày từ bảng user_streak_history.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- **Backend Pattern**: Pipeline Pattern, Aggregation Query Optimization, Timezone Normalization
- **Frontend Pattern**: N/A (Backend Analytics)
- **Lý do lựa chọn & Cách áp dụng**: Chuẩn hóa ngày học theo múi giờ địa phương của học viên để tính streak chính xác, không bị lệch ngày.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
Triển khai chức năng `Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/analytics.service.js` (`recordDailyActivity`) | Sửa đổi | Ghi nhận hoạt động hôm nay, cập nhật `users.current_streak`, `users.longest_streak` và `user_streak_history` |
| `memofit-api/src/services/analytics.service.js` | Tạo mới | Tổng hợp heatmap theo năm dương lịch (`getHeatmapData`) và số liệu điều hành (`getExecutiveAnalytics`) |
| `memofit-api/src/controllers/analytics.controller.js` | Tạo mới | Endpoints lấy streak heatmap của user |
| `memofit-api/src/routes/analytics.route.js` | Tạo mới | Routes /api/v1/analytics/streak, /heatmap, /record, /executive kèm Swagger specs |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- **Tầng Dữ Liệu**: GET /api/v1/analytics/streak, GET /api/v1/analytics/heatmap?year=, POST /api/v1/analytics/record. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

- Đặc tả kỹ thuật FEAT-ANALYTICS-001: endpoint `GET /api/v1/analytics/streak`, `GET /api/v1/analytics/heatmap`; bảng `system_configurations`, `user_streak_history`; file chính `memofit-api/src/services/analytics.service.js`, `memofit-api/src/controllers/analytics.controller.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-ANALYTICS-001] [[features/analytics/FEAT-ANALYTICS-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01/technical-spec|FEAT-ANALYTICS-001 · technical-spec]]).
- Kiểm thử FEAT-ANALYTICS-001: 10 test case `TC-FEAT-ANALYTICS-001-01`…`TC-FEAT-ANALYTICS-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-ANALYTICS-001] [[features/analytics/FEAT-ANALYTICS-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01/test-spec|FEAT-ANALYTICS-001 · test-spec]]).
- Lịch sử FEAT-ANALYTICS-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/analytics/FEAT-ANALYTICS-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01/changelog|FEAT-ANALYTICS-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

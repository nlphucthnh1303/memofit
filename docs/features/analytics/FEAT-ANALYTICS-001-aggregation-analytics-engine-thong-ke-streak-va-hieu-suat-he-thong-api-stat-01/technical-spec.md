---
id: features-analytics-feat-analytics-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01-technical-spec
layer: 2-spoke
keywords: ["FEAT-ANALYTICS-001", "TASK-P4-04", "memofit-api", "system_configurations", "user_streak_history", "/api/v1/client/analytics/streak.", "/api/v1/analytics/streak", "/api/v1/analytics/heatmap", "aggregation", "analytics", "engine", "thong", "streak", "hieu", "suat", "api", "stat"]
related_code: ["memofit-api/src/services/analytics.service.js", "memofit-api/src/services/analytics.service.js", "memofit-api/src/controllers/analytics.controller.js", "memofit-api/src/routes/analytics.route.js"]
ai_links: []
---

# Technical Specification: [FEAT-ANALYTICS-001] - Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01

- **Mã tính năng**: `FEAT-ANALYTICS-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 7: Thống Kê Thói Quen (Streak 365) & Cá Nhân Hóa`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`MEDIUM`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01` (`FEAT-ANALYTICS-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Time-Series Aggregation, Real-Time Executive Dashboard Metrics.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET /api/v1/analytics/streak, users (current_streak, longest_streak), user_streak_history tables`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `POST /api/v1/analytics/record` | Mọi tài khoản đăng nhập (`auth`) | Thực thi chức năng cốt lõi của tính năng `FEAT-ANALYTICS-001` |
| `GET` | `GET /api/v1/analytics/heatmap` | Mọi tài khoản đăng nhập (`auth`) | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

```typescript
export interface GetHeatmapQueryDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  year: number (e.g. 2026, required);\n  timezone: string (e.g. 'Asia/Ho_Chi_Minh', optional)
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

```json
{
    "success": true,
    "data": {
      "totalActiveDays": 142,
      "currentStreak": 15,
      "longestStreak": 42,
      "activityPoints": [
        { "date": "2026-11-09", "count": 25, "level": 3 },
        { "date": "2026-11-10", "count": 18, "level": 2 }
      ]
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `400` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/date-range-invalid",
  "title": "Khoảng thời gian thống kê không hợp lệ",
  "status": 400,
  "detail": "Năm truy vấn dữ liệu không được lớn hơn năm hiện tại.",
  "instance": "GET /api/v1/analytics/heatmap",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Super Admin / Học Viên
    participant UI as Presentation (Streak Heatmap & Executive Analytics View (memofit-web / memofit-admin))
    participant Guard as Middleware & Security Guards
    participant Service as AnalyticsService
    participant DB as PostgreSQL (users, user_streak_history, subscription_orders)

    Actor->>UI: Thao tác giao diện [Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01]
    UI->>Guard: Gửi Request HTTP kèm JWT Bearer Token
    Note over Guard: Xác thực JWT & Kiểm tra RBAC Matrix Guard
    Guard->>Guard: Kiểm định schema DTO với Zod Validator
    Guard->>Service: Chuyển tiếp DTO hợp lệ vào Service Layer
    Service->>DB: Thực thi truy vấn dữ liệu ($transaction)
    Note over DB: Ghi nhận bản ghi thực tế, kiểm tra tính toàn vẹn khóa ngoại
    DB-->>Service: Trả về tập kết quả dữ liệu từ PostgreSQL
    Service->>Service: Serialize dữ liệu theo DTO Envelope Chuẩn
    Service-->>UI: Response JSON (HTTP 200/201)
    UI-->>Actor: Cập nhật trạng thái giao diện & Thông báo thành công
```

---

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Tổng hợp dữ liệu chuỗi ngày học và báo cáo doanh thu PayOS |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| Không có | | | Code không đọc tham số cấu hình nào cho streak và heatmap; khóa `HEATMAP_CACHE_HOURS` không tồn tại |

---

## Smart Links · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

- Kiểm thử FEAT-ANALYTICS-001: 10 test case `TC-FEAT-ANALYTICS-001-01`…`TC-FEAT-ANALYTICS-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/analytics/FEAT-ANALYTICS-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01/test-spec|FEAT-ANALYTICS-001 · test-spec]]).
- Lịch sử FEAT-ANALYTICS-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/analytics/FEAT-ANALYTICS-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01/changelog|FEAT-ANALYTICS-001 · changelog]]).
- Bảng dữ liệu FEAT-ANALYTICS-001: `system_configurations`, `user_streak_history` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).

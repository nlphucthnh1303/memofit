---
id: features-profile-feat-profile-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02-technical-spec
layer: 2-spoke
keywords: ["FEAT-PROFILE-001", "TASK-P4-06", "memofit-web", "system_configurations", "user_study_goals", "/api/v1/client/profile/goals", "/api/v1/client/profile/goals.", "/api/v1/user-profiles/goals", "thiet", "lap", "muc", "tieu", "hoc", "tap", "nhan", "gio", "nhac", "nho", "web", "prof"]
related_code: ["memofit-web/src/features/profile/StudyGoalSettings.tsx", "memofit-web/src/features/profile/DailyProgressRing.tsx"]
ai_links: []
---

# Technical Specification: [FEAT-PROFILE-001] - Thiet lap Muc tieu Hoc tap Ca nhan va Gio Nhac nho WEB-PROF-02

- **Mã tính năng**: `FEAT-PROFILE-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 7: Thống Kê Thói Quen (Streak 365) & Cá Nhân Hóa`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`LOW`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Thiet lap Muc tieu Hoc tap Ca nhan va Gio Nhac nho WEB-PROF-02` (`FEAT-PROFILE-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: User Profile Aggregate, Study Reminders Notification Scheduler.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `Study Goals Spec`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/users/me/study-goals` | Bearer token | Đọc mục tiêu học |
| `PUT` | `/api/v1/users/me/study-goals` | Bearer token | Tạo hoặc cập nhật mục tiêu (upsert) |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

```typescript
export interface UpdateStudyGoalsDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  dailyTargetMinutes: number (5–240);\n  dailyWordsTarget: number (1–200);\n  targetBand: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' (cần ít nhất một trường; chưa có giờ nhắc)
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

```json
{
    "success": true,
    "data": {
      "userId": "usr_991823",
      "dailyVocabTarget": 20,
      "reminderTime": "20:00",
      "isReminderEnabled": true,
      "updatedAt": "2026-11-10T15:00:00.000Z"
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `422` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/invalid-goal-target",
  "title": "Mục tiêu học tập hàng ngày ngoài giới hạn",
  "status": 422,
  "detail": "Số lượng từ vựng mục tiêu mỗi ngày phải nằm trong khoảng từ 5 đến 50 từ.",
  "instance": "PUT /api/v1/user-profiles/goals",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Học Viên
    participant UI as Presentation (Study Goals Modal (memofit-web))
    participant Guard as Middleware & Security Guards
    participant Service as UserProfileService
    participant DB as PostgreSQL (user_study_goals)

    Actor->>UI: Thao tác giao diện [Thiet lap Muc tieu Hoc tap Ca nhan va Gio Nhac nho WEB-PROF-02]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Lưu hồ sơ cá nhân và cài đặt giờ thông báo nhắc nhở |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `MAX_DAILY_GOAL_LIMIT` | `Integer` | `50` | Giới hạn tối đa mục tiêu từ học mỗi ngày (chưa có trong seed; giới hạn đang đặt cứng 1–200 trong validator) |

---

## Smart Links · FEAT-PROFILE-001 Thiet lap Muc tieu Hoc tap Ca nhan

- Kiểm thử FEAT-PROFILE-001: 10 test case `TC-FEAT-PROFILE-001-01`…`TC-FEAT-PROFILE-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/profile/FEAT-PROFILE-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02/test-spec|FEAT-PROFILE-001 · test-spec]]).
- Lịch sử FEAT-PROFILE-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/profile/FEAT-PROFILE-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02/changelog|FEAT-PROFILE-001 · changelog]]).
- Bảng dữ liệu FEAT-PROFILE-001: `system_configurations`, `user_study_goals` thuộc schema Prisma hiện tại (36 bảng; tài liệu dưới đây còn ghi 28) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).

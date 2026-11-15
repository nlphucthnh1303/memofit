---
id: features-learning-feat-learning-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01-technical-spec
layer: 2-spoke
keywords: ["FEAT-LEARNING-001", "TASK-P3-01", "memofit-api", "quiz_sessions", "system_configurations", "/api/v1/client/units/:id/start", "/api/v1/client/units/submit-step", "/api/v1/client/units/finish.", "/api/v1/learning/sessions/start", "unit", "session", "orchestrator", "engine", "dieu", "phoi", "phien", "hoc", "buoc", "api"]
related_code: ["memofit-api/src/services/unit-session.service.js", "memofit-api/src/controllers/unit-session.controller.js", "memofit-api/src/routes/unit-session.routes.js"]
ai_links: []
---

# Technical Specification: [FEAT-LEARNING-001] - Unit Session Orchestrator Engine Dieu phoi Phien hoc 3 Buoc API-UNIT-01

- **Mã tính năng**: `FEAT-LEARNING-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Unit Session Orchestrator Engine Dieu phoi Phien hoc 3 Buoc API-UNIT-01` (`FEAT-LEARNING-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Finite State Machine (3-Step Unit Session Orchestrator), Daily Streak Heartbeat Worker.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `POST /api/v1/learning/sessions/start, POST /api/v1/learning/sessions/step, quiz_sessions table`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `POST /api/v1/learning-units/:unitId/submit-step` | `LEARNER / USER` | Thực thi chức năng cốt lõi của tính năng `FEAT-LEARNING-001` |
| `GET` | `POST /api/v1/learning-units/:unitId/status` | `LEARNER / USER` | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

```typescript
export interface SubmitStepRequestDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  sessionId: string (UUID, required);\n  stepType: 'CARD_FLIP' | 'WORD_SCRAMBLE' | 'CLOZE_TEST';\n  userAnswers: Array<{ wordId: string;\n  isCorrect: boolean;\n  timeSpentSeconds: number }>
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

```json
{
    "success": true,
    "data": {
      "sessionId": "ses_882012",
      "completedStep": "WORD_SCRAMBLE",
      "nextStep": "CLOZE_TEST",
      "stepScore": 100,
      "totalSessionProgress": 66.6,
      "isSessionFinished": false
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `422` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/step-order-violation",
  "title": "Thứ tự bước học không hợp lệ trong phiên",
  "status": 422,
  "detail": "Học viên phải hoàn thành Bước 1 (Card Flip) trước khi gửi kết quả Bước 2 (Word Scramble).",
  "instance": "POST /api/v1/learning-units/:unitId/submit-step",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Học Viên
    participant UI as Presentation (Study Session Controller (memofit-web))
    participant Guard as Middleware & Security Guards
    participant Service as LearningSessionService & StreakEngine
    participant DB as PostgreSQL (learning_sessions, session_steps, user_streaks)

    Actor->>UI: Thao tác giao diện [Unit Session Orchestrator Engine Dieu phoi Phien hoc 3 Buoc API-UNIT-01]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Lưu vết từng bước học và duy trì chuỗi Streak học viên |
| `CLIENT_URL` | `memofit-api` | `URL` | Có | `http://localhost:5173` | Frontend React nhận thông báo kết thúc phiên học |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `STREAK_RESET_GRACE_HOURS` | `Integer` | `28` | Thời gian ân hạn chuỗi ngày học Streak (28 tiếng từ 00:00) |

---

## Smart Links · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

- Kiểm thử FEAT-LEARNING-001: 10 test case `TC-FEAT-LEARNING-001-01`…`TC-FEAT-LEARNING-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/learning/FEAT-LEARNING-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01/test-spec|FEAT-LEARNING-001 · test-spec]]).
- Lịch sử FEAT-LEARNING-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/learning/FEAT-LEARNING-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01/changelog|FEAT-LEARNING-001 · changelog]]).
- Bảng dữ liệu FEAT-LEARNING-001: `quiz_sessions`, `system_configurations` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).

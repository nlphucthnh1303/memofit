---
id: features-exam-feat-exam-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong-technical-spec
layer: 2-spoke
keywords: ["FEAT-EXAM-001", "TASK-P4-10", "memofit-api", "exam_questions", "exams", "system_configurations", "/api/v1/exams/placement", "/api/v1/exams/:id/submit.", "/api/v1/exams/start", "/api/v1/exams/submit", "api", "quan", "thi", "danh", "gia", "nang", "luc", "cham", "diem", "dong"]
related_code: ["memofit-api/src/controllers/exams.controller.js", "memofit-api/src/routes/exams.route.js", "memofit-api/src/controllers/exam_questions.controller.js", "memofit-api/src/routes/exam_questions.route.js"]
ai_links: []
---

# Technical Specification: [FEAT-EXAM-001] - API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong

- **Mã tính năng**: `FEAT-EXAM-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong` (`FEAT-EXAM-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Adaptive Placement Test Engine, Assessment Grading Strategy.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET /api/v1/exams/:id`, `POST /api/v1/exams/:id/submit`; bảng `exams`, `exam_questions`, `quiz_sessions`, `quiz_results` (không có `/exams/start`, `/exams/submit`, bảng `exam_submissions`).

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/exams` | Đã đăng nhập | Danh sách đề (phân trang, `search`) |
| `GET` | `/api/v1/exams/:id` | Đã đăng nhập | Đề kèm câu hỏi; học viên không nhận `correct_answer`, `wrong_answers`, `explanation` |
| `POST` | `/api/v1/exams/:id/submit` | Đã đăng nhập | Chấm so khớp đáp án, lưu `quiz_sessions` và `quiz_results`, trả `score_percent`, `cefr_level`, `estimated_toeic` |
| `POST`, `PUT`, `DELETE` | `/api/v1/exams`, `/api/v1/exams/:id` | `STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) | Tạo, sửa, xóa mềm đề |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/v1/exam-questions`, `/api/v1/exam-questions/multiple`, `/api/v1/exam-questions/:id` | Đọc: đã đăng nhập; ghi: `STAFF_CONTENT` | Gắn câu hỏi vào đề |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

```typescript
export interface SubmitPlacementExamDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  examId: string (UUID, required);\n  answers: Array<{ questionId: string;\n  selectedOption: string;\n  timeSpent: number }>
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

```json
{
    "success": true,
    "data": {
      "submissionId": "sub_771029",
      "totalScore": 82,
      "recommendedCefrLevel": "B1",
      "unlockedStages": ["A1", "A2", "B1"],
      "feedback": "Học viên nắm vững ngữ pháp cơ bản, khuyến nghị bắt đầu từ Unit 1 Chặng B1."
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `400` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/exam-time-exceeded",
  "title": "Thời gian làm bài thi đã vượt quá thời lượng quy định",
  "status": 400,
  "detail": "Bài thi placement có thời lượng 20 phút. Bài làm nộp muộn hơn 60 giây so với mốc kết thúc.",
  "instance": "POST /api/v1/exams/placement/submit",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Học Viên
    participant UI as Presentation (ExamView, ExamRunnerView (memofit-web))
    participant Guard as Middleware & Security Guards
    participant Service as exams.controller.js
    participant DB as PostgreSQL (exams, exam_questions, quiz_sessions, quiz_results)

    Actor->>UI: Thao tác giao diện [API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Lưu ngân hàng câu hỏi đề thi và kết quả chấm điểm phân lớp |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| Không có | - | - | Code không đọc khóa `PLACEMENT_EXAM_DURATION_MINUTES`; thời lượng lấy từ cột `exams.time_limit_minutes`, chỉ đếm ngược trên trình duyệt (mặc định 30 phút khi trống, `memofit-web/src/features/exam/ExamRunnerView.tsx:20`) |

---

## Smart Links · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

- Kiểm thử FEAT-EXAM-001: 10 test case `TC-FEAT-EXAM-001-01`…`TC-FEAT-EXAM-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/exam/FEAT-EXAM-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong/test-spec|FEAT-EXAM-001 · test-spec]]).
- Lịch sử FEAT-EXAM-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/exam/FEAT-EXAM-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong/changelog|FEAT-EXAM-001 · changelog]]).
- Bảng dữ liệu FEAT-EXAM-001: `exams`, `exam_questions`, `questions`, `quiz_sessions`, `quiz_results` thuộc `memofit-api/prisma/schema.prisma` ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).

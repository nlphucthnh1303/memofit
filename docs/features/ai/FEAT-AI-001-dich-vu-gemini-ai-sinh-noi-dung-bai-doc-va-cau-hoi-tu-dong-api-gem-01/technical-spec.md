---
id: features-ai-feat-ai-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01-technical-spec
layer: 2-spoke
keywords: ["FEAT-AI-001", "TASK-P2-07", "memofit-api", "questions", "system_configurations", "/api/v1/admin/ai/generate-passage", "/api/v1/admin/ai/generate-questions.", "/api/v1/ai/generate-passage", "/api/v1/ai/generate-questions", "dich", "gemini", "sinh", "noi", "dung", "bai", "doc", "cau", "hoi", "dong", "api"]
related_code: ["memofit-api/src/services/ai.service.js", "memofit-api/src/services/question.service.js", "memofit-api/src/controllers/ai.controller.js", "memofit-api/src/routes/ai.route.js"]
ai_links: []
---

# Technical Specification: [FEAT-AI-001] - Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01

- **Mã tính năng**: `FEAT-AI-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 3: AI Studio Soạn Thảo & Duyệt Câu Hỏi`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01` (`FEAT-AI-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Gemini AI Integration Adapter, Prompt Engineering Strategy Pattern, Token Bucket Rate Limiter.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `Gemini API Client, POST /api/v1/ai/generate-passage, POST /api/v1/ai/generate-questions`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `POST /api/v1/ai/generate-questions` | `STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) | Thực thi chức năng cốt lõi của tính năng `FEAT-AI-001` |
| `POST` | `POST /api/v1/ai/generate-passage` | `STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

```typescript
export interface GenerateDistractorsRequestDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  targetWord: string (required);\n  targetMeaning: string (required);\n  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';\n  contextSentence: string
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

```json
{
    "success": true,
    "data": {
      "word": "perseverance",
      "correctMeaning": "Sự kiên trì, bền chí",
      "distractors": [
        "Sự chần chừ, do dự",
        "Lòng khoan dung, độ lượng",
        "Thái độ hung hăng, khiêu khích"
      ],
      "promptTokensUsed": 45,
      "completionTokensUsed": 38
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `429` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/gemini-rate-limit",
  "title": "Vượt ngưỡng giới hạn gọi Google Gemini AI",
  "status": 429,
  "detail": "Tần suất yêu cầu phân tích ngữ pháp vượt ngưỡng cho phép. Tự động kích hoạt Exponential Backoff.",
  "instance": "POST /api/v1/ai/generate-distractors",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Hệ Thống / Học Viên
    participant UI as Presentation (AI Tutor Assistant Drawer (memofit-web))
    participant Guard as Middleware & Security Guards
    participant Service as AIService & GeminiAdapter
    participant DB as PostgreSQL (questions, reading_passages)

    Actor->>UI: Thao tác giao diện [Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `GEMINI_API_KEY` | `memofit-api` | `String` | Có (Secret) | `AIzaSyD-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX` | Khóa API Google Generative AI (Gemini 1.5 Pro) |
| `GEMINI_MODEL_NAME` | `memofit-api` | `String` | Không | `gemini-1.5-pro` | Model định danh xử lý sinh câu hỏi ngữ pháp và giải thích lỗi sai |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| Không có | | | Code không đặt thời gian chờ và không có fallback; lỗi Gemini trả 503 `AI_UNAVAILABLE` (`memofit-api/src/services/ai.service.js`); khóa `AI_REQUEST_TIMEOUT_MS` không tồn tại |

---

## Smart Links · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

- Kiểm thử FEAT-AI-001: 10 test case `TC-FEAT-AI-001-01`…`TC-FEAT-AI-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/ai/FEAT-AI-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01/test-spec|FEAT-AI-001 · test-spec]]).
- Lịch sử FEAT-AI-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/ai/FEAT-AI-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01/changelog|FEAT-AI-001 · changelog]]).
- Bảng dữ liệu FEAT-AI-001: `questions`, `system_configurations` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).

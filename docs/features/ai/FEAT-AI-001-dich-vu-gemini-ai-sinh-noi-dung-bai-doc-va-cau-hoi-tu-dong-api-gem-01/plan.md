---
id: features-ai-feat-ai-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01-plan
layer: 2-spoke
keywords: ["FEAT-AI-001", "TASK-P2-07", "memofit-api", "questions", "system_configurations", "/api/v1/admin/ai/generate-passage", "/api/v1/admin/ai/generate-questions.", "/api/v1/ai/generate-passage", "/api/v1/ai/generate-questions", "dich", "gemini", "sinh", "noi", "dung", "bai", "doc", "cau", "hoi", "dong", "api"]
related_code: ["memofit-api/src/services/gemini.service.js", "memofit-api/src/services/ai-generator.service.js", "memofit-api/src/controllers/ai.controller.js", "memofit-api/src/routes/ai.routes.js"]
ai_links:
  - target: "[[features/ai/FEAT-AI-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AI-001"
  - target: "[[features/ai/FEAT-AI-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AI-001"
---

# Implementation Plan: [FEAT-AI-001] - Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01

- **Mã tính năng**: `FEAT-AI-001`
- **Task ID**: `TASK-P2-07`
- **Mục tiêu tính năng**: Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Tích hợp SDK Google Gemini 2.5 với cơ chế Retry & Exponential Backoff, prompt engineering tạo bài đọc B1 và câu hỏi Cloze/MCQ có bẫy.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- **Backend Pattern**: Adapter Pattern (Gemini Client), Retry with Exponential Backoff, Factory Pattern (Prompt Builder)
- **Frontend Pattern**: N/A (Backend AI Engine)
- **Lý do lựa chọn & Cách áp dụng**: Đóng gói kết nối AI thành module độc lập, kiểm soát token quota và tự động parse định dạng JSON trả về từ LLM.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
Triển khai chức năng `Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/gemini.service.js` | Tạo mới | SDK Gemini 2.5 wrapper, retry logic, structured JSON output |
| `memofit-api/src/services/ai-generator.service.js` | Tạo mới | Dịch vụ sinh bài đọc B1 và sinh câu hỏi trắc nghiệm |
| `memofit-api/src/controllers/ai.controller.js` | Tạo mới | Endpoints sinh nội dung AI cho admin |
| `memofit-api/src/routes/ai.routes.js` | Tạo mới | Routes /api/v1/admin/ai/generate-passage và /generate-questions kèm Swagger |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- **Tầng Dữ Liệu**: POST /api/v1/admin/ai/generate-passage, POST /api/v1/admin/ai/generate-questions. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

- Đặc tả kỹ thuật FEAT-AI-001: endpoint `POST /api/v1/admin/ai/generate-passage`, `POST /api/v1/admin/ai/generate-questions.`; bảng `questions`, `system_configurations`; file chính `memofit-api/src/services/gemini.service.js`, `memofit-api/src/services/ai-generator.service.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AI-001] [[features/ai/FEAT-AI-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01/technical-spec|FEAT-AI-001 · technical-spec]]).
- Kiểm thử FEAT-AI-001: 10 test case `TC-FEAT-AI-001-01`…`TC-FEAT-AI-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AI-001] [[features/ai/FEAT-AI-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01/test-spec|FEAT-AI-001 · test-spec]]).
- Lịch sử FEAT-AI-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/ai/FEAT-AI-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01/changelog|FEAT-AI-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

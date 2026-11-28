---
id: features-ai-feat-ai-004-dich-vu-gemini-ai-phan-tich-loi-sai-ngu-phap-va-giai-thich-tieng-viet-api-gem-02-plan
layer: 2-spoke
keywords: ["FEAT-AI-004", "TASK-P3-07", "memofit-api", "questions", "system_configurations", "/api/v1/client/ai/analyze-grammar", "/api/v1/ai/explain-error", "/api/v1/ai/generate-distractors", "dich", "gemini", "phan", "tich", "loi", "sai", "ngu", "phap", "giai", "thich", "tieng", "viet"]
related_code: ["memofit-api/src/services/ai.service.js", "memofit-api/src/controllers/ai.controller.js"]
ai_links:
  - target: "[[features/ai/FEAT-AI-004-dich-vu-gemini-ai-phan-tich-loi-sai-ngu-phap-va-giai-thich-tieng-viet-api-gem-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AI-004"
  - target: "[[features/ai/FEAT-AI-004-dich-vu-gemini-ai-phan-tich-loi-sai-ngu-phap-va-giai-thich-tieng-viet-api-gem-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AI-004"
---

# Implementation Plan: [FEAT-AI-004] - Dich vu Gemini AI Phan tich Loi sai Ngu phap va Giai thich Tieng Viet API-GEM-02

- **Mã tính năng**: `FEAT-AI-004`
- **Task ID**: `TASK-P3-07`
- **Mục tiêu tính năng**: Dich vu Gemini AI Phan tich Loi sai Ngu phap va Giai thich Tieng Viet API-GEM-02
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Đã được thay thế bởi FEAT-TOEIC-006
> - Quy tắc liên quan: BR-TUT-01, BR-TUT-02, BR-TUT-03, BR-TUT-04, BR-PAY-06, BR-SYS-03, BR-ADP-01
> - Chênh lệch với đặc tả: plan nêu "Fallback Response Gate" và cache LRU trả lời các lỗi phổ biến, tức trả nội dung không do AI phân tích cho đúng câu của học viên (trái BR-TUT-01, BR-LIM-02); code không có các cơ chế này. Tài liệu không có gợi mở theo nấc trước khi nộp (BR-TUT-02), không có ví dụ tương tự sau khi nộp (BR-TUT-03), không có hạn mức (BR-PAY-06). Luồng "cỗ máy học 3 bước" trong changelog và test-spec đã bị gỡ khỏi web (đã sửa).
> - Sai lệch với code: không có `grammar-analyzer.service.js`; thật là `analyzeGrammarError` (`memofit-api/src/services/ai.service.js:222-296`) và `analyzeError` (`controllers/ai.controller.js:128-184`) (đã sửa). Endpoint thật `POST /api/v1/ai/analyze-error` (`ai.route.js:11`), body `questionText, userAnswer, correctAnswer, passageContent?, mode SOCRATIC|EXPLAIN, hintLevel 1–3, questionId?` (`validators/admin.validators.js:243-251`); không có `/client/ai/analyze-grammar`, `/ai/explain-error`, `user_sentence`. Endpoint không trừ AI credit (chỉ `writing.service.js:374`, `toeic.service.js:787,971` gọi `consumeAiCredit`). Web chỉ mở gia sư sau khi nộp sai và đã hiện đáp án (`memofit-web/src/features/reading/ReadingView.tsx:254-260`). DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-06, OQ-16

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Gia sư AI thông minh: phân tích câu trả lời của học viên, chỉ ra lỗi sai thì, giới từ, mạo từ và giải thích ngắn gọn bằng tiếng Việt.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai
- **Backend Pattern**: Strategy Pattern (Grammar Analysis Strategy), In-Memory Cache (LRU), Fallback Response Gate
- **Frontend Pattern**: N/A (Backend AI Service)
- **Lý do lựa chọn & Cách áp dụng**: Phân tích cấu trúc câu bằng Gemini AI, cache kết quả các lỗi phổ biến để tối ưu thời gian phản hồi dưới 1 giây.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai
Triển khai chức năng `Dich vu Gemini AI Phan tich Loi sai Ngu phap va Giai thich Tieng Viet API-GEM-02` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/ai.service.js` (`analyzeGrammarError`) | Sửa đổi | Gọi Gemini AI phân tích lỗi sai và format kết quả (không có cache, không có fallback) |
| `memofit-api/src/controllers/ai.controller.js` | Sửa đổi | Endpoint POST /api/v1/ai/analyze-error (`analyzeError`) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai
- **Tầng Dữ Liệu**: POST /api/v1/ai/analyze-error (body: questionText, userAnswer, correctAnswer, passageContent?, mode, hintLevel, questionId?). Có Swagger specs.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-AI-004 Dich vu Gemini AI Phan tich Loi sai

- Đặc tả kỹ thuật FEAT-AI-004: endpoint `POST /api/v1/ai/analyze-error`; bảng `questions`, `system_configurations`; file chính `memofit-api/src/services/ai.service.js`, `memofit-api/src/controllers/ai.controller.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AI-004] [[features/ai/FEAT-AI-004-dich-vu-gemini-ai-phan-tich-loi-sai-ngu-phap-va-giai-thich-tieng-viet-api-gem-02/technical-spec|FEAT-AI-004 · technical-spec]]).
- Kiểm thử FEAT-AI-004: 10 test case `TC-FEAT-AI-004-01`…`TC-FEAT-AI-004-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AI-004] [[features/ai/FEAT-AI-004-dich-vu-gemini-ai-phan-tich-loi-sai-ngu-phap-va-giai-thich-tieng-viet-api-gem-02/test-spec|FEAT-AI-004 · test-spec]]).
- Lịch sử FEAT-AI-004: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/ai/FEAT-AI-004-dich-vu-gemini-ai-phan-tich-loi-sai-ngu-phap-va-giai-thich-tieng-viet-api-gem-02/changelog|FEAT-AI-004 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

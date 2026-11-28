---
id: features-ai-feat-ai-002-ai-studio-soan-bai-doc-va-tu-dong-sinh-cau-hoi-trac-nghiem-adm-ai-01-adm-ai-02-plan
layer: 2-spoke
keywords: ["FEAT-AI-002", "TASK-P2-08", "memofit-admin", "questions", "system_configurations", "/api/v1/ai/generate-distractors", "studio", "soan", "bai", "doc", "dong", "sinh", "cau", "hoi", "trac", "nghiem", "adm"]
related_code: ["memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts", "memofit-admin/src/app/components/ai-studio/question-generator/question-generator.html", "memofit-admin/src/app/services/ai.service.ts"]
ai_links:
  - target: "[[features/ai/FEAT-AI-002-ai-studio-soan-bai-doc-va-tu-dong-sinh-cau-hoi-trac-nghiem-adm-ai-01-adm-ai-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AI-002"
  - target: "[[features/ai/FEAT-AI-002-ai-studio-soan-bai-doc-va-tu-dong-sinh-cau-hoi-trac-nghiem-adm-ai-01-adm-ai-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AI-002"
---

# Implementation Plan: [FEAT-AI-002] - AI Studio Soan Bai doc va Tu dong Sinh Cau hoi Trac nghiem ADM-AI-01 ADM-AI-02

- **Mã tính năng**: `FEAT-AI-002`
- **Task ID**: `TASK-P2-08`
- **Mục tiêu tính năng**: AI Studio Soan Bai doc va Tu dong Sinh Cau hoi Trac nghiem ADM-AI-01 ADM-AI-02
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-06, BR-ADM-07, BR-ADM-08, BR-ADM-09, BR-LIM-02, BR-LIM-03
> - Chênh lệch với đặc tả: chế độ "VOCABULARY" và AI Reading Studio sinh tự do, không có đề gốc (BR-ADM-06, BR-LIM-02). Reading Studio hiển thị bài đọc ở dạng chỉ đọc rồi lưu thẳng vào Kho Bài Đọc, không nháp, không sửa, không duyệt (BR-ADM-07/08/09; `memofit-admin/src/app/components/ai-studio/reading-studio/reading-studio.ts:66-85`). Bấm "Lưu" ở chế độ VOCABULARY gọi lại AI với `autoSave: true`, nên câu lưu vào ngân hàng khác câu đã xem trước và tốn thêm lượt AI (`question-generator.ts:218-249`; BR-ADM-08, BR-LIM-03). Chế độ "ISOMORPHIC" đúng đặc tả thuộc FEAT-TOEIC-010.
> - Sai lệch với code: không có `components/generate-questions/*`; thật là `components/ai-studio/question-generator/question-generator.ts|html` và `components/ai-studio/reading-studio/reading-studio.ts|html` (đã sửa); `services/ai.service.ts` gọi `/ai/generate-passage`, `/ai/generate-questions` (`ai.service.ts:73,82`). Không có `/ai/generate-distractors`. DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-05

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Giao diện AI Studio trên Admin: chọn từ vựng từ kho, cấu hình độ khó, bấm sinh bài đọc hoặc câu hỏi và chỉnh sửa trước khi lưu.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: AI-UI Pattern, Presentational-Container Pattern, Angular Signals
- **Lý do lựa chọn & Cách áp dụng**: Hiển thị trạng thái loading AI sinh động, cho phép biên tập viên duyệt và chỉnh sửa trực tiếp nội dung AI sinh.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong
Triển khai chức năng `AI Studio Soan Bai doc va Tu dong Sinh Cau hoi Trac nghiem ADM-AI-01 ADM-AI-02` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts` | Sửa đổi | Tích hợp gọi API Gemini AI Studio |
| `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.html` | Sửa đổi | UI AI Studio tối giản, nút bấm tạo bài đọc/câu hỏi |
| `memofit-admin/src/app/services/ai.service.ts` | Tạo mới | Service gọi API Gemini AI của memofit-api |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong
- **Tầng Dữ Liệu**: Gọi API POST /api/v1/ai/generate-passage, POST /api/v1/ai/generate-questions, POST /api/v1/toeic/templates/:id/generate-isomorphic, POST /api/v1/questions và POST /api/v1/curriculum/reading-passages. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-AI-002 AI Studio Soan Bai doc va Tu dong

- Đặc tả kỹ thuật FEAT-AI-002: endpoint `POST /api/v1/ai/generate-questions`, `POST /api/v1/ai/generate-passage`; bảng `questions`, `system_configurations`; file chính `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts`, `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AI-002] [[features/ai/FEAT-AI-002-ai-studio-soan-bai-doc-va-tu-dong-sinh-cau-hoi-trac-nghiem-adm-ai-01-adm-ai-02/technical-spec|FEAT-AI-002 · technical-spec]]).
- Kiểm thử FEAT-AI-002: 10 test case `TC-FEAT-AI-002-01`…`TC-FEAT-AI-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AI-002] [[features/ai/FEAT-AI-002-ai-studio-soan-bai-doc-va-tu-dong-sinh-cau-hoi-trac-nghiem-adm-ai-01-adm-ai-02/test-spec|FEAT-AI-002 · test-spec]]).
- Lịch sử FEAT-AI-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/ai/FEAT-AI-002-ai-studio-soan-bai-doc-va-tu-dong-sinh-cau-hoi-trac-nghiem-adm-ai-01-adm-ai-02/changelog|FEAT-AI-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

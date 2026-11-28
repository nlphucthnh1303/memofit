---
id: features-ai-feat-ai-003-quan-tri-ai-prompt-templates-va-ngan-hang-cau-hoi-kiem-duyet-adm-ai-03-adm-ques-01-plan
layer: 2-spoke
keywords: ["FEAT-AI-003", "TASK-P2-09", "memofit-admin", "ai_prompt_templates", "questions", "system_configurations", "/api/v1/admin/questions/pending", "/api/v1/admin/questions/:id/approve.", "/api/v1/ai/generate-distractors", "quan", "tri", "prompt", "templates", "ngan", "hang", "cau", "hoi", "kiem", "duyet", "adm"]
related_code: ["memofit-admin/src/app/components/ai-studio/prompt-templates/prompt-templates.ts", "memofit-admin/src/app/components/question-bank/question-bank.ts"]
ai_links:
  - target: "[[features/ai/FEAT-AI-003-quan-tri-ai-prompt-templates-va-ngan-hang-cau-hoi-kiem-duyet-adm-ai-03-adm-ques-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AI-003"
  - target: "[[features/ai/FEAT-AI-003-quan-tri-ai-prompt-templates-va-ngan-hang-cau-hoi-kiem-duyet-adm-ai-03-adm-ques-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AI-003"
---

# Implementation Plan: [FEAT-AI-003] - Quan tri AI Prompt Templates va Ngan hang Cau hoi Kiem duyet ADM-AI-03 ADM-QUES-01

- **Mã tính năng**: `FEAT-AI-003`
- **Task ID**: `TASK-P2-09`
- **Mục tiêu tính năng**: Quan tri AI Prompt Templates va Ngan hang Cau hoi Kiem duyet ADM-AI-03 ADM-QUES-01
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-08, BR-ADM-09, BR-LIM-02
> - Chênh lệch với đặc tả: Ngân hàng câu hỏi có nút "Duyệt tất cả câu chờ" duyệt hàng loạt, không xem từng câu cạnh đề gốc (`memofit-admin/src/app/components/question-bank/question-bank.ts:172-179`, `question-bank.html:9-12`), trái BR-ADM-08. "Từ chối" chỉ đặt lại `is_approved=false`, không phân biệt với bản nháp đang chờ (`question-bank.ts:112-116`), trái BR-ADM-09 (Xuất bản hoặc Từ chối). Mẫu prompt chỉnh ở admin không được dùng khi sinh vì prompt cố định trong `memofit-api/src/services/ai.service.js`, nên màn mẫu prompt không có tác dụng thật.
> - Sai lệch với code: không có `ai-templates/ai-template-list.component.ts`, `questions/question-bank.component.ts`; thật là `components/ai-studio/prompt-templates/prompt-templates.ts` và `components/question-bank/question-bank.ts` (đã sửa). Mẫu prompt lưu ở `system_configurations` khóa `AI_PROMPT_TEMPLATES` qua `GET/PUT /api/v1/ai/prompt-templates` (`ai.controller.js:85-126`, `ai.route.js:12-13`); bảng `ai_prompt_templates` có trong schema (`schema.prisma:64-73`, cột `prompt_code`, không phải `template_code`) nhưng code không dùng. Duyệt qua `GET /api/v1/questions?is_approved=false` và `PUT /api/v1/questions/:id/moderate` (`questions.route.js:33,37-38`); không có `/admin/questions/pending`, `/:id/approve` (đã sửa). Cột `questions.is_approved` mặc định `true` (`schema.prisma:417`). Vai trò thật `SUPER_ADMIN/ADMIN/MODERATOR` (`middleware/rbac.middleware.js:11-12`), không có `CONTENT_EDITOR`. DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-18

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Màn hình tinh chỉnh prompt mẫu (lưu ở `system_configurations` khóa `AI_PROMPT_TEMPLATES`; bảng `ai_prompt_templates` không được code dùng) và phê duyệt câu hỏi (questions.is_approved) trong ngân hàng câu hỏi.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Template Method Pattern, Approval Workflow Pattern
- **Lý do lựa chọn & Cách áp dụng**: Đảm bảo chất lượng học liệu trước khi xuất bản ra ứng dụng của học viên.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang
Triển khai chức năng `Quan tri AI Prompt Templates va Ngan hang Cau hoi Kiem duyet ADM-AI-03 ADM-QUES-01` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/ai-studio/prompt-templates/prompt-templates.ts` | Tạo mới | Quản lý các prompt templates gửi cho Gemini |
| `memofit-admin/src/app/components/question-bank/question-bank.ts` | Tạo mới | Ngân hàng câu hỏi kiểm duyệt và gắn cờ is_approved |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang
- **Tầng Dữ Liệu**: GET /api/v1/questions?is_approved=false, PUT /api/v1/questions/:id/moderate, GET/PUT /api/v1/ai/prompt-templates. Có Swagger docs.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-AI-003 Quan tri AI Prompt Templates va Ngan hang

- Đặc tả kỹ thuật FEAT-AI-003: endpoint `GET /api/v1/questions?is_approved=false`, `PUT /api/v1/questions/:id/moderate`; bảng `ai_prompt_templates`, `questions`, `system_configurations`; file chính `memofit-admin/src/app/components/ai-studio/prompt-templates/prompt-templates.ts`, `memofit-admin/src/app/components/question-bank/question-bank.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AI-003] [[features/ai/FEAT-AI-003-quan-tri-ai-prompt-templates-va-ngan-hang-cau-hoi-kiem-duyet-adm-ai-03-adm-ques-01/technical-spec|FEAT-AI-003 · technical-spec]]).
- Kiểm thử FEAT-AI-003: 10 test case `TC-FEAT-AI-003-01`…`TC-FEAT-AI-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AI-003] [[features/ai/FEAT-AI-003-quan-tri-ai-prompt-templates-va-ngan-hang-cau-hoi-kiem-duyet-adm-ai-03-adm-ques-01/test-spec|FEAT-AI-003 · test-spec]]).
- Lịch sử FEAT-AI-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/ai/FEAT-AI-003-quan-tri-ai-prompt-templates-va-ngan-hang-cau-hoi-kiem-duyet-adm-ai-03-adm-ques-01/changelog|FEAT-AI-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

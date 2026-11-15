---
id: features-ai-feat-ai-005-ai-feedback-gia-su-ngu-phap-truc-quan-khi-lam-sai-web-unit-05-plan
layer: 2-spoke
keywords: ["FEAT-AI-005", "TASK-P3-08", "memofit-web", "questions", "system_configurations", "/api/v1/ai/generate-distractors", "feedback", "gia", "ngu", "phap", "truc", "quan", "khi", "lam", "sai", "web", "unit"]
related_code: ["memofit-web/src/features/lesson/GrammarFeedbackBanner.tsx", "memofit-web/src/features/lesson/DiffHighlight.tsx"]
ai_links:
  - target: "[[features/ai/FEAT-AI-005-ai-feedback-gia-su-ngu-phap-truc-quan-khi-lam-sai-web-unit-05/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AI-005"
  - target: "[[features/ai/FEAT-AI-005-ai-feedback-gia-su-ngu-phap-truc-quan-khi-lam-sai-web-unit-05/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AI-005"
---

# Implementation Plan: [FEAT-AI-005] - AI Feedback Gia su Ngu phap Truc quan khi Lam sai WEB-UNIT-05

- **Mã tính năng**: `FEAT-AI-005`
- **Task ID**: `TASK-P3-08`
- **Mục tiêu tính năng**: AI Feedback Gia su Ngu phap Truc quan khi Lam sai WEB-UNIT-05
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Hiển thị giải thích lỗi sai ngữ pháp từ Gemini AI trực quan ngay dưới ô nhập liệu khi học viên làm sai, phong cách tối giản.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: AI-UI Pattern (Drawer / Animated Banner), Framer Motion AnimatePresence
- **Lý do lựa chọn & Cách áp dụng**: Banner giải thích trượt lên mượt mà khi phát hiện lỗi, làm nổi bật từ bị sai và gợi ý cách sửa.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan
Triển khai chức năng `AI Feedback Gia su Ngu phap Truc quan khi Lam sai WEB-UNIT-05` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/GrammarFeedbackBanner.tsx` | Tạo mới | Banner giải thích lỗi ngữ pháp bằng tiếng Việt |
| `memofit-web/src/features/lesson/DiffHighlight.tsx` | Tạo mới | Highlight so sánh câu học viên gõ với câu mẫu |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan
- **Tầng Dữ Liệu**: Kết nối API /api/v1/client/ai/analyze-grammar. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-AI-005 AI Feedback Gia su Ngu phap Truc quan

- Đặc tả kỹ thuật FEAT-AI-005: endpoint `POST /api/v1/ai/generate-distractors`; bảng `questions`, `system_configurations`; file chính `memofit-web/src/features/lesson/GrammarFeedbackBanner.tsx`, `memofit-web/src/features/lesson/DiffHighlight.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AI-005] [[features/ai/FEAT-AI-005-ai-feedback-gia-su-ngu-phap-truc-quan-khi-lam-sai-web-unit-05/technical-spec|FEAT-AI-005 · technical-spec]]).
- Kiểm thử FEAT-AI-005: 10 test case `TC-FEAT-AI-005-01`…`TC-FEAT-AI-005-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AI-005] [[features/ai/FEAT-AI-005-ai-feedback-gia-su-ngu-phap-truc-quan-khi-lam-sai-web-unit-05/test-spec|FEAT-AI-005 · test-spec]]).
- Lịch sử FEAT-AI-005: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/ai/FEAT-AI-005-ai-feedback-gia-su-ngu-phap-truc-quan-khi-lam-sai-web-unit-05/changelog|FEAT-AI-005 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

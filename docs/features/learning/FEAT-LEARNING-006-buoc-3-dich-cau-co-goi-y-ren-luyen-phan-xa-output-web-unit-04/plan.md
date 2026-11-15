---
id: features-learning-feat-learning-006-buoc-3-dich-cau-co-goi-y-ren-luyen-phan-xa-output-web-unit-04-plan
layer: 2-spoke
keywords: ["FEAT-LEARNING-006", "TASK-P3-06", "memofit-web", "system_configurations", "/api/v1/client/units/submit-step.", "/api/v1/learning-units/:unitId/submit-step", "/api/v1/learning-units/:unitId/status", "buoc", "dich", "cau", "goi", "ren", "luyen", "phan", "output", "web", "unit"]
related_code: ["memofit-web/src/features/writing/WritingPromptStep.tsx", "memofit-web/src/features/writing/RequiredTokensBar.tsx"]
ai_links:
  - target: "[[features/learning/FEAT-LEARNING-006-buoc-3-dich-cau-co-goi-y-ren-luyen-phan-xa-output-web-unit-04/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-006"
  - target: "[[features/learning/FEAT-LEARNING-006-buoc-3-dich-cau-co-goi-y-ren-luyen-phan-xa-output-web-unit-04/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-LEARNING-006"
---

# Implementation Plan: [FEAT-LEARNING-006] - Buoc 3 Dich cau Co goi y Ren luyen Phan xa Output WEB-UNIT-04

- **Mã tính năng**: `FEAT-LEARNING-006`
- **Task ID**: `TASK-P3-06`
- **Mục tiêu tính năng**: Buoc 3 Dich cau Co goi y Ren luyen Phan xa Output WEB-UNIT-04
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Luyện viết câu hoàn chỉnh dựa trên gợi ý từ khóa bắt buộc, rèn luyện kỹ năng viết câu tiếng Anh chuẩn xác.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Controlled Input Pattern, Keyboard Navigation, Debounce Hook
- **Lý do lựa chọn & Cách áp dụng**: Form nhập câu thanh lịch, phím Enter để nộp bài, kiểm tra sự hiện diện của từ khóa bắt buộc.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren
Triển khai chức năng `Buoc 3 Dich cau Co goi y Ren luyen Phan xa Output WEB-UNIT-04` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/writing/WritingPromptStep.tsx` | Tạo mới/Sửa | Giao diện bài tập dịch câu có gợi ý từ khóa |
| `memofit-web/src/features/writing/RequiredTokensBar.tsx` | Tạo mới | Thanh hiển thị các từ khóa bắt buộc phải có trong câu |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren
- **Tầng Dữ Liệu**: Gửi câu trả lời về POST /api/v1/client/units/submit-step. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-LEARNING-006 Buoc 3 Dich cau Co goi y Ren

- Đặc tả kỹ thuật FEAT-LEARNING-006: endpoint `POST /api/v1/client/units/submit-step.`, `POST /api/v1/learning-units/:unitId/submit-step`; bảng `system_configurations`; file chính `memofit-web/src/features/writing/WritingPromptStep.tsx`, `memofit-web/src/features/writing/RequiredTokensBar.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-006] [[features/learning/FEAT-LEARNING-006-buoc-3-dich-cau-co-goi-y-ren-luyen-phan-xa-output-web-unit-04/technical-spec|FEAT-LEARNING-006 · technical-spec]]).
- Kiểm thử FEAT-LEARNING-006: 10 test case `TC-FEAT-LEARNING-006-01`…`TC-FEAT-LEARNING-006-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-LEARNING-006] [[features/learning/FEAT-LEARNING-006-buoc-3-dich-cau-co-goi-y-ren-luyen-phan-xa-output-web-unit-04/test-spec|FEAT-LEARNING-006 · test-spec]]).
- Lịch sử FEAT-LEARNING-006: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/learning/FEAT-LEARNING-006-buoc-3-dich-cau-co-goi-y-ren-luyen-phan-xa-output-web-unit-04/changelog|FEAT-LEARNING-006 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

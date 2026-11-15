---
id: features-learning-feat-learning-004-buoc-2-doc-hieu-tuong-tac-popover-tra-tu-nhanh-web-unit-02-plan
layer: 2-spoke
keywords: ["FEAT-LEARNING-004", "TASK-P3-04", "memofit-web", "reading_passages", "system_configurations", "/api/v1/learning-units/:unitId/submit-step", "/api/v1/learning-units/:unitId/status", "buoc", "doc", "hieu", "tuong", "tac", "popover", "tra", "nhanh", "web", "unit"]
related_code: ["memofit-web/src/features/lesson/ReadingStep.tsx", "memofit-web/src/features/lesson/InteractivePassage.tsx", "memofit-web/src/features/lesson/WordPopover.tsx"]
ai_links:
  - target: "[[features/learning/FEAT-LEARNING-004-buoc-2-doc-hieu-tuong-tac-popover-tra-tu-nhanh-web-unit-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-004"
  - target: "[[features/learning/FEAT-LEARNING-004-buoc-2-doc-hieu-tuong-tac-popover-tra-tu-nhanh-web-unit-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-LEARNING-004"
---

# Implementation Plan: [FEAT-LEARNING-004] - Buoc 2 Doc hieu Tuong tac Popover Tra tu Nhanh WEB-UNIT-02

- **Mã tính năng**: `FEAT-LEARNING-004`
- **Task ID**: `TASK-P3-04`
- **Mục tiêu tính năng**: Buoc 2 Doc hieu Tuong tac Popover Tra tu Nhanh WEB-UNIT-02
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bước 2 của Unit: Đọc đoạn văn ngắn B1; click vào bất kỳ từ nào để mở Popover tra nghĩa tiếng Việt và nghe phát âm tại chỗ.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Popover Compound Component, Tokenizer Pattern, Audio Sync Pattern
- **Lý do lựa chọn & Cách áp dụng**: Phân tách đoạn văn thành các token từ tương tác, hiển thị popover thông minh không tràn màn hình.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra
Triển khai chức năng `Buoc 2 Doc hieu Tuong tac Popover Tra tu Nhanh WEB-UNIT-02` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/ReadingStep.tsx` | Tạo mới | Màn hình Bước 2 hiển thị bài đọc và câu hỏi đọc hiểu |
| `memofit-web/src/features/lesson/InteractivePassage.tsx` | Tạo mới | Tokenizer đoạn văn và gắn popover tra từ nhanh |
| `memofit-web/src/features/lesson/WordPopover.tsx` | Tạo mới | Popover hiển thị nghĩa, phiên âm và nút nghe |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra
- **Tầng Dữ Liệu**: Nhận reading_passages từ Unit Session API. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-LEARNING-004 Buoc 2 Doc hieu Tuong tac Popover Tra

- Đặc tả kỹ thuật FEAT-LEARNING-004: endpoint `POST /api/v1/learning-units/:unitId/submit-step`, `POST /api/v1/learning-units/:unitId/status`; bảng `reading_passages`, `system_configurations`; file chính `memofit-web/src/features/lesson/ReadingStep.tsx`, `memofit-web/src/features/lesson/InteractivePassage.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-004] [[features/learning/FEAT-LEARNING-004-buoc-2-doc-hieu-tuong-tac-popover-tra-tu-nhanh-web-unit-02/technical-spec|FEAT-LEARNING-004 · technical-spec]]).
- Kiểm thử FEAT-LEARNING-004: 10 test case `TC-FEAT-LEARNING-004-01`…`TC-FEAT-LEARNING-004-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-LEARNING-004] [[features/learning/FEAT-LEARNING-004-buoc-2-doc-hieu-tuong-tac-popover-tra-tu-nhanh-web-unit-02/test-spec|FEAT-LEARNING-004 · test-spec]]).
- Lịch sử FEAT-LEARNING-004: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/learning/FEAT-LEARNING-004-buoc-2-doc-hieu-tuong-tac-popover-tra-tu-nhanh-web-unit-02/changelog|FEAT-LEARNING-004 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

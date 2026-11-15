---
id: features-learning-feat-learning-005-buoc-3-sap-xep-tu-vung-ghep-cau-hoan-chinh-scramble-web-unit-03-plan
layer: 2-spoke
keywords: ["FEAT-LEARNING-005", "TASK-P3-05", "memofit-web", "system_configurations", "/api/v1/learning-units/:unitId/submit-step", "/api/v1/learning-units/:unitId/status", "buoc", "sap", "xep", "vung", "ghep", "cau", "hoan", "chinh", "scramble", "web", "unit"]
related_code: ["memofit-web/src/features/lesson/SentenceScrambleStep.tsx", "memofit-web/src/features/lesson/WordToken.tsx"]
ai_links:
  - target: "[[features/learning/FEAT-LEARNING-005-buoc-3-sap-xep-tu-vung-ghep-cau-hoan-chinh-scramble-web-unit-03/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-005"
  - target: "[[features/learning/FEAT-LEARNING-005-buoc-3-sap-xep-tu-vung-ghep-cau-hoan-chinh-scramble-web-unit-03/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-LEARNING-005"
---

# Implementation Plan: [FEAT-LEARNING-005] - Buoc 3 Sap xep Tu vung Ghep cau Hoan chinh Scramble WEB-UNIT-03

- **Mã tính năng**: `FEAT-LEARNING-005`
- **Task ID**: `TASK-P3-05`
- **Mục tiêu tính năng**: Buoc 3 Sap xep Tu vung Ghep cau Hoan chinh Scramble WEB-UNIT-03
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bước 3 của Unit: Kéo thả hoặc click các token từ vựng ghép thành câu hoàn chỉnh với hiệu ứng spring physics của Framer Motion.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Drag & Drop Token Slot Pattern, Spring Physics Motion Pattern
- **Lý do lựa chọn & Cách áp dụng**: Tạo trải nghiệm ghép câu sinh động, hỗ trợ cả click để chọn và kéo thả cảm ứng mượt mà.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau
Triển khai chức năng `Buoc 3 Sap xep Tu vung Ghep cau Hoan chinh Scramble WEB-UNIT-03` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/SentenceScrambleStep.tsx` | Tạo mới | Màn hình ghép câu với các slot chứa từ |
| `memofit-web/src/features/lesson/WordToken.tsx` | Tạo mới | Token từ vựng có chuyển động spring physics |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau
- **Tầng Dữ Liệu**: Nhận câu hỏi SCRAMBLE từ Unit Session API. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-LEARNING-005 Buoc 3 Sap xep Tu vung Ghep cau

- Đặc tả kỹ thuật FEAT-LEARNING-005: endpoint `POST /api/v1/learning-units/:unitId/submit-step`, `POST /api/v1/learning-units/:unitId/status`; bảng `system_configurations`; file chính `memofit-web/src/features/lesson/SentenceScrambleStep.tsx`, `memofit-web/src/features/lesson/WordToken.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-005] [[features/learning/FEAT-LEARNING-005-buoc-3-sap-xep-tu-vung-ghep-cau-hoan-chinh-scramble-web-unit-03/technical-spec|FEAT-LEARNING-005 · technical-spec]]).
- Kiểm thử FEAT-LEARNING-005: 10 test case `TC-FEAT-LEARNING-005-01`…`TC-FEAT-LEARNING-005-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-LEARNING-005] [[features/learning/FEAT-LEARNING-005-buoc-3-sap-xep-tu-vung-ghep-cau-hoan-chinh-scramble-web-unit-03/test-spec|FEAT-LEARNING-005 · test-spec]]).
- Lịch sử FEAT-LEARNING-005: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/learning/FEAT-LEARNING-005-buoc-3-sap-xep-tu-vung-ghep-cau-hoan-chinh-scramble-web-unit-03/changelog|FEAT-LEARNING-005 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

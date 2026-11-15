---
id: features-learning-feat-learning-003-buoc-1-flashcard-tu-vung-tuong-tac-3d-framer-motion-web-unit-01-plan
layer: 2-spoke
keywords: ["FEAT-LEARNING-003", "TASK-P3-03", "memofit-web", "system_configurations", "vocabularies", "/api/v1/learning-units/:unitId/submit-step", "/api/v1/learning-units/:unitId/status", "buoc", "flashcard", "vung", "tuong", "tac", "framer", "motion", "web", "unit"]
related_code: ["memofit-web/src/features/lesson/FlashcardStep.tsx", "memofit-web/src/features/lesson/Flashcard3D.tsx", "memofit-web/src/hooks/useAudioPlayer.ts"]
ai_links:
  - target: "[[features/learning/FEAT-LEARNING-003-buoc-1-flashcard-tu-vung-tuong-tac-3d-framer-motion-web-unit-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-003"
  - target: "[[features/learning/FEAT-LEARNING-003-buoc-1-flashcard-tu-vung-tuong-tac-3d-framer-motion-web-unit-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-LEARNING-003"
---

# Implementation Plan: [FEAT-LEARNING-003] - Buoc 1 Flashcard Tu vung Tuong tac 3D Framer Motion WEB-UNIT-01

- **Mã tính năng**: `FEAT-LEARNING-003`
- **Task ID**: `TASK-P3-03`
- **Mục tiêu tính năng**: Buoc 1 Flashcard Tu vung Tuong tac 3D Framer Motion WEB-UNIT-01
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bước 1 của Unit: Lật thẻ flashcard 3D mượt mà bằng Framer Motion, phát âm audio chuẩn, hiển thị từ, IPA, nghĩa và ví dụ.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Presentational-Container Pattern, 3D Flip Card Pattern, Audio Hook Pattern
- **Lý do lựa chọn & Cách áp dụng**: Phân chia CardView thuần túy với logic điều khiển âm thanh và chuyển thẻ tiếp theo.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D
Triển khai chức năng `Buoc 1 Flashcard Tu vung Tuong tac 3D Framer Motion WEB-UNIT-01` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/FlashcardStep.tsx` | Tạo mới | Màn hình Bước 1 điều phối danh sách thẻ từ vựng |
| `memofit-web/src/features/lesson/Flashcard3D.tsx` | Tạo mới | Thẻ học 3D flip xoay 180 độ bằng Framer Motion |
| `memofit-web/src/hooks/useAudioPlayer.ts` | Tạo mới | Custom hook quản lý phát âm thanh từ vựng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D
- **Tầng Dữ Liệu**: Nhận danh sách vocabularies từ Unit Session API. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-LEARNING-003 Buoc 1 Flashcard Tu vung Tuong tac 3D

- Đặc tả kỹ thuật FEAT-LEARNING-003: endpoint `POST /api/v1/learning-units/:unitId/submit-step`, `POST /api/v1/learning-units/:unitId/status`; bảng `system_configurations`, `vocabularies`; file chính `memofit-web/src/features/lesson/FlashcardStep.tsx`, `memofit-web/src/features/lesson/Flashcard3D.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-003] [[features/learning/FEAT-LEARNING-003-buoc-1-flashcard-tu-vung-tuong-tac-3d-framer-motion-web-unit-01/technical-spec|FEAT-LEARNING-003 · technical-spec]]).
- Kiểm thử FEAT-LEARNING-003: 10 test case `TC-FEAT-LEARNING-003-01`…`TC-FEAT-LEARNING-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-LEARNING-003] [[features/learning/FEAT-LEARNING-003-buoc-1-flashcard-tu-vung-tuong-tac-3d-framer-motion-web-unit-01/test-spec|FEAT-LEARNING-003 · test-spec]]).
- Lịch sử FEAT-LEARNING-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/learning/FEAT-LEARNING-003-buoc-1-flashcard-tu-vung-tuong-tac-3d-framer-motion-web-unit-01/changelog|FEAT-LEARNING-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

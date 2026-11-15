---
id: features-learning-feat-learning-007-man-hinh-hoan-thanh-bai-hoc-victory-animation-toi-gian-web-unit-06-plan
layer: 2-spoke
keywords: ["FEAT-LEARNING-007", "TASK-P3-09", "memofit-web", "system_configurations", "/api/v1/client/units/finish.", "/api/v1/learning-units/:unitId/submit-step", "/api/v1/learning-units/:unitId/status", "man", "hinh", "hoan", "thanh", "bai", "hoc", "victory", "animation", "toi", "gian", "web", "unit"]
related_code: ["memofit-web/src/features/lesson/LessonVictoryScreen.tsx", "memofit-web/src/features/lesson/StatPill.tsx"]
ai_links:
  - target: "[[features/learning/FEAT-LEARNING-007-man-hinh-hoan-thanh-bai-hoc-victory-animation-toi-gian-web-unit-06/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-007"
  - target: "[[features/learning/FEAT-LEARNING-007-man-hinh-hoan-thanh-bai-hoc-victory-animation-toi-gian-web-unit-06/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-LEARNING-007"
---

# Implementation Plan: [FEAT-LEARNING-007] - Man hinh Hoan thanh Bai hoc Victory Animation Toi gian WEB-UNIT-06

- **Mã tính năng**: `FEAT-LEARNING-007`
- **Task ID**: `TASK-P3-09`
- **Mục tiêu tính năng**: Man hinh Hoan thanh Bai hoc Victory Animation Toi gian WEB-UNIT-06
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: Màn hình chúc mừng hoàn thành Unit thanh lịch, tối giản (không game hóa áp lực), cập nhật tiến trình mở khóa bài tiếp.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Micro-interactions Pattern, Success Motion Animation
- **Lý do lựa chọn & Cách áp dụng**: Tạo cảm giác thỏa mãn và tiến bộ nhẹ nhàng cho học viên mà không cần tính năng cày cuốc ảo.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation
Triển khai chức năng `Man hinh Hoan thanh Bai hoc Victory Animation Toi gian WEB-UNIT-06` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/LessonVictoryScreen.tsx` | Tạo mới | Màn hình hoàn thành bài học với animation thanh lịch |
| `memofit-web/src/features/lesson/StatPill.tsx` | Tạo mới | Thống kê số từ đã học và độ chính xác |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation
- **Tầng Dữ Liệu**: Gọi POST /api/v1/client/units/finish. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-LEARNING-007 Man hinh Hoan thanh Bai hoc Victory Animation

- Đặc tả kỹ thuật FEAT-LEARNING-007: endpoint `POST /api/v1/client/units/finish.`, `POST /api/v1/learning-units/:unitId/submit-step`; bảng `system_configurations`; file chính `memofit-web/src/features/lesson/LessonVictoryScreen.tsx`, `memofit-web/src/features/lesson/StatPill.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-007] [[features/learning/FEAT-LEARNING-007-man-hinh-hoan-thanh-bai-hoc-victory-animation-toi-gian-web-unit-06/technical-spec|FEAT-LEARNING-007 · technical-spec]]).
- Kiểm thử FEAT-LEARNING-007: 10 test case `TC-FEAT-LEARNING-007-01`…`TC-FEAT-LEARNING-007-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-LEARNING-007] [[features/learning/FEAT-LEARNING-007-man-hinh-hoan-thanh-bai-hoc-victory-animation-toi-gian-web-unit-06/test-spec|FEAT-LEARNING-007 · test-spec]]).
- Lịch sử FEAT-LEARNING-007: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/learning/FEAT-LEARNING-007-man-hinh-hoan-thanh-bai-hoc-victory-animation-toi-gian-web-unit-06/changelog|FEAT-LEARNING-007 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

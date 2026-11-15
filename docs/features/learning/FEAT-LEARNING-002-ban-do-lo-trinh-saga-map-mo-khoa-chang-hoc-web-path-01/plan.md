---
id: features-learning-feat-learning-002-ban-do-lo-trinh-saga-map-mo-khoa-chang-hoc-web-path-01-plan
layer: 2-spoke
keywords: ["FEAT-LEARNING-002", "TASK-P3-02", "memofit-web", "system_configurations", "/api/v1/learning-units/:unitId/submit-step", "/api/v1/learning-units/:unitId/status", "ban", "trinh", "saga", "map", "khoa", "chang", "hoc", "web", "path"]
related_code: ["memofit-web/src/features/roadmap/SagaMap.tsx", "memofit-web/src/features/roadmap/UnitNode.tsx", "memofit-web/src/stores/roadmapStore.ts"]
ai_links:
  - target: "[[features/learning/FEAT-LEARNING-002-ban-do-lo-trinh-saga-map-mo-khoa-chang-hoc-web-path-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-002"
  - target: "[[features/learning/FEAT-LEARNING-002-ban-do-lo-trinh-saga-map-mo-khoa-chang-hoc-web-path-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-LEARNING-002"
---

# Implementation Plan: [FEAT-LEARNING-002] - Ban do Lo trinh Saga Map Mo khoa Chang hoc WEB-PATH-01

- **Mã tính năng**: `FEAT-LEARNING-002`
- **Task ID**: `TASK-P3-02`
- **Mục tiêu tính năng**: Ban do Lo trinh Saga Map Mo khoa Chang hoc WEB-PATH-01
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Bản đồ lộ trình học uốn lượn tối giản (Linear/Apple aesthetic) hiển thị trạng thái các Unit: Đã học (Completed), Đang học (Current), Khóa (Locked).

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Compound Pattern, SVG / Canvas Curved Path Rendering, Framer Motion Animation
- **Lý do lựa chọn & Cách áp dụng**: Hiển thị cây bài học thanh lịch, các nút Unit có hiệu ứng đàn hồi và mở khóa mượt mà bằng Framer Motion.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa
Triển khai chức năng `Ban do Lo trinh Saga Map Mo khoa Chang hoc WEB-PATH-01` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/roadmap/SagaMap.tsx` | Tạo mới/Sửa | Render cây bài học uốn lượn bằng SVG path và Framer Motion |
| `memofit-web/src/features/roadmap/UnitNode.tsx` | Tạo mới | Node đại diện từng Unit với icon trạng thái (Locked/Active/Completed) |
| `memofit-web/src/stores/roadmapStore.ts` | Tạo mới | Zustand store lưu tiến trình lộ trình của học viên |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa
- **Tầng Dữ Liệu**: Gọi API /api/v1/client/paths/current và /api/v1/client/paths/progress. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-LEARNING-002 Ban do Lo trinh Saga Map Mo khoa

- Đặc tả kỹ thuật FEAT-LEARNING-002: endpoint `POST /api/v1/learning-units/:unitId/submit-step`, `POST /api/v1/learning-units/:unitId/status`; bảng `system_configurations`; file chính `memofit-web/src/features/roadmap/SagaMap.tsx`, `memofit-web/src/features/roadmap/UnitNode.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-002] [[features/learning/FEAT-LEARNING-002-ban-do-lo-trinh-saga-map-mo-khoa-chang-hoc-web-path-01/technical-spec|FEAT-LEARNING-002 · technical-spec]]).
- Kiểm thử FEAT-LEARNING-002: 10 test case `TC-FEAT-LEARNING-002-01`…`TC-FEAT-LEARNING-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-LEARNING-002] [[features/learning/FEAT-LEARNING-002-ban-do-lo-trinh-saga-map-mo-khoa-chang-hoc-web-path-01/test-spec|FEAT-LEARNING-002 · test-spec]]).
- Lịch sử FEAT-LEARNING-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/learning/FEAT-LEARNING-002-ban-do-lo-trinh-saga-map-mo-khoa-chang-hoc-web-path-01/changelog|FEAT-LEARNING-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

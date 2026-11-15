---
id: features-vocabulary-feat-vocabulary-004-so-tay-tu-vung-ca-nhan-bookmark-va-ghi-chu-rieng-web-note-01-plan
layer: 2-spoke
keywords: ["FEAT-VOCABULARY-004", "TASK-P4-03", "memofit-web", "system_configurations", "vocabularies", "/api/v1/client/notebook/words", "/api/v1/client/notebook/bookmark.", "/api/v1/vocabularies", "tay", "vung", "nhan", "bookmark", "ghi", "chu", "rieng", "web", "note"]
related_code: ["memofit-web/src/features/notebook/PersonalNotebook.tsx", "memofit-web/src/features/notebook/SavedWordCard.tsx"]
ai_links:
  - target: "[[features/vocabulary/FEAT-VOCABULARY-004-so-tay-tu-vung-ca-nhan-bookmark-va-ghi-chu-rieng-web-note-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-VOCABULARY-004"
  - target: "[[features/vocabulary/FEAT-VOCABULARY-004-so-tay-tu-vung-ca-nhan-bookmark-va-ghi-chu-rieng-web-note-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-VOCABULARY-004"
---

# Implementation Plan: [FEAT-VOCABULARY-004] - So tay Tu vung Ca nhan Bookmark va Ghi chu Rieng WEB-NOTE-01

- **Mã tính năng**: `FEAT-VOCABULARY-004`
- **Task ID**: `TASK-P4-03`
- **Mục tiêu tính năng**: So tay Tu vung Ca nhan Bookmark va Ghi chu Rieng WEB-NOTE-01
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: Sổ tay cá nhân: lưu lại các từ vựng tâm đắc hoặc khó nhớ, ghi chú giải thích cá nhân và lọc theo nhãn tags.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Custom Hook (useNotebook), Filter & Search Optimization
- **Lý do lựa chọn & Cách áp dụng**: Truy xuất nhanh sổ tay học viên, tìm kiếm tức thì không gián đoạn.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va
Triển khai chức năng `So tay Tu vung Ca nhan Bookmark va Ghi chu Rieng WEB-NOTE-01` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/notebook/PersonalNotebook.tsx` | Tạo mới | Trang sổ tay từ vựng của học viên |
| `memofit-web/src/features/notebook/SavedWordCard.tsx` | Tạo mới | Thẻ từ đã bookmark kèm ô sửa ghi chú nhanh |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va
- **Tầng Dữ Liệu**: GET /api/v1/client/notebook/words, POST /api/v1/client/notebook/bookmark. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-VOCABULARY-004 So tay Tu vung Ca nhan Bookmark va

- Đặc tả kỹ thuật FEAT-VOCABULARY-004: endpoint `GET /api/v1/client/notebook/words`, `POST /api/v1/client/notebook/bookmark.`; bảng `system_configurations`, `vocabularies`; file chính `memofit-web/src/features/notebook/PersonalNotebook.tsx`, `memofit-web/src/features/notebook/SavedWordCard.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-VOCABULARY-004] [[features/vocabulary/FEAT-VOCABULARY-004-so-tay-tu-vung-ca-nhan-bookmark-va-ghi-chu-rieng-web-note-01/technical-spec|FEAT-VOCABULARY-004 · technical-spec]]).
- Kiểm thử FEAT-VOCABULARY-004: 10 test case `TC-FEAT-VOCABULARY-004-01`…`TC-FEAT-VOCABULARY-004-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-VOCABULARY-004] [[features/vocabulary/FEAT-VOCABULARY-004-so-tay-tu-vung-ca-nhan-bookmark-va-ghi-chu-rieng-web-note-01/test-spec|FEAT-VOCABULARY-004 · test-spec]]).
- Lịch sử FEAT-VOCABULARY-004: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-004-so-tay-tu-vung-ca-nhan-bookmark-va-ghi-chu-rieng-web-note-01/changelog|FEAT-VOCABULARY-004 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

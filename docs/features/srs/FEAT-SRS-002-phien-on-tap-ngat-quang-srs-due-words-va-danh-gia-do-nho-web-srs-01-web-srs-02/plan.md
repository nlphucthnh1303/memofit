---
id: features-srs-feat-srs-002-phien-on-tap-ngat-quang-srs-due-words-va-danh-gia-do-nho-web-srs-01-web-srs-02-plan
layer: 2-spoke
keywords: ["FEAT-SRS-002", "TASK-P4-02", "memofit-web", "system_configurations", "user_vocabulary_progress", "/api/v1/client/srs/review.", "/api/v1/srs/review", "phien", "tap", "ngat", "quang", "srs", "due", "words", "danh", "gia", "nho", "web"]
related_code: ["memofit-web/src/features/srs/SrsReviewView.tsx", "memofit-web/src/features/srs/SrsFlashcardSession.tsx"]
ai_links:
  - target: "[[features/srs/FEAT-SRS-002-phien-on-tap-ngat-quang-srs-due-words-va-danh-gia-do-nho-web-srs-01-web-srs-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-SRS-002"
  - target: "[[features/srs/FEAT-SRS-002-phien-on-tap-ngat-quang-srs-due-words-va-danh-gia-do-nho-web-srs-01-web-srs-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-SRS-002"
---

# Implementation Plan: [FEAT-SRS-002] - Phien On tap Ngat quang SRS Due Words va Danh gia Do nho WEB-SRS-01 WEB-SRS-02

- **Mã tính năng**: `FEAT-SRS-002`
- **Task ID**: `TASK-P4-02`
- **Mục tiêu tính năng**: Phien On tap Ngat quang SRS Due Words va Danh gia Do nho WEB-SRS-01 WEB-SRS-02
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-FND-02, BR-ADP-01
> - Chênh lệch với đặc tả: web có 4 nút "Học lại / Khó / Tốt / Dễ" gửi rating 1 / 2 / 3 / 5 (`memofit-web/src/features/srs/SrsFlashcardSession.tsx:26-31`), trái 3 mức của BR-FND-02; "Khó" = rating 2 bị SM-2 coi là quên và đưa về 1 ngày; thẻ "Học lại" không quay lại trong phiên (`SrsFlashcardSession.tsx:53-85`). Tab tên "Ôn tập SM-2" (`navItems.ts:30`). Thay thế dự kiến: FEAT-TOEIC-014 (Planned).
> - Sai lệch với code: không có `SRSReviewSession.tsx`, `RecallRatingBar.tsx`; thật là `features/srs/SrsReviewView.tsx`, `SrsFlashcardSession.tsx` (đã sửa). Plan ghi 3 nút "Quên / Nhớ mang máng / Nhớ rõ", phím 1–3; code có 4 nút, phím 1–4 (changelog FEAT-SRS-001 cũng ghi "4 nút"). Endpoint thật như FEAT-SRS-001 (đã sửa). e2e `e2e/specs/03-srs-spaced-repetition.spec.ts` có nhưng chưa có bằng chứng đã chạy. DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-02

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Màn hình ôn tập từ vựng hàng ngày: lướt qua các thẻ từ đến hạn, chọn mức độ nhớ (Quên / Nhớ mang máng / Nhớ rõ) để SM-2 lên lịch.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Queue Manager Pattern, Presentational-Container Pattern, Keyboard Shortcuts
- **Lý do lựa chọn & Cách áp dụng**: Quản lý hàng đợi từ cần ôn mượt mà, hỗ trợ phím số 1-3 để đánh giá nhanh không cần click chuột.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
Triển khai chức năng `Phien On tap Ngat quang SRS Due Words va Danh gia Do nho WEB-SRS-01 WEB-SRS-02` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/srs/SrsReviewView.tsx` | Tạo mới | Màn hình phiên ôn tập từ vựng hàng ngày |
| `memofit-web/src/features/srs/SrsFlashcardSession.tsx` | Sửa đổi | Phiên lật thẻ và 4 nút đánh giá Học lại / Khó / Tốt / Dễ (rating 1 / 2 / 3 / 5), phím 1–4 |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- **Tầng Dữ Liệu**: Gọi API GET /api/v1/user-vocabulary-progress/due và POST /api/v1/user-vocabulary-progress/review. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

- Đặc tả kỹ thuật FEAT-SRS-002: endpoint `GET /api/v1/user-vocabulary-progress/due`, `POST /api/v1/user-vocabulary-progress/review`; bảng `system_configurations`, `user_vocabulary_progress`; file chính `memofit-web/src/features/srs/SrsReviewView.tsx`, `memofit-web/src/features/srs/SrsFlashcardSession.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-SRS-002] [[features/srs/FEAT-SRS-002-phien-on-tap-ngat-quang-srs-due-words-va-danh-gia-do-nho-web-srs-01-web-srs-02/technical-spec|FEAT-SRS-002 · technical-spec]]).
- Kiểm thử FEAT-SRS-002: 10 test case `TC-FEAT-SRS-002-01`…`TC-FEAT-SRS-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-SRS-002] [[features/srs/FEAT-SRS-002-phien-on-tap-ngat-quang-srs-due-words-va-danh-gia-do-nho-web-srs-01-web-srs-02/test-spec|FEAT-SRS-002 · test-spec]]).
- Lịch sử FEAT-SRS-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/srs/FEAT-SRS-002-phien-on-tap-ngat-quang-srs-due-words-va-danh-gia-do-nho-web-srs-01-web-srs-02/changelog|FEAT-SRS-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

---
id: features-uiweb-feat-uiweb-016-man-hinh-danh-gia-do-nho-tu-vung-sm-2-flashcard-session-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-016", "TASK-UIWEB-16", "memofit-web", "system_configurations", "/api/v1/user-vocabulary-progress/review", "man", "hinh", "danh", "gia", "nho", "vung", "flashcard", "session", "view"]
related_code: ["memofit-web/src/features/srs/SrsFlashcardSession.tsx", "memofit-web/src/services/srsService.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-016-man-hinh-danh-gia-do-nho-tu-vung-sm-2-flashcard-session-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-016"
  - target: "[[features/uiweb/FEAT-UIWEB-016-man-hinh-danh-gia-do-nho-tu-vung-sm-2-flashcard-session-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-016"
---

# Implementation Plan: [FEAT-UIWEB-016] - Man hinh Danh Gia Do Nho Tu Vung SM-2 Flashcard Session View

- **Mã tính năng**: `FEAT-UIWEB-016`
- **Task ID**: `TASK-UIWEB-16`
- **Mục tiêu tính năng**: Man hinh Danh Gia Do Nho Tu Vung SM-2 Flashcard Session View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-FND-02, BR-FND-01, BR-ADP-01
> - Chênh lệch với đặc tả: Code có 4 nút Học lại / Khó / Tốt / Dễ (rating 1 / 2 / 3 / 5, phím 1–4) và chu kỳ SM-2 1 → 6 → ×hệ số dễ (SrsFlashcardSession.tsx:26-31,120-121; sm2.service.js:63-80). BR-FND-02 cần 3 mức; từ "Quên" phải lặp lại ngay trong phiên (code chỉ sang thẻ tiếp, SrsFlashcardSession.tsx:80-84) và vào ngày hôm sau; "Đã thuộc" giãn 3 → 7 → 14 ngày. Chọn "Học lại" không được ghi vào Sổ lỗi sai (recordReview không gọi errorAdaptive), trái BR-ADP-01. Mặt sau thẻ thiếu collocation (BR-FND-01), âm thanh là giọng đọc của trình duyệt. Bản làm lại dự kiến: FEAT-TOEIC-014 (đang Planned).
> - Sai lệch với code: Tài liệu tự mâu thuẫn: plan ghi 3 nút (1 / 3 / 7 ngày, phím 1–3, `onRate(quality: 1|3|5)`), technical-spec và changelog ghi 4 nút như code; mô tả 3 nút được giữ vì gần đặc tả hơn code. Không có SrsFlashcardSessionView / RecallRatingBar / SrsProgressCounter; màn thật `features/srs/SrsFlashcardSession.tsx` gọi `POST /api/v1/user-vocabulary-progress/review` (srsService.ts:74-80). Dưới 1024px không vào được tab `srs` (Sidebar.tsx:39, BottomNav.tsx:8). Đã sửa đường dẫn file, endpoint, tham số cấu hình.
> - Điểm chờ chốt: OQ-02

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Phiên ôn tập thẻ từ SM-2: xem từ, bấm hiện nghĩa, 3 nút đánh giá độ nhớ (Quên: reset 1 ngày, Nhớ mang máng: 3 ngày, Nhớ rõ: 7 ngày), phím tắt 1-3.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung
- **Frontend Pattern**: Queue Iterator Pattern, Rating Action Bar, Keyboard Shortcuts (1, 2, 3)
- **Lý do lựa chọn & Cách áp dụng**: Hỗ trợ học viên ôn tập cực nhanh bằng bàn phím mà không cần rê chuột.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Danh Gia Do Nho Tu Vung SM-2 Flashcard Session View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: 3 nút đánh giá có màu sắc phân biệt tinh tế (Đỏ nhạt, Vàng nhạt, Xanh ngọc nhạt)..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung
- Tương tác với State Management: Due words queue, currentCard, onRate(quality: 1|3|5)..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/srs/SrsFlashcardSession.tsx` | Đã có | Lật thẻ, 4 nút đánh giá (phím 1–4) kèm số ngày ôn kế tiếp, thanh tiến độ |
| `memofit-web/src/services/srsService.ts` | Đã có | recordReview, calculateSm2Interval |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung
- **Tầng Trình Diễn**: 3 nút đánh giá có màu sắc phân biệt tinh tế (Đỏ nhạt, Vàng nhạt, Xanh ngọc nhạt)..
- **Tầng Logic & State**: Due words queue, currentCard, onRate(quality: 1|3|5)..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-016 Man hinh Danh Gia Do Nho Tu Vung

- Đặc tả kỹ thuật FEAT-UIWEB-016: endpoint `POST /api/v1/user-vocabulary-progress/review`, `GET /api/v1/analytics/streak`; bảng `user_vocabulary_progress`, `user_streak_history`, `system_configurations`; file chính `memofit-web/src/features/srs/SrsFlashcardSession.tsx`, `memofit-web/src/services/srsService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-016] [[features/uiweb/FEAT-UIWEB-016-man-hinh-danh-gia-do-nho-tu-vung-sm-2-flashcard-session-view/technical-spec|FEAT-UIWEB-016 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-016: 10 test case `TC-FEAT-UIWEB-016-01`…`TC-FEAT-UIWEB-016-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-016] [[features/uiweb/FEAT-UIWEB-016-man-hinh-danh-gia-do-nho-tu-vung-sm-2-flashcard-session-view/test-spec|FEAT-UIWEB-016 · test-spec]]).
- Lịch sử FEAT-UIWEB-016: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-016-man-hinh-danh-gia-do-nho-tu-vung-sm-2-flashcard-session-view/changelog|FEAT-UIWEB-016 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

---
id: features-uiweb-feat-uiweb-009-man-hinh-buoc-1-flashcard-deck-view-3d-flip-audio-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-009", "TASK-UIWEB-09", "memofit-web", "system_configurations", "vocabularies", "/api/v1/user-profiles/dashboard", "man", "hinh", "buoc", "flashcard", "deck", "view", "flip", "audio"]
related_code: ["memofit-web/src/features/lesson/FlashcardDeckView.tsx", "memofit-web/src/features/lesson/FlashcardItem3D.tsx", "memofit-web/src/features/lesson/DeckControls.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-009-man-hinh-buoc-1-flashcard-deck-view-3d-flip-audio/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-009"
  - target: "[[features/uiweb/FEAT-UIWEB-009-man-hinh-buoc-1-flashcard-deck-view-3d-flip-audio/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-009"
---

# Implementation Plan: [FEAT-UIWEB-009] - Man hinh Buoc 1 Flashcard Deck View 3D Flip Audio

- **Mã tính năng**: `FEAT-UIWEB-009`
- **Task ID**: `TASK-UIWEB-09`
- **Mục tiêu tính năng**: Man hinh Buoc 1 Flashcard Deck View 3D Flip Audio
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bước 1 của Unit: Lật thẻ flashcard 3D mượt mà bằng Framer Motion (Mặt trước: từ, IPA, audio; Mặt sau: nghĩa, ví dụ, collocations).

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D
- **Frontend Pattern**: 3D Card Flip Motion, Custom Audio Hook (Web Audio API), Swipe / Keyboard Deck Navigation
- **Lý do lựa chọn & Cách áp dụng**: Tạo trải nghiệm học từ mới sinh động, hỗ trợ phím Space để lật thẻ và phím mũi tên để chuyển thẻ.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Buoc 1 Flashcard Deck View 3D Flip Audio` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Thẻ có độ bóng nhẹ, chữ to rõ, nút phát âm loa có animation sóng âm khi đang phát..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D
- Tương tác với State Management: FlashcardDeckView: vocabularies list, currentIndex, isFlipped, onCompleteStep1()..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/FlashcardDeckView.tsx` | Tạo mới | Màn hình điều phối danh sách thẻ từ vựng của Unit |
| `memofit-web/src/features/lesson/FlashcardItem3D.tsx` | Tạo mới | Thẻ lật 3D có perspective 1000px và rotateY 180deg |
| `memofit-web/src/features/lesson/DeckControls.tsx` | Tạo mới | Các nút điều hướng thẻ trước/sau và đếm số thẻ 1/10 |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D
- **Tầng Trình Diễn**: Thẻ có độ bóng nhẹ, chữ to rõ, nút phát âm loa có animation sóng âm khi đang phát..
- **Tầng Logic & State**: FlashcardDeckView: vocabularies list, currentIndex, isFlipped, onCompleteStep1()..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-009 Man hinh Buoc 1 Flashcard Deck View 3D

- Đặc tả kỹ thuật FEAT-UIWEB-009: endpoint `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`, `vocabularies`; file chính `memofit-web/src/features/lesson/FlashcardDeckView.tsx`, `memofit-web/src/features/lesson/FlashcardItem3D.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-009] [[features/uiweb/FEAT-UIWEB-009-man-hinh-buoc-1-flashcard-deck-view-3d-flip-audio/technical-spec|FEAT-UIWEB-009 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-009: 10 test case `TC-FEAT-UIWEB-009-01`…`TC-FEAT-UIWEB-009-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-009] [[features/uiweb/FEAT-UIWEB-009-man-hinh-buoc-1-flashcard-deck-view-3d-flip-audio/test-spec|FEAT-UIWEB-009 · test-spec]]).
- Lịch sử FEAT-UIWEB-009: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-009-man-hinh-buoc-1-flashcard-deck-view-3d-flip-audio/changelog|FEAT-UIWEB-009 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

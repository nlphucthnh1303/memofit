---
id: features-uiweb-feat-uiweb-017-trang-so-tay-tu-vung-ca-nhan-personal-notebook-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-017", "TASK-UIWEB-17", "memofit-web", "system_configurations", "user_saved_vocabularies", "/api/v1/vocabularies/saved", "trang", "tay", "vung", "nhan", "personal", "notebook", "view"]
related_code: ["memofit-web/src/features/notebook/VocabularyNotebookModal.tsx", "memofit-web/src/services/vocabularyService.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-017-trang-so-tay-tu-vung-ca-nhan-personal-notebook-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-017"
  - target: "[[features/uiweb/FEAT-UIWEB-017-trang-so-tay-tu-vung-ca-nhan-personal-notebook-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-017"
---

# Implementation Plan: [FEAT-UIWEB-017] - Trang So Tay Tu Vung Ca Nhan Personal Notebook View

- **Mã tính năng**: `FEAT-UIWEB-017`
- **Task ID**: `TASK-UIWEB-17`
- **Mục tiêu tính năng**: Trang So Tay Tu Vung Ca Nhan Personal Notebook View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả (thiếu BR-RDG-06)
> - Quy tắc liên quan: BR-RDG-06, BR-FND-05
> - Chênh lệch với đặc tả: BR-RDG-06 yêu cầu nhấn một từ trên bài đọc để xem nghĩa và lưu về sổ từ vựng của Nền tảng; tài liệu không có lối vào này và `ReadingView.tsx` không có tra / lưu từ. Hiện chỉ lưu được từ ở thẻ từ Nền tảng (FoundationView.tsx:138-149) và phần nhận xét Writing (WritingFeedbackPane.tsx:67).
> - Sai lệch với code: Màn sổ tay `VocabularyNotebookModal.tsx` có trong code nhưng không được import hay render ở đâu: học viên lưu được từ mà không mở được sổ. Modal lọc theo từ loại chứ không theo tag, không debounce, nuốt lỗi tải / xóa / sửa ghi chú (VocabularyNotebookModal.tsx:24-34,50-55,72-80). Không có PersonalNotebookView / NotebookWordCard / NotebookTagFilter, không có `GET /api/v1/users/notebook`; bảng `user_vocabularies` không tồn tại (thật: `user_saved_vocabularies`, API `/api/v1/vocabularies/saved`, vocabularies.route.js:46-54). Changelog cũ ghi đã triển khai và kiểm thử (đã ghi chú sửa). Đã sửa đường dẫn file, endpoint, tên bảng.
> - Điểm chờ chốt: Không. Đề xuất OQ mới: sổ từ vựng đặt trong tab Nền tảng hay là màn riêng.

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: Sổ tay từ vựng: danh sách từ đã bookmark, bộ lọc theo tag cá nhân (`#kho`, `#tam-dac`), sửa ghi chú nhanh tại chỗ, tìm kiếm từ tức thì.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal
- **Frontend Pattern**: Filter & Searchable List Pattern, Inline Edit Note Pattern, Tag Filter Pills
- **Lý do lựa chọn & Cách áp dụng**: Giúp học viên dễ dàng xem lại các từ khó mà mình tự tay lưu lại trong quá trình học.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang So Tay Tu Vung Ca Nhan Personal Notebook View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Ô tìm kiếm có debounce 300ms, nút gỡ bookmark có icon thùng rác nhỏ gọn..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal
- Tương tác với State Management: Tải danh sách từ user_saved_vocabularies kèm vocabulary details..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/notebook/VocabularyNotebookModal.tsx` | Đã có | Danh sách từ đã lưu, tìm kiếm, lọc theo từ loại, sửa ghi chú, gỡ từ (hiện không được render ở đâu) |
| `memofit-web/src/services/vocabularyService.ts` | Đã có | getSavedVocabularies, saveVocabulary, personalSaveVocabulary, updateSavedVocabularyNote, removeSavedVocabulary |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal
- **Tầng Trình Diễn**: Ô tìm kiếm có debounce 300ms, nút gỡ bookmark có icon thùng rác nhỏ gọn..
- **Tầng Logic & State**: Tải danh sách từ user_saved_vocabularies kèm vocabulary details..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-017 Trang So Tay Tu Vung Ca Nhan Personal

- Đặc tả kỹ thuật FEAT-UIWEB-017: endpoint `GET /api/v1/vocabularies/saved`, `POST /api/v1/vocabularies/saved`, `POST /api/v1/vocabularies/personal-save`, `PUT / DELETE /api/v1/vocabularies/saved/:vocabId`; bảng `user_saved_vocabularies`; file chính `memofit-web/src/features/notebook/VocabularyNotebookModal.tsx`, `memofit-web/src/services/vocabularyService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-017] [[features/uiweb/FEAT-UIWEB-017-trang-so-tay-tu-vung-ca-nhan-personal-notebook-view/technical-spec|FEAT-UIWEB-017 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-017: 10 test case `TC-FEAT-UIWEB-017-01`…`TC-FEAT-UIWEB-017-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-017] [[features/uiweb/FEAT-UIWEB-017-trang-so-tay-tu-vung-ca-nhan-personal-notebook-view/test-spec|FEAT-UIWEB-017 · test-spec]]).
- Lịch sử FEAT-UIWEB-017: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-017-trang-so-tay-tu-vung-ca-nhan-personal-notebook-view/changelog|FEAT-UIWEB-017 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

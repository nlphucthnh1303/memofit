---
id: features-uiadm-feat-uiadm-003-man-hinh-bien-tap-chi-tiet-cap-do-cefr-level-editor-modal-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-003", "TASK-UIADM-03", "memofit-admin", "system_configurations", "/api/v1/admin/paths", "/api/v1/admin/paths/:id..", "/api/v1/curriculum/levels", "/api/v1/dashboard/admin-summary", "man", "hinh", "bien", "tap", "chi", "tiet", "cap", "cefr", "level", "editor", "modal"]
related_code: ["memofit-admin/src/app/components/curriculum/paths/paths.ts", "memofit-admin/src/app/components/curriculum/paths/paths.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-003-man-hinh-bien-tap-chi-tiet-cap-do-cefr-level-editor-modal/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-003"
  - target: "[[features/uiadm/FEAT-UIADM-003-man-hinh-bien-tap-chi-tiet-cap-do-cefr-level-editor-modal/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-003"
---

# Implementation Plan: [FEAT-UIADM-003] - Man Hinh Bien Tap Chi Tiet Cap Do CEFR Level Editor Modal

- **Mã tính năng**: `FEAT-UIADM-003`
- **Task ID**: `TASK-UIADM-03`
- **Mục tiêu tính năng**: Man Hinh Bien Tap Chi Tiet Cap Do CEFR Level Editor Modal
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02, BR-ADM-04
> - Chênh lệch với đặc tả: Khung lộ trình CEFR và ải học không có trong đặc tả; admin đã gắn nhãn Legacy (memofit-admin/src/app/components/sidebar/sidebar.ts:124-125); web học viên không còn gọi API `/curriculum` (memofit-web/src/services/curriculumService.ts không được import ở đâu); nhãn cấp độ CEFR A1–C2 lệch thang điểm TOEIC (OQ-05)
> - Sai lệch với code: không có dialog riêng `cefr-level-dialog.component.ts`; form là modal trong `components/curriculum/paths/paths.html:86-124` chỉ gồm tên, `target_band`, mô tả, thứ tự (paths.ts:32-37), không có icon và không quản lý Topics con (bảng `path_topics` không có màn quản trị); API là `POST /api/curriculum/paths`, `PUT /api/curriculum/paths/:id` (memofit-api/src/routes/curriculum.route.js:21-22), không có `/api/v1/curriculum/levels`, `/api/v1/admin/paths`; vai trò `LEARNER / USER` sai
> - Điểm chờ chốt: OQ-19, OQ-05

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Dialog/Modal tạo mới hoặc chỉnh sửa Level CEFR: Tên cấp độ, Mô tả tiêu chuẩn đầu ra, Icon đại diện, quản lý danh sách các chủ đề (Topics) con.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do
- **Frontend Pattern**: Angular Material Dialog, Reactive Form Validation, Clean Form Controls
- **Lý do lựa chọn & Cách áp dụng**: Form chuẩn mực tuân thủ No Unsolicited helperText, nhãn trường sạch sẽ.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do
Xây dựng giao diện thực tế hoàn chỉnh cho `Man Hinh Bien Tap Chi Tiet Cap Do CEFR Level Editor Modal` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Cấm chú thích dạng (Bắt buộc) trên label. Chỉ hiển thị lỗi khi form control dirty..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do
- Tương tác với State Management: `POST /api/curriculum/paths` và `PUT /api/curriculum/paths/:id` (title, target_band, description, order_index).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/curriculum/paths/paths.ts` | Hiện có | `pathForm` và `savePath` (thêm/sửa lộ trình) |
| `memofit-admin/src/app/components/curriculum/paths/paths.html` | Hiện có | Modal thêm/sửa lộ trình (dòng 86-124) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do
- **Tầng Trình Diễn**: Cấm chú thích dạng (Bắt buộc) trên label. Chỉ hiển thị lỗi khi form control dirty..
- **Tầng Logic & State**: `POST /api/curriculum/paths` và `PUT /api/curriculum/paths/:id` (title, target_band, description, order_index).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-003 Man Hinh Bien Tap Chi Tiet Cap Do

- Đặc tả kỹ thuật FEAT-UIADM-003: endpoint `POST /api/curriculum/paths`, `PUT /api/curriculum/paths/:id`; bảng `learning_paths`; file chính `memofit-admin/src/app/components/curriculum/paths/paths.ts`, `memofit-admin/src/app/components/curriculum/paths/paths.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-003] [[features/uiadm/FEAT-UIADM-003-man-hinh-bien-tap-chi-tiet-cap-do-cefr-level-editor-modal/technical-spec|FEAT-UIADM-003 · technical-spec]]).
- Kiểm thử FEAT-UIADM-003: 10 test case `TC-FEAT-UIADM-003-01`…`TC-FEAT-UIADM-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-003] [[features/uiadm/FEAT-UIADM-003-man-hinh-bien-tap-chi-tiet-cap-do-cefr-level-editor-modal/test-spec|FEAT-UIADM-003 · test-spec]]).
- Lịch sử FEAT-UIADM-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-003-man-hinh-bien-tap-chi-tiet-cap-do-cefr-level-editor-modal/changelog|FEAT-UIADM-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

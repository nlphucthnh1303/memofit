---
id: features-uiadm-feat-uiadm-004-trang-quan-tri-danh-sach-chang-hoc-unit-stages-management-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-004", "TASK-UIADM-04", "memofit-admin", "system_configurations", "/api/v1/admin/paths/:pathId/stages", "/api/v1/admin/stages/reorder..", "/api/v1/curriculum/levels/:id/units", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "danh", "sach", "chang", "hoc", "unit", "stages", "management", "view"]
related_code: ["memofit-admin/src/app/components/curriculum/stages/stages.ts", "memofit-admin/src/app/components/curriculum/stages/stages.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-004-trang-quan-tri-danh-sach-chang-hoc-unit-stages-management-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-004"
  - target: "[[features/uiadm/FEAT-UIADM-004-trang-quan-tri-danh-sach-chang-hoc-unit-stages-management-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-004"
---

# Implementation Plan: [FEAT-UIADM-004] - Trang Quan Tri Danh Sach Chang Hoc Unit Stages Management View

- **Mã tính năng**: `FEAT-UIADM-004`
- **Task ID**: `TASK-UIADM-04`
- **Mục tiêu tính năng**: Trang Quan Tri Danh Sach Chang Hoc Unit Stages Management View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02
> - Chênh lệch với đặc tả: Khung lộ trình CEFR và ải học không có trong đặc tả; admin đã gắn nhãn Legacy (memofit-admin/src/app/components/sidebar/sidebar.ts:124-125); web học viên không còn gọi API `/curriculum` (memofit-web/src/services/curriculumService.ts không được import ở đâu); nhãn cấp độ CEFR A1–C2 lệch thang điểm TOEIC (OQ-05)
> - Sai lệch với code: màn thật là `components/curriculum/stages/stages.ts|html`; bảng chỉ có thứ tự, tên ải, bài đọc liên kết (stages.html:31-91); không có kéo-thả sắp xếp, không có số từ vựng, không có trạng thái xuất bản; không có `PUT /api/v1/admin/stages/reorder`, `/api/v1/admin/paths/:pathId/stages`; API thật `GET /api/curriculum/paths/:id`, `POST/PUT /api/curriculum/stages` (STAFF_CONTENT), `DELETE /api/curriculum/stages/:id` (STAFF_ADMIN) (memofit-api/src/routes/curriculum.route.js:20, 28-30); vai trò `LEARNER / USER` sai
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Quản trị các chặng học Unit trên lộ trình: Sắp xếp thứ tự (Drag & Drop Reorder), xem số từ vựng gán vào Unit, trạng thái xuất bản.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit
- **Frontend Pattern**: CdkDragDrop Table Reorder, Master-Detail List, Action Header
- **Lý do lựa chọn & Cách áp dụng**: Cho phép biên tập viên kéo thả sắp xếp thứ tự học trực quan mà không phải nhập số thứ tự thủ công.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Tri Danh Sach Chang Hoc Unit Stages Management View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Nút 'Thêm Unit Mới' nằm trên Header điều hướng..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit
- Tương tác với State Management: `GET /api/curriculum/paths/:id` (lấy ải theo lộ trình), `POST /api/curriculum/stages`, `PUT/DELETE /api/curriculum/stages/:id`.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/curriculum/stages/stages.ts` | Hiện có | Chọn lộ trình, gom ải theo topic, modal thêm/sửa ải, xóa |
| `memofit-admin/src/app/components/curriculum/stages/stages.html` | Hiện có | Bảng ải học (không có kéo-thả) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit
- **Tầng Trình Diễn**: Nút 'Thêm Unit Mới' nằm trên Header điều hướng..
- **Tầng Logic & State**: `GET /api/curriculum/paths/:id` (lấy ải theo lộ trình), `POST /api/curriculum/stages`, `PUT/DELETE /api/curriculum/stages/:id`.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-004 Trang Quan Tri Danh Sach Chang Hoc Unit

- Đặc tả kỹ thuật FEAT-UIADM-004: endpoint `GET /api/curriculum/paths/:id`, `POST /api/curriculum/stages`, `PUT/DELETE /api/curriculum/stages/:id`; bảng `path_stages`; file chính `memofit-admin/src/app/components/curriculum/stages/stages.ts`, `memofit-admin/src/app/components/curriculum/stages/stages.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-004] [[features/uiadm/FEAT-UIADM-004-trang-quan-tri-danh-sach-chang-hoc-unit-stages-management-view/technical-spec|FEAT-UIADM-004 · technical-spec]]).
- Kiểm thử FEAT-UIADM-004: 10 test case `TC-FEAT-UIADM-004-01`…`TC-FEAT-UIADM-004-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-004] [[features/uiadm/FEAT-UIADM-004-trang-quan-tri-danh-sach-chang-hoc-unit-stages-management-view/test-spec|FEAT-UIADM-004 · test-spec]]).
- Lịch sử FEAT-UIADM-004: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-004-trang-quan-tri-danh-sach-chang-hoc-unit-stages-management-view/changelog|FEAT-UIADM-004 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

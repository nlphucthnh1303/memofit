---
id: features-uiadm-feat-uiadm-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-008", "TASK-UIADM-08", "memofit-admin", "collections", "system_configurations", "/api/v1/admin/collections", "/api/v1/admin/collections..", "/api/v1/topics", "/api/v1/dashboard/admin-summary", "trang", "quan", "danh", "sach", "suu", "tap", "management", "view"]
related_code: ["memofit-admin/src/app/components/collection/collection.ts", "memofit-admin/src/app/components/collection/collection.html", "memofit-admin/src/app/services/collections.service.ts"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-008"
  - target: "[[features/uiadm/FEAT-UIADM-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-008"
---

# Implementation Plan: [FEAT-UIADM-008] - Trang Quan Ly Danh Sach Bo Suu Tap Collections Management View

- **Mã tính năng**: `FEAT-UIADM-008`
- **Task ID**: `TASK-UIADM-08`
- **Mục tiêu tính năng**: Trang Quan Ly Danh Sach Bo Suu Tap Collections Management View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-01, BR-PAY-02
> - Chênh lệch với đặc tả: BR-ADM-01 yêu cầu ẩn/hiện và sắp xếp thứ tự học cho Chủ đề TOEIC, tài liệu không có; ví dụ chủ đề "IELTS" ngoài phạm vi TOEIC; không nêu cờ Free/Pro theo chủ đề (BR-PAY-02)
> - Sai lệch với code: màn thật là `components/collection/collection.ts|html` (route `/dashboard/vocabulary`, mục sidebar "Kho Từ vựng"; memofit-admin/src/app/app.routes.ts:62); API `/api/collections` (memofit-api/src/routes/collections.route.js:21-28), không có `/api/v1/admin/collections`, `/api/v1/topics`; form chỉ có tên, mô tả, ảnh bìa; badge trên thẻ là `#id`, không phải số từ (collection.html:58); API nhận `is_public` (memofit-api/src/controllers/collections.controller.js:75-87) nhưng màn không cho ẩn/hiện; bảng `collections` không có cột thứ tự (schema.prisma:283-303); cấp độ, gói, ngữ pháp của chủ đề chỉ sửa được ở TOEIC Studio; kho Cấu trúc ngữ pháp (BR-ADM-02) chưa có màn riêng, chỉ có `collections.grammar_notes` JSON sửa trong TOEIC Studio, dự kiến thuộc FEAT-TOEIC-013
> - Điểm chờ chốt: OQ-05

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Quản lý danh sách các bộ từ vựng theo chủ đề (TOEIC, IELTS, Du lịch, Công nghệ): Ảnh bìa, số lượng từ, nút 'Tạo Bộ Sưu Tập Mới' trên Header.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap
- **Frontend Pattern**: Collection Grid Cards, Image Upload Preview, Search Toolbar
- **Lý do lựa chọn & Cách áp dụng**: Hiển thị các bộ sưu tập dạng thẻ ảnh trực quan, dễ quản lý.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Ly Danh Sach Bo Suu Tap Collections Management View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Nút Tạo mới ở Header. Thẻ bộ sưu tập có badge đếm số lượng từ vựng bên trong..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap
- Tương tác với State Management: `GET /api/collections?search=&sort=`, `POST /api/collections`, `PUT/DELETE /api/collections/:id`; ảnh bìa tải qua `UploadService.uploadImage`.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/collection/collection.ts` | Hiện có | Lưới bộ sưu tập, tìm kiếm debounce, sắp theo ngày tạo, modal thêm/sửa |
| `memofit-admin/src/app/components/collection/collection.html` | Hiện có | Thẻ có ảnh bìa, header có nút Thêm bộ sưu tập |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap
- **Tầng Trình Diễn**: Nút Tạo mới ở Header. Thẻ bộ sưu tập có badge đếm số lượng từ vựng bên trong..
- **Tầng Logic & State**: `GET /api/collections?search=&sort=`, `POST /api/collections`, `PUT/DELETE /api/collections/:id`; ảnh bìa tải qua `UploadService.uploadImage`.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

- Đặc tả kỹ thuật FEAT-UIADM-008: endpoint `GET/POST /api/collections`, `PUT/DELETE /api/collections/:id`; bảng `collections`; file chính `memofit-admin/src/app/components/collection/collection.ts`, `memofit-admin/src/app/components/collection/collection.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-008] [[features/uiadm/FEAT-UIADM-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view/technical-spec|FEAT-UIADM-008 · technical-spec]]).
- Kiểm thử FEAT-UIADM-008: 10 test case `TC-FEAT-UIADM-008-01`…`TC-FEAT-UIADM-008-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-008] [[features/uiadm/FEAT-UIADM-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view/test-spec|FEAT-UIADM-008 · test-spec]]).
- Lịch sử FEAT-UIADM-008: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view/changelog|FEAT-UIADM-008 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

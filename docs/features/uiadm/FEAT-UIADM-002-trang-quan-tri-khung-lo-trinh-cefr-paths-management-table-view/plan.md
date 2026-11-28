---
id: features-uiadm-feat-uiadm-002-trang-quan-tri-khung-lo-trinh-cefr-paths-management-table-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-002", "TASK-UIADM-02", "memofit-admin", "system_configurations", "/api/v1/admin/paths.", "/api/v1/curriculum/paths", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "khung", "trinh", "cefr", "paths", "management", "table", "view"]
related_code: ["memofit-admin/src/app/components/curriculum/paths/paths.ts", "memofit-admin/src/app/components/curriculum/paths/paths.html", "memofit-admin/src/app/services/curriculum.service.ts"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-002-trang-quan-tri-khung-lo-trinh-cefr-paths-management-table-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-002"
  - target: "[[features/uiadm/FEAT-UIADM-002-trang-quan-tri-khung-lo-trinh-cefr-paths-management-table-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-002"
---

# Implementation Plan: [FEAT-UIADM-002] - Trang Quan Tri Khung Lo Trinh CEFR Paths Management Table View

- **Mã tính năng**: `FEAT-UIADM-002`
- **Task ID**: `TASK-UIADM-02`
- **Mục tiêu tính năng**: Trang Quan Tri Khung Lo Trinh CEFR Paths Management Table View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02, BR-ADM-04
> - Chênh lệch với đặc tả: Khung lộ trình CEFR và ải học không có trong đặc tả; admin đã gắn nhãn Legacy (memofit-admin/src/app/components/sidebar/sidebar.ts:124-125); web học viên không còn gọi API `/curriculum` (memofit-web/src/services/curriculumService.ts không được import ở đâu); nhãn cấp độ CEFR A1–C2 lệch thang điểm TOEIC (OQ-05)
> - Sai lệch với code: màn thật là `components/curriculum/paths/paths.ts|html`, API `GET /api/curriculum/paths?targetBand=`, POST/PUT cần STAFF_CONTENT, DELETE cần STAFF_ADMIN (memofit-api/src/routes/curriculum.route.js:19-23); không có `/api/v1/admin/paths`, `cefr-path-list.component.ts`, `curriculum-admin.service.ts`; vai trò `LEARNER / USER` trong technical-spec sai; changelog 2026-11-15 ghi kiểm thử đồng bộ với Web Client, nay web không còn dùng
> - Điểm chờ chốt: OQ-19, OQ-05

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Trang danh sách cấp độ CEFR (A1-C2): Nút 'Thêm Cấp Độ Mới' cố định trên Header điều hướng, thanh toolbar lọc, bảng dữ liệu phân cấp các Level.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths
- **Frontend Pattern**: Page Header Action Layout, Filter Bar Standardization, Angular Material Table
- **Lý do lựa chọn & Cách áp dụng**: Tuân thủ nghiêm ngặt UI Filter & Toolbar Rules: nút hành động chính ở Header, toolbar chỉ lọc.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Tri Khung Lo Trinh CEFR Paths Management Table View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Nút 'Thêm Cấp Độ Mới' nằm trên Header điều hướng trang, không nằm trong bảng..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths
- Tương tác với State Management: `GET /api/curriculum/paths?targetBand=` (lọc A1–C2), thêm/sửa/xóa qua `/api/curriculum/paths`.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/curriculum/paths/paths.ts` | Hiện có | Bảng lộ trình, lọc A1–C2, modal thêm/sửa, xóa |
| `memofit-admin/src/app/components/curriculum/paths/paths.html` | Hiện có | Header có nút Thêm lộ trình mới, tab lọc CEFR, bảng |
| `memofit-admin/src/app/services/curriculum.service.ts` | Hiện có | Gọi API `/api/curriculum/*` |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths
- **Tầng Trình Diễn**: Nút 'Thêm Cấp Độ Mới' nằm trên Header điều hướng trang, không nằm trong bảng..
- **Tầng Logic & State**: `GET /api/curriculum/paths?targetBand=` (lọc A1–C2), thêm/sửa/xóa qua `/api/curriculum/paths`.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-002 Trang Quan Tri Khung Lo Trinh CEFR Paths

- Đặc tả kỹ thuật FEAT-UIADM-002: endpoint `GET /api/curriculum/paths`, `POST/PUT/DELETE /api/curriculum/paths/:id`; bảng `learning_paths`; file chính `memofit-admin/src/app/components/curriculum/paths/paths.ts`, `memofit-admin/src/app/components/curriculum/paths/paths.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-002] [[features/uiadm/FEAT-UIADM-002-trang-quan-tri-khung-lo-trinh-cefr-paths-management-table-view/technical-spec|FEAT-UIADM-002 · technical-spec]]).
- Kiểm thử FEAT-UIADM-002: 10 test case `TC-FEAT-UIADM-002-01`…`TC-FEAT-UIADM-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-002] [[features/uiadm/FEAT-UIADM-002-trang-quan-tri-khung-lo-trinh-cefr-paths-management-table-view/test-spec|FEAT-UIADM-002 · test-spec]]).
- Lịch sử FEAT-UIADM-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-002-trang-quan-tri-khung-lo-trinh-cefr-paths-management-table-view/changelog|FEAT-UIADM-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

---
id: features-uiadm-feat-uiadm-006-trang-quan-tri-danh-sach-tu-vung-chi-tiet-vocabulary-table-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-006", "TASK-UIADM-06", "memofit-admin", "system_configurations", "/api/v1/admin/vocabularies", "/api/v1/vocabularies", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "danh", "sach", "vung", "chi", "tiet", "vocabulary", "table", "view"]
related_code: ["memofit-admin/src/app/components/vocabulary/vocabulary.ts", "memofit-admin/src/app/components/vocabulary/vocabulary.html", "memofit-admin/src/app/services/vocabularies.service.ts"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-006-trang-quan-tri-danh-sach-tu-vung-chi-tiet-vocabulary-table-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-006"
  - target: "[[features/uiadm/FEAT-UIADM-006-trang-quan-tri-danh-sach-tu-vung-chi-tiet-vocabulary-table-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-006"
---

# Implementation Plan: [FEAT-UIADM-006] - Trang Quan Tri Danh Sach Tu Vung Chi Tiet Vocabulary Table View

- **Mã tính năng**: `FEAT-UIADM-006`
- **Task ID**: `TASK-UIADM-06`
- **Mục tiêu tính năng**: Trang Quan Tri Danh Sach Tu Vung Chi Tiet Vocabulary Table View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ADM-02, BR-FND-01
> - Chênh lệch với đặc tả: Không (thiếu mô tả quyền theo vai trò và cột audio phát âm)
> - Sai lệch với code: màn thật là `components/vocabulary/vocabulary.ts|html`, route `/dashboard/vocabulary/:id` (memofit-admin/src/app/app.routes.ts:63), dữ liệu `GET /api/vocabularies/detail/collection/:collection_id` (memofit-admin/src/app/services/vocabularies.service.ts:40-42); tìm kiếm và phân trang 10 dòng chạy ở client (vocabulary.ts:39, 56-62, 212-227); không có lọc loại từ, lọc tag, badge đếm bộ lọc; không có `GET /api/v1/admin/vocabularies`; vai trò `LEARNER / USER` sai
> - Điểm chờ chốt: OQ-18

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bảng từ điển từ vựng CMS: Nút 'Thêm Từ Mới' trên Header, Toolbar chuẩn hóa (tìm kiếm từ, lọc theo loại từ, lọc theo tag, xóa bộ lọc), phân trang 20 dòng.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi
- **Frontend Pattern**: Filter Bar Standardization, Material Data Table, Server-side Pagination
- **Lý do lựa chọn & Cách áp dụng**: Xử lý hàng nghìn từ vựng mượt mà với phân trang server-side, tìm kiếm debounce.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Tri Danh Sach Tu Vung Chi Tiet Vocabulary Table View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Nút 'Thêm Từ Mới' cố định trên Header. Thanh Toolbar có badge đếm số bộ lọc..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi
- Tương tác với State Management: `GET /api/vocabularies/detail/collection/:collection_id`; tìm theo từ/nghĩa và phân trang 10 dòng ở client.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/vocabulary/vocabulary.ts` | Hiện có | Bảng từ vựng theo bộ sưu tập, tìm kiếm và phân trang ở client |
| `memofit-admin/src/app/components/vocabulary/vocabulary.html` | Hiện có | Header có nút Thêm từ vựng và Nhập từ file, bảng từ vựng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi
- **Tầng Trình Diễn**: Nút 'Thêm Từ Mới' cố định trên Header. Thanh Toolbar có badge đếm số bộ lọc..
- **Tầng Logic & State**: `GET /api/vocabularies/detail/collection/:collection_id`; tìm theo từ/nghĩa và phân trang 10 dòng ở client.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-006 Trang Quan Tri Danh Sach Tu Vung Chi

- Đặc tả kỹ thuật FEAT-UIADM-006: endpoint `GET /api/vocabularies/detail/collection/:collection_id`, `DELETE /api/vocabularies/:id`; bảng `vocabularies`; file chính `memofit-admin/src/app/components/vocabulary/vocabulary.ts`, `memofit-admin/src/app/components/vocabulary/vocabulary.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-006] [[features/uiadm/FEAT-UIADM-006-trang-quan-tri-danh-sach-tu-vung-chi-tiet-vocabulary-table-view/technical-spec|FEAT-UIADM-006 · technical-spec]]).
- Kiểm thử FEAT-UIADM-006: 10 test case `TC-FEAT-UIADM-006-01`…`TC-FEAT-UIADM-006-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-006] [[features/uiadm/FEAT-UIADM-006-trang-quan-tri-danh-sach-tu-vung-chi-tiet-vocabulary-table-view/test-spec|FEAT-UIADM-006 · test-spec]]).
- Lịch sử FEAT-UIADM-006: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-006-trang-quan-tri-danh-sach-tu-vung-chi-tiet-vocabulary-table-view/changelog|FEAT-UIADM-006 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

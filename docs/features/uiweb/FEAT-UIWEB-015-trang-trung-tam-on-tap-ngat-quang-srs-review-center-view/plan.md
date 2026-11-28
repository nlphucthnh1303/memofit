---
id: features-uiweb-feat-uiweb-015-trang-trung-tam-on-tap-ngat-quang-srs-review-center-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-015", "TASK-UIWEB-15", "memofit-web", "system_configurations", "/api/v1/user-vocabulary-progress/due", "user_vocabulary_progress", "trang", "trung", "tam", "tap", "ngat", "quang", "srs", "review", "center", "view"]
related_code: ["memofit-web/src/features/srs/SrsReviewView.tsx", "memofit-web/src/services/srsService.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-015-trang-trung-tam-on-tap-ngat-quang-srs-review-center-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-015"
  - target: "[[features/uiweb/FEAT-UIWEB-015-trang-trung-tam-on-tap-ngat-quang-srs-review-center-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-015"
---

# Implementation Plan: [FEAT-UIWEB-015] - Trang Trung Tam On Tap Ngat Quang SRS Review Center View

- **Mã tính năng**: `FEAT-UIWEB-015`
- **Task ID**: `TASK-UIWEB-15`
- **Mục tiêu tính năng**: Trang Trung Tam On Tap Ngat Quang SRS Review Center View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-FND-02, BR-ONB-03
> - Chênh lệch với đặc tả: Màn giới thiệu và tính lịch theo SM-2 với 4 mức (SrsReviewView.tsx:11-16,60-63; tab tên "Ôn tập SM-2", navItems.ts:30), trái 3 mức Quên / Khó nhớ / Đã thuộc và chu kỳ 3 → 7 → 14 ngày của BR-FND-02. Bản làm lại dự kiến: FEAT-TOEIC-014 (đang Planned).
> - Sai lệch với code: Không có SrsReviewCenterView / DueWordsHeroCard / MemoryLevelBreakdown; màn thật `features/srs/SrsReviewView.tsx` chỉ có số thẻ đến hạn và bảng giải thích, không có số từ đã thuộc hay phân bố mức nhớ. Dữ liệu từ `GET /api/v1/user-vocabulary-progress/due`, không có `/api/v1/srs/due-words`. Dưới 1024px không có lối vào tab `srs` (Sidebar.tsx:39 `hidden lg:flex`, BottomNav.tsx:8 chỉ lấy nhóm skills), trong khi test-spec mục 3 lấy 375px / 768px làm giá trị kiểm thử. Đã sửa đường dẫn file, endpoint, tham số cấu hình.
> - Điểm chờ chốt: OQ-02

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Trung tâm ôn tập ngắt quãng: thẻ thống kê số từ cần ôn hôm nay (Due Words), tổng số từ đã thuộc (Mastered), nút lớn 'Bắt đầu ôn tập'.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS
- **Frontend Pattern**: Dashboard Summary Pattern, Hero Action Card, Shimmer Loading
- **Lý do lựa chọn & Cách áp dụng**: Giúp học viên nắm bắt ngay khối lượng ôn tập trong ngày theo thuật toán SM-2.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Trung Tam On Tap Ngat Quang SRS Review Center View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Khi không có từ nào cần ôn (0 từ due), hiển thị thông điệp chúc mừng 'Tuyệt vời! Bạn đã hoàn thành hết bài ôn hôm nay'..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS
- Tương tác với State Management: Tải danh sách thẻ đến hạn từ GET /api/v1/user-vocabulary-progress/due (tối đa 30 thẻ); không có thống kê mức nhớ.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/srs/SrsReviewView.tsx` | Đã có | Số thẻ đến hạn, nút bắt đầu phiên, bảng giải thích 4 mức đánh giá |
| `memofit-web/src/services/srsService.ts` | Đã có | getDueReviews |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS
- **Tầng Trình Diễn**: Khi không có từ nào cần ôn (0 từ due), hiển thị thông điệp chúc mừng 'Tuyệt vời! Bạn đã hoàn thành hết bài ôn hôm nay'..
- **Tầng Logic & State**: Tải danh sách thẻ đến hạn từ GET /api/v1/user-vocabulary-progress/due (tối đa 30 thẻ); không có thống kê mức nhớ.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-015 Trang Trung Tam On Tap Ngat Quang SRS

- Đặc tả kỹ thuật FEAT-UIWEB-015: endpoint `GET /api/v1/user-vocabulary-progress/due`; bảng `user_vocabulary_progress`, `system_configurations`; file chính `memofit-web/src/features/srs/SrsReviewView.tsx`, `memofit-web/src/services/srsService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-015] [[features/uiweb/FEAT-UIWEB-015-trang-trung-tam-on-tap-ngat-quang-srs-review-center-view/technical-spec|FEAT-UIWEB-015 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-015: 10 test case `TC-FEAT-UIWEB-015-01`…`TC-FEAT-UIWEB-015-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-015] [[features/uiweb/FEAT-UIWEB-015-trang-trung-tam-on-tap-ngat-quang-srs-review-center-view/test-spec|FEAT-UIWEB-015 · test-spec]]).
- Lịch sử FEAT-UIWEB-015: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-015-trang-trung-tam-on-tap-ngat-quang-srs-review-center-view/changelog|FEAT-UIWEB-015 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

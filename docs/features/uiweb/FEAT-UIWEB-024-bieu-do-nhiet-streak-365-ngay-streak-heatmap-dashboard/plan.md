---
id: features-uiweb-feat-uiweb-024-bieu-do-nhiet-streak-365-ngay-streak-heatmap-dashboard-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-024", "TASK-UIWEB-24", "memofit-web", "system_configurations", "/api/v1/analytics/heatmap", "bieu", "nhiet", "streak", "365", "ngay", "heatmap", "dashboard"]
related_code: ["memofit-web/src/features/profile/StreakHeatmap.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-024-bieu-do-nhiet-streak-365-ngay-streak-heatmap-dashboard/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-024"
  - target: "[[features/uiweb/FEAT-UIWEB-024-bieu-do-nhiet-streak-365-ngay-streak-heatmap-dashboard/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-024"
---

# Implementation Plan: [FEAT-UIWEB-024] - Bieu Do Nhiet Streak 365 Ngay Streak Heatmap Dashboard

- **Mã tính năng**: `FEAT-UIWEB-024`
- **Task ID**: `TASK-UIWEB-24`
- **Mục tiêu tính năng**: Bieu Do Nhiet Streak 365 Ngay Streak Heatmap Dashboard
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-ONB-02
> - Chênh lệch với đặc tả: Biểu đồ nhiệt streak không có trong đặc tả.
> - Sai lệch với code: Không có `features/streak/*`; màn thật `features/profile/StreakHeatmap.tsx` nhúng trong Hồ sơ, vẽ bằng lưới thẻ div theo năm dương lịch (tháng 1–12), không phải SVG 365 ngày cuốn chiếu (StreakHeatmap.tsx:27-51). Thống kê chuỗi là các ô StatTile trong UserProfileView.tsx:180-209. Dữ liệu từ `GET /api/v1/analytics/heatmap?year=`, không phải `/api/v1/user-profiles/dashboard`. Đã sửa đường dẫn file, endpoint.
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Biểu đồ nhiệt Streak phong cách GitHub trên trang Profile/Dashboard: hiển thị lưới ô vuông 52 tuần x 7 ngày, hover xem chi tiết số bài đã học mỗi ngày.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap
- **Frontend Pattern**: SVG Heatmap Matrix Pattern, Dynamic Tooltip Overlay, Color Scale Interpolator
- **Lý do lựa chọn & Cách áp dụng**: Tạo động lực duy trì thói quen học tập bền bỉ cho học viên qua các ô xanh tích lũy.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap
Xây dựng giao diện thực tế hoàn chỉnh cho `Bieu Do Nhiet Streak 365 Ngay Streak Heatmap Dashboard` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Lưới ô vuông bo góc nhẹ 2px, 4 cấp độ màu xanh từ nhạt đến đậm tùy số lượng bài học..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap
- Tương tác với State Management: records { date: 'YYYY-MM-DD', count, wordsCount, minutes, level }[] từ GET /api/v1/analytics/heatmap?year=YYYY.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/profile/StreakHeatmap.tsx` | Đã có | Lưới ngày theo năm dương lịch, 5 mức màu, tooltip số từ và số phút; nhúng trong UserProfileView |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap
- **Tầng Trình Diễn**: Lưới ô vuông bo góc nhẹ 2px, 4 cấp độ màu xanh từ nhạt đến đậm tùy số lượng bài học..
- **Tầng Logic & State**: records { date: 'YYYY-MM-DD', count, wordsCount, minutes, level }[] từ GET /api/v1/analytics/heatmap?year=YYYY.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-024 Bieu Do Nhiet Streak 365 Ngay Streak Heatmap

- Đặc tả kỹ thuật FEAT-UIWEB-024: endpoint `GET /api/v1/analytics/heatmap?year=YYYY`, `GET /api/v1/analytics/streak`; bảng `user_streak_history`; file chính `memofit-web/src/features/profile/StreakHeatmap.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-024] [[features/uiweb/FEAT-UIWEB-024-bieu-do-nhiet-streak-365-ngay-streak-heatmap-dashboard/technical-spec|FEAT-UIWEB-024 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-024: 10 test case `TC-FEAT-UIWEB-024-01`…`TC-FEAT-UIWEB-024-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-024] [[features/uiweb/FEAT-UIWEB-024-bieu-do-nhiet-streak-365-ngay-streak-heatmap-dashboard/test-spec|FEAT-UIWEB-024 · test-spec]]).
- Lịch sử FEAT-UIWEB-024: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-024-bieu-do-nhiet-streak-365-ngay-streak-heatmap-dashboard/changelog|FEAT-UIWEB-024 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

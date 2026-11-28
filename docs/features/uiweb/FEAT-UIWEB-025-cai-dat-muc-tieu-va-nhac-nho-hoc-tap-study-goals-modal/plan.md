---
id: features-uiweb-feat-uiweb-025-cai-dat-muc-tieu-va-nhac-nho-hoc-tap-study-goals-modal-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-025", "TASK-UIWEB-25", "memofit-web", "system_configurations", "/api/v1/users/me/study-goals", "cai", "dat", "muc", "tieu", "nhac", "nho", "hoc", "tap", "study", "goals", "modal"]
related_code: ["memofit-web/src/features/profile/StudyGoalsModal.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-025-cai-dat-muc-tieu-va-nhac-nho-hoc-tap-study-goals-modal/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-025"
  - target: "[[features/uiweb/FEAT-UIWEB-025-cai-dat-muc-tieu-va-nhac-nho-hoc-tap-study-goals-modal/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-025"
---

# Implementation Plan: [FEAT-UIWEB-025] - Cai Dat Muc Tieu va Nhac Nho Hoc Tap Study Goals Modal

- **Mã tính năng**: `FEAT-UIWEB-025`
- **Task ID**: `TASK-UIWEB-25`
- **Mục tiêu tính năng**: Cai Dat Muc Tieu va Nhac Nho Hoc Tap Study Goals Modal
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-ONB-01
> - Chênh lệch với đặc tả: Nhắc mục tiêu học không có trong đặc tả. Mục tiêu ở đây là cấp CEFR, không phải hệ 2 / 4 kỹ năng của BR-ONB-01.
> - Sai lệch với code: Không có GoalSelectorPills / ReminderTimePicker và không có giờ nhắc ở cả UI lẫn API. `StudyGoalsModal.tsx` có số phút, số từ, ngày thi dự kiến và cấp CEFR, nhưng ngày thi chỉ là state cục bộ, không gửi lên API (StudyGoalsModal.tsx:32-46,101); mô tả modal hứa "nhắc lịch SM-2" (dòng 62-63) mà không có cơ chế nhắc. Endpoint thật `PUT /api/v1/users/me/study-goals`, không có `/api/v1/users/goals`. Đã sửa đường dẫn file, endpoint.
> - Điểm chờ chốt: OQ-19, OQ-05, OQ-01

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: Cài đặt mục tiêu học tập cá nhân: Chọn số từ/ngày (10, 20 từ), số phút học/ngày (15p, 30p), cài đặt giờ thông báo nhắc nhở.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc
- **Frontend Pattern**: Segmented Control Selector, Time Picker Input, Reactive Goal Store
- **Lý do lựa chọn & Cách áp dụng**: Điều chỉnh mục tiêu nhanh chóng không cần reload trang.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc
Xây dựng giao diện thực tế hoàn chỉnh cho `Cai Dat Muc Tieu va Nhac Nho Hoc Tap Study Goals Modal` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Nút lưu tối giản, không helperText thừa..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc
- Tương tác với State Management: Study goal settings: dailyTargetMinutes, dailyWordsTarget, targetBand (CEFR) qua PUT /api/v1/users/me/study-goals; không có reminderTime.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/profile/StudyGoalsModal.tsx` | Đã có | Phút / ngày, từ / ngày, ngày thi dự kiến (không được lưu), cấp CEFR mục tiêu; mở từ UserProfileView |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc
- **Tầng Trình Diễn**: Nút lưu tối giản, không helperText thừa..
- **Tầng Logic & State**: Study goal settings: dailyTargetMinutes, dailyWordsTarget, targetBand (CEFR) qua PUT /api/v1/users/me/study-goals; không có reminderTime.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-025 Cai Dat Muc Tieu va Nhac Nho Hoc

- Đặc tả kỹ thuật FEAT-UIWEB-025: endpoint `GET /api/v1/users/me/study-goals`, `PUT /api/v1/users/me/study-goals`; bảng `user_study_goals`; file chính `memofit-web/src/features/profile/StudyGoalsModal.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-025] [[features/uiweb/FEAT-UIWEB-025-cai-dat-muc-tieu-va-nhac-nho-hoc-tap-study-goals-modal/technical-spec|FEAT-UIWEB-025 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-025: 10 test case `TC-FEAT-UIWEB-025-01`…`TC-FEAT-UIWEB-025-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-025] [[features/uiweb/FEAT-UIWEB-025-cai-dat-muc-tieu-va-nhac-nho-hoc-tap-study-goals-modal/test-spec|FEAT-UIWEB-025 · test-spec]]).
- Lịch sử FEAT-UIWEB-025: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-025-cai-dat-muc-tieu-va-nhac-nho-hoc-tap-study-goals-modal/changelog|FEAT-UIWEB-025 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

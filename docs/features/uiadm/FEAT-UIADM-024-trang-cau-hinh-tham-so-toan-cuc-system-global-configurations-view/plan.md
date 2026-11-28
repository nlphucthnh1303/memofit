---
id: features-uiadm-feat-uiadm-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-024", "TASK-UIADM-24", "memofit-admin", "system_configurations", "/api/v1/admin/configs", "/api/v1/admin/configs..", "/api/v1/system-configurations", "/api/v1/dashboard/admin-summary", "trang", "cau", "hinh", "tham", "toan", "cuc", "system", "global", "configurations", "view"]
related_code: ["memofit-admin/src/app/components/global-configs/global-configs.ts", "memofit-admin/src/app/components/global-configs/global-configs.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-024"
  - target: "[[features/uiadm/FEAT-UIADM-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-024"
---

# Implementation Plan: [FEAT-UIADM-024] - Trang Cau Hinh Tham So Toan Cuc System Global Configurations View

- **Mã tính năng**: `FEAT-UIADM-024`
- **Task ID**: `TASK-UIADM-24`
- **Mục tiêu tính năng**: Trang Cau Hinh Tham So Toan Cuc System Global Configurations View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-11, BR-PAY-05, BR-PAY-06, BR-FND-02, BR-SYS-03
> - Chênh lệch với đặc tả: tài liệu nêu tham số "Ease Factor SM-2" (trái lịch 3 → 7 → 14 ngày của BR-FND-02, OQ-02) và không nhắc hạn mức AI. Hiện trạng hạn mức AI: đọc khóa `FREE_DAILY_AI_CREDITS` (`memofit-api/src/services/subscriptionGuard.service.js:13-19`), khóa này chưa được seed nên dùng hằng mặc định 5 (`:4`); một quỹ chung `users.ai_credits_remaining` cho mọi tính năng AI; Pro, nhân viên và người có thuê bao ACTIVE không giới hạn (`:63-66`, `:110-112`); reset theo nửa đêm giờ máy chủ (`:7-11`, `:71`). OQ-06 đề xuất tách theo tính năng, Free 2 / 5 / 0, Pro 40 / 100 / 10, reset 00:00 giờ Việt Nam.
> - Sai lệch với code: file thật `memofit-admin/src/app/components/global-configs/global-configs.ts` (route `/dashboard/global-configs`, `memofit-admin/src/app/app.routes.ts:47`), không phải `settings/global-config.component.*`; API thật `GET /api/system-configurations`, `PUT /api/system-configurations/:configKey` (upsert), không có `/api/v1/admin/configs`; UI cho chọn kiểu INTEGER / DECIMAL (`global-configs.html:100-106`) nhưng API chỉ nhận STRING / NUMBER / BOOLEAN / JSON (`memofit-api/src/validators/admin.validators.js:104`), nên lưu 4 khóa INTEGER đã seed (`memofit-api/prisma/seed_master.js:28-31`) sẽ bị 400 (theo đọc code, chưa chạy); khóa `GEMINI_MODEL_DEFAULT` không có tác dụng (model lấy từ env `GEMINI_MODEL_NAME`, `memofit-api/src/services/ai.service.js:5`); Ease Factor là hằng số (`sm2.service.js:6`); timeout OTP lấy từ env `OTP_TTL_SECONDS`; không có cờ bật/tắt tính năng. Changelog ghi "build thành công 100%" không có bằng chứng (đã đính chính).
> - Điểm chờ chốt: OQ-06, OQ-02

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: Trang Settings cấu hình hệ thống động: Model Gemini AI đang chạy, Hệ số Ease Factor mặc định SM-2, Thời gian timeout OTP, Cờ bật/tắt tính năng.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System
- **Frontend Pattern**: Key-Value Configuration Form, Clean Form Architecture, Action Header
- **Lý do lựa chọn & Cách áp dụng**: Điều chỉnh tham số vận hành mà không cần build lại mã nguồn hay restart server.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Cau Hinh Tham So Toan Cuc System Global Configurations View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Không helperText thừa. Nút Lưu Cấu Hình nằm trên Header điều hướng..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System
- Tương tác với State Management: `GET /api/system-configurations`, `PUT /api/system-configurations/:configKey` (tạo hoặc sửa).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/global-configs/global-configs.ts` | Đã có | Trang quản trị tham số cấu hình toàn cục |
| `memofit-admin/src/app/components/global-configs/global-configs.html` | Đã có | Template bảng cấu hình key-value tối giản |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System
- **Tầng Trình Diễn**: Không helperText thừa. Nút Lưu Cấu Hình nằm trên Header điều hướng..
- **Tầng Logic & State**: `GET /api/system-configurations`, `PUT /api/system-configurations/:configKey` (tạo hoặc sửa).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

- Đặc tả kỹ thuật FEAT-UIADM-024: endpoint `GET /api/system-configurations`, `PUT /api/system-configurations/:configKey` (tạo hoặc sửa); bảng `system_configurations`; file chính `memofit-admin/src/app/components/global-configs/global-configs.ts`, `memofit-admin/src/app/components/global-configs/global-configs.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-024] [[features/uiadm/FEAT-UIADM-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view/technical-spec|FEAT-UIADM-024 · technical-spec]]).
- Kiểm thử FEAT-UIADM-024: 10 test case `TC-FEAT-UIADM-024-01`…`TC-FEAT-UIADM-024-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-024] [[features/uiadm/FEAT-UIADM-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view/test-spec|FEAT-UIADM-024 · test-spec]]).
- Lịch sử FEAT-UIADM-024: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view/changelog|FEAT-UIADM-024 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

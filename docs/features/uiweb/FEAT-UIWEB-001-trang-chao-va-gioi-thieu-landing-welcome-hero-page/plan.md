---
id: features-uiweb-feat-uiweb-001-trang-chao-va-gioi-thieu-landing-welcome-hero-page-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-001", "TASK-UIWEB-01", "memofit-web", "system_configurations", "trang", "chao", "gioi", "thieu", "landing", "welcome", "hero", "page"]
related_code: ["memofit-web/src/features/landing/LandingHeroView.tsx", "memofit-web/src/components/brand/BrandMark.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-001-trang-chao-va-gioi-thieu-landing-welcome-hero-page/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-001"
  - target: "[[features/uiweb/FEAT-UIWEB-001-trang-chao-va-gioi-thieu-landing-welcome-hero-page/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-001"
---

# Implementation Plan: [FEAT-UIWEB-001] - Trang Chao va Gioi thieu Landing Welcome Hero Page

- **Mã tính năng**: `FEAT-UIWEB-001`
- **Task ID**: `TASK-UIWEB-01`
- **Mục tiêu tính năng**: Trang Chao va Gioi thieu Landing Welcome Hero Page
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-SYS-01, BR-ONB-01, BR-FND-02, BR-PAY-05, BR-SPK-05
> - Chênh lệch với đặc tả: Plan ("SM-2 khoa học") và trang thật quảng bá SM-2, vẽ thang 1 → 6 → 15… ngày (LandingHeroView.tsx:25-36,116,241-266), trái 3 mức Quên / Khó nhớ / Đã thuộc và chu kỳ 3 → 7 → 14 ngày của BR-FND-02; trang hứa "5 lượt AI chấm chữa mỗi ngày" (LandingHeroView.tsx:278) trong khi BR-PAY-05 là khoảng 2 lượt/ngày; khối Speaking ghi "Đề xuất giải pháp" (LandingHeroView.tsx:68), dạng đề ETS đã bỏ, BR-SPK-05 là trình bày quan điểm.
> - Sai lệch với code: Không có LandingView / HeroSection / FeatureHighlights; màn thật là `features/landing/LandingHeroView.tsx` với 5 khối trụ cột (không phải 3). Không có route /register, /login: nút mở modal qua state `authModal` (App.tsx:30,36-43). Trang không gọi API, endpoint `GET /api/v1/user-profiles/dashboard` không tồn tại (memofit-api/src/app.js:64-88). Header không có tên sản phẩm: ô logo là khung nét đứt rỗng "Vị trí logo" (BrandMark.tsx:8-15, LandingHeroView.tsx:99). technical-spec mục 2.2–2.4 là mẫu chung (API trả lỗi dạng `{success:false,error:{code,message}}`, utils/apiResponse.js:27-40, không phải RFC 7807). Changelog ghi "build thành công 100%" chưa có bằng chứng chạy. Đã sửa đường dẫn file, route, endpoint trong plan / technical-spec.
> - Điểm chờ chốt: OQ-02, OQ-06, OQ-11, OQ-20

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Trang cửa ngõ học viên: Typography phân cấp chuẩn Apple, Hero CTA nổi bật, hiệu ứng xuất hiện mượt mà bằng Framer Motion.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero
- **Frontend Pattern**: Presentational-Container Pattern, Motion Hero Composition, Responsive Split Layout
- **Lý do lựa chọn & Cách áp dụng**: Tách biệt phần giới thiệu trực quan với các action điều hướng Đăng nhập / Bắt đầu học, tối ưu LCP và không giật layout.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Chao va Gioi thieu Landing Welcome Hero Page` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Tiêu đề sạch sẽ, không dùng màu thuần thô, nút bấm chính 'Bắt đầu học ngay' có độ đàn hồi nhẹ khi click..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero
- Tương tác với State Management: LandingHeroView: nút "Bắt đầu" / "Đăng nhập" mở RegisterModal / LoginModal qua state `authModal` trong App.tsx (không dùng router).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/landing/LandingHeroView.tsx` | Đã có | Trang giới thiệu: header, hero, 5 khối trụ cột, thang nhắc ôn SM-2, CTA mở RegisterModal / LoginModal |
| `memofit-web/src/components/brand/BrandMark.tsx` | Đã có | BrandMark / BrandWordmark: hiện là khung logo trống, chưa có tên sản phẩm |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero
- **Tầng Trình Diễn**: Tiêu đề sạch sẽ, không dùng màu thuần thô, nút bấm chính 'Bắt đầu học ngay' có độ đàn hồi nhẹ khi click..
- **Tầng Logic & State**: LandingHeroView: nút "Bắt đầu" / "Đăng nhập" mở RegisterModal / LoginModal qua state `authModal` trong App.tsx (không dùng router).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-001 Trang Chao va Gioi thieu Landing Welcome Hero

- Đặc tả kỹ thuật FEAT-UIWEB-001: không gọi API; bảng không có; file chính `memofit-web/src/features/landing/LandingHeroView.tsx`, `memofit-web/src/components/brand/BrandMark.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-001] [[features/uiweb/FEAT-UIWEB-001-trang-chao-va-gioi-thieu-landing-welcome-hero-page/technical-spec|FEAT-UIWEB-001 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-001: 10 test case `TC-FEAT-UIWEB-001-01`…`TC-FEAT-UIWEB-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-001] [[features/uiweb/FEAT-UIWEB-001-trang-chao-va-gioi-thieu-landing-welcome-hero-page/test-spec|FEAT-UIWEB-001 · test-spec]]).
- Lịch sử FEAT-UIWEB-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-001-trang-chao-va-gioi-thieu-landing-welcome-hero-page/changelog|FEAT-UIWEB-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

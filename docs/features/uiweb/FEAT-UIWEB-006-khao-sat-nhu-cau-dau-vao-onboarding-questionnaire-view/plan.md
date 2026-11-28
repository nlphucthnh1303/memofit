---
id: features-uiweb-feat-uiweb-006-khao-sat-nhu-cau-dau-vao-onboarding-questionnaire-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-006", "TASK-UIWEB-06", "memofit-web", "system_configurations", "user_study_goals", "/api/v1/users/me/study-goals", "khao", "sat", "nhu", "cau", "dau", "vao", "onboarding", "questionnaire", "view"]
related_code: ["memofit-web/src/features/onboarding/OnboardingQuestionnaireModal.tsx", "memofit-web/src/constants/cefrLevels.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-006-khao-sat-nhu-cau-dau-vao-onboarding-questionnaire-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-006"
  - target: "[[features/uiweb/FEAT-UIWEB-006-khao-sat-nhu-cau-dau-vao-onboarding-questionnaire-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-006"
---

# Implementation Plan: [FEAT-UIWEB-006] - Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire View

- **Mã tính năng**: `FEAT-UIWEB-006`
- **Task ID**: `TASK-UIWEB-06`
- **Mục tiêu tính năng**: Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ONB-01, BR-ONB-02, BR-ONB-03
> - Chênh lệch với đặc tả: BR-ONB-01 yêu cầu chọn Hệ 2 kỹ năng (Nền tảng + Listening + Reading) hoặc Hệ 4 kỹ năng ngay lần đầu vào hệ thống; màn hiện chỉ hỏi trình độ CEFR mục tiêu và số phút/ngày (OnboardingQuestionnaireModal.tsx:16-24,58), không có lựa chọn hệ, mọi học viên thấy đủ 9 tab. Plan cũ mô tả câu hỏi "Đi làm, Du lịch, Thi cử" 3 bước, cũng không khớp đặc tả. Bản làm lại dự kiến: FEAT-TOEIC-011 (đang Planned).
> - Sai lệch với code: Không có OnboardingView / GoalOptionCard / TimeCommitmentStep và không có `POST /api/v1/users/onboarding`; màn thật lưu qua `PUT /api/v1/users/me/study-goals` vào `user_study_goals.target_band`, `daily_target_minutes` (users.controller.js:401-428). Khảo sát chỉ mở sau khi xác thực OTP đăng ký (App.tsx:70-73), bỏ qua được bằng Esc hoặc bấm ra ngoài (Modal.tsx:38,59), và không hỏi lại vì cờ `isOnboarded` mặc định true, không được đọc ở đâu (authStore.ts:45). Changelog cũ ghi "mục tiêu điểm TOEIC" (đã sửa thành CEFR). Đã sửa đường dẫn file, endpoint, kịch bản test-spec mục 5.2.
> - Điểm chờ chốt: OQ-01, OQ-05

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Khảo sát nhanh cho học viên mới: chọn mục tiêu học (Đi làm, Du lịch, Thi cử), thời lượng học mỗi ngày; thẻ chọn tương tác thẻ nổi bật.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire
- **Frontend Pattern**: Choice Card Selector Pattern, Progress Step Bar, Micro-interaction Selection
- **Lý do lựa chọn & Cách áp dụng**: Tạo ấn tượng ban đầu thân thiện, các thẻ lựa chọn có viền sáng và checkmark tinh tế khi được chọn.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire
Xây dựng giao diện thực tế hoàn chỉnh cho `Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Không chữ dài dòng, các lựa chọn to rõ, hỗ trợ touch/click nhạy..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire
- Tương tác với State Management: Onboarding answers lưu vào user_study_goals qua API sau khi hoàn thành..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/onboarding/OnboardingQuestionnaireModal.tsx` | Đã có | Chọn trình độ CEFR mục tiêu (A1–C2) và 10 / 15 / 30 phút mỗi ngày, lưu study-goals |
| `memofit-web/src/constants/cefrLevels.ts` | Đã có | Danh sách cấp CEFR A1–C2 |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire
- **Tầng Trình Diễn**: Không chữ dài dòng, các lựa chọn to rõ, hỗ trợ touch/click nhạy..
- **Tầng Logic & State**: Onboarding answers lưu vào user_study_goals qua API sau khi hoàn thành..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-006 Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire

- Đặc tả kỹ thuật FEAT-UIWEB-006: endpoint `PUT /api/v1/users/me/study-goals`; bảng `user_study_goals`; file chính `memofit-web/src/features/onboarding/OnboardingQuestionnaireModal.tsx`, `memofit-web/src/constants/cefrLevels.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-006] [[features/uiweb/FEAT-UIWEB-006-khao-sat-nhu-cau-dau-vao-onboarding-questionnaire-view/technical-spec|FEAT-UIWEB-006 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-006: 10 test case `TC-FEAT-UIWEB-006-01`…`TC-FEAT-UIWEB-006-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-006] [[features/uiweb/FEAT-UIWEB-006-khao-sat-nhu-cau-dau-vao-onboarding-questionnaire-view/test-spec|FEAT-UIWEB-006 · test-spec]]).
- Lịch sử FEAT-UIWEB-006: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-006-khao-sat-nhu-cau-dau-vao-onboarding-questionnaire-view/changelog|FEAT-UIWEB-006 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

---
id: features-testing-playwright-e2e-specification
layer: 3-leaf
keywords: ["e2e", "playwright", "test-suite", "specs", "memofit-web", "memofit-admin", "memofit-api", "zero-mock"]
related_code: ["e2e/specs/01-auth-flow.spec.ts", "e2e/specs/02-curriculum-learning-loop.spec.ts", "e2e/specs/03-srs-spaced-repetition.spec.ts", "e2e/specs/04-video-bilingual-subtitles.spec.ts", "e2e/specs/05-exam-placement-test.spec.ts", "e2e/specs/06-profile-and-streak-heatmap.spec.ts", "e2e/specs/07-subscription-payos-checkout.spec.ts", "e2e/specs/08-admin-crm-and-cms.spec.ts", "e2e/specs/09-api-access-control.spec.ts", "e2e/support/api.ts"]
ai_links: []
---

# Playwright E2E Test Suite Specification — Memofit Platform

Tài liệu đặc tả toàn diện bộ kiểm thử đầu cuối (End-to-End Testing Suite) sử dụng Microsoft Playwright cho toàn bộ nền tảng học tiếng Anh Memofit (Web Client, Admin Portal, REST API, PostgreSQL Database).

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (mục tiêu kiểm thử vẫn lấy vòng lặp 3 bước làm chuẩn; chưa có kịch bản cho các BR chính)
> - Quy tắc liên quan: BR-PAY-01, BR-PAY-05..07, BR-ADP-03, BR-LIS-04, BR-GRD-01, BR-LIM-03
> - Chênh lệch với đặc tả: chưa có kịch bản cho chặn Free/Pro tại API theo từng tính năng AI, hết hạn Pro tự hạ quyền (BR-PAY-08), tự đóng lỗi sau các lần đúng (BR-ADP-03), transcript chỉ mở sau khi nộp (BR-LIS-04), chống trừ oan lượt AI (BR-LIM-03); suite 04, 05, 07 kiểm thử phân hệ Ngoài phạm vi (OQ-19)
> - Sai lệch với code: thư mục `e2e/specs/` có 10 file (thêm `10-writing-and-vocab-studio.spec.ts`); suite 02 nay kiểm thử Nền tảng TOEIC, Listening Dictation, Reading và vòng lỗi sai, không còn vòng 3 bước; suite 04 và 07 bị `test.skip` (Out of MVP scope); suite 01 chỉ có 2 ca đăng nhập; `playwright.config.ts` chỉ có project `chromium` Desktop Chrome, `retries: 0`; sửa endpoint trong bảng mục 3 theo router thật (`/user-vocabulary-progress/due`, `/media/videos`, `/subscriptions/orders/my`; suite 06 và 08 không gọi `/analytics/profile`, `/analytics/goals`, `/subscriptions/orders`). File 09, 10 và `support/api.ts` chưa commit. Tài liệu này không chứng minh bộ test đã chạy đạt
> - Điểm chờ chốt: OQ-19

---

## 1. Mục Tiêu & Tiêu Chí Kiểm Thử (Audit Criteria)

Bộ kiểm thử được thiết kế để kiểm chứng tính toàn vẹn 6 tầng thực tế, tuân thủ nghiêm ngặt 3 cam kết:
1. **Zero-Mock Policy**: 100% dữ liệu thực nghiệm kết nối trực tiếp đến PostgreSQL và Express REST API. Không sử dụng dữ liệu giả (fake stub) trong các khối xử lý lỗi.
2. **Pedagogical Integrity**: Kiểm chứng chính xác vòng lặp sư phạm 3 bước (3-Step Pedagogical Loop) theo tài liệu tham khảo:
   - Bước 1 (Input): Thẻ Flashcard 3D với phiên âm IPA, từ loại, phát âm native Web Speech API.
   - Bước 2 (Context Processing): Đoạn đọc mini 40-80 từ kèm tính năng chạm tra từ vựng tương tác tức thì.
   - Bước 3 (Output Production): Kéo thả ghép từ xáo trộn (Word Scramble), dịch câu và trợ lý AI Drawer khi sai sót.
3. **Selector & Role Precision**: Toàn bộ locator kiểm thử bám sát DOM thực tế của React 19 Client (`memofit-web`) và Angular 21 Standalone Admin (`memofit-admin`).

---

## 2. Cấu Trúc Bộ Kiểm Thử E2E

```
e2e/
├── fixtures/
│   └── test-data.ts                           # Tài khoản thực nghiệm, CEFR bands, cấu hình PayOS
├── specs/
│   ├── 01-auth-flow.spec.ts                   # UC01 - UC03: Đăng ký, OTP 6 số, Đăng nhập, Quên mật khẩu
│   ├── 02-curriculum-learning-loop.spec.ts    # Vòng lặp sư phạm 3 bước, Bản đồ lộ trình, AI Tutor Drawer
│   ├── 03-srs-spaced-repetition.spec.ts       # UC08 - UC09: Trung tâm ôn tập ngắt quãng SM-2, lật thẻ & chấm điểm
│   ├── 04-video-bilingual-subtitles.spec.ts   # Thư viện video tương tác, phụ đề song ngữ, chạm tra từ, chép chính tả
│   ├── 05-exam-placement-test.spec.ts         # UC07 & UC10: Phòng thi xếp lớp TOEIC, đồng hồ bấm giờ, kết quả CEFR
│   ├── 06-profile-and-streak-heatmap.spec.ts  # UC11: Hồ sơ học viên, 52-tuần GitHub Heatmap, cài đặt mục tiêu
│   ├── 07-subscription-payos-checkout.spec.ts # Thương mại hoá PayOS: Gói cước PRO, hoá đơn VietQR Napas
│   ├── 08-admin-crm-and-cms.spec.ts           # Angular Admin: Đăng nhập quản trị, CRM học viên 360°, đối soát PayOS
│   ├── 09-api-access-control.spec.ts          # REST API: 401/403/404/400 envelope, chống IDOR giữa học viên, ẩn đáp án đề thi
│   └── 10-writing-and-vocab-studio.spec.ts    # Writing: xác thực, kiểm biên dữ liệu, cô lập bài viết giữa học viên, lưu từ cá nhân
├── playwright.config.ts                       # Cấu hình Playwright: chỉ project chromium (Desktop Chrome), retries 0
└── package.json                               # NPM scripts thực thi kiểm thử độc lập
```

---

## 3. Ma Trận Kịch Bản Kiểm Thử Chi Tiết

| Suite | File | Use Case Khớp | Thành Phần UI Kiểm Thử | Trạng Thái API / DB |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `01-auth-flow.spec.ts` | UC01, UC02, UC03 | Register modal, Numeric OTP inputs, Login form, Header stats, Forgot Password modal | `POST /api/v1/auth/register`, `POST /api/v1/auth/verify-otp`, `POST /api/v1/auth/login` |
| **02** | `02-curriculum-learning-loop.spec.ts` | TOEIC Nền tảng & kỹ năng | Unit → Lesson → danh sách từ vựng, paywall PRO, tab Ngữ pháp/Vận dụng, Dictation ghi lỗi, Reading, vòng lỗi sai (tên file giữ từ bản cũ) | `/api/v1/toeic/foundation`, `/api/v1/toeic/practice/:id/submit`, `/api/v1/toeic/adaptive/*` |
| **03** | `03-srs-spaced-repetition.spec.ts` | UC08, UC09 | Trung tâm ôn tập ngắt quãng SM-2, Thẻ đến hạn, Card 3D flip, Thang điểm ghi nhớ (Học lại, Khó, Tốt, Dễ) | `GET /api/v1/user-vocabulary-progress/due`, `POST /api/v1/user-vocabulary-progress/review` |
| **04** | `04-video-bilingual-subtitles.spec.ts` | Video Learning | Danh mục video, lọc CEFR band, InteractiveVideoPlayer, Phụ đề song ngữ sync, Tra nghĩa từ vựng, Chép chính tả | `GET /api/v1/media/videos` (suite đang `test.skip`, ngoài phạm vi MVP) |
| **05** | `05-exam-placement-test.spec.ts` | UC07, UC10 | Phòng khảo thí, Exam card, ExamIntroView, ExamRunnerView (Timer countdown, Question palette, Radio options), ExamResultView | `GET /api/v1/exams`, `GET /api/v1/exams/:id`, `POST /api/v1/exams/:id/submit` |
| **06** | `06-profile-and-streak-heatmap.spec.ts` | UC11 | Profile view, 52-tuần Streak Heatmap, StudyGoalsModal (thời gian, từ vựng, target CEFR band) | `POST /api/v1/analytics/record`, `GET /api/v1/analytics/streak` |
| **07** | `07-subscription-payos-checkout.spec.ts` | Monetization | PaymentModal, 3 gói cước (1M, 6M, 1Y), VietQR checkout, QR image Napas, Lịch sử đơn hàng | `GET /api/v1/subscriptions/plans`, `POST /api/v1/subscriptions/checkout`, `GET /api/v1/subscriptions/orders/my` (suite đang `test.skip`, ngoài phạm vi MVP) |
| **08** | `08-admin-crm-and-cms.spec.ts` | Admin CMS/CRM | Angular Admin Login, Executive dashboard, CRM học viên (tìm kiếm, lọc vai trò, hồ sơ 360°), Đối soát PayOS, AI Studio Prompt Templates | Giao diện Admin gọi API; spec đối chiếu trực tiếp số liệu trong PostgreSQL (không gọi API riêng) |
| **09** | `09-api-access-control.spec.ts` | API Security & Contracts | Không token/token giả → 401; học viên gọi endpoint staff → 403; route lạ → 404; JSON lỗi, phân trang sai, rating ngoài 0..5 → 400; học viên B không đọc/sửa/xoá được `user-vocabulary-progress`, `quiz-sessions`, `quiz-results` của học viên A; `user_id` trong body bị bỏ qua với học viên; `GET /exams/:id` không trả `correct_answer`, `wrong_answers`, `explanation`, `vocabularies` cho học viên | `/api/user-vocabulary-progress/:id`, `/api/quiz-sessions`, `/api/quiz-results`, `/api/exams/:id` |

---

## 4. Hướng Dẫn Thực Thi Kiểm Thử Cho Auditor AI / User

### 4.1. Khởi Động Cơ Sở Dữ Liệu & Dịch Vụ Nền
```bash
# 1. Khởi động PostgreSQL (Socket mode)
postgres -D /tmp/pgdata -k /tmp -c listen_addresses='' &

# 2. Khởi động Backend API Gateway (Port 3000)
cd memofit-api && npm start &

# 3. Khởi động Frontend Web Client (Port 5173)
cd memofit-web && npm run dev &

# 4. Khởi động Frontend Admin Portal (Port 4200)
cd memofit-admin && npm start &
```

### 4.2. Chạy Toàn Bộ Bộ Kiểm Thử Playwright
```bash
# Chạy tất cả 10 file spec ở chế độ headless (04 và 07 đang test.skip)
cd e2e && npx playwright test

# Chạy test suite cụ thể (Ví dụ: Vòng lặp sư phạm 3 bước)
cd e2e && npx playwright test specs/02-curriculum-learning-loop.spec.ts

# Xem báo cáo HTML chi tiết
cd e2e && npx playwright show-report
```

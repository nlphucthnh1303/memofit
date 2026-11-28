---
id: features-toeic-feat-toeic-011-onboarding-he-ky-nang-dashboard-daily-mix-va-ban-do-diem-yeu-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-011", "toeic", "onboarding", "nang", "dashboard", "daily", "mix", "ban", "diem", "yeu"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-011 - Onboarding chọn hệ kỹ năng, Dashboard tiến độ, Daily Mix và bản đồ điểm yếu

- **Mã tính năng**: FEAT-TOEIC-011
- **Mục tiêu tính năng**: Hiện thực mục 2.1 của đặc tả nghiệp vụ.
  - Lần đầu vào hệ thống, học viên chọn **Hệ 2 kỹ năng** (Nền tảng + Listening + Reading) hoặc **Hệ 4 kỹ năng**.
  - Màn **Dashboard** mới là điểm vào mặc định, gồm 3 khối: mức hoàn thành từng mảng, **Daily Mix 3 nhiệm vụ** sinh từ dữ liệu thật của học viên, và **bản đồ điểm yếu**.
  - API hiện **chưa lưu lịch sử làm bài luyện tập**, nên tính năng này phải bắt đầu lưu để có số liệu.
- **Trạng thái**: Planned
- **Phạm vi phụ trách**: Full-stack (memofit-api, memofit-web). Không có phần memofit-admin.
- **Kế hoạch tổng**: FEAT-TOEIC-001
- **Nguồn nghiệp vụ**: BR-ONB-01, BR-ONB-02, BR-ONB-03, BR-ONB-04, BR-PAY-01 (`docs/architecture/memofit-business-spec.md`)
- **Kiến trúc đích**: `docs/architecture/toeic-target-architecture.md`, mục 3, 4.1 và 5.1
- **Điểm chờ chốt**: OQ-01, OQ-03, OQ-04, OQ-05 và OQ-21 (định nghĩa "% hoàn thành", đề xuất mới ở mục 5)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini Pro | Thinking: High
- **Lý do**: Có 4 phần rủi ro:
  - Migration thêm bảng `practice_attempts` và cột `skill_track`.
  - Sửa transaction nộp bài của `submitPracticeExercise`.
  - Endpoint tổng hợp nhiều bảng.
  - Đổi màn mặc định và điều hướng của web.

  Chỉ cần sai lọc quyền là Daily Mix gợi ý nội dung PRO cho tài khoản FREE.
- **Hành động đề xuất cho bạn**: Chốt OQ-01, OQ-03, OQ-04, OQ-21 trước. Sau đó chuyển sang chế độ Pro / Thinking cao rồi chạy `/execute FEAT-TOEIC-011`.

---

## 1. Hiện Trạng Code (đọc ngày 2026-11-27)

| Hạng mục | Hiện trạng | Bằng chứng |
|---|---|---|
| Onboarding | Modal "Khảo sát mục tiêu học tập" mở sau khi xác thực OTP. Modal chỉ hỏi trình độ mục tiêu CEFR (A1–C2) và số phút học mỗi ngày, chưa có lựa chọn hệ kỹ năng. | `memofit-web/src/App.tsx:72`, `memofit-web/src/features/onboarding/OnboardingQuestionnaireModal.tsx:23-41` |
| Lưu mục tiêu | Bảng `user_study_goals` gồm `daily_target_minutes`, `daily_words_target`, `target_band`. Validator chỉ nhận `targetBand` thuộc A1–C2. | `memofit-api/prisma/schema.prisma` (model `user_study_goals`), `memofit-api/src/validators/admin.validators.js:152-160` |
| Dashboard học viên | Chưa có màn này; tab mặc định là `foundation`. `GET /dashboard/overview` là tổng quan cá nhân của luồng ải học cũ (đếm `quiz_results`), web hiện không gọi. | `memofit-web/src/stores/gameStore.ts:44`, `memofit-api/src/controllers/dashboard.controller.js:4-74` |
| Daily Mix | Đặt trong tab "Mục tiêu & Lỗi sai", gồm 4 thẻ (Foundation, Reading, Listening, Writing). Mỗi thẻ lấy bản ghi có `id` nhỏ nhất nên mọi học viên nhận cùng nội dung. Thẻ không lọc theo gói, nên có thể gợi ý nội dung PRO cho FREE. | `memofit-api/src/services/errorAdaptive.service.js:105-127`, `:138-172` |
| Lịch sử làm bài | `submitPracticeExercise` không lưu bài làm. Hàm chỉ ghi 3 thứ: lỗi khi trả lời sai, tiến độ SM-2 nếu câu gắn từ vựng, và hoạt động trong ngày. `quiz_sessions` / `quiz_results` thuộc luồng ải học cũ. | `memofit-api/src/services/toeic.service.js:494-655` |
| Bản đồ điểm yếu | Chưa có. Tab "Mục tiêu & Lỗi sai" chỉ liệt kê tối đa 12 lỗi chưa khắc phục và 10 từ yếu. | `memofit-api/src/services/errorAdaptive.service.js:67-127` |

---

## 2. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · DB | `memofit-api/prisma/schema.prisma` | Modified | Thêm `user_study_goals.skill_track` và model `practice_attempts` |
| API · DB | `memofit-api/prisma/migrations/<timestamp>_add_skill_track_and_practice_attempts/migration.sql` | Created | Migration; tài khoản cũ nhận `FOUR_SKILLS` |
| API · Validator | `memofit-api/src/validators/admin.validators.js` | Modified | `updateStudyGoalsSchema` nhận `skillTrack` |
| API · Controller | `memofit-api/src/controllers/users.controller.js` | Modified | Lưu và trả `skillTrack` ở `/users/me/study-goals` |
| API · Service | `memofit-api/src/services/toeic.service.js` | Modified | Ghi `practice_attempts` trong transaction của `submitPracticeExercise` |
| API · Service | `memofit-api/src/services/learnerDashboard.service.js` | Created | Tính tiến độ, Daily Mix, bản đồ điểm yếu |
| API · Service | `memofit-api/src/services/errorAdaptive.service.js` | Modified | Bỏ `dailyMix` khỏi `getAdaptiveOverview` khi web đã chuyển sang Dashboard |
| API · Controller / Route | `memofit-api/src/controllers/toeic.controller.js`, `memofit-api/src/routes/toeic.route.js` | Modified | `GET /toeic/dashboard` |
| Web · Onboarding | `memofit-web/src/features/onboarding/OnboardingQuestionnaireModal.tsx` | Modified | Thêm bước chọn hệ kỹ năng |
| Web · Hồ sơ | `memofit-web/src/features/profile/StudyGoalsModal.tsx` | Modified | Đổi hệ kỹ năng |
| Web · Dashboard | `memofit-web/src/features/dashboard/DashboardView.tsx` | Created | Ba khối: Daily Mix, tiến độ, điểm yếu |
| Web · Khung | `memofit-web/src/App.tsx`, `memofit-web/src/stores/gameStore.ts`, `memofit-web/src/components/layout/navItems.ts`, `memofit-web/src/components/layout/BottomNav.tsx` | Modified | Tab `dashboard` làm mặc định; ẩn Speaking/Writing với Hệ 2 kỹ năng |
| Web · Service | `memofit-web/src/services/toeicService.ts`, `memofit-web/src/services/analyticsService.ts` | Modified | `getDashboard()`; thêm `skillTrack` vào `updateStudyGoals` |
| Web · Adaptive | `memofit-web/src/features/adaptive/AdaptiveView.tsx` | Modified | Gỡ khối Daily Mix (đã chuyển sang Dashboard) |
| E2E | `e2e/specs/11-learner-dashboard.spec.ts` | Created | Kịch bản onboarding → Dashboard |

Màn Dashboard là yêu cầu trực tiếp của đặc tả (BR-ONB-02..04), không phải UI tự thêm.

---

## 3. Chi Tiết API

### 3.1. API tạo mới

**`GET /api/v1/toeic/dashboard`**
- Headers: `Authorization: Bearer <token>`.
- Response:
  ```json
  {
    "success": true,
    "data": {
      "skillTrack": "FOUR_SKILLS",
      "progress": [
        { "area": "FOUNDATION", "completedItems": 42, "totalItems": 120, "percent": 35, "parts": [] },
        { "area": "READING", "completedItems": 18, "totalItems": 60, "percent": 30,
          "parts": [ { "toeicPart": "PART_5", "attemptedItems": 12, "totalItems": 30, "accuracyPercent": 58, "recentAttempts": 12 } ] }
      ],
      "dailyMix": [
        { "kind": "REVIEW_VOCABULARY", "tab": "foundation", "title": "Ôn 5 từ sắp quên", "reason": "5 từ đến hạn ôn hôm nay", "targetId": null, "count": 5 },
        { "kind": "PRACTICE_WEAK_PART", "tab": "reading", "title": "Reading Part 5", "reason": "Sai 6/10 lần gần nhất", "targetId": 214, "count": 1 },
        { "kind": "FIX_RECENT_ERRORS", "tab": "adaptive", "title": "Sửa lại 2 lỗi sai gần nhất", "reason": "2 lỗi chưa khắc phục", "targetId": null, "count": 2 }
      ],
      "weaknessMap": {
        "vocabularyTopics": [ { "lessonId": 3, "title": "Hợp đồng", "forgotCount": 7 } ],
        "grammarPoints": [ { "key": "word-form", "label": "Bẫy từ loại", "errorRatePercent": 60, "attempts": 10 } ],
        "parts": [ { "key": "PART_5", "label": "Reading Part 5", "errorRatePercent": 45, "attempts": 20 } ],
        "productionErrors": [ { "errorPattern": "Chia sai thì hiện tại hoàn thành", "occurrenceCount": 3 } ]
      }
    },
    "message": "OK"
  }
  ```
- Quy tắc:
  - Chỉ gợi ý nội dung học viên được phép làm theo gói (BR-PAY-01) và theo hệ kỹ năng.
  - Hệ 2 kỹ năng không có mảng `WRITING` / `SPEAKING`.
  - Trả đúng 3 nhiệm vụ. Ít hơn 3 chỉ khi kho nội dung được phép không còn gì để gợi ý.

### 3.2. API chỉnh sửa
- **`GET` / `PUT /api/v1/users/me/study-goals`**: thêm trường `skillTrack: "LR" | "FOUR_SKILLS"`. Request `PUT` chỉ có `skillTrack` vẫn hợp lệ.
- **`POST /api/v1/toeic/practice/:id/submit`**: request và response giữ nguyên; bổ sung việc ghi 1 dòng `practice_attempts` trong cùng transaction.

---

## 4. Phương Án & Từng Bước Thực Hiện

### 4.1. Tầng dữ liệu
1. Thêm cột `user_study_goals.skill_track VARCHAR(20) NOT NULL DEFAULT 'FOUR_SKILLS'`. Học viên chưa có dòng `user_study_goals` được coi là `FOUR_SKILLS`.
2. Tạo bảng `practice_attempts`:
   - Cột: `user_id`, `question_id`, `skill`, `toeic_part`, `grammar_point`, `vocabulary_id`, `is_correct`, `created_at`, và `study_day` (ngày học tính theo giờ Việt Nam).
   - Index: `(user_id, study_day)`, `(user_id, toeic_part, created_at)`, `(user_id, question_id)`.
3. Không backfill. Dữ liệu cũ không có lịch sử làm bài; Dashboard hiện trạng thái "chưa đủ dữ liệu" tới khi học viên làm bài.

### 4.2. Tầng logic nghiệp vụ
1. **Ghi bài làm**: thêm 1 dòng `practice_attempts` cho mỗi lần nộp, đặt trong transaction có sẵn của `submitPracticeExercise`.
2. **Tiến độ (BR-ONB-02, theo đề xuất OQ-21)**:
   - **Nền tảng**: số từ "đã thuộc" chia tổng số từ thuộc các bài học viên được phép học. Khi FEAT-TOEIC-013 xong, cộng thêm số chủ điểm ngữ pháp đã qua bài kiểm tra nhanh. Tới khi có FEAT-TOEIC-014, "đã thuộc" nghĩa là `user_vocabulary_progress.status = mastered`.
   - **Listening, Reading**: tính riêng từng Part. Tiến độ là số câu đã làm ít nhất 1 lần chia tổng số câu đã xuất bản mà học viên được phép làm. Kèm tỷ lệ đúng trên 20 lần làm gần nhất, trong đó mỗi câu chỉ tính lần làm đầu tiên trong ngày để việc nộp lặp không thổi phồng kết quả.
   - **Writing, Speaking**: tính riêng từng Part, bằng số đề đã có bài được chấm chia tổng số đề được phép, lấy từ `writing_submissions` và `speaking_submissions`.
3. **Daily Mix (BR-ONB-03, OQ-03)**: luôn đúng 3 nhiệm vụ, xét theo thứ tự sau.
   - **Nhiệm vụ 1, ôn từ**: nếu hôm nay có từ đến hạn ôn → "Ôn N từ sắp quên", với N là số nhỏ hơn giữa số từ đến hạn và `daily_words_target`. Nếu không có → học bài Nền tảng kế tiếp chưa học.
   - **Nhiệm vụ 2, luyện Part yếu**: lấy Part có tỷ lệ sai cao nhất (OQ-04). Nếu chưa đủ dữ liệu → lấy Part đầu tiên chưa làm trong hệ kỹ năng. Gợi ý 1 câu hoặc nhóm câu chưa làm của Part đó.
   - **Nhiệm vụ 3, sửa lỗi**: nếu còn lỗi chưa khắc phục → "Sửa lại M lỗi sai gần nhất", với M ≤ 2. Nếu không có → 1 đề Writing/Speaking (Hệ 4 kỹ năng) hoặc 1 Part khác (Hệ 2 kỹ năng).
   - Cả 3 nhiệm vụ được lọc theo gói và hệ kỹ năng; không gợi ý nội dung bị khóa.
   - Không dùng random: cùng dữ liệu luôn cho cùng kết quả, nên danh sách ổn định khi tải lại trang.
4. **Bản đồ điểm yếu (BR-ONB-04, OQ-04)**:
   - **Chủ đề từ vựng hay quên**: nhóm từ theo bài Nền tảng (`foundation_lessons`), đếm số lần "Quên" (lấy từ FEAT-TOEIC-014; trước đó dùng từ có `status = warning`), lấy 5 chủ đề đầu.
   - **Chủ điểm ngữ pháp và Part**: tính tỷ lệ sai trên 20 lần làm gần nhất của mỗi `grammar_point` và mỗi `toeic_part`. Chỉ xếp hạng mục có từ 5 lần làm trở lên; lấy 5 mục đầu mỗi loại.
   - **Lỗi Viết/Nói lặp lại**: lấy 3 nhóm có `occurrence_count` cao nhất trong `user_error_logs` thuộc kỹ năng Writing/Speaking. Danh sách này tách riêng, không trộn với tỷ lệ sai của L&R.

### 4.3. Tầng giao diện
1. **Onboarding**:
   - Bước 1 chọn hệ, gồm 2 lựa chọn: "Hệ 2 kỹ năng · Nền tảng + Listening + Reading" và "Hệ 4 kỹ năng · thêm Speaking + Writing".
   - Bước 2 giữ phần mục tiêu hiện có; thang mục tiêu chờ OQ-05.
2. **Dashboard**:
   - Tab mới `dashboard`, là màn mặc định sau đăng nhập.
   - Ba khối theo thứ tự: Daily Mix (mỗi nhiệm vụ mở đúng tab và đúng nội dung), tiến độ từng mảng, bản đồ điểm yếu.
   - Mỗi khối có trạng thái tải, rỗng và lỗi riêng.
3. **Điều hướng**: Hệ 2 kỹ năng ẩn Speaking và Writing (OQ-01). Phối hợp FEAT-TOEIC-002 để Dashboard có mặt trên thanh điều hướng điện thoại.
4. **Hồ sơ**: cho đổi hệ trong "Mục tiêu học tập"; đổi hệ không xóa dữ liệu.
5. **Tab "Mục tiêu & Lỗi sai"**: gỡ khối Daily Mix.

---

## 5. Tiêu Chí Chấp Nhận & Điểm Chờ Chốt

| Mã | Quy tắc | Tiêu chí | Cách kiểm |
|---|---|---|---|
| AC-01 | BR-ONB-01 | Tài khoản mới không vào được màn học trước khi chọn hệ; lựa chọn lưu trên máy chủ. | E2E: đăng ký → OTP → chọn hệ, rồi gọi `GET /users/me/study-goals` để xem `skillTrack` |
| AC-02 | BR-ONB-01, OQ-01 | Học viên Hệ 2 kỹ năng không thấy Speaking/Writing ở điều hướng, Dashboard và Daily Mix. | E2E ở 1440px và 390px |
| AC-03 | BR-ONB-02 | Dashboard hiện tiến độ Nền tảng và từng kỹ năng của hệ; số liệu khớp DB. | So `GET /toeic/dashboard` với truy vấn SQL trên DB dev |
| AC-04 | BR-ONB-03, BR-PAY-01 | Đúng 3 nhiệm vụ, suy ra từ dữ liệu của chính học viên; không có nhiệm vụ bị khóa theo gói. | Hai tài khoản có dữ liệu khác nhau nhận Daily Mix khác nhau; tài khoản FREE không nhận nội dung PRO |
| AC-05 | BR-ONB-04 | Bản đồ điểm yếu xếp đúng theo tỷ lệ sai và bỏ qua mục dưới 5 lần làm. | Seed bài làm có tỷ lệ biết trước, so sánh thứ tự |
| AC-06 | Nền dữ liệu | Mỗi lần nộp bài luyện tập ghi đúng 1 dòng `practice_attempts`; response hiện có không đổi. | Test API |

**Đề xuất OQ-21 (mới, chờ chốt)**: đặc tả chưa định nghĩa "mức độ hoàn thành". Đề xuất mặc định theo mục 4.2 bước 2: tỷ lệ nội dung **được phép** đã làm ít nhất 1 lần, kèm tỷ lệ đúng gần đây. Nội dung bị khóa theo gói không tính vào mẫu số.

---

## 6. Phụ Thuộc
- FEAT-TOEIC-002: điều hướng trên điện thoại.
- FEAT-TOEIC-003: quyền theo gói.
- FEAT-TOEIC-009: sổ lỗi; dùng chung `practice_attempts` để tự đóng lỗi theo BR-ADP-03.
- FEAT-TOEIC-013: tiến độ ngữ pháp.
- FEAT-TOEIC-014: trạng thái "đã thuộc" và số lần "Quên".

## 7. Rủi Ro & Điểm Cần Xác Minh
1. Hệ thống không có lịch sử làm bài cũ, nên Dashboard của học viên hiện có sẽ trống lúc đầu. Cần trạng thái "chưa đủ dữ liệu" rõ ràng.
2. Bài luyện tập hiện cho nộp lặp không giới hạn (FEAT-TOEIC-005), làm sai tỷ lệ đúng. Cách xử lý: mỗi câu chỉ tính lần làm đầu tiên trong ngày.
3. Mỗi lần mở Dashboard, API tổng hợp nhiều bảng. Cần index, và cần đo thời gian phản hồi trên DB dev có dữ liệu seed.
4. Các chỗ khác đang tính ngày theo giờ máy chủ và repo không đặt `TZ` (FEAT-TOEIC-003), nên `study_day` phải tính tường minh theo `Asia/Ho_Chi_Minh`.
5. `targetBand` hiện chỉ nhận CEFR; việc đổi sang dải điểm TOEIC phụ thuộc OQ-05.

## 8. Ràng Buộc Kỹ Thuật & Quy Chuẩn Bắt Buộc
- Tuyệt đối không viết comment trong code (Zero-Comment Policy).
- Naming conventions: camelCase cho biến/hàm, PascalCase cho Class/Type, kebab-case cho API.
- Không thêm layout, component, modal hay helperText ngoài những gì mục 4.3 mô tả.
- Không đánh dấu `Verified` hay `Completed` khi chưa có output test chứng minh.
- Thực thi qua `/execute FEAT-TOEIC-011`.

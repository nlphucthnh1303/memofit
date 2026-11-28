---
id: features-toeic-feat-toeic-003-kiem-soat-truy-cap-free-pro-va-ai-credits-hang-ngay-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-003", "toeic", "kiem", "soat", "truy", "cap", "free", "pro", "credits", "hang", "ngay"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-003 - Kiểm soát truy cập Free/Pro và AI Credits hằng ngày

- **Mã tính năng**: FEAT-TOEIC-003
- **Mục tiêu tính năng**: Phân tầng nội dung FREE/PRO bằng cột `access_tier` trên các bảng nội dung và giới hạn số lượt gọi AI mỗi ngày cho tài khoản FREE (`users.ai_credits_remaining`, cấu hình `FREE_DAILY_AI_CREDITS`, mặc định 5). Tài khoản PRO và staff mở toàn bộ nội dung, dùng AI không giới hạn. Học viên thấy trạng thái PRO và lượt AI còn lại trên Header kèm lối mở gói PRO; admin chỉnh hạn mức qua cấu hình hệ thống.
- **Trạng thái**: Unverified (code đã viết, chưa commit, chưa chạy kiểm chứng)
- **Phạm vi phụ trách**: Full-stack — `memofit-api` (service guard, endpoint access-context, schema/migration) + `memofit-web` (Header, gameStore, toeicService)
- **Kế hoạch tổng**: FEAT-TOEIC-001 (xác minh và chốt bản tái cấu trúc)
- **Thay thế tài liệu cũ**: Không

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-SYS-03, BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-05, BR-PAY-06, BR-PAY-07, BR-PAY-08, BR-ADM-11, BR-ADM-13, BR-LIM-03, BR-LIM-04
> - Chênh lệch với đặc tả: đặc tả cần hạn mức AI tách theo tính năng (chấm Viết/Nói, trợ lý, AI sinh bài khắc phục chỉ Pro) và Pro có trần hợp lý; code dùng một quỹ chung `ai_credits_remaining` (mặc định 5/ngày) cho mọi tính năng AI và coi Pro/staff là không giới hạn. Hết hạn Pro không tự hạ quyền. Không có hạn mức theo gói và không đếm lượt gọi AI (phía admin thuộc FEAT-TOEIC-012).
> - Sai lệch với code: race khi trừ lượt (`subscriptionGuard.service.js:69,85,108-133`); chấm Writing qua `/evaluate` và trợ lý `/ai/analyze-error` không trừ lượt (`writing.service.js:457-493`; `ai.controller.js:128-180`); `PRO_USER` không hết hạn vì hạ quyền chỉ chạy tay (`subscriptionGuard.service.js:63-66`; `subscription.service.js:334-366`; `subscription.route.js:41`); AI sinh bài khắc phục mở cho Free (`toeic.route.js:109-113`; `toeic.service.js:969-996`).
> - Điểm chờ chốt: OQ-06, OQ-07, OQ-08, OQ-16, OQ-17

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: [ Model: Gemini Pro ] | [ Thinking: High ]
- **Lý do**: Việc còn lại chạm cập nhật DB cần nguyên tử (trừ/reset credit), ranh giới ngày theo múi giờ, quyền truy cập nội dung trả phí, chi phí Gemini, và trạng thái PRO gắn với thanh toán (`role = PRO_USER`, hết hạn thuê bao). Có 2 lối gọi AI không trừ credit và race condition. Khoảng 10 file API + 4 file web.
- **Hành động đề xuất cho bạn**: Chuyển sang Gemini Pro + Thinking High trước khi gõ `/execute FEAT-TOEIC-003`. Chốt trước 3 quyết định nghiệp vụ: múi giờ reset, có hoàn credit khi AI lỗi hay không, và `analyze-error` có tính credit hay không.

---

## 1. Danh Sách File (File Matrix)

Đường dẫn tương đối từ gốc repo. Phân loại theo `git status --short`.

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · Guard | `memofit-api/src/services/subscriptionGuard.service.js` | Created | `getUserAccessContext` (xác định PRO, reset credit theo ngày), `assertTierAccess` (403 `PRO_REQUIRED`), `consumeAiCredit` (403 `AI_CREDITS_EXHAUSTED`, trừ 1 lượt), đọc `FREE_DAILY_AI_CREDITS`. |
| API · Route | `memofit-api/src/routes/toeic.route.js` | Created | `GET /access-context` (dòng 26) sau `router.use(auth)`; các route TOEIC khác dùng guard qua service. |
| API · Controller | `memofit-api/src/controllers/toeic.controller.js` | Created | `getAccessContext` (dòng 10-17); `isStaffUser` (STAFF_CONTENT) để bỏ khóa nội dung cho staff. |
| API · Service | `memofit-api/src/services/toeic.service.js` | Created | Áp `access_tier` cho Unit/Lesson/topic/practice/speaking; trừ credit ở `submitSpeakingAttempt` (787) và `generateAdaptiveDrill` (971). |
| API · Service | `memofit-api/src/services/writing.service.js` | Created | Khóa đề Writing PRO (106, 173, 334); trừ credit khi chấm bài mới (374); `evaluateSubmission` (457-493) không trừ. |
| API · Controller | `memofit-api/src/controllers/auth.controller.js` | Modified | `POST /auth/login` trả thêm `user.isPro`, `user.aiCreditsRemaining` (82-83, 96-97). |
| API · Controller | `memofit-api/src/controllers/users.controller.js` | Modified | `GET /users/me` trả thêm `isPro`, `aiCreditsRemaining` (265, 293, 310-311). |
| API · Controller | `memofit-api/src/controllers/ai.controller.js` | Modified | `analyzeError` gọi Gemini cho gia sư Socratic, không trừ credit (128-180). |
| API · Validator | `memofit-api/src/validators/toeic.validators.js` | Created | `access_tier: z.enum(['FREE','PRO'])` cho Unit (28), Lesson (42), topic (51), speaking prompt mặc định `PRO` (79). |
| API · Validator | `memofit-api/src/validators/writing.validators.js` | Created | `access_tier` cho writing prompt (22); `mode: DRAFT \| EVALUATE` (51). |
| API · Validator | `memofit-api/src/validators/content.validators.js` | Modified | `access_tier` cho collection (36, 49) và question (159, 203). |
| API · Controller | `memofit-api/src/controllers/collections.controller.js`, `questions.controller.js` | Modified | Ghi/lọc `access_tier` khi staff tạo, sửa, lọc nội dung. |
| DB | `memofit-api/prisma/schema.prisma` | Modified | `users.ai_credits_remaining Int @default(5)`, `users.ai_credits_reset_at DateTime? @db.Timestamp(6)`; `access_tier` trên 8 bảng. |
| DB | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql` | Created | Thêm 2 cột vào `users` (55-56); `access_tier` cho `collections`, `learning_paths`, `path_stages`, `questions`, `writing_prompts` (25-59); `speaking_prompts.access_tier` mặc định `PRO` (79). |
| DB | `memofit-api/prisma/migrations/20261126145631_add_foundation_units_lessons_vocab_image/migration.sql` | Created | `access_tier` cho `foundation_units` (13), `foundation_lessons` (31). |
| Seed | `memofit-api/prisma/seed_toeic_4skills.js` | Created | Tài khoản `prolearner@memofit.vn` role `PRO_USER`, `ai_credits_remaining: 999`, thuê bao `PRO_6M` 180 ngày (6-43). |
| Docs API | `memofit-api/src/docs/toeic.js` | Created | Swagger `GET /toeic/access-context` (4-11). |
| Web · Service | `memofit-web/src/services/toeicService.ts` | Created | `AccessContext` (9-14), `getAccessContext()` (248-251); kiểu response trả `aiCreditsRemaining` cho speaking/adaptive. |
| Web · Store | `memofit-web/src/stores/gameStore.ts` | Modified | `isPro`, `aiCreditsRemaining`, `refreshAccessContext()`, `setPro()`, `setAiCreditsRemaining()`. |
| Web · Layout | `memofit-web/src/components/layout/Header.tsx` | Modified | Badge "AI: N lượt/ngày" / "AI Không giới hạn", nút "Nâng cấp PRO" / "PRO VIP" gọi `onOpenPayment`, gọi `refreshAccessContext()` khi `user` đổi. |
| Web · Shell | `memofit-web/src/App.tsx` | Modified | State `isPaymentOpen`; truyền `onOpenPayment` cho AppShell và 6 view; mount `PaymentModal`. |
| Web · Consumer | `memofit-web/src/features/speaking/SpeakingView.tsx`, `features/adaptive/AdaptiveView.tsx` (Created), `features/writing/WritingView.tsx` (Modified) | Created / Modified | Cập nhật `aiCreditsRemaining` sau khi gọi AI (Speaking 124, Adaptive 54, Writing 273-275); Speaking bắt riêng `AI_CREDITS_EXHAUSTED`/`PRO_REQUIRED` (129). Logic màn thuộc FEAT-TOEIC-007/009/008. |
| Web · Consumer | `memofit-web/src/features/payment/PaymentModal.tsx` | Modified | Đợt này chỉ đổi import/style; vẫn `setPro(true)` cục bộ sau khi xác nhận thanh toán (99). |

## 2. Chi Tiết API

Envelope thành công `{ success: true, data, message?, timestamp }`; lỗi `{ success: false, error: { code, message, details? }, timestamp }` (`utils/apiResponse.js`, `middleware/errorHandler.js`). `auth` xác thực Bearer JWT rồi đọc lại `role`, `status`, `is_delete` từ DB ở mỗi request (`middleware/auth.js:19-42`).

### 2.1. `GET /api/v1/toeic/access-context` (mới)
- **Quyền**: `auth`, không `requireRole` — mọi tài khoản ACTIVE (learner, PRO, staff) — `toeic.route.js:24,26`.
- **Request**: không có params/query/body, không có validator.
- **Response 200**: `{ success: true, data: { isPro: boolean, aiCreditsRemaining: number | null, dailyLimit: number, role: string }, timestamp }`.
  - PRO/staff: `aiCreditsRemaining = null`.
  - FREE: `aiCreditsRemaining` = số nguyên trong DB, có thể âm (xem rủi ro #1).
  - `dailyLimit` = `FREE_DAILY_AI_CREDITS` nếu là số > 0, ngược lại 5.
- **Lỗi**: 401 `UNAUTHORIZED` / `INVALID_TOKEN`; 500 nếu lỗi DB.
- **Tác dụng phụ**: FREE có `ai_credits_reset_at` NULL hoặc trước 00:00 giờ tiến trình Node hôm nay → `UPDATE users SET ai_credits_remaining = dailyLimit, ai_credits_reset_at = now`.

### 2.2. Endpoint trừ AI credit (FREE trừ 1 lượt; PRO/staff không trừ)

| Method & Route | Quyền | Request (validator) | Response | Thứ tự xử lý |
|---|---|---|---|---|
| `POST /api/v1/toeic/speaking-submissions` | `auth` | `createSpeakingSubmissionSchema`: `promptId?` int > 0, `transcript` 1–4000 ký tự, `durationSeconds` 0–300 (mặc định 30), `targetKeywords?` | 201 `data: { submission, aiCreditsRemaining }` | `assertTierAccess(prompt.access_tier)` nếu có `promptId` → `consumeAiCredit` → `evaluateSpeaking` → transaction lưu bài + ghi lỗi + hoạt động ngày |
| `POST /api/v1/toeic/adaptive/generate-drill` | `auth` | `generateAdaptiveDrillSchema`: `count` 1–8 (mặc định 4) | 200 `data: { items, targetedErrors, targetedVocabularies, aiCreditsRemaining }` | `consumeAiCredit` → `getAdaptiveOverview` → `generateAdaptivePractice` |
| `POST /api/v1/writing-submissions` với `mode = 'EVALUATE'` (mặc định) | `auth` | `createWritingSubmissionSchema`: `promptId?`, `title?` ≤ 255, `content` 1–5000, `targetKeywords?` ≤ 20, `mode`, `studyTimeSeconds` 0–7200 | 201 `data: { …writing_submission, aiCreditsRemaining }` | `assertTierAccess` nếu có `promptId` → `consumeAiCredit` → `evaluateParagraph` → transaction. `mode = 'DRAFT'` không trừ. |

Lỗi chung: 403 `PRO_REQUIRED` ("Nội dung chuyên sâu này thuộc gói PRO…"), 403 `AI_CREDITS_EXHAUSTED` ("Bạn đã dùng hết {dailyLimit} lượt AI miễn phí hôm nay…"), 404 `NOT_FOUND` khi đề không tồn tại, 503 `AI_UNAVAILABLE` khi Gemini lỗi hoặc thiếu `GEMINI_API_KEY` (credit đã bị trừ trước đó).

### 2.3. Endpoint gọi AI nhưng KHÔNG trừ credit (khoảng trống)

| Method & Route | Quyền | Ghi chú |
|---|---|---|
| `POST /api/v1/writing-submissions/:id/evaluate` | `auth` | `evaluateExistingSubmissionSchema`; gọi `evaluateParagraph`, không `consumeAiCredit`, không `assertTierAccess` (`writing.service.js:457-493`). Web gọi đường này khi bài đang là DRAFT (`WritingView.tsx:255-261`). |
| `POST /api/v1/ai/analyze-error` | `auth` | `analyzeErrorSchema` (`questionText`, `userAnswer`, `correctAnswer`, `passageContent?`, `mode` SOCRATIC/EXPLAIN, `hintLevel` 1–3, `questionId?`); gọi `analyzeGrammarError`, không trừ credit (`ai.controller.js:128-180`). |

### 2.4. Endpoint áp khóa `access_tier` (không trừ credit)

| Method & Route | Cơ chế |
|---|---|
| `GET /api/v1/toeic/foundation` | Unit/Lesson/topic PRO (learner không PRO) → `isLocked: true`, chỉ trả 2 từ vựng xem trước với trường cơ bản (`word`, `pos`, `ipa`, `meaning`, `image_url`), `exercises` rỗng (`toeic.service.js:124-144,212-290`). |
| `GET /api/v1/toeic/foundation/lessons/:id` | Unit hoặc Lesson `PRO` → `assertTierAccess(userId, 'PRO')`, staff bỏ qua (`toeic.service.js:319-323`). |
| `GET /api/v1/toeic/practice` | Learner nhận câu đã ẩn `correct_answer`, `wrong_answers`, `explanation`; câu PRO thay bằng bản rút gọn `isLocked: true` (`toeic.service.js:98-120,490`). |
| `POST /api/v1/toeic/practice/:id/submit` | `assertTierAccess(question.access_tier)` (`toeic.service.js:509`). |
| `GET /api/v1/toeic/speaking-prompts`, `/:id` | Danh sách đánh dấu `isLocked` và ẩn nội dung; chi tiết gọi `assertTierAccess`, staff bỏ qua (`toeic.service.js:683-702,723-725`). |
| `GET /api/v1/writing-prompts`, `/:id` | Tương tự cho đề Writing (`writing.service.js:106-122,172-174`). |

### 2.5. Endpoint sửa đổi trả thêm trường
- `POST /api/v1/auth/login`: `data.user` có thêm `isPro`, `aiCreditsRemaining` (gọi `getUserAccessContext` trước khi phát token).
- `GET /api/v1/users/me`: `data` có thêm `isPro`, `aiCreditsRemaining`.

### 2.6. Cấu hình hạn mức (endpoint có sẵn, không đổi)
- `PUT /api/v1/system-configurations/FREE_DAILY_AI_CREDITS` — `auth` + `requireRole(STAFF_ADMIN)`, body `updateConfigSchema` (`config_value: string`, `data_type?`, `description?`, `is_public?`), upsert vào `system_configurations` (`config.route.js:21`, `config.service.js:18-35`). Không có seed cho khóa này.

## 3. Phương Án & Từng Bước Thực Hiện

### 3.1. Tầng Dữ Liệu (as-built + việc còn lại)
- As-built:
  - `users.ai_credits_remaining INTEGER NOT NULL DEFAULT 5`, `users.ai_credits_reset_at TIMESTAMP(6) NULL`.
  - `access_tier VARCHAR(20) NOT NULL` mặc định `FREE` trên `collections`, `learning_paths`, `path_stages`, `questions`, `writing_prompts`, `foundation_units`, `foundation_lessons`; mặc định `PRO` trên `speaking_prompts`. Không có CHECK constraint, không có index.
  - PRO được suy ra từ `users.role` (`PRO_USER`, hoặc staff `ADMIN` / `SUPER_ADMIN` / `MODERATOR`) và `user_subscriptions` (`status = 'ACTIVE'`, `end_date > now`).
- Việc còn lại:
  1. Đổi trừ credit sang câu lệnh có điều kiện (`updateMany where ai_credits_remaining > 0` rồi kiểm tra `count`) và reset có điều kiện (`where ai_credits_reset_at IS NULL OR < todayStart`).
  2. Chốt múi giờ reset (đặt `TZ` cho tiến trình API hoặc tính mốc ngày theo `Asia/Ho_Chi_Minh` trong code).
  3. Seed hoặc tài liệu hóa khóa `FREE_DAILY_AI_CREDITS`; kiểm tra số nguyên ≥ 0 khi lưu.
  4. Quyết định số phận `learning_paths.access_tier` và `path_stages.access_tier` (hiện không có code đọc).
  5. Chạy `npx prisma migrate status` trên DB dev để xác nhận 3 migration mới đã áp dụng (chưa được kiểm).

### 3.2. Tầng Logic Nghiệp Vụ (as-built + việc còn lại)
- As-built: như mục 2 và `technical-spec.md` mục 4. Credit bị trừ trước khi gọi Gemini và không hoàn khi lỗi; staff và PRO không bị trừ; `assertTierAccess` chạy trước `consumeAiCredit` nên bị chặn PRO thì không mất lượt.
- Việc còn lại:
  1. Thêm `consumeAiCredit` (và `assertTierAccess` theo đề gốc) cho `POST /writing-submissions/:id/evaluate`.
  2. Quyết định và áp credit cho `POST /ai/analyze-error` (tài liệu kiến trúc ghi "trừ 1 AI credit với Free"); kiểm tra `access_tier` khi nạp passage theo `questionId`.
  3. Hoàn credit (hoặc chỉ trừ sau khi AI thành công) khi `aiService` ném `AI_UNAVAILABLE` hoặc transaction lưu kết quả thất bại; không trừ khi adaptive drill trả 0 câu.
  4. Không để role `PRO_USER` sống quá hạn thuê bao: lên lịch `expireOverdueSubscriptions` hoặc bỏ điều kiện role khi đã có `user_subscriptions`. Không hạ role của staff.
  5. Sửa các schema update dùng `.partial()` để không tự điền `access_tier` và các giá trị mặc định khác.

### 3.3. Tầng Giao Diện (as-built + việc còn lại)
- As-built: Header lấy access context một lần khi `user` đổi; Speaking/Writing/Adaptive cập nhật `aiCreditsRemaining` từ response; các màn hiển thị khóa PRO dựa vào cờ `isLocked` của server và nút mở PaymentModal.
- Việc còn lại (mọi thay đổi UI phải có yêu cầu trực tiếp):
  1. Sau khi thanh toán thành công gọi `refreshAccessContext()` thay vì chỉ `setPro(true)`.
  2. `UserProfileView` dùng `isPro` do API trả về.
  3. Bỏ fallback hằng `?? 5`, xử lý lỗi `refreshAccessContext`, reset `isPro`/`aiCreditsRemaining` khi đăng xuất.
  4. Đặt `aiCreditsRemaining = 0` khi nhận 403 `AI_CREDITS_EXHAUSTED`.

### 3.4. Các bước xác minh để chuyển trạng thái sang Verified
1. `cd memofit-api && npx prisma migrate status` → 3 migration `20261125150017`, `20261126140834`, `20261126145631` ở trạng thái applied. Chạy seed (`./memofit seed`) để có `prolearner@memofit.vn`.
2. Đăng nhập learner FREE qua `POST /api/v1/auth/login`, lấy `accessToken`. `curl -s -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/v1/toeic/access-context` → `isPro: false`, `dailyLimit: 5`, `aiCreditsRemaining: 5`, `role: "USER"`.
3. Lặp lại với `prolearner@memofit.vn` và một tài khoản ADMIN → `isPro: true`, `aiCreditsRemaining: null`.
4. Learner FREE: `POST /api/v1/toeic/speaking-submissions` với `{ "transcript": "I usually check my email first." }` → 201, `data.aiCreditsRemaining` = 4; truy vấn `SELECT ai_credits_remaining, ai_credits_reset_at FROM users WHERE email = '<email>'` khớp.
5. Gửi tiếp tới khi còn 0 → request kế tiếp nhận 403 `AI_CREDITS_EXHAUSTED`; log Gemini không có lời gọi mới.
6. Race: đặt `ai_credits_remaining = 1`, chạy 5 `curl -X POST …/toeic/adaptive/generate-drill -d '{"count":1}'` song song (`&` + `wait`) → mong đợi đúng 1 thành công, 4 lỗi 403, giá trị DB = 0, không âm.
7. Reset: `UPDATE users SET ai_credits_remaining = 0, ai_credits_reset_at = now() - interval '1 day' WHERE email = '<email>'` → `GET /toeic/access-context` trả `aiCreditsRemaining = dailyLimit`. Lặp lại khi chạy API với `TZ=UTC` và `TZ=Asia/Ho_Chi_Minh` quanh mốc 00:00 và 07:00 giờ Việt Nam.
8. AI lỗi: khởi động API với `GEMINI_API_KEY` rỗng → `POST /toeic/speaking-submissions` trả 503 `AI_UNAVAILABLE`; ghi lại `ai_credits_remaining` trước/sau (hiện tại bị trừ 1).
9. Bypass: learner FREE còn 0 lượt → `POST /writing-submissions` `mode: "DRAFT"` → `POST /writing-submissions/:id/evaluate` và `POST /ai/analyze-error` → mong đợi 403 `AI_CREDITS_EXHAUSTED` (hiện tại 200).
10. Tier: learner FREE gọi `GET /toeic/foundation/lessons/<id lesson PRO>`, `GET /toeic/speaking-prompts/<id PRO>`, `POST /toeic/practice/<id câu PRO>/submit` → 403 `PRO_REQUIRED`, credit không đổi; tài khoản PRO và staff → 200.
11. Cấu hình: `PUT /system-configurations/FREE_DAILY_AI_CREDITS` (ADMIN) với `config_value` lần lượt `"3"`, `"0"`, `"abc"`, `"2.5"` rồi ép reset như bước 7 → ghi nhận `dailyLimit` 3 / 5 / 5 và mã lỗi cho `"2.5"`; thử `POST /auth/login` ngay sau đó.
12. Web: Header hiện đúng badge cho FREE/PRO (viewport ≥ 768px), số lượt giảm sau khi chấm Speaking, nút PRO mở PaymentModal; đăng xuất rồi đăng nhập tài khoản khác không còn trạng thái cũ.

## 4. Rủi Ro & Điểm Cần Xác Minh

| # | Mức | Mô tả | Bằng chứng (file:line) |
|---|---|---|---|
| 1 | Cao | Race condition khi trừ credit. `consumeAiCredit` đọc số lượt qua `getUserAccessContext`, kiểm tra `<= 0` trong JS, rồi `update … { decrement: 1 }` không điều kiện. N request song song lúc còn 1 lượt đều qua kiểm tra → N lần gọi Gemini và `ai_credits_remaining` xuống âm. Response kẹp `Math.max(0, …)` nên che số âm, nhưng `getUserAccessContext` trả nguyên số âm cho `/toeic/access-context` → Header có thể hiện "AI: -k lượt/ngày". | `memofit-api/src/services/subscriptionGuard.service.js:69,85,108-133`; `memofit-web/src/components/layout/Header.tsx:70` |
| 2 | Cao | Lối gọi AI không trừ credit. (a) `POST /writing-submissions/:id/evaluate` gọi `evaluateParagraph` mà không `consumeAiCredit`, không `assertTierAccess`; web dùng đúng đường này khi chấm bài đang là DRAFT → FREE lưu nháp (miễn phí) rồi chấm không giới hạn. (b) `POST /ai/analyze-error` (gia sư Socratic ở Reading) gọi Gemini không trừ credit, trái với tài liệu kiến trúc ("trừ 1 AI credit với Free"); endpoint này còn nạp passage theo `questionId` mà không kiểm tra `access_tier`. | `memofit-api/src/services/writing.service.js:457-493`; `memofit-web/src/features/writing/WritingView.tsx:255-261`; `memofit-api/src/controllers/ai.controller.js:128-180`; `docs/architecture/project-tabs-and-features-map.md:87-88` |
| 3 | Cao | PRO theo role không hết hạn. `isPro = role === 'PRO_USER' \|\| staff \|\| có user_subscriptions ACTIVE còn hạn`. Webhook thanh toán đặt role `PRO_USER`; chỉ `expireOverdueSubscriptions` mới hạ về `USER`, và hàm này chỉ chạy khi admin gọi `POST /subscriptions/admin/cron-expire` (repo không có scheduler) → hết hạn gói vẫn là PRO vô thời hạn. Hàm hạ cấp còn đặt `role = 'USER'` cho mọi chủ thuê bao hết hạn, kể cả staff. | `memofit-api/src/services/subscriptionGuard.service.js:63-66`; `src/services/subscription.service.js:212-215,334-366`; `src/routes/subscription.route.js:41` |
| 4 | TB | Trừ credit trước khi gọi AI và không hoàn. Speaking trừ ở 787 rồi mới gọi AI ở 797; adaptive drill trừ ở 971 trước 972/984; writing trừ ở 374 trước 376. `aiService` ném 503 `AI_UNAVAILABLE` cho mọi lỗi (kể cả parse JSON); lỗi transaction lưu kết quả cũng không hoàn. Adaptive drill vẫn trừ khi AI trả 0 câu hợp lệ. | `memofit-api/src/services/toeic.service.js:787,797,971-988`; `src/services/writing.service.js:374-385`; `src/services/ai.service.js:390-395,464-469,505-510` |
| 5 | TB | Reset hằng ngày không nguyên tử. `users.update` gán thẳng `ai_credits_remaining = dailyLimit` khi `reset_at` cũ. Hai request đầu ngày chạy song song (Header access-context, FoundationView, submit) có thể reset sau khi request kia đã trừ → mất lượt trừ. | `memofit-api/src/services/subscriptionGuard.service.js:71-81` |
| 6 | TB | Ranh giới ngày theo múi giờ tiến trình Node. `startOfLocalDay` dùng `setHours(0,0,0,0)`; repo không đặt `TZ` (`.env.example`, `package.json` chạy `node src/app.js`). Nếu máy chủ chạy UTC, lượt được cấp lại lúc 07:00 giờ Việt Nam. `ai_credits_reset_at` là `TIMESTAMP(6)` không múi giờ, Prisma lưu UTC → đọc tay trong DB lệch 7 giờ. | `memofit-api/src/services/subscriptionGuard.service.js:7-11,68-71`; `prisma/schema.prisma:111`; `prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql:56` |
| 7 | TB | Cấu hình `FREE_DAILY_AI_CREDITS` dễ hỏng. Không có seed; `config_value` là chuỗi tự do, parse bằng `Number()`. `"0"`, số âm, chữ → về 5, nên không tắt được AI miễn phí. Số lẻ như `"2.5"` lọt qua và được ghi vào cột `Int` lúc reset → dự kiến lỗi Prisma → 500 trên mọi endpoint gọi `getUserAccessContext`, kể cả `POST /auth/login` (cần xác minh). Hạ hạn mức giữa ngày không cắt lượt đang có. Mỗi lần gọi đều query `system_configurations` (không cache). | `memofit-api/src/services/subscriptionGuard.service.js:13-19,72-79`; `src/validators/admin.validators.js:102-107`; `src/services/config.service.js:18-35`; `src/controllers/auth.controller.js:83` |
| 8 | TB | Zod 4 `.partial()` áp lại `.default()`. Schema update tạo bằng `create….partial()` tự điền `access_tier` khi body không gửi. Đã chạy thử parse `{ title: 'X' }` (zod 4.4.3): Unit/Lesson/Writing prompt nhận `access_tier: 'FREE'`, Speaking prompt nhận `'PRO'`, kèm `order_index: 0`, `unit_number: 1`, `cefr_level: 'A2'`… Service ghi các giá trị này vào DB → `PUT` thiếu `access_tier` đổi gói ngoài ý muốn. TOEIC Studio hiện luôn gửi `access_tier` nên che lỗi tier, nhưng gọi API trực tiếp thì không. | `memofit-api/src/validators/toeic.validators.js:28,33,42,45,79,83`; `src/validators/writing.validators.js:22,34`; `src/services/toeic.service.js:381,427,757-760`; `src/services/writing.service.js:233-236` |
| 9 | TB | `access_tier` chỉ được thực thi trong `toeic.service`/`writing.service`. `GET /vocabularies/collection/:id` và `/vocabularies/detail/collection/:collection_id` trả từ vựng của mọi collection; seed gán `lesson_id` cho từ vựng có sẵn trong collection, nên từ vựng của Lesson PRO có thể đọc qua đây (cần xác minh dữ liệu). `GET /collections/:id` trả cả `grammar_notes`. `learning_paths.access_tier`, `path_stages.access_tier` không có code nào đọc. DB không có CHECK cho giá trị; `getFoundationLessonById` so sánh phân biệt hoa thường (`=== 'PRO'`), trong khi các chỗ khác dùng `toUpperCase()`. | `memofit-api/src/controllers/vocabularies.controller.js:280-307`; `src/routes/vocabularies.route.js:56,64`; `src/controllers/collections.controller.js:61-72`; `prisma/seed_foundation_units.js:260-268`; `src/services/toeic.service.js:319-320`; `prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql:31,35` |
| 10 | TB | Trạng thái PRO trên web không thống nhất. PaymentModal chỉ `setPro(true)` cục bộ, không gọi `refreshAccessContext()`. `UserProfileView` tự tính `isPro = !!profile.activeSubscription` thay vì dùng `isPro` API trả về, còn API `GET /users/me` lấy `activeSubscription` chỉ lọc `status: 'ACTIVE'` (không lọc `end_date`) → Header và Hồ sơ có thể khác nhau: PRO theo role/staff hiện "Miễn phí" ở Hồ sơ, thuê bao hết hạn chưa chạy cron vẫn hiện PRO. Login trả `isPro`/`aiCreditsRemaining` nhưng web không dùng. | `memofit-web/src/features/payment/PaymentModal.tsx:99`; `src/features/profile/UserProfileView.tsx:114`; `src/services/analyticsService.ts:35-57`; `src/stores/authStore.ts:3-10`; `memofit-api/src/controllers/users.controller.js:285-290`; `src/controllers/auth.controller.js:96-97` |
| 11 | Thấp | Hiển thị lượt AI trên Header. Fallback hằng `?? 5` khi chưa có dữ liệu hoặc lỗi (không dùng `dailyLimit`). Nhãn "AI: X lượt/ngày" thực chất là số còn lại. Badge ẩn dưới `md`. Lỗi `refreshAccessContext` bị nuốt. Không làm mới sau 00:00 hoặc sau khi nhận 403 `AI_CREDITS_EXHAUSTED`. Đăng xuất không reset `isPro`/`aiCreditsRemaining`. | `memofit-web/src/components/layout/Header.tsx:34,65-72`; `src/stores/gameStore.ts:58-64`; `src/stores/authStore.ts:54-57`; `src/features/speaking/SpeakingView.tsx:128-133`; `src/features/adaptive/AdaptiveView.tsx:56-59` |
| 12 | Thấp | `getUserAccessContext` có thể ghi DB (reset) dù được gọi từ GET (access-context, foundation, practice, speaking/writing prompts, users/me) và từ login; mỗi lần chạy 3 query. `submitSpeakingAttempt` gọi nó 2 lần (`assertTierAccess` + `consumeAiCredit`). | `memofit-api/src/services/subscriptionGuard.service.js:33-52,71-81,91-108`; `src/services/toeic.service.js:784-787` |
| 13 | Thấp | `PUT /collections/:id` cho phép `access_tier: null` (Zod `.optional().nullable()`) rồi đưa thẳng `req.body` vào Prisma trên cột NOT NULL → dự kiến 500 thay vì 400 (cần xác minh). | `memofit-api/src/validators/content.validators.js:49`; `src/controllers/collections.controller.js:96-106` |
| 14 | Cao | Lệch BR-PAY-07: `POST /toeic/adaptive/generate-drill` chỉ yêu cầu đăng nhập; tài khoản Free gọi được AI sinh bài khắc phục, chỉ tốn 1 lượt trong quỹ chung. Đặc tả chỉ cho Pro. | `memofit-api/src/routes/toeic.route.js:109-113`; `src/services/toeic.service.js:969-996`; `memofit-web/src/features/adaptive/AdaptiveView.tsx:111-113` |
| 15 | TB | Lệch BR-PAY-05/06: PRO và staff thoát hạn mức hoàn toàn (`consumeAiCredit` trả về sớm), message hết lượt mời "Nâng cấp gói PRO để sử dụng không giới hạn", Header ghi "AI Không giới hạn". Không có trần chi phí cho Pro. | `memofit-api/src/services/subscriptionGuard.service.js:110-111`; `memofit-web/src/components/layout/Header.tsx:68-70` |
| 16 | TB | Lệch BR-PAY-04: nộp Speaking/Writing không kèm đề (tự do) bỏ qua kiểm tra tier, chỉ bị giới hạn bởi quỹ lượt AI; Free luyện được mọi dạng bằng đường này. | `memofit-api/src/services/toeic.service.js:777-787,798`; `src/services/writing.service.js:334,346,374` |
| 17 | TB | BR-LIM-04: nút "Tôi đã chuyển khoản" gọi `simulateWebhookSuccess`, gửi `{ code: '00', orderCode }` không chữ ký tới `/subscriptions/webhook`, trong khi API xác thực chữ ký PayOS → dự kiến lỗi (cần xác minh). Không có chế độ mô phỏng hợp lệ hay mã kích hoạt từ Admin; Admin chỉ đặt được `role = PRO_USER` (không có ngày hết hạn, rơi vào rủi ro #3). Phần gói/voucher phía admin thuộc FEAT-TOEIC-012. | `memofit-web/src/services/subscriptionService.ts:67-73`; `src/features/payment/PaymentModal.tsx:253`; `memofit-api/src/services/payos.service.js:25-27`; `src/services/subscription.service.js:153-166`; `src/routes/users.route.js:43`; `src/validators/admin.validators.js:129,141` |
| 18 | TB | BR-ADM-13 chưa có nguồn dữ liệu: không có bảng hay bộ đếm lượt gọi AI; số lượt chỉ suy ra gián tiếp từ `speaking_submissions`/`writing_submissions`; trợ lý và AI sinh bài không để lại bản ghi đếm được. Báo cáo admin chỉ đếm người dùng, thuê bao, doanh thu. | `memofit-api/prisma/schema.prisma` (không có model log AI); `src/services/analytics.service.js:169-240` |

## 6. Đối Chiếu Đặc Tả Nghiệp Vụ

Nguồn: `docs/architecture/memofit-business-spec.md`. Mô hình đích: hạn mức tách theo tính năng (chấm Viết/Nói, trợ lý, AI sinh bài khắc phục chỉ Pro), Pro có trần hợp lý, hết hạn Pro tự hạ quyền và giữ dữ liệu. Phần cấu hình gói, hạn mức theo gói, voucher và màn thống kê phía admin thuộc FEAT-TOEIC-012; bảng dưới chỉ ghi hiện trạng và phần API/web của tính năng này.

| Mã BR | Yêu cầu (tóm tắt) | Hiện trạng code | Bằng chứng file:line | Việc cần làm để đạt đặc tả |
|---|---|---|---|---|
| BR-SYS-03 | API giữ toàn bộ quy tắc: quyền Free/Pro, điều phối AI, giới hạn hạn mức AI để kiểm soát chi phí. | Một phần | Guard nằm ở API (`subscriptionGuard.service.js:21-134`) nhưng có lối AI không tính lượt, Pro không trần, race. | Đưa mọi lời gọi AI qua một guard hạn mức theo tính năng (việc 1–4). |
| BR-PAY-01 | Kiểm soát Free/Pro thống nhất tại API, không chỉ ẩn nút. | Một phần | Tier kiểm tra ở `toeic.service`/`writing.service` (`toeic.service.js:319-321,509,784`; `writing.service.js:173,334`); lọt ở endpoint cũ (rủi ro #9), `/evaluate` (rủi ro #2), nộp tự do (rủi ro #16). | Chặn tier ở endpoint từ vựng/collection cũ, `/evaluate`, `/ai/analyze-error` và nộp tự do. |
| BR-PAY-02 | Free: chủ đề Nền tảng nhập môn (0–450); Pro: toàn bộ (tới 800+). | Một phần | Khóa theo `access_tier` từng Unit/Lesson (`toeic.service.js:213-216,268`); seed Unit 1–2 FREE, 3–4 PRO (`prisma/seed_toeic_4skills.js:74,108,133,158`). Nội dung gắn nhãn CEFR, không theo dải điểm TOEIC (OQ-05). | Gắn tier theo dải điểm khi OQ-05 chốt; quy tắc dữ liệu do admin (FEAT-TOEIC-012) cấu hình. |
| BR-PAY-03 | Free: một số bộ đề mẫu Part 1, 2, 5; Pro: đủ 7 Part kèm Dictation & Highlight. | Một phần | Tier theo từng câu; seed FREE cả Part 3 và Part 6, PRO Part 4 và 7 (`seed_toeic_4skills.js:371,392,408,428,444,460,482,504`). Transcript/Dictation không tách theo gói (`toeic.service.js:512-520,650`); không có Highlight. | Theo OQ-07: Free 2 bộ mỗi Part 1, 2, 5 có Transcript + Dictation; Highlight chỉ Pro; sửa seed. |
| BR-PAY-04 | Free: học thử giới hạn Speaking/Writing (1–2 đề đầu); Pro: đủ 8 Part. | Một phần | Tier theo từng đề: Writing P1 FREE, P2–3 PRO; Speaking P1–2 FREE, P3–5 PRO (`seed_toeic_4skills.js:542,560,579,612,627,643,658,675`). Nộp tự do bỏ qua tier (rủi ro #16). | Theo OQ-08: đề đầu tiên của mỗi Part là FREE; nộp tự do tính như nội dung có tier. |
| BR-PAY-05 | Chấm Viết & Nói: Free ~2 lượt/ngày; Pro 30–50 lượt/ngày. | Mâu thuẫn | Một quỹ chung 5/ngày cho mọi AI (`subscriptionGuard.service.js:4,13-19`); Pro/staff không giới hạn (`:110-111`); `/evaluate` không trừ (`writing.service.js:457-493`). | Hạn mức riêng cho chấm bài, Free 2 / Pro 40 (đề xuất OQ-06), lưu `system_configurations`, reset 00:00 giờ Việt Nam. |
| BR-PAY-06 | Trợ lý AI: Free ~5 câu/ngày; Pro mở rộng. | Mâu thuẫn | `/ai/analyze-error` không trừ lượt, không kiểm tra hạn mức (`ai.controller.js:128-180`). | Hạn mức trợ lý riêng, mỗi lượt hỏi tính 1 (OQ-16), Free 5 / Pro 100. |
| BR-PAY-07 | Free: xem lỗi, ôn câu sai; Pro: thêm AI sinh biến thể bài mới. | Mâu thuẫn | Phần Free có (`errorAdaptive.service.js:182-232`); AI sinh bài mở cho Free (`toeic.route.js:109-113`; `toeic.service.js:969-996`). | Chặn `generate-drill` với Free (403 `PRO_REQUIRED`), hạn mức riêng cho Pro (10/ngày theo OQ-06); web ẩn/khóa nút với Free. |
| BR-PAY-08 | Hết hạn Pro: giữ dữ liệu, tự hạ về Free, áp lại hạn mức cơ bản. | Một phần | Không xóa dữ liệu khi hết hạn; hạ quyền chỉ qua `POST /subscriptions/admin/cron-expire` (`subscription.service.js:334-366`; `subscription.route.js:41`); `role = PRO_USER` giữ PRO vô thời hạn (`subscriptionGuard.service.js:63-66`); hạ quyền đặt `USER` cả với staff (`subscription.service.js:357-361`). | Xác định PRO theo thuê bao còn hạn (không theo role đứng riêng); chạy hạ quyền tự động theo lịch; không đổi role staff. |
| BR-ADM-11 | Gói có tên, thời hạn (tháng/quý/trọn khóa), giá, quyền lợi, hạn mức AI theo ngày/tháng. | Chưa có | `subscription_plans` không có cột hạn mức (`schema.prisma:165-178`); validator gói không có trường hạn mức (`admin.validators.js:69-94`). | Phía admin thuộc FEAT-TOEIC-012; phía tính năng này: guard đọc hạn mức theo gói đang hoạt động, rơi về cấu hình mặc định khi không có gói. |
| BR-ADM-13 | Thống kê: học viên mới, tỷ lệ nâng cấp Pro, câu hỏi theo Part, tổng lượt gọi AI theo ngày. | Chưa có | Không có bộ đếm lượt AI (rủi ro #18); `getExecutiveAnalytics` không có lượt AI, tỷ lệ Pro, câu theo Part (`analytics.service.js:169-240`). | Ghi nhận mỗi lượt AI (tính năng, user, ngày, thành công/lỗi) ở guard; màn thống kê thuộc FEAT-TOEIC-012. |
| BR-LIM-03 | Trạng thái chờ rõ và chống nộp lặp để không trừ oan hạn mức. | Mâu thuẫn | Trừ trước khi gọi AI, không hoàn khi AI lỗi (`toeic.service.js:787,797,971-988`; `writing.service.js:374-385`); không có khóa idempotency; race (`subscriptionGuard.service.js:108-133`). Web có khóa nút khi chờ (FEAT-TOEIC-002 rủi ro #16). | Giữ chỗ lượt bằng câu lệnh có điều kiện, hoàn lượt khi AI lỗi hoặc chỉ trừ khi thành công; khóa idempotency cho mỗi lần nộp. |
| BR-LIM-04 | Đủ logic phân quyền, trạng thái đơn, kích hoạt/gia hạn/hết hạn, chặn truy cập trái phép; Sandbox hoặc mô phỏng / mã kích hoạt Admin. | Một phần | Có đơn `PENDING` → kích hoạt qua webhook có chữ ký (`subscription.service.js:134,153-217`); hết hạn chạy tay; nút xác nhận web gửi webhook không chữ ký (rủi ro #17); không có mã kích hoạt; môi trường PayOS do biến môi trường quyết định (`payos.service.js:3-11`), sandbox hay thật cần xác minh. | Thêm đường mô phỏng xác nhận có kiểm soát hoặc mã kích hoạt (phía admin thuộc FEAT-TOEIC-012); hết hạn tự động; gia hạn cộng dồn `end_date` (cần xác minh hiện trạng). |

### Việc cần làm theo đặc tả
1. **API** — Sửa trừ lượt nguyên tử: `updateMany` có điều kiện `remaining > 0` hoặc giữ chỗ rồi hoàn khi AI lỗi; thêm khóa idempotency cho mỗi lần nộp (BR-LIM-03, rủi ro #1, #4, #5).
2. **DB / API** — Tách hạn mức theo tính năng (chấm bài, trợ lý, AI sinh bài) với bộ đếm riêng mỗi ngày, mặc định Free 2 / 5 / 0, Pro 40 / 100 / 10 (OQ-06), reset 00:00 giờ Việt Nam; Pro có trần thay cho "không giới hạn" (BR-PAY-05, BR-PAY-06, rủi ro #6, #15).
3. **API** — Đưa `POST /writing-submissions/:id/evaluate` và `POST /ai/analyze-error` vào hạn mức (chấm bài và trợ lý); kiểm tra tier cho `analyze-error` và nộp tự do (BR-PAY-01, BR-PAY-04, rủi ro #2, #16).
4. **API / Web** — Chỉ Pro được gọi `generate-drill`; web khóa nút và mở PaymentModal với Free (BR-PAY-07, rủi ro #14).
5. **API** — PRO xác định theo thuê bao còn hạn; hạ quyền tự động theo lịch, giữ dữ liệu, không đổi role staff (BR-PAY-08, rủi ro #3).
6. **DB / API** — Ghi nhận mỗi lượt gọi AI để thống kê theo ngày; màn thống kê ở FEAT-TOEIC-012 (BR-ADM-13, rủi ro #18).
7. **API** — Guard đọc hạn mức theo gói đang hoạt động khi FEAT-TOEIC-012 thêm hạn mức vào gói (BR-ADM-11).
8. **API / DB** — Áp chính sách nội dung Free theo OQ-07/OQ-08 cho L&R và S&W, sửa seed; chặn tier ở endpoint từ vựng/collection cũ (BR-PAY-02, BR-PAY-03, BR-PAY-04, rủi ro #9).
9. **Web** — Header hiển thị hạn mức theo từng tính năng, bỏ chữ "AI Không giới hạn"; Hồ sơ và Header dùng cùng nguồn `isPro` (BR-PAY-05, rủi ro #10, #11).
10. **API / Web** — Sửa luồng xác nhận thanh toán mô phỏng cho hợp lệ, xác minh môi trường Sandbox, gia hạn và hết hạn (BR-LIM-04, rủi ro #17); mã kích hoạt Admin thuộc FEAT-TOEIC-012.

## 7. Ràng Buộc Kỹ Thuật
- Zero-Comment Policy trong code; camelCase / PascalCase / kebab-case cho API.
- Không tự thêm layout, component, modal, helperText ngoài yêu cầu.
- Triển khai/sửa qua `/execute FEAT-TOEIC-003` hoặc `/fix-bug`.

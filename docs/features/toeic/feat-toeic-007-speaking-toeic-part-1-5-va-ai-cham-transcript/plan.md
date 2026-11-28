---
id: features-toeic-feat-toeic-007-speaking-toeic-part-1-5-va-ai-cham-transcript-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-007", "toeic", "speaking", "toeic", "part", "cham", "transcript"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-007 - Speaking TOEIC Part 1–5 và AI chấm transcript

- **Mã tính năng**: FEAT-TOEIC-007
- **Mục tiêu tính năng**: Học viên luyện 5 dạng Speaking TOEIC (Đọc to, Miêu tả tranh, Trả lời câu hỏi, Trả lời theo bảng thông tin, Đề xuất giải pháp) trên ngân hàng đề do Admin quản lý, thu lời nói bằng Web Speech STT của trình duyệt (hoặc gõ tay khi trình duyệt không hỗ trợ) rồi gửi bản transcript cho Gemini AI chấm 5 điểm 0–100 kèm gợi ý diễn đạt và câu trả lời mẫu. Admin/Moderator tạo, sửa đề trong TOEIC Studio (Admin xóa mềm); lỗi AI phát hiện được ghi vào vòng lặp lỗi sai. Lưu ý giới hạn cốt lõi: AI chỉ thấy văn bản, không nghe âm thanh (xem mục 4).
- **Trạng thái**: Unverified (code đã viết, chưa commit, chưa chạy kiểm chứng)
- **Phạm vi phụ trách**: Full-stack — `memofit-api` (Express 5 + Prisma 5 + Zod 4), `memofit-web` (React + Vite), `memofit-admin` (Angular 21)
- **Kế hoạch tổng**: FEAT-TOEIC-001 (xác minh và chốt bản tái cấu trúc)
- **Thay thế tài liệu cũ**: Không

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-SPK-01, BR-SPK-02, BR-SPK-03, BR-SPK-04, BR-SPK-05, BR-SPK-06, BR-SPK-07, BR-SPK-08, BR-SPK-09, BR-LIM-01, BR-GRD-02, BR-PAY-04, BR-PAY-05, BR-ADP-01, BR-ADM-05, BR-LIM-03
> - Chênh lệch với đặc tả: (1) Part 1 đang chấm bằng AI và tốn lượt, đặc tả yêu cầu so khớp transcript với văn bản gốc, chỉ ra từ thiếu/sai (BR-SPK-08, OQ-12); (2) có điểm và nhãn "Phát âm"/"Trôi chảy" trái BR-LIM-01, không có ghi âm nghe lại (BR-SPK-06); (3) Part 3/4 chỉ có 1 câu hỏi mỗi đề, không có đồng hồ đếm ngược, thời lượng seed lệch Phụ lục A1, Part 5 còn dạng "Propose a solution" đã bỏ.
> - Sai lệch với code: rủi ro Cao #1 điểm Phát âm không đo được (`api/services/ai.service.js:426-427`, `web/features/speaking/SpeakingView.tsx:150, 367`); #2 trừ lượt trước khi gọi AI, không hoàn (`api/services/toeic.service.js:787`); #3 ảnh Part 2 không tải (`web/features/speaking/SpeakingView.tsx:35-41`); #22 Part 1 chấm AI (`api/services/toeic.service.js:797-805`); #23 mô hình dữ liệu chỉ có 1 câu hỏi/đề (`memofit-api/prisma/schema.prisma:596-618`).
> - Điểm chờ chốt: OQ-06, OQ-08, OQ-10, OQ-11, OQ-12, OQ-14, OQ-15; đề xuất mới OQ-SPK-A..D (mục 5.3)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: [ Model: Gemini Pro ] | [ Thinking: Medium ]
- **Lý do**: Khoảng 20 file trên 3 repo nhưng phần riêng của Speaking gọn (7 endpoint, 1 view, 1 hook, 1 tab admin). Rủi ro nằm ở logic trừ AI credit (không hoàn khi AI lỗi, check-then-decrement không nguyên tử), lỗi Zod 4 `.partial()` ghi đè dữ liệu khi PUT, ảnh đề Part 2 không tải, và một quyết định sản phẩm về điểm "Phát âm" không đo được từ văn bản. Không đụng thanh toán, không đổi schema bắt buộc.
- **Hành động đề xuất cho bạn**: Chuyển sang Gemini Pro + Thinking Medium trước khi gõ `/execute FEAT-TOEIC-007`; chốt trước với Product cách xử lý điểm "Phát âm/Trôi chảy" (mục 4, rủi ro #1) và phối hợp FEAT-TOEIC-003 cho phần sửa `consumeAiCredit`.

---

## 1. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · Migration (dùng chung) | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql` | Created | Tạo bảng `speaking_prompts` (65–85), `speaking_submissions` (88–107), index (131, 134), FK (152, 155, 158); cùng file thêm `users.ai_credits_*` (55–56) và `user_error_logs` (110–128) |
| API · Schema | `memofit-api/prisma/schema.prisma` | Modified | Model `speaking_prompts` (596–618), `speaking_submissions` (620–641), quan hệ ở `users` (128) và `collections` (301) |
| API · Seed | `memofit-api/prisma/seed_toeic_4skills.js` | Created | 5 đề Speaking Part 1–5 (606–694): Part 1–2 FREE, Part 3–5 PRO, upsert theo `title`; được `seed_master.js:1412` gọi |
| API · Route (dùng chung) | `memofit-api/src/routes/toeic.route.js` | Created | 7 route Speaking (79–105), `router.use(auth)` (24) |
| API · Controller (dùng chung) | `memofit-api/src/controllers/toeic.controller.js` | Created | 7 handler Speaking (118–179), `isStaffUser` theo `STAFF_CONTENT` (8) |
| API · Service (dùng chung) | `memofit-api/src/services/toeic.service.js` | Created | `analyzeKeywordUsage` (84–96), `listSpeakingPrompts` (656–710), `getSpeakingPromptById` (712–727), `create/update/deleteSpeakingPrompt` (729–771), `submitSpeakingAttempt` (773–865), `listSpeakingSubmissions` (867–877) |
| API · Validator (dùng chung) | `memofit-api/src/validators/toeic.validators.js` | Created | `listSpeakingPromptsQuerySchema` (60–64), `createSpeakingPromptSchema` (66–81), `updateSpeakingPromptSchema` (83), `createSpeakingSubmissionSchema` (85–90) |
| API · AI | `memofit-api/src/services/ai.service.js` | Modified | `clampScore` (29–33), `evaluateSpeaking` (398–470); model mặc định `gemini-2.5-flash` (5) |
| API · Guard (FEAT-TOEIC-003) | `memofit-api/src/services/subscriptionGuard.service.js` | Created | `assertTierAccess` (91–104), `consumeAiCredit` (106–134) được Speaking gọi |
| API · Adaptive (FEAT-TOEIC-009) | `memofit-api/src/services/errorAdaptive.service.js` | Created | `logUserError` (4–65) ghi lỗi Speaking |
| API · App | `memofit-api/src/app.js` | Modified | Mount `toeic.route` ở `/api/v1/toeic` và `/api/toeic` (62, 87, 90–91) |
| API · Swagger | `memofit-api/src/docs/toeic.js` | Created | 3 path Speaking (144–234) |
| API · Swagger | `memofit-api/src/docs/index.js` | Modified | Đăng ký `toeicPaths`, tag `toeic` |
| Web · View | `memofit-web/src/features/speaking/SpeakingView.tsx` | Created | Phòng luyện nói + lịch sử (419 dòng) |
| Web · Hook (dùng chung) | `memofit-web/src/hooks/useSpeech.ts` | Created | STT (`SpeechRecognition`/`webkitSpeechRecognition`) và TTS (`speechSynthesis`); cũng dùng ở Foundation, Listening |
| Web · Service | `memofit-web/src/services/toeicService.ts` | Created | Interface `SpeakingPrompt` (154–172), `SpeakingSubmission` (174–199); `getSpeakingPrompts` (290–296), `submitSpeaking` (298–309), `getSpeakingSubmissions` (311–314) |
| Web · Shell | `memofit-web/src/App.tsx` | Modified | Import (12) và render `SpeakingView` ở tab `speaking` (122) |
| Web · Nav | `memofit-web/src/components/layout/navItems.ts` | Modified | Mục "Speaking (P1–5)" (27) |
| Web · Store | `memofit-web/src/stores/gameStore.ts` | Modified | `ActiveTab` có `speaking` (9), `setAiCreditsRemaining` (37, 70), `refreshStreak` (51–56) |
| Admin · Component | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts` | Created | Tab `SPEAKING`: signal form (82–95), `editSpeakingPrompt` (545–559), `resetSpeakingForm` (561–575), `saveSpeakingPrompt` (577–622), `deleteSpeakingPrompt` (624–635) |
| Admin · Template | `memofit-admin/src/app/components/toeic-studio/toeic-studio.html` | Created | Form + bảng đề Speaking (537–667) |
| Admin · Service | `memofit-admin/src/app/services/toeic-admin.service.ts` | Created | `SpeakingPromptItem` (84–104), `getSpeakingPrompts` (254–268), `create/update/deleteSpeakingPrompt` (270–280) |

## 2. Chi Tiết API

Base path: `/api/v1/toeic` (cũng mount trùng ở `/api/toeic`, `app.js:90–91`). Envelope thành công: `{ success: true, data, meta?, message?, timestamp }` (`utils/apiResponse.js:11–25`). Envelope lỗi: `{ success: false, error: { code, message, details? }, timestamp }` (`utils/apiResponse.js:27–40`). Middleware `validate` chỉ thay `req.body` bằng dữ liệu đã parse (`middleware/validate.js:30`); `req.query`/`req.params` vẫn là giá trị gốc (kết quả parse nằm ở `req.validatedQuery`/`req.validatedParams`, controller không dùng).

### 2.1. `GET /api/v1/toeic/speaking-prompts`
- **Quyền**: `auth` — mọi tài khoản đăng nhập (`toeic.route.js:24, 79`). Staff (`SUPER_ADMIN`, `ADMIN`, `MODERATOR`) xem đầy đủ, không bị khóa (`toeic.controller.js:8`).
- **Request**: query `part?` (chuỗi ≤ 40, không ràng enum), `level?` (`A1`–`C2`), `collectionId?` (số nguyên dương) — `toeic.validators.js:60–64`.
- **Response 200**: `data = { accessContext: { isPro, aiCreditsRemaining, dailyLimit, role }, items: [...] }`. Mỗi item: `id, collection_id, toeic_part, title, level, access_tier, isLocked, prep_seconds, speak_seconds, target_keywords[], prompt_text, context_text, image_url, audio_url, sample_answer, is_reference, collection {id, title, cefr_level} | null, submission_count, best_score` (`toeic.service.js:686–707`). Khi `isLocked`: `prompt_text = "Bài luyện nói nâng cao dành cho gói PRO"`, `context_text/image_url/audio_url/sample_answer = null`; `title`, `target_keywords`, thời lượng vẫn trả về. Sắp xếp `toeic_part asc, id asc`.
- **Tác dụng phụ**: `getUserAccessContext` có thể ghi `users.ai_credits_remaining/ai_credits_reset_at` khi sang ngày mới (`subscriptionGuard.service.js:71–81`). Không trừ credit.

### 2.2. `GET /api/v1/toeic/speaking-prompts/:id`
- **Quyền**: `auth`; người không phải staff phải qua `assertTierAccess` → `403 PRO_REQUIRED` nếu đề PRO (`toeic.service.js:723–725`).
- **Request**: params `id` số nguyên dương (`toeic.validators.js:3–5`).
- **Response 200**: bản ghi `speaking_prompts` thô + `collection {id, title, cefr_level}`, không có `message`. `404 NOT_FOUND` nếu không tồn tại hoặc đã xóa mềm.
- **Tác dụng phụ**: như 2.1 (có thể reset lượt ngày). Web và admin hiện **không** gọi endpoint này.

### 2.3. `POST /api/v1/toeic/speaking-prompts`
- **Quyền**: `auth` + `requireRole(STAFF_CONTENT)` = `SUPER_ADMIN, ADMIN, MODERATOR` (`toeic.route.js:81–86`, `rbac.middleware.js:12`).
- **Request body** (`createSpeakingPromptSchema`, `toeic.validators.js:66–81`): `title` (1–255, bắt buộc), `prompt_text` (≥ 5, bắt buộc), `toeic_part` ∈ `SPEAKING_PART_1..5` (mặc định `SPEAKING_PART_1`), `level` `A1`–`C2` (mặc định `B1`), `collection_id?` (số nguyên dương | null), `context_text?`, `image_url?` (≤ 500), `audio_url?` (≤ 500), `prep_seconds` 5–120 (mặc định 30), `speak_seconds` 10–180 (mặc định 45), `target_keywords?` (string[]), `sample_answer?`, `access_tier` `FREE|PRO` (mặc định **`PRO`**), `is_reference` (mặc định `false`).
- **Response 201**: bản ghi vừa tạo (không include collection), message "Tạo đề luyện nói thành công".
- **Tác dụng phụ**: INSERT `speaking_prompts`. `collection_id` không tồn tại → Prisma P2003 → `400 VALIDATION_ERROR` (`errorHandler.js`).

### 2.4. `PUT /api/v1/toeic/speaking-prompts/:id`
- **Quyền**: `auth` + `requireRole(STAFF_CONTENT)` (`toeic.route.js:87–92`).
- **Request body**: `updateSpeakingPromptSchema = createSpeakingPromptSchema.partial()` (`toeic.validators.js:83`). Với Zod 4.4.3, `.partial()` **vẫn áp default**: body `{ "title": "X" }` sau validate thành `{ title, toeic_part: "SPEAKING_PART_1", level: "B1", prep_seconds: 30, speak_seconds: 45, access_tier: "PRO", is_reference: false }` (đã kiểm bằng `safeParse` ngày 2026-11-27).
- **Response 200**: bản ghi sau cập nhật; `404 NOT_FOUND` nếu không có.
- **Tác dụng phụ**: `prisma.speaking_prompts.update({ data: payload })` nguyên khối (`toeic.service.js:757–760`) → ghi đè 6 trường mặc định nêu trên nếu client không gửi. Form admin gửi đủ các trường đó (`toeic-studio.ts:583–598`) nên lỗi chưa lộ qua UI.

### 2.5. `DELETE /api/v1/toeic/speaking-prompts/:id`
- **Quyền**: `auth` + `requireRole(STAFF_ADMIN)` = `SUPER_ADMIN, ADMIN` (`toeic.route.js:93–98`, `rbac.middleware.js:11`). `MODERATOR` nhận `403 FORBIDDEN`.
- **Response 200**: `{ id, deleted: true }`, message "Đã xóa đề luyện nói".
- **Tác dụng phụ**: xóa mềm `is_delete = '1'` (`toeic.service.js:769`); `speaking_submissions.prompt_id` cũ giữ nguyên.

### 2.6. `POST /api/v1/toeic/speaking-submissions`
- **Quyền**: `auth`, không `requireRole` (`toeic.route.js:101–105`).
- **Request body** (`createSpeakingSubmissionSchema`, `toeic.validators.js:85–90`): `promptId?` (số nguyên dương | null), `transcript` (trim, 1–4000, bắt buộc), `durationSeconds` 0–300 (mặc định 30), `targetKeywords?` (string[], **không giới hạn số phần tử**).
- **Response 201**: `data = { submission, aiCreditsRemaining }` (`toeic.service.js:861–864`). `submission` = `{ id, user_id, prompt_id, transcript, duration_seconds, target_keywords, used_keywords, score, fluency_score, pronunciation_score, grammar_score, vocabulary_score, ai_feedback: { summary, strengths[], improvements[{spoken, better, reason}] }, suggested_response, created_at, is_delete, prompt: {id, title, toeic_part, level} | null }`. `aiCreditsRemaining` là `null` với PRO/staff.
- **Lỗi**: `400 VALIDATION_ERROR`, `404 NOT_FOUND` (đề không có), `403 PRO_REQUIRED`, `403 AI_CREDITS_EXHAUSTED`, `503 AI_UNAVAILABLE` (mọi lỗi Gemini kể cả JSON hỏng hoặc thiếu `GEMINI_API_KEY`), `500 INTERNAL_ERROR`.
- **Tác dụng phụ (đúng thứ tự code)**: (1) tìm đề + `assertTierAccess` (777–785); (2) `consumeAiCredit` trừ 1 lượt với tài khoản không PRO **trước khi gọi AI** (787), không có nhánh hoàn lượt; (3) `analyzeKeywordUsage` (789–795); (4) gọi Gemini (797–805); (5) transaction: INSERT `speaking_submissions` (808–832), `logUserError` cho **mỗi** `errorPatterns` với `skill = SPEAKING`, `errorCategory = PRONUNCIATION`, `sourceType = SPEAKING` (834–847), `recordDailyActivity` cộng `words_learned += usedKeywords.length`, `study_time_seconds += durationSeconds` (849–856). Không có `promptId` → bỏ qua kiểm tra gói, vẫn trừ credit, AI nhận đề giả "Free TOEIC Speaking Response" (798).

### 2.7. `GET /api/v1/toeic/speaking-submissions`
- **Quyền**: `auth`, không validate query (`toeic.route.js:100`).
- **Response 200**: mảng tối đa 25 bài của chính người gọi (`user_id`, `is_delete = '0'`), mới nhất trước, kèm `prompt {id, title, toeic_part, level}` (`toeic.service.js:867–877`). Không phân trang, không có API xem chi tiết hoặc xóa bài nói.
- **Tác dụng phụ**: không.

## 3. Phương Án & Từng Bước Thực Hiện

### 3.1. Tầng Dữ Liệu (as-built + việc còn lại)
**As-built**
- `speaking_prompts` 17 cột (mặc định `access_tier = 'PRO'`, `prep_seconds = 30`, `speak_seconds = 45`), index `(toeic_part, is_delete)`; `speaking_submissions` 16 cột, index `(user_id, created_at)`; FK `user_id → users` ON DELETE CASCADE, `prompt_id → speaking_prompts` và `collection_id → collections` ON DELETE SET NULL (migration 20261126140834).
- `schema.prisma` mô tả đúng các cột trên; quan hệ ngược ở `users.speaking_submissions` và `collections.speaking_prompts`.
- Seed 5 đề Part 1–5 có `is_reference = true`, ảnh Part 2 `/uploads/toeic/airport-departure.svg` (file có trong `memofit-api/uploads/toeic/`, chưa commit).

**Việc còn lại**
1. Kiểm tra migration khớp schema bằng `prisma migrate diff` (mục 3.4 bước 2) rồi áp trên DB dev.
2. Chạy seed và xác nhận 5 đề, đúng tier.
3. Chờ quyết định sản phẩm (rủi ro #1): nếu giữ điểm phát âm thì cần thêm dữ liệu đầu vào thật (cờ nguồn STT/gõ tay, độ tin cậy STT hoặc audio). Không tự thêm cột khi chưa có quyết định.

### 3.2. Tầng Logic Nghiệp Vụ (as-built + việc còn lại)
**As-built**
- Khóa PRO theo từng đề (danh sách che nội dung, `getById` và nộp bài chặn `403 PRO_REQUIRED`); staff luôn mở.
- Trừ 1 AI credit/lần nộp với tài khoản không PRO, trước khi gọi AI; PRO/staff không trừ.
- Phân tích từ khóa bằng regex có hậu tố (`analyzeKeywordUsage`); keyword lấy từ `targetKeywords` client gửi, nếu rỗng thì từ đề.
- Gemini trả 5 điểm (kẹp 0–100), `summary`, `strengths`, `improvements`, `errorPatterns`, `suggestedResponse`; lỗi bất kỳ → `503 AI_UNAVAILABLE`.
- Ghi bài nộp, lỗi sai và hoạt động học trong 1 transaction (AI gọi ngoài transaction).

**Việc còn lại**
1. Sửa PUT: dùng schema cập nhật không có default hoặc chỉ ghi các key có trong body gốc (rủi ro #4).
2. Trừ credit nguyên tử (`updateMany ... where ai_credits_remaining > 0`) và hoàn lượt khi AI/transaction lỗi, hoặc chỉ trừ sau khi AI thành công — phối hợp FEAT-TOEIC-003 (rủi ro #2, #5).
3. Gán `errorCategory` theo loại lỗi thật thay vì cố định `PRONUNCIATION`, giới hạn số `errorPatterns` ghi mỗi lần (rủi ro #6).
4. Truyền `durationSeconds` (và cờ nguồn nếu có) cho AI; với Part 1 cân nhắc dùng `computeDictationDiff` (`toeic.service.js:27–82`) so `prompt_text` với transcript làm chỉ số khách quan.
5. Giới hạn `targetKeywords` (số phần tử, độ dài) hoặc bỏ quyền ghi đè keyword của đề (rủi ro #10).

### 3.3. Tầng Giao Diện (as-built + việc còn lại)
**As-built**
- Web `SpeakingView`: tab lọc 6 Part (Tất cả + Part 1–5), danh sách đề với badge tier/Part, thẻ khóa PRO kèm nút nâng cấp, đề + ảnh + bảng `context_text`, nút "Nghe đọc mẫu" (TTS), chip từ khóa, nút thu âm STT, Textarea gõ tay, nút gửi chấm, khối kết quả 4 điểm thành phần + gợi ý + câu mẫu, tab lịch sử.
- Hook `useSpeech`: STT `en-US`, `continuous`, `interimResults`; TTS `en-US`; báo `isSttSupported = false` khi không có API (Firefox).
- Admin tab `SPEAKING`: form tạo/sửa (Part, CEFR, tier, tiêu đề, giây chuẩn bị/nói, đề, bối cảnh, từ khóa, ảnh, bài mẫu), bảng đề, xóa có `confirm()`.

**Việc còn lại** (chỉ sửa lỗi; mọi thay đổi bố cục/thành phần mới phải có yêu cầu trực tiếp)
1. Sửa `resolveAssetUrl` cắt được cả `/api` lẫn `/api/v1` như `FoundationView.tsx:48` để ảnh Part 2 hiển thị (rủi ro #3).
2. Bỏ `selectedId` khỏi dependency của `loadData` để không refetch và hiện Skeleton mỗi lần chọn đề (rủi ro #8).
3. Đồng bộ cách đánh dấu từ khóa phía web với regex server (rủi ro #11).
4. Admin đọc đúng `err.error.error.message` để hiện lỗi validate (rủi ro #17).
5. Đồng hồ đếm ngược chuẩn bị/nói và tự dừng thu: **chưa tồn tại**; chỉ làm khi có yêu cầu UI (rủi ro #7).

### 3.4. Các bước xác minh để chuyển trạng thái sang Verified
1. Smoke load API không mở cổng: `cd memofit-api && NODE_ENV=test node -e "require('./src/app'); console.log('ok')"` → in `ok`.
2. Kiểm migration khớp schema (DB shadow riêng): `npx prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma --shadow-database-url "$SHADOW_DATABASE_URL" --exit-code` → exit 0.
3. Trên DB dev: `npx prisma migrate deploy`, sau đó `MEMOFIT_ALLOW_RESEED=1 ./memofit seed` (lệnh này xóa bảng nội dung) → `SELECT toeic_part, access_tier FROM speaking_prompts WHERE is_delete='0' ORDER BY toeic_part;` trả 5 dòng, Part 1–2 FREE, Part 3–5 PRO.
4. Chạy stack `./memofit run`; lấy token: `curl -s -X POST localhost:3000/api/v1/auth/login -H 'Content-Type: application/json' -d '{"email":"learner@memofit.vn","password":"Learner@123456"}' | jq -r .data.accessToken` (lặp lại với `prolearner@memofit.vn` / `Learner@123456` và `admin@memofit.vn` / `Admin@123456`; seed không có tài khoản MODERATOR, cần tạo tay).
5. Chạy lần lượt TC-FEAT-TOEIC-007-01 → 10 (technical-spec mục 6) bằng `curl`; sau mỗi lần nộp, đối chiếu `GET /api/v1/toeic/access-context` và `SELECT ai_credits_remaining FROM users WHERE email='learner@memofit.vn';`.
6. TC-07 (AI lỗi): khởi động API với `GEMINI_API_KEY` sai → nộp bài bằng learner → ghi nhận mã lỗi và số credit trước/sau.
7. Kiểm dữ liệu phụ: `SELECT error_category, error_pattern, occurrence_count FROM user_error_logs WHERE source_type='SPEAKING' ORDER BY id DESC LIMIT 10;` và `SELECT * FROM user_streak_history WHERE study_date = CURRENT_DATE;`.
8. E2E hiện có (chỉ kiểm hiển thị): `cd e2e && E2E_WEB_URL=http://localhost:5173 E2E_ADMIN_URL=http://localhost:4200 E2E_API_URL=http://localhost:3000/api E2E_DATABASE_URL="postgresql://postgres@localhost/memofit_db?host=/tmp" npx playwright test specs/02-curriculum-learning-loop.spec.ts specs/08-admin-crm-and-cms.spec.ts` (case Speaking ở `02:126–140`, `08:136–137`).
9. Thủ công TC-11 (Chrome có micro) và TC-12 (Firefox): ghi lại ảnh Part 2 có hiển thị không, thời lượng gửi lên, điểm trả về.
10. Type check: `cd memofit-web && npx tsc -p tsconfig.app.json --noEmit` (2026-11-27: 0 lỗi); `cd memofit-admin && npx ng build` để kiểm cả template (chưa chạy).
11. Sửa các rủi ro mức Cao/TB qua `/fix-bug`, chạy `python3 .agents/scripts/lint_rules.py --files <các file đã sửa>`, lặp lại bước 5–9.
12. Chỉ chuyển `Verified` khi 12/12 kịch bản đạt và rủi ro Cao đã đóng hoặc được Product chấp nhận bằng văn bản.

## 4. Rủi Ro & Điểm Cần Xác Minh

Viết tắt đường dẫn: `api/` = `memofit-api/src/`, `web/` = `memofit-web/src/`, `admin/` = `memofit-admin/src/app/`.

| # | Mức | Mô tả | Bằng chứng (file:line) |
|---|---|---|---|
| 1 | Cao | Điểm "Phát âm" (và phần lớn "Trôi chảy") không đo được: Gemini chỉ nhận văn bản transcript, không audio, không độ tin cậy STT, không thời lượng nói. STT tự "sửa" âm sai thành từ đúng hoặc từ khác; ngữ điệu, trọng âm, nối âm không có trong văn bản; bài gõ tay (Firefox) cũng được chấm "phát âm" và server không phân biệt được. UI vẫn quảng bá "nhận điểm Phát âm". | `api/services/ai.service.js:398-441`; `api/services/toeic.service.js:797-805` (không truyền `durationSeconds`); `web/hooks/useSpeech.ts:82-88` (chỉ đọc `.transcript`); `web/features/speaking/SpeakingView.tsx:150, 249, 365-370` |
| 2 | Cao | Trừ AI credit trước khi gọi Gemini và không hoàn: Gemini lỗi/JSON hỏng → `503 AI_UNAVAILABLE`, bài không được lưu nhưng tài khoản FREE đã mất 1 lượt; transaction lỗi sau AI cũng mất lượt. Web không cập nhật lại số credit khi lỗi. | `api/services/toeic.service.js:787, 797-807`; `api/services/subscriptionGuard.service.js:122-128`; `api/services/ai.service.js:464-469`; `web/features/speaking/SpeakingView.tsx:127-133` |
| 3 | Cao | Ảnh đề Part 2 (Miêu tả tranh) không tải với cấu hình mặc định: `resolveAssetUrl` chỉ cắt đuôi `/api/v1`, còn `VITE_API_URL` mẫu là `http://localhost:3000/api` → ảnh trỏ `/api/uploads/...` (404) trong khi static phục vụ ở `/uploads`. | `web/features/speaking/SpeakingView.tsx:35-41`; `memofit-web/.env.example:1`; `api/app.js:93`; so sánh `web/features/foundation/FoundationView.tsx:48` |
| 4 | TB | `PUT /speaking-prompts/:id` ghi đè dữ liệu khi gửi thiếu trường: Zod 4 `.partial()` vẫn điền default (`toeic_part`, `level`, `prep_seconds`, `speak_seconds`, `access_tier = PRO`, `is_reference = false`) rồi service `update({ data: payload })`. Form admin gửi đủ nên chưa lộ qua UI, nhưng mọi client gọi PUT một phần sẽ hỏng đề. | `api/validators/toeic.validators.js:83`; `api/services/toeic.service.js:757-760`; `admin/components/toeic-studio/toeic-studio.ts:583-598` |
| 5 | TB | Race condition trừ credit: đọc số dư rồi `decrement` không điều kiện → nhiều request song song cùng vượt kiểm tra, số dư có thể âm, vượt hạn mức ngày. | `api/services/subscriptionGuard.service.js:106-128` |
| 6 | TB | Mọi `errorPatterns` AI trả về đều ghi `errorCategory = 'PRONUNCIATION'` dù AI chỉ thấy văn bản (thực chất là lỗi ngữ pháp/từ vựng), không giới hạn số pattern mỗi lần nộp; pattern là văn bản tự do nên `occurrence_count` hiếm khi gộp → làm nhiễu vòng lặp lỗi sai. | `api/services/toeic.service.js:834-847`; `api/services/errorAdaptive.service.js:25-32` |
| 7 | TB | Không có đồng hồ chuẩn bị và đếm ngược nói như tài liệu mô tả: `prep_seconds` chỉ hiện chữ; bộ đếm chỉ đếm lên khi đang thu, hiện "x / speak_seconds" và không tự dừng khi hết giờ. | `web/features/speaking/SpeakingView.tsx:85-89, 232-234, 268`; `docs/architecture/project-tabs-and-features-map.md:22` |
| 8 | TB | `loadData` phụ thuộc `selectedId` → lần mount đầu gọi API 2 vòng; mỗi lần chọn đề hoặc đổi Part lại gọi `speaking-prompts` + `speaking-submissions` và Skeleton che toàn bộ phòng luyện. | `web/features/speaking/SpeakingView.tsx:60-83, 203-204, 214-218` |
| 9 | TB | `durationSeconds` không phản ánh thực tế: gõ tay gửi 25 giây cố định; giá trị 0 bị server đổi thành 30; bộ đếm không reset khi đổi đề; thu quá 300 giây → `400 VALIDATION_ERROR` khi nộp. | `web/features/speaking/SpeakingView.tsx:107, 119`; `api/validators/toeic.validators.js:88`; `api/services/toeic.service.js:813, 853` |
| 10 | Thấp | Client được ghi đè `targetKeywords` của đề với mảng không giới hạn → phình prompt AI và thổi phồng `words_learned` (= số keyword đã dùng). | `api/validators/toeic.validators.js:89`; `api/services/toeic.service.js:789-795, 852` |
| 11 | Thấp | Chip từ khóa trên web dùng `includes` (chuỗi con) trong khi server dùng regex ranh giới từ + hậu tố → web báo đã dùng ("confirm" trong "confirmation") nhưng `used_keywords` không có. | `web/features/speaking/SpeakingView.tsx:96-100`; `api/services/toeic.service.js:84-96` |
| 12 | Thấp | Đề bị khóa vẫn lộ `title`, `target_keywords`, `prep/speak_seconds` cho tài khoản FREE. | `api/services/toeic.service.js:686-707` |
| 13 | Thấp | Mặc định `access_tier = PRO` ở 4 lớp (DB, validator, service, form admin) — khác Writing mặc định FREE; đề mới Part 1–2 sẽ bị khóa nếu Admin quên đổi. Thẻ khóa ghi cứng "Speaking Part 3–5 ... chỉ mở cho PRO" không khớp quy tắc khóa theo từng đề. | migration `20261126140834/migration.sql:79`; `api/validators/toeic.validators.js:79`; `api/services/toeic.service.js:744`; `admin/components/toeic-studio/toeic-studio.ts:87`; `web/features/speaking/SpeakingView.tsx:249` |
| 14 | Thấp | Nút "Nghe đọc mẫu" phát `sample_answer` trước khi học viên làm bài (lộ đáp án mẫu Part 2–5; Part 1 seed có `sample_answer` trùng `prompt_text`). | `web/features/speaking/SpeakingView.tsx:293`; `memofit-api/prisma/seed_toeic_4skills.js:617-620` |
| 15 | Thấp | Thu lại thay toàn bộ transcript; sửa tay trong lúc đang thu bị lần `onresult` kế tiếp ghi đè. | `web/features/speaking/SpeakingView.tsx:108`; `web/hooks/useSpeech.ts:82-88` |
| 16 | Thấp | Transcript chèn thẳng vào prompt Gemini → học viên có thể chèn chỉ dẫn để tự nâng điểm (prompt injection). | `api/services/ai.service.js:417-420` |
| 17 | Thấp | Admin: toast lỗi đọc `err?.error?.message` nhưng body lỗi là `{ error: { message } }` → luôn hiện câu chung, mất chi tiết validate; MODERATOR thấy nút xóa nhưng API chỉ cho ADMIN/SUPER_ADMIN; form không có `audio_url`, `collection_id`, `is_reference` (signal `spIsReference` không gắn control). | `admin/components/toeic-studio/toeic-studio.ts:95, 619, 632`; `api/routes/toeic.route.js:93-98`; `admin/components/toeic-studio/toeic-studio.html:537-667` |
| 18 | Thấp | Lệch tài liệu kiến trúc: enum `SPEAK_*` (tài liệu mục 2.1) không được trụ cột Speaking dùng (dùng bảng riêng + `toeic_part` chuỗi); bảng map ghi quyền ghi "Staff" nhưng DELETE chỉ ADMIN/SUPER_ADMIN; tài liệu nói lỗi RFC 7807 nhưng API trả envelope `{ success:false, error }`. | `docs/architecture/toeic-4skills-system-architecture.md:45`; `docs/architecture/project-tabs-and-features-map.md:75`; `api/routes/toeic.route.js:93-98`; `api/middleware/errorHandler.js:51-53` |
| 19 | Thấp | Part 5 được gắn nhãn "Giải pháp" (Propose a solution); cần xác minh với đặc tả ETS hiện hành (format mới kết thúc bằng Express an opinion). | `web/features/speaking/SpeakingView.tsx:32`; `memofit-api/prisma/seed_toeic_4skills.js:673` |
| 20 | Thấp | Tên model Gemini có fallback cứng `gemini-2.5-flash` khi thiếu biến môi trường, trái quy tắc cấm fallback/hardcode. | `api/services/ai.service.js:5` |
| 21 | Thấp | Gemini trả JSON hợp lệ nhưng sai tên khóa → `clampScore(undefined)` = 0, bài được lưu với điểm 0 như kết quả thật và vẫn tốn lượt; lỗi gốc của nhánh 503 cũng không được log. | `api/services/ai.service.js:29-33, 448-453, 464-469` |
| 22 | Cao | (Đối chiếu đặc tả) Part 1 Đọc to đi chung nhánh AI với Part 2–5: tốn 1 lượt AI, điểm không xác định, không chỉ ra từ đọc thiếu/sai; trong khi hàm so khớp từ `computeDictationDiff` đã có nhưng chỉ Listening dùng. Trái BR-SPK-08, BR-GRD-02 và đề xuất OQ-12. | `api/services/toeic.service.js:27-82, 787, 797-805` |
| 23 | Cao | (Đối chiếu đặc tả) Mô hình dữ liệu chỉ có 1 `prompt_text` + 1 `speak_seconds` mỗi đề và 1 `transcript` mỗi bài nộp → không thể biểu diễn 3 câu hỏi liên tiếp 15/15/30 giây của Part 3/4 (BR-SPK-03, BR-SPK-04) nếu không đổi schema. Seed Part 4 gộp 2 yêu cầu trong 1 câu. | `memofit-api/prisma/schema.prisma:596-641`; `memofit-api/prisma/seed_toeic_4skills.js:640-663` |
| 24 | TB | (Đối chiếu đặc tả) Validator chặn `prep_seconds < 5` nên không nhập được 3 giây chuẩn bị của Part 3/4 theo Phụ lục A1; seed lệch A1 ở cả 5 Part (P1 30/45 thay vì 45/45, P2 30/45 thay vì 45/30, P4 không có 45 giây đọc, P5 30/60 thay vì 45/60). | `api/validators/toeic.validators.js:75-76`; `memofit-api/prisma/seed_toeic_4skills.js:614-615, 630-631, 645-646, 660-661, 677-678` |
| 25 | TB | (Đối chiếu đặc tả) Hạn mức AI là quỹ chung 5 lượt/ngày (đọc `FREE_DAILY_AI_CREDITS`) cho mọi tính năng AI, PRO không giới hạn → lệch BR-PAY-05 (Free khoảng 2 lượt chấm/ngày, Pro 30–50) và không kiểm soát chi phí Pro. | `api/services/subscriptionGuard.service.js:4, 15-18, 110-112` |
| 26 | TB | (Đối chiếu đặc tả) Nhánh gõ tay (Firefox, không micro) được chấm như bài nói và không có cờ nguồn → học viên bỏ qua hoàn toàn việc nói; đặc tả (BR-SPK-06, BR-SPK-07) giả định có ghi âm. | `web/features/speaking/SpeakingView.tsx:322-343`; `api/validators/toeic.validators.js:85-90` |
| 27 | Thấp | (Đối chiếu đặc tả) Âm thanh mẫu shadowing là giọng TTS trình duyệt nhưng không ghi là giọng máy (OQ-14); chất lượng giọng phụ thuộc hệ điều hành, có máy không có giọng `en-US`. | `web/features/speaking/SpeakingView.tsx:396-406`; `web/hooks/useSpeech.ts:45-62` |

## 5. Đối Chiếu Đặc Tả Nghiệp Vụ

Nguồn: `docs/architecture/memofit-business-spec.md` (2026-11-27). Đặc tả là nguồn sự thật nghiệp vụ, code là nguồn sự thật hiện trạng. Mọi đánh giá dưới đây dựa trên đọc code chưa commit, chưa chạy (trạng thái `Unverified`). Viết tắt đường dẫn như mục 4.

### 5.1. Bảng đối chiếu

| Mã BR | Yêu cầu (tóm tắt) | Hiện trạng code | Bằng chứng file:line | Việc cần làm để đạt đặc tả |
|---|---|---|---|---|
| BR-SPK-01 | Part 1 Đọc to: hiện đoạn văn, có thời gian chuẩn bị rồi thu âm (A1: 45 giây chuẩn bị, 45 giây đọc) | Một phần | Đề Part 1 có (`memofit-api/prisma/seed_toeic_4skills.js:609-615`, 30/45); `prep_seconds` chỉ hiện chữ, không đếm ngược, bộ đếm đếm lên khi thu (`web/features/speaking/SpeakingView.tsx:85-89, 232-234, 268`) | Web: đồng hồ chuẩn bị → tự bắt đầu thu → tự dừng; Seed: 45/45 theo OQ-11 |
| BR-SPK-02 | Part 2 Miêu tả tranh: 1 ảnh, đếm ngược chuẩn bị, thu 45 giây (A1/OQ-11: 45 giây chuẩn bị, 30 giây nói) | Một phần | Có ảnh và đề (`seed_toeic_4skills.js:624-631`, 30/45); ảnh không tải do `resolveAssetUrl` (`web/features/speaking/SpeakingView.tsx:35-41`); không đếm ngược | Web: sửa `resolveAssetUrl`, đồng hồ đếm ngược; Seed: thời lượng theo quyết định OQ-11 |
| BR-SPK-03 | Part 3: 3 câu hỏi liên tiếp cùng chủ đề, 15–30 giây mỗi câu (A1: 3 giây chuẩn bị, 15/15/30) | Chưa có | 1 `prompt_text`, 1 `speak_seconds` mỗi đề (`memofit-api/prisma/schema.prisma:596-618`); seed chỉ 1 câu (`seed_toeic_4skills.js:640-646`); validator `prep_seconds ≥ 5` (`api/validators/toeic.validators.js:75`) | DB: thêm cấu trúc danh sách câu hỏi kèm thời lượng từng câu; API: nộp và chấm theo bộ 3 câu; Web: luồng 3 câu nối tiếp; Admin: nhập 3 câu |
| BR-SPK-04 | Part 4: hiện bảng lịch trình/thông báo, đọc rồi trả lời câu hỏi (A1: 45 giây đọc, 3 câu 15/15/30) | Một phần | Bảng thông tin = `context_text` hiển thị `whitespace-pre-line` (`web/features/speaking/SpeakingView.tsx:281-285`, `seed_toeic_4skills.js:655-663`); chỉ 1 câu hỏi gộp, không có 45 giây đọc | Như BR-SPK-03 + bước đọc bảng 45 giây; Admin: nhập bảng và 3 câu |
| BR-SPK-05 | Part 5 Trình bày quan điểm trong 60 giây (A1: 45 giây chuẩn bị) | Mâu thuẫn | Seed Part 5 là "Propose a Solution" (`seed_toeic_4skills.js:672-678`, 30/60); nhãn web "Part 5 · Giải pháp" và mô tả "Đề xuất giải pháp" (`web/features/speaking/SpeakingView.tsx:32, 150`) | Seed: thay bằng đề Express an opinion, 45/60; Web: đổi nhãn Part 5 |
| BR-SPK-06 | Bấm ghi âm trên trình duyệt và nghe lại bản thu của mình | Chưa có | Chỉ có Web Speech STT, không `MediaRecorder`, không phát lại (`web/hooks/useSpeech.ts:64-104`); bảng bài nộp không có cột âm thanh (`memofit-api/prisma/schema.prisma:620-641`) | Web: ghi âm song song STT, phát lại bằng blob cục bộ, không tải lên (theo OQ-15) |
| BR-SPK-07 | Chuyển giọng nói thành transcript | Đáp ứng | STT `en-US`, `continuous`, `interimResults` (`web/hooks/useSpeech.ts:64-104`); Firefox không có API → chỉ gõ tay (`web/features/speaking/SpeakingView.tsx:322-343`) | Chốt cách xử lý trình duyệt không hỗ trợ (OQ-SPK-C); chạy kiểm chứng TC-11/12 |
| BR-SPK-08 | Part 1: đối chiếu transcript với văn bản gốc, chỉ ra từ thiếu, sai, nhận diện nhầm | Chưa có | Part 1 gửi AI như mọi Part (`api/services/toeic.service.js:797-805`); `computeDictationDiff` (`api/services/toeic.service.js:27-82`) có sẵn nhưng Speaking không gọi | API: nhánh Part 1 dùng so khớp từ, không gọi AI, không trừ lượt; Web: hiển thị từ thiếu/sai |
| BR-SPK-09 | Part 2–5: AI đánh giá trúng ý, đầy đủ thông tin, ngữ pháp, từ vựng; 1 bài mẫu kèm âm thanh để shadowing | Một phần | AI trả `fluency/pronunciation/grammar/vocabulary` + `suggestedResponse`, không có tiêu chí "trúng ý/đầy đủ" (`api/services/ai.service.js:422-440`); âm thanh mẫu = TTS (`web/features/speaking/SpeakingView.tsx:396-406`) | API: đổi bộ tiêu chí sang nội dung/đầy đủ/ngữ pháp/từ vựng; Web: ghi rõ "giọng máy" (OQ-14) |
| BR-LIM-01 | Không tuyên bố chấm phát âm chi tiết/ngữ điệu; chỉ "đủ rõ để máy nhận đúng từ" | Mâu thuẫn | AI được yêu cầu `pronunciationScore`, `fluencyScore` từ văn bản (`api/services/ai.service.js:426-427`); cột `pronunciation_score`, `fluency_score` (`memofit-api/prisma/schema.prisma:629-630`); nhãn "Phát âm", "Trôi chảy", "chấm phát âm" (`web/features/speaking/SpeakingView.tsx:150, 249, 366-367`) | API: ngừng sinh 2 điểm này; DB: giữ cột nullable, ngừng ghi; Web: bỏ nhãn, thay bằng chỉ số "từ máy nhận đúng" từ Part 1 |
| BR-GRD-02 | AI chỉ chấm Speaking Part 2–5, khung tiêu chí cố định để điểm ổn định | Mâu thuẫn | AI chấm cả Part 1 (`api/services/toeic.service.js:797-805`); prompt không định nghĩa thang từng tiêu chí, `generationConfig` không đặt `temperature` (`api/services/ai.service.js:14-18, 411-440`) | API: loại Part 1 khỏi nhánh AI; viết rubric cố định từng Part, cố định tham số sinh |
| BR-PAY-04 | Free học thử giới hạn (OQ-08: 1 đề đầu tiên mỗi Part), Pro mở toàn bộ | Một phần | Khóa theo từng đề ở API (`api/services/toeic.service.js:683, 723-725, 777-785`); mặc định PRO (`api/validators/toeic.validators.js:79`); seed Part 3–5 đều PRO → Free không có đề nào Part 3–5 (`seed_toeic_4skills.js:640-678`); thẻ khóa ghi cứng "Part 3–5" (`web/features/speaking/SpeakingView.tsx:249`) | Seed/Admin: mỗi Part có 1 đề FREE đầu tiên theo OQ-08; Web: sửa câu thẻ khóa |
| BR-PAY-05 | Free khoảng 2 lượt chấm/ngày; Pro khoảng 30–50 lượt/ngày | Mâu thuẫn | Quỹ chung `FREE_DAILY_AI_CREDITS` mặc định 5 (`api/services/subscriptionGuard.service.js:4, 15-18`); PRO/staff không trừ (`api/services/subscriptionGuard.service.js:110-112`) | API + DB cấu hình: tách hạn mức chấm bài, đặt trần Pro (OQ-06; phối hợp FEAT-TOEIC-003) |
| BR-ADP-01 | Ghi vào Sổ lỗi khi AI phát hiện lỗi ngữ pháp lặp lại; gắn nhãn Từ vựng yếu / Ngữ pháp yếu / Part yếu | Một phần | Ghi mọi `errorPatterns` mỗi lần nộp, không lọc "lặp lại", nhãn cố định `PRONUNCIATION` (`api/services/toeic.service.js:834-847`); có lưu `toeic_part` (`memofit-api/prisma/schema.prisma:643-664`); gộp theo chuỗi khớp tuyệt đối (`api/services/errorAdaptive.service.js:25-32`) | API: AI trả mã nhóm lỗi chuẩn hóa; gán `GRAMMAR`/`VOCABULARY`; chỉ đẩy khi lặp lại theo định nghĩa được chốt (OQ-SPK-D) |
| BR-ADM-05 | Admin quản lý ảnh đính kèm (Speaking Part 2) | Một phần | Form chỉ có ô nhập đường dẫn ảnh (`admin/components/toeic-studio/toeic-studio.html:605-606`); API tải ảnh `POST /media/upload` có sẵn (`api/routes/media.route.js:16`) nhưng tab không dùng | Admin: nút tải ảnh dùng `upload.service.ts`; Web: sửa `resolveAssetUrl` |
| BR-LIM-03 | Trạng thái chờ rõ ràng theo bước, chống bấm nộp lặp để không trừ oan lượt | Một phần | Nút gửi khóa khi `isEvaluating`, chữ "AI đang chấm bài nói..." (`web/features/speaking/SpeakingView.tsx:347-352`); không chia bước; API không có khóa chống trùng; lượt mất khi AI lỗi (`api/services/toeic.service.js:787`) | API: trừ lượt sau khi AI thành công hoặc hoàn lượt, khóa chống trùng; Web: trạng thái chờ theo bước |

Tổng hợp: **Đáp ứng 1 · Một phần 8 · Chưa có 3 · Mâu thuẫn 4** (16 BR).

### 5.2. Việc cần làm theo đặc tả (xếp theo ưu tiên)
1. **[API + Web]** Tách Part 1 khỏi AI: so khớp transcript với `prompt_text` bằng `computeDictationDiff`, không trừ lượt, trả danh sách từ thiếu/sai/thừa; web bôi màu từ (BR-SPK-08, BR-GRD-02, OQ-12).
2. **[API + Web + DB]** Gỡ tuyên bố phát âm: bỏ `pronunciationScore`/`fluencyScore` khỏi prompt AI, ngừng ghi 2 cột (giữ cột nullable cho dữ liệu cũ), bỏ nhãn "Phát âm"/"Trôi chảy" và câu quảng bá trên web (BR-LIM-01).
3. **[API + DB]** Hạn mức chấm theo đặc tả: tách quỹ chấm Writing/Speaking, Free khoảng 2/ngày, Pro có trần; trừ lượt nguyên tử sau khi AI thành công hoặc hoàn lượt khi lỗi; khóa chống nộp trùng (BR-PAY-05, BR-LIM-03, OQ-06; phối hợp FEAT-TOEIC-003).
4. **[DB + API + Admin + Web]** Cấu trúc 3 câu hỏi cho Part 3/4 với thời lượng từng câu, bước đọc bảng 45 giây cho Part 4; Admin nhập 3 câu và bảng thông tin (BR-SPK-03, BR-SPK-04).
5. **[Web + API + Seed]** Đồng hồ chuẩn bị → tự thu → tự dừng theo thời lượng Part; hạ `prep_seconds` tối thiểu xuống 3; cập nhật seed theo Phụ lục A1 sau khi chốt OQ-11 (BR-SPK-01, BR-SPK-02).
6. **[Web]** Ghi âm bằng `MediaRecorder` song song STT, nghe lại cục bộ, không tải lên máy chủ (BR-SPK-06, OQ-15).
7. **[Seed + Web]** Thay đề Part 5 "Propose a solution" bằng "Express an opinion" (45/60), đổi nhãn "Part 5 · Giải pháp" (BR-SPK-05).
8. **[API]** Rubric AI Part 2–5 cố định: tiêu chí trúng ý, đầy đủ thông tin, ngữ pháp, từ vựng; cố định tham số sinh để điểm ổn định (BR-SPK-09, BR-GRD-02, OQ-10).
9. **[API]** Sổ lỗi: AI trả nhóm lỗi chuẩn hóa, gán `GRAMMAR`/`VOCABULARY`, giới hạn số lỗi mỗi lần, chỉ ghi khi lặp lại (BR-ADP-01).
10. **[Seed + Admin + Web]** Mỗi Part 1 đề FREE đầu tiên (OQ-08), mặc định tier rõ ràng, sửa câu thẻ khóa (BR-PAY-04).
11. **[Admin + Web]** Tải ảnh Part 2 qua `/media/upload`; sửa `resolveAssetUrl` (BR-ADM-05, BR-SPK-02).
12. **[Web]** Ghi "giọng máy" cho âm thanh mẫu TTS; trạng thái chờ theo bước (BR-SPK-09, OQ-14, BR-LIM-03).

Các việc 1, 2, 4, 5, 6, 12 thay đổi giao diện: chỉ thực hiện khi chủ dự án duyệt đặc tả thành yêu cầu triển khai (Strict UI Guardrails).

### 5.3. Điểm chờ chốt mới phát hiện khi đối chiếu
- **OQ-SPK-A**: Part 3/4 có 3 câu hỏi: tính 1 lượt AI cho cả bộ hay 1 lượt mỗi câu? Đề xuất: 1 lượt cho cả bộ.
- **OQ-SPK-B**: So khớp Part 1 cần quy tắc chuẩn hóa số, giờ, viết tắt (STT có thể trả "10:30" khi văn bản gốc ghi "ten thirty") và ngưỡng "đạt"; chưa có trong đặc tả.
- **OQ-SPK-C**: Trình duyệt không có STT (Firefox) hoặc không có micro: có cho gõ tay và chấm như bài nói không? Đề xuất: chặn chấm, hướng dẫn dùng Chrome/Edge.
- **OQ-SPK-D**: "Lỗi ngữ pháp lặp lại" (BR-ADP-01) cần định nghĩa: lặp trong cùng bài hay qua nhiều bài, bao nhiêu lần.

## 6. Ràng Buộc Kỹ Thuật
- Zero-Comment Policy trong code; camelCase / PascalCase / kebab-case cho API.
- Không tự thêm layout, component, modal, helperText ngoài yêu cầu (áp dụng cho đồng hồ đếm ngược, xác nhận xóa, trạng thái rỗng).
- Triển khai/sửa qua `/execute FEAT-TOEIC-007` hoặc `/fix-bug`.
- Sửa `consumeAiCredit`/`assertTierAccess` là sửa code dùng chung của FEAT-TOEIC-003; sửa `logUserError` ảnh hưởng FEAT-TOEIC-009 — phải chạy lại kịch bản của các tính năng đó.

---
id: features-toeic-feat-toeic-005-listening-toeic-part-1-4-va-chep-chinh-ta-dictation-levenshtein-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-005", "toeic", "listening", "toeic", "part", "chep", "chinh", "dictation", "levenshtein"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-005 - Listening TOEIC Part 1–4 và chép chính tả Dictation (Levenshtein)

- **Mã tính năng**: FEAT-TOEIC-005
- **Mục tiêu tính năng**: Trụ cột Listening cho học viên: lọc bài nghe TOEIC Part 1–4, phát audio (file `audio_url` nếu câu có, nếu không thì giọng đọc TTS của trình duyệt đọc `transcript`) và làm 3 dạng `LISTEN_SELECT`, `DICTATION`, `GAP_FILL_AUDIO` được chấm tại server. Dạng Dictation chấm bằng khoảng cách Levenshtein theo từ, trả về diff từng từ và độ chính xác (đạt khi ≥ 85%) để học viên thấy đúng từ nghe sót; câu sai được ghi vào `user_error_logs` cho vòng lặp thích ứng, câu `access_tier = PRO` bị khóa với tài khoản FREE.
- **Trạng thái**: Unverified (code đã viết, chưa commit, chưa chạy kiểm chứng)
- **Phạm vi phụ trách**: Full-stack — `memofit-api` (route/controller/service/validator luyện tập TOEIC, schema + migration + seed Listening) và `memofit-web` (`ListeningView`, `toeicService`, `useSpeech`). Không có màn hình admin riêng cho tính năng này.
- **Kế hoạch tổng**: FEAT-TOEIC-001 (xác minh và chốt bản tái cấu trúc)
- **Thay thế tài liệu cũ**: Không

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-LIS-01, BR-LIS-02, BR-LIS-03, BR-LIS-04, BR-LIS-05, BR-LIS-06, BR-GRD-01, BR-PAY-03, BR-ADP-01, BR-ADM-05, BR-LIM-03
> - Chênh lệch với đặc tả: (1) Part 1–2 hiển thị sẵn chữ các lựa chọn và chỉ phát `transcript`; Part 3–4 không có bộ 1 audio + 3 câu trắc nghiệm mà dùng cho Dictation/Gap-fill (BR-LIS-01..03). (2) Âm thanh là TTS trình duyệt đọc `transcript`, transcript được gửi xuống trước khi nộp, không song ngữ, không bôi đậm từ khóa; Admin không quản lý được tệp audio (BR-LIS-04, BR-ADM-05). (3) Tốc độ 0.85/1/1.15 thay vì 0.8/1.0/1.2; Dictation chép cả câu đơn, không theo từng câu rời của đoạn; từ sai trong bài "đạt" không vào Sổ lỗi (BR-LIS-05, BR-LIS-06, BR-ADP-01).
> - Sai lệch với code: Rủi ro #1 (Cao) — GET `/toeic/practice` gửi `transcript` và `metadata.answers` cho người học, lộ đáp án Dictation/Gap-fill trước khi nộp (`memofit-api/src/services/toeic.service.js:115-119`).
> - Điểm chờ chốt: OQ-07; đề xuất bổ sung về ngưỡng đạt Dictation, nguồn âm thanh Listening và vị trí Dictation trong Part 3/4 (xem mục 5.3).

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: [ Model: Gemini Flash ] | [ Thinking: Medium ]
- **Lý do**: Việc còn lại tập trung ở khoảng 4 file (`toeic.service.js`, `ListeningView.tsx`, `toeicService.ts`, `seed_toeic_4skills.js`); không gọi AI, không đụng thanh toán. Thuật toán Levenshtein đã đúng; rủi ro chính là lộ đáp án qua response GET và lệch khóa PRO — cần sửa có chủ đích nhưng phạm vi hẹp. Riêng việc chọn nguồn audio (giữ TTS hay chuyển sang file `audio_url`) là quyết định sản phẩm, phải chốt trước khi code vì nó quyết định có giấu được `transcript` hay không.
- **Hành động đề xuất cho bạn**: Chốt nguồn audio bằng `/ask`, sau đó chuyển sang Gemini Flash + Thinking Medium rồi gõ `/execute FEAT-TOEIC-005`.

---

## 1. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · Route | `memofit-api/src/routes/toeic.route.js` | Created | `router.use(auth)`; `GET /practice`, `POST /practice/:id/submit` (dùng chung với Reading và Foundation) |
| API · Controller | `memofit-api/src/controllers/toeic.controller.js` | Created | `listPracticeExercises`, `submitPracticeExercise`; `resolveUserId`, `isStaffUser` (theo `STAFF_CONTENT`) |
| API · Service | `memofit-api/src/services/toeic.service.js` | Created | `normalizeToken`, `normalizeSentence`, `computeDictationDiff`, `sanitizeQuestionForLearner`, `listPracticeExercises`, `submitPracticeExercise` |
| API · Validator | `memofit-api/src/validators/toeic.validators.js` | Created | `idParamSchema`, `listPracticeQuerySchema`, `submitPracticeSchema` |
| API · Phụ thuộc | `memofit-api/src/services/subscriptionGuard.service.js` | Created | `getUserAccessContext`, `assertTierAccess` (chi tiết thuộc FEAT-TOEIC-003) |
| API · Phụ thuộc | `memofit-api/src/services/errorAdaptive.service.js` | Created | `logUserError` khi chấm sai (chi tiết thuộc FEAT-TOEIC-009) |
| API · Swagger | `memofit-api/src/docs/toeic.js` | Created | Mô tả `/toeic/practice` và `/toeic/practice/{id}/submit` |
| API · App | `memofit-api/src/app.js` | Modified | Mount router dưới cả `/api/v1` và `/api` (dòng 90–91); phục vụ tĩnh `/uploads` (dòng 93) |
| DB · Schema | `memofit-api/prisma/schema.prisma` | Modified | Enum `question_mode` thêm `LISTEN_SELECT`, `DICTATION`, `GAP_FILL_AUDIO`; `questions` thêm `skill`, `toeic_part`, `audio_url`, `image_url`, `transcript`, `metadata`, `access_tier`...; model `user_error_logs` |
| DB · Migration | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql` | Created | SQL cho enum, cột `questions`, bảng `user_error_logs`, index, FK |
| DB · Seed | `memofit-api/prisma/seed_toeic_4skills.js` | Created | 4 câu `LISTENING` (PART_1..PART_4) và tài khoản `prolearner@memofit.vn` (PRO) |
| DB · Seed | `memofit-api/prisma/seed_master.js` | Modified | Gọi `seedToeicFourSkills` (dòng 1412) |
| Tài nguyên | `memofit-api/uploads/toeic/` | Created | Ảnh SVG; `office-meeting.svg` dùng cho câu Part 1 |
| Web · View | `memofit-web/src/features/listening/ListeningView.tsx` | Created | Tab Listening: lọc Part, phát audio/TTS, làm bài, hiển thị kết quả và diff |
| Web · Service | `memofit-web/src/services/toeicService.ts` | Created | `getPractice`, `submitPractice`; type `ToeicExercise`, `PracticeSubmitResult`, `DictationWordDiff`, `AccessContext` |
| Web · Hook | `memofit-web/src/hooks/useSpeech.ts` | Created | `speak(text, rate)` bằng `window.speechSynthesis` (en-US), `stopSpeaking` |
| Web · App | `memofit-web/src/App.tsx` | Modified | Render `ListeningView` khi `activeTab === 'listening'` (dòng 120) |
| E2E | `e2e/specs/02-curriculum-learning-loop.spec.ts` | Modified | Một phần: nộp Dictation sai (dòng 73–90) và kiểm tra `user_error_logs` LISTENING/DICTATION (dòng 106–110) |

## 2. Chi Tiết API

Cả hai endpoint cũng truy cập được qua tiền tố `/api` (không có `v1`) vì `app.js` gọi `registerRoutes` hai lần; web hiện dùng `VITE_API_URL=http://localhost:3000/api`.

### 2.1. `GET /api/v1/toeic/practice`
- **Quyền**: `auth` cho toàn router (`toeic.route.js:24`), không có `requireRole`. Staff (`SUPER_ADMIN`, `ADMIN`, `MODERATOR`) nhận bản ghi thô; người học nhận bản đã qua `sanitizeQuestionForLearner`.
- **Request (query, `listPracticeQuerySchema` — `toeic.validators.js:7-14`)**: `skill` ∈ `FOUNDATION|LISTENING|READING|SPEAKING|WRITING`; `part` chuỗi trim ≤ 40; `collectionId` số nguyên dương; `cefrLevel` ∈ `A1..C2`; `includeUnapproved` ∈ `'true'|'false'` (chỉ có tác dụng với staff); `onlyReference` ∈ `'true'|'false'`. Tất cả tùy chọn. Web Listening gửi `skill=LISTENING` và `part=PART_1..PART_4` (bỏ `part` khi chọn "Tất cả").
- **Response 200**: `{ success: true, data: { accessContext: { isPro, aiCreditsRemaining, dailyLimit, role }, items: [...] }, message: 'Lấy danh sách bài tập TOEIC thành công', timestamp }`.
  - Câu bị khóa (`access_tier = 'PRO'` và `!isPro`): `{ id, skill, toeic_part, cefr_level, grammar_point, question_type, access_tier, collection_id, isLocked: true, question_text: 'Nội dung nâng cao dành cho tài khoản PRO' }`.
  - Câu không khóa: mọi cột của `questions` **trừ** `correct_answer`, `wrong_answers`, `explanation`, cộng `passage { id, title, content, level, audio_url }`, `collection { id, title, cefr_level }`, `vocabularies { id, word, pos, ipa, meaning }` (quan hệ một bản ghi theo `vocabulary_id`) và `isLocked: false`. Response **vẫn chứa** `transcript`, `metadata`, `options`, `audio_url`, `image_url` (xem Rủi ro #1).
  - Sắp xếp `toeic_part asc, id asc`; không phân trang.
- **Lỗi**: 400 `VALIDATION_ERROR` (query sai enum/kiểu), 401 `UNAUTHORIZED` / `INVALID_TOKEN`.
- **Tác dụng phụ**: `getUserAccessContext` có thể `UPDATE users.ai_credits_remaining, ai_credits_reset_at` với tài khoản không PRO khi `ai_credits_reset_at` cũ hơn đầu ngày (`subscriptionGuard.service.js:71-81`) — tức GET này có ghi DB.

### 2.2. `POST /api/v1/toeic/practice/:id/submit`
- **Quyền**: `auth`; không `requireRole`. Khóa PRO bằng `subscriptionGuard.assertTierAccess(uid, question.access_tier)` (`toeic.service.js:509`) → 403 `PRO_REQUIRED`.
- **Request**: params `id` số nguyên dương (`idParamSchema`); body (`submitPracticeSchema` — `toeic.validators.js:16-20`): `answer` bắt buộc, kiểu `string | any[] | Record<string, any>` (chuỗi rỗng hợp lệ, không giới hạn độ dài); `responseTimeMs` số nguyên ≥ 0, mặc định 0; `studyTimeSeconds` số nguyên ≥ 0, mặc định 0.
  - `LISTEN_SELECT`: `answer` là chuỗi option đầy đủ, ví dụ `"A. At 8:30 AM from Terminal Two."`.
  - `DICTATION`: `answer` là câu học viên gõ lại.
  - `GAP_FILL_AUDIO`: `answer` là mảng chuỗi theo thứ tự chỗ trống (hoặc một chuỗi phân tách bằng dấu phẩy).
- **Response 200**: `{ success: true, data: { questionId, questionType, isCorrect, correctAnswer, explanation, transcript, passageContent, dictationDetails }, message: 'Đã chấm bài tập thành công', timestamp }`; `dictationDetails` là `null` trừ dạng `DICTATION`, khi đó có `{ distance, accuracyPercent, isExact, isPassed, diff: [{ expected, actual, status }], missedWords }` với `status ∈ correct|wrong|missing|extra`. `correctAnswer` và `explanation` luôn được trả về, kể cả khi trả lời sai.
- **Lỗi**: 400 `VALIDATION_ERROR` (id/body sai), 401, 403 `PRO_REQUIRED`, 404 `NOT_FOUND` "Không tìm thấy câu hỏi luyện tập" (không tồn tại, đã xóa hoặc `is_approved = false`).
- **Tác dụng phụ** (trong một `prisma.$transaction`, `toeic.service.js:576-642`):
  - Sai → `errorAdaptive.logUserError` với `skill`, `toeic_part`, `errorCategory` = `DICTATION` cho Dictation và `GRAMMAR` cho các dạng khác, `sourceType` = `DICTATION` hoặc `QUIZ`, `errorPattern` = `"Nghe chép chính tả: sót từ (<tối đa 3 từ>)"` cho Dictation, còn lại là `grammar_point` hoặc `"Sai dạng bài <toeic_part>"`. Cơ chế gộp/đếm thuộc FEAT-TOEIC-009.
  - Có `vocabulary_id` → tạo/cập nhật `user_vocabulary_progress` theo SM-2 (4 câu Listening trong seed không có `vocabulary_id`).
  - Luôn gọi `analyticsService.recordDailyActivity`: `words_learned += 1` nếu đúng, `study_time_seconds += studyTimeSeconds`, cập nhật streak.
  - Không gọi AI, không trừ AI credit.

## 3. Phương Án & Từng Bước Thực Hiện

### 3.1. Tầng Dữ Liệu (as-built + việc còn lại)
**As-built**
- Migration `20261126140834_add_toeic_4skills_and_adaptive`: thêm 14 giá trị enum `question_mode` (trong đó `LISTEN_SELECT`, `DICTATION`, `GAP_FILL_AUDIO`); thêm cột `questions`: `access_tier` (NOT NULL, mặc định `'FREE'`), `audio_url`, `image_url`, `transcript` (TEXT), `metadata` (JSONB), `skill` (mặc định `'READING'`), `toeic_part`, `cefr_level`, `grammar_point`, `collection_id` (FK `collections`, ON DELETE SET NULL), `template_id`, `is_reference`, `vocabulary_tags`; index `(skill, toeic_part, is_approved, is_delete)`; bảng `user_error_logs`.
- Seed (`seed_toeic_4skills.js:351-430`): PART_1 `LISTEN_SELECT` có `image_url` và 4 option; PART_2 `LISTEN_SELECT` 3 option; PART_3 `DICTATION` (`transcript` = `correct_answer`); PART_4 `GAP_FILL_AUDIO` `access_tier = 'PRO'` với `metadata.answers = ['shipment', 'inventory']`. Không câu nào có `audio_url`. Upsert theo `question_text`.
- Nội dung mới có thể tạo qua `POST /api/v1/questions` (`STAFF_CONTENT`, `content.validators.js` nhận `audio_url`, `transcript`, `metadata`), nhưng không có endpoint upload file audio (`upload.middleware.js:22` chỉ nhận jpeg/jpg/png/webp).

**Việc còn lại**
1. Xác minh migration đã áp dụng trên DB dev (`npx prisma migrate status`); migration thêm nhiều giá trị enum trong một file, cần PostgreSQL ≥ 12.
2. Chốt nguồn audio: thêm file audio thật cho câu Listening (cần cơ chế upload audio hoặc URL ngoài) hay tiếp tục TTS.
3. Thống nhất tier dữ liệu: câu PART_3 DICTATION nằm trong collection PRO nhưng `access_tier = 'FREE'` (Rủi ro #5).

### 3.2. Tầng Logic Nghiệp Vụ (as-built + việc còn lại)
**As-built**
- `listPracticeExercises` (`toeic.service.js:459-492`): lọc `is_delete = '0'`, `is_approved = true` (trừ staff + `includeUnapproved=true`), áp `skill/part/collectionId/cefrLevel/onlyReference`; learner nhận `sanitizeQuestionForLearner(q, context.isPro)`.
- `submitPracticeExercise` (`toeic.service.js:494-654`): tìm câu đã duyệt → `assertTierAccess` → chấm theo `question_type` (Dictation qua `computeDictationDiff`, Gap-fill so khớp theo thứ tự, `LISTEN_SELECT` rơi vào nhánh mặc định so `normalizeSentence`) → transaction ghi lỗi/SM-2/hoạt động ngày → trả kết quả.
- `computeDictationDiff` (`toeic.service.js:27-82`): Levenshtein mức từ (DP chuẩn), truy vết tạo diff, `accuracyPercent = round((maxLen − distance) / maxLen × 100)`, đạt khi ≥ 85. Đã chạy thử bản trích nguyên văn của hàm: kết quả đúng định nghĩa (xem technical-spec mục 4.2).

**Việc còn lại**
1. Không trả đáp án trong GET cho người học: bỏ `transcript` của câu `DICTATION` và `metadata.answers` của `GAP_FILL_AUDIO` (chỉ giữ `templateSentence` và số chỗ trống). Nếu vẫn dùng TTS thì phải đổi cách phát (ví dụ server trả audio) — phụ thuộc quyết định ở 3.1.
2. Quyết định chính sách nộp lại: hiện nộp không giới hạn, mỗi lần đều ghi `user_streak_history` và (nếu sai) `user_error_logs`.
3. Phân loại lỗi đúng kỹ năng: `LISTEN_SELECT`, `GAP_FILL_AUDIO` sai đang ghi `errorCategory = 'GRAMMAR'`; `errorPattern` Dictation nhúng danh sách từ sót nên khó gộp (phối hợp FEAT-TOEIC-009).
4. Cân nhắc chuẩn hóa Dictation: dấu gạch nối, token chỉ gồm dấu câu (`-`, `—`), dạng viết tắt; giới hạn độ dài `answer`.
5. Chặn trường hợp câu `DICTATION` thiếu cả `transcript` lẫn `correct_answer` (hiện `answer = ""` cho `accuracyPercent = 100` và được tính là đúng).

### 3.3. Tầng Giao Diện (as-built + việc còn lại)
**As-built**
- `ListeningView.tsx`: tab lọc `ALL/PART_1..PART_4`, nút tốc độ `0.85x/1x/1.15x`; có `audio_url` thì render thẻ `audio`, không thì nút "Phát audio câu hỏi" gọi `useSpeech().speak(transcript ...)`; ảnh Part 1 qua `resolveAssetUrl(image_url)`; Dictation dùng `Textarea` + nút "Chấm chính tả (Levenshtein)"; Gap-fill dùng `Input` theo số phần tử `metadata.answers`; câu có `options` hiển thị nút, bấm là nộp ngay; kết quả hiển thị độ chính xác, `ProgressBar`, diff tô màu, transcript, giải thích; câu khóa hiển thị thẻ PRO + nút "Mở khóa PRO" (`onOpenPayment`).

**Việc còn lại** (chỉ sửa trong phạm vi hành vi hiện có, không thêm component/layout mới)
1. Sửa `resolveAssetUrl` (`ListeningView.tsx:35`) để bóc cả `/api` lẫn `/api/v1` như `FoundationView.tsx:48` — hiện ảnh Part 1 trỏ sai đường dẫn (Rủi ro #3).
2. Gửi `studyTimeSeconds`/`responseTimeMs` đo thật thay cho hằng số 45 giây.
3. Áp chính sách nộp lại (khóa option/nút sau khi có kết quả nếu nghiệp vụ yêu cầu).
4. Sửa câu chữ sai ngữ cảnh: toast sai nhắc "phần chữ bị gạch/thiếu" cho cả câu trắc nghiệm; thẻ khóa ghi cứng "Part 4".

### 3.4. Các bước xác minh để chuyển trạng thái sang Verified
1. `cd memofit-api && npx prisma migrate status` → 3 migration `2026112*` ở trạng thái đã áp dụng.
2. Seed: `./memofit seed` (chạy `npx prisma migrate deploy` rồi `node -r dotenv/config prisma/seed_master.js`), sau đó `SELECT id, toeic_part, question_type, access_tier, audio_url FROM questions WHERE skill = 'LISTENING' AND is_delete = '0' ORDER BY toeic_part;` → 4 dòng, chỉ PART_4 là PRO, `audio_url` rỗng.
3. Đăng nhập `learner@memofit.vn` / `Learner@123456` (USER) qua `POST /api/v1/auth/login`, gọi `GET /api/v1/toeic/practice?skill=LISTENING` → 4 item, PART_4 `isLocked: true`, các item khác không có `correct_answer`/`explanation`; ghi nhận `transcript`/`metadata.answers` có xuất hiện hay không (Rủi ro #1).
4. `POST /api/v1/toeic/practice/<id PART_3>/submit` với `{"answer":"We need to finalize the contract."}` → `isCorrect: false`, `distance: 8`, `accuracyPercent: 43`; có 1 dòng `user_error_logs` `skill = 'LISTENING'`, `error_category = 'DICTATION'`.
5. Nộp lại nguyên văn transcript → `accuracyPercent: 100`, `isExact: true`, không phát sinh dòng `user_error_logs` mới.
6. PART_4 bằng learner FREE → 403 `PRO_REQUIRED`; bằng `prolearner@memofit.vn` / `Learner@123456` với `["shipment","inventory"]` → `isCorrect: true`, đảo thứ tự → `false`.
7. PART_1 gửi đúng chuỗi option A → `isCorrect: true`; gửi `"A"` → `false`.
8. Chạy app (`./memofit run`), vào tab Listening: ảnh Part 1 hiển thị (hiện dự kiến lỗi — Rủi ro #3), nút phát audio đọc bằng TTS ở 3 tốc độ, Dictation hiển thị diff tô màu, thẻ PRO mở `PaymentModal`.
9. E2E: `cd e2e && E2E_WEB_URL=http://localhost:5173 E2E_ADMIN_URL=http://localhost:4200 E2E_API_URL=http://localhost:3000/api E2E_DATABASE_URL=<chuỗi kết nối DB dev> npx playwright test specs/02-curriculum-learning-loop.spec.ts` (biến môi trường theo script `memofit` dòng 159).
10. Kiểm tra kiểu: `cd memofit-web && node_modules/.bin/tsc -p tsconfig.app.json --noEmit` (đã chạy ngày 2026-11-27: 0 lỗi, chỉ chứng minh biên dịch được, không chứng minh hành vi).
11. Rule gate cho các file sửa: `python3 .agents/scripts/lint_rules.py --files <các file đã sửa>`.

## 4. Rủi Ro & Điểm Cần Xác Minh

| # | Mức | Mô tả | Bằng chứng (file:line) |
|---|---|---|---|
| 1 | Cao | GET trả nguyên `transcript` và `metadata` cho người học: câu `DICTATION` lộ toàn bộ đáp án (seed có `transcript` = `correct_answer`), câu `GAP_FILL_AUDIO` lộ `metadata.answers`. `sanitizeQuestionForLearner` chỉ bỏ `correct_answer`, `wrong_answers`, `explanation`. Trái với tài liệu kiến trúc ghi "ẩn đáp án". | `memofit-api/src/services/toeic.service.js:115-119`; `memofit-api/prisma/seed_toeic_4skills.js:402,405,423`; `docs/architecture/project-tabs-and-features-map.md:73` |
| 2 | TB | Audio thực tế là TTS trình duyệt đọc `transcript`: không câu Listening nào có `audio_url`, không có endpoint upload audio. Muốn phát được thì client phải có `transcript`, nên không thể vừa dùng TTS vừa giấu đáp án Dictation. Giọng đọc phụ thuộc trình duyệt; nếu không hỗ trợ TTS, `speechError` không được hiển thị nên bấm nút không có phản hồi. | `memofit-web/src/features/listening/ListeningView.tsx:42,75-82,227-244`; `memofit-web/src/hooks/useSpeech.ts:45-49`; `memofit-api/src/middleware/upload.middleware.js:22` |
| 3 | TB | Ảnh Part 1 trỏ sai URL: `resolveAssetUrl` chỉ bóc hậu tố `/api/v1`, trong khi `VITE_API_URL` của repo là `http://localhost:3000/api` → `src` thành `http://localhost:3000/api/uploads/toeic/office-meeting.svg`, không có handler tĩnh ở đường dẫn này (404). `FoundationView` dùng regex đúng. E2E hiện không kiểm tra ảnh Listening. | `memofit-web/src/features/listening/ListeningView.tsx:35`; `memofit-web/.env.example:1`; `memofit-api/src/app.js:91-93`; `memofit-web/src/features/foundation/FoundationView.tsx:48` |
| 4 | TB | Nộp lại không giới hạn: option vẫn bấm được sau khi có kết quả; mỗi lần nộp cộng `study_time_seconds` (web gửi cứng 45) và `words_learned` +1 nếu đúng, ghi lỗi nếu sai → thổi phồng thống kê/streak; response sai trả luôn `correctAnswer`. | `memofit-web/src/features/listening/ListeningView.tsx:89,309-313`; `memofit-api/src/services/toeic.service.js:634-641,648` |
| 5 | TB | Lệch tier: câu PART_3 `DICTATION` thuộc collection "Contracts & Negotiations" (PRO) nhưng `access_tier = 'FREE'`; service chỉ xét tier của câu, bỏ qua tier collection; gói PRO lại quảng cáo "Mở khóa ... Listening/Reading Part 3–7". | `memofit-api/prisma/seed_toeic_4skills.js:51,133,396,408`; `memofit-api/src/services/toeic.service.js:99,509` |
| 6 | TB | Dictation chấm theo từ, không theo ký tự: sai một chữ cái là sai cả từ; dấu gạch nối không chuẩn hóa (`well-known` ≠ `well known` → 2 lỗi); token chỉ gồm `-` trong transcript bị tính là từ thiếu; `I'd` ≠ `I would`; câu ≤ 6 từ sai 1 từ là trượt (83%). Ngược lại dấu nháy bị xóa nên `manager's` = `managers`. | `memofit-api/src/services/toeic.service.js:14-18,28-31,70-78` (đã chạy thử bản trích của hàm) |
| 7 | Thấp | Câu `DICTATION` thiếu cả `transcript` lẫn `correct_answer` + `answer = ""` → `distance 0`, `accuracyPercent 100`, chấm đúng. Validator cho phép chuỗi rỗng và không giới hạn độ dài `answer` (DP O(m·n), `detail.userAnswer` lưu nguyên văn khi sai). | `memofit-api/src/services/toeic.service.js:518,69-71`; `memofit-api/src/validators/toeic.validators.js:17` |
| 8 | Thấp | Phân loại lỗi: `LISTEN_SELECT`/`GAP_FILL_AUDIO` sai ghi `errorCategory = 'GRAMMAR'`; `errorPattern` Dictation nhúng từ sót nên mỗi lần sai khác nhau tạo dòng mới; trượt chỉ vì từ thừa thì pattern là "sót từ ()". | `memofit-api/src/services/toeic.service.js:578-590` |
| 9 | Thấp | `LISTEN_SELECT` không có nhánh chấm riêng; so khớp cả chuỗi option (kể cả tiền tố "A. ") nên dữ liệu phải ghi `correct_answer` giống hệt option. | `memofit-api/src/services/toeic.service.js:557-561`; `memofit-api/prisma/seed_toeic_4skills.js:362-368` |
| 10 | Thấp | Part 1/2 in các lựa chọn thành chữ trên màn hình (đề TOEIC thật chỉ phát audio lựa chọn); TTS Part 1 đọc câu mô tả gần trùng đáp án A → bài nghe trở thành bài đọc. | `memofit-web/src/features/listening/ListeningView.tsx:75-82,302-319`; `memofit-api/prisma/seed_toeic_4skills.js:359,363` |
| 11 | Thấp | GET không phân trang (`findMany` không `take`); validate lưu query đã parse vào `req.validatedQuery` nhưng controller dùng `req.query` thô. | `memofit-api/src/services/toeic.service.js:472-486`; `memofit-api/src/middleware/validate.js:21`; `memofit-api/src/controllers/toeic.controller.js:102` |
| 12 | Thấp | Lệch tài liệu kiến trúc: mô tả trạng thái diff là `match/missing/extra`, code dùng `correct/wrong/missing/extra`. | `docs/architecture/toeic-4skills-system-architecture.md:89`; `memofit-api/src/services/toeic.service.js:52-63` |
| 13 | Thấp | Câu chữ UI: toast sai luôn nhắc "phần chữ bị gạch/thiếu" (chỉ đúng với Dictation); thẻ khóa ghi cứng "Part 4"; nút "Kiểm tra đáp án điền từ" không chặn ô trống; `PracticeSubmitResult.correctAnswer` khai báo `string` trong khi cột có thể `null`. | `memofit-web/src/features/listening/ListeningView.tsx:96,187,291-298`; `memofit-web/src/services/toeicService.ts:140`; `memofit-api/prisma/schema.prisma:413` |
| 14 | TB | Admin không nhập được tài nguyên cho câu Listening: form Template của TOEIC Studio gửi `tplTranscript`, `tplImageUrl` nhưng `toeic-studio.html` không có ô nhập nào gắn với hai signal này (luôn rỗng); không có trường `audio_url`; endpoint upload chỉ nhận ảnh. Phát hiện khi đối chiếu BR-ADM-05. | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:79-80,518-519`; `memofit-api/src/middleware/upload.middleware.js:22` |
| 15 | Thấp | Nút tốc độ chỉ truyền vào TTS; thẻ `audio` (khi câu có `audio_url`) không đặt `playbackRate`, nên chuyển sang tệp audio sẽ mất chức năng đổi tốc độ. | `memofit-web/src/features/listening/ListeningView.tsx:81,146,228` |
| 16 | TB | Bài Dictation đạt (≥ 85%) vẫn có thể có từ sai/thiếu nhưng không ghi gì vào Sổ lỗi, vì chỉ ghi khi `isCorrect = false`; trái BR-ADP-01 ("gõ sai từ trong Dictation" phải được thu thập). | `memofit-api/src/services/toeic.service.js:520,577-600` |

## 5. Đối Chiếu Đặc Tả Nghiệp Vụ

Nguồn: `docs/architecture/memofit-business-spec.md` (rà soát 2026-11-27). Cột "Hiện trạng code" phản ánh code chưa commit, chưa chạy kiểm chứng.

### 5.1. Bảng đối chiếu quy tắc

| Mã BR | Yêu cầu (tóm tắt) | Hiện trạng code (Đáp ứng / Một phần / Chưa có / Mâu thuẫn) | Bằng chứng file:line | Việc cần làm để đạt đặc tả |
|---|---|---|---|---|
| BR-LIS-01 | Part 1: 1 hình, phát 4 câu mô tả bằng âm thanh, ẩn chữ lúc nghe, chọn câu khớp tranh | Mâu thuẫn | Có ảnh (`ListeningView.tsx:220-224`) nhưng URL ảnh dự kiến 404 với `VITE_API_URL` hiện tại (`ListeningView.tsx:35`); 4 lựa chọn hiển thị sẵn bằng chữ (`ListeningView.tsx:302-319`); nút phát đọc `transcript` mô tả tranh, không đọc 4 câu lựa chọn (`ListeningView.tsx:75-82`; `seed_toeic_4skills.js:359-368`) | Phát 4 câu lựa chọn từ tệp audio, khi nghe chỉ hiện nhãn A–D, hiện chữ sau khi nộp; sửa `resolveAssetUrl` |
| BR-LIS-02 | Part 2: phát 1 câu hỏi/câu nói và 3 câu phản hồi, chọn câu đáp tự nhiên nhất | Một phần | Có cấu trúc 1 câu hỏi + 3 lựa chọn (`seed_toeic_4skills.js:374-394`); chỉ câu hỏi được đọc (`ListeningView.tsx:76-80`), 3 phản hồi chỉ hiển thị bằng chữ, không phát (`ListeningView.tsx:302-319`) | Phát cả câu hỏi và 3 phản hồi; ẩn chữ phản hồi khi nghe |
| BR-LIS-03 | Part 3/4: phát hội thoại/bài nói kèm 3 câu trắc nghiệm liên tiếp | Chưa có | PART_3 là `DICTATION`, PART_4 là `GAP_FILL_AUDIO` (`seed_toeic_4skills.js:395-430`); mỗi thẻ là 1 câu độc lập, `ListeningView` không render `passage` (`ListeningView.tsx:168-395`); API trả danh sách phẳng (`toeic.service.js:472-491`) | Nhóm 1 audio + 3 câu hỏi (ví dụ `reading_passages.audio_url` + `questions.passage_id`), API trả theo nhóm, web hiển thị 3 câu dưới một trình phát |
| BR-LIS-04 | Transcript song ngữ chỉ mở sau khi nộp, bôi đậm từ khóa dẫn tới đáp án | Mâu thuẫn | GET gửi `transcript` trước khi nộp (`toeic.service.js:115-119`), TTS cần nó ở client (`ListeningView.tsx:75-82`); sau khi nộp chỉ hiện transcript tiếng Anh, không bản dịch, không bôi đậm (`ListeningView.tsx:382-387`); schema không có trường bản dịch/từ khóa (`schema.prisma:403-406`) | Chỉ trả transcript trong response nộp bài; thêm bản dịch tiếng Việt và từ khóa dẫn chứng; web bôi đậm |
| BR-LIS-05 | Dictation/Gap-fill: nghe từng câu rời trong đoạn, gõ từ còn thiếu, bôi đỏ từ thiếu/sai chính tả | Một phần | Dictation chép cả một câu đơn, không gắn với đoạn (`seed_toeic_4skills.js:395-410`); diff theo từ: `wrong` tô đỏ, `missing` tô màu accent (`ListeningView.tsx:350-377`); Gap-fill chỉ trả đúng/sai cả bài, không chỉ ô sai (`toeic.service.js:534-550`; `ListeningView.tsx:321-391`) | Tách đoạn Part 3/4 thành câu (audio từng câu hoặc mốc thời gian), chép từng câu; trả kết quả từng ô Gap-fill; bôi đỏ cả từ thiếu |
| BR-LIS-06 | Tốc độ phát 0.8×, 1.0×, 1.2× | Mâu thuẫn | Nút tốc độ `[0.85, 1, 1.15]` (`ListeningView.tsx:146`); tốc độ chỉ truyền vào TTS (`ListeningView.tsx:81`), thẻ `audio` không đặt `playbackRate` (`ListeningView.tsx:228`) | Đổi thành 0.8/1.0/1.2, áp dụng cho cả tệp audio |
| BR-GRD-01 | Chấm trắc nghiệm Listening và bài điền từ bằng quy tắc xác định, không AI; Dictation so khớp chuỗi đã chuẩn hóa hoa/thường và dấu câu | Đáp ứng | `submitPracticeExercise` không gọi AI; chấm bằng `normalizeSentence`, `normalizeToken`, `computeDictationDiff` (`toeic.service.js:14-82,515-561`) | Giữ nguyên; chốt ngưỡng "đạt" của Dictation (code ≥ 85%, đặc tả không quy định — mục 5.3) |
| BR-PAY-03 | Free: một số bộ đề mẫu Part 1, 2 (5); Pro: đủ Part kèm Dictation & Highlight | Một phần | Khóa tại API theo cờ `access_tier` từng câu (`toeic.service.js:98-113,509`); không có khái niệm "bộ đề" hay quy tắc theo Part; seed để PART_3 Dictation là FREE (`seed_toeic_4skills.js:396,408`); chưa có Highlight | Áp quy tắc theo Part/bộ đề tại API (Free chỉ bộ mẫu Part 1, 2), sửa seed; chốt OQ-07 |
| BR-ADP-01 (Listening) | Sai câu Listening hoặc gõ sai từ trong Dictation → tự ghi Sổ lỗi, nhãn Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu | Một phần | Câu sai được ghi `user_error_logs` (`toeic.service.js:576-600`); Dictation chỉ ghi khi < 85% nên từ sai trong bài "đạt" bị bỏ (`toeic.service.js:520,577`); nhãn là `DICTATION`/`GRAMMAR` (`toeic.service.js:588`) | Ghi từng từ sai/thiếu kể cả khi đạt; dùng 3 nhãn của đặc tả (phối hợp FEAT-TOEIC-009) |
| BR-ADM-05 | Admin quản lý ảnh (Listening Part 1) và tệp âm thanh gốc/tổng hợp (Listening) | Một phần | API nhận chuỗi `image_url`, `audio_url`, `transcript` khi tạo/sửa câu (`content.validators.js:149-156`); upload chỉ nhận ảnh (`upload.middleware.js:22`); form Template không có ô ảnh/transcript/audio (`toeic-studio.ts:79-80,518-519`); web dùng TTS trình duyệt khi thiếu `audio_url` (`ListeningView.tsx:227-244`) | Cho upload tệp audio, thêm ô ảnh/audio/transcript vào form admin; (tùy chốt) sinh tệp TTS tổng hợp ở server khi biên tập |
| BR-LIM-03 | Trạng thái chờ rõ ràng, chống bấm nộp lặp để không trừ oan hạn mức AI | Đáp ứng (phần áp dụng được) | Listening không gọi AI, không trừ hạn mức; nút khóa và hiện loading khi đang gửi (`ListeningView.tsx:254-262,291-298,309`) | Giữ; cân nhắc khóa nộp lại sau khi có kết quả (Rủi ro #4) |

Tổng: 11 quy tắc — Đáp ứng 2, Một phần 5, Chưa có 1, Mâu thuẫn 3.

### 5.2. Việc cần làm theo đặc tả (xếp theo ưu tiên)
1. **[Admin + API + DB]** Âm thanh Listening là tệp do Admin quản lý (BR-ADM-05): upload nhận tệp audio, thêm ô ảnh/audio/transcript vào form Template (sửa signal không có ô nhập), nạp `audio_url` cho dữ liệu seed. Điều kiện tiên quyết cho việc 2 và 4.
2. **[API + Web]** Không gửi `transcript`/`metadata.answers` trước khi nộp; web phát `audio_url` thay TTS trình duyệt; transcript chỉ trả trong response nộp bài (BR-LIS-04, Rủi ro #1).
3. **[Web]** Sửa `resolveAssetUrl` để ảnh Part 1 tải được (BR-LIS-01, Rủi ro #3) — việc nhỏ, làm ngay.
4. **[DB + API + Web]** Cấu trúc Part theo đặc tả: Part 1 phát 4 câu mô tả, Part 2 phát câu hỏi + 3 phản hồi, ẩn chữ khi nghe; Part 3/4 nhóm 1 audio + 3 câu trắc nghiệm, API và web theo nhóm (BR-LIS-01, BR-LIS-02, BR-LIS-03).
5. **[API + DB]** Phân quyền theo Part/bộ đề tại API: Free chỉ bộ mẫu Part 1, 2; Part 3/4, Dictation đầy đủ và Highlight cho Pro theo kết quả OQ-07; sửa seed PART_3 đang FREE (BR-PAY-03).
6. **[API]** Sổ lỗi: ghi từng từ sai/thiếu của Dictation kể cả khi bài đạt, gắn 3 nhãn của đặc tả (BR-ADP-01, Rủi ro #16, phối hợp FEAT-TOEIC-009).
7. **[DB + API + Web]** Dictation/Gap-fill theo từng câu rời của đoạn Part 3/4, kết quả Gap-fill theo từng ô, bôi đỏ cả từ thiếu (BR-LIS-05).
8. **[DB + API + Web]** Transcript song ngữ: thêm bản dịch tiếng Việt và từ khóa dẫn chứng, trả sau khi nộp, web bôi đậm (BR-LIS-04).
9. **[Web]** Tốc độ 0.8×/1.0×/1.2× áp dụng cho cả thẻ `audio` (BR-LIS-06, Rủi ro #15) — việc nhỏ.
10. **[Web]** Giữ khóa nút khi đang gửi; cân nhắc khóa nộp lại sau khi có kết quả (BR-LIM-03).

### 5.3. Điểm chờ chốt
- **OQ-07**: Free có Transcript/Dictation/Highlight không và bao nhiêu bộ. Code chưa có khái niệm bộ đề, Dictation (PART_3) đang FREE, chưa có Highlight.
- **Đề xuất bổ sung Phụ lục B (chưa có mã)**:
  - (a) Ngưỡng đạt Dictation: code dùng ≥ 85% theo từ, đặc tả chỉ nói so khớp chuỗi đã chuẩn hóa và bôi đỏ từ sai. Đề xuất: chấm và ghi Sổ lỗi theo từng từ; "đạt" chỉ để hiển thị; ngưỡng (nếu giữ) lưu trong `system_configurations`.
  - (b) Nguồn âm thanh Listening: BR-ADM-05 nói tệp gốc/tổng hợp do Admin quản lý nhưng không nói có cho TTS trình duyệt làm dự phòng không. Đề xuất: không dùng TTS trình duyệt cho Listening (buộc gửi transcript trước khi nộp, trái BR-LIS-04); "tổng hợp" = tệp TTS sinh ở server lúc biên tập, lưu thành `audio_url`.
  - (c) Vị trí Dictation: BR-LIS-05 nói "nghe từng câu rời trong đoạn" nhưng code đặt Dictation thành câu PART_3 độc lập. Đề xuất: Dictation là chế độ luyện thêm trên audio của nhóm Part 3/4 sau khi làm 3 câu trắc nghiệm, mỗi câu transcript có mốc thời gian.

## 6. Ràng Buộc Kỹ Thuật
- Zero-Comment Policy trong code; camelCase / PascalCase / kebab-case cho API.
- Không tự thêm layout, component, modal, helperText ngoài yêu cầu.
- Triển khai/sửa qua `/execute FEAT-TOEIC-005` hoặc `/fix-bug`.

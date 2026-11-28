---
id: features-toeic-feat-toeic-009-vong-lap-thich-ung-theo-loi-sai-error-driven-adaptive-loop-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-009", "toeic", "vong", "lap", "thich", "ung", "theo", "loi", "sai", "error", "driven", "adaptive"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-009 - Vòng lặp thích ứng theo lỗi sai (Error-Driven Adaptive Loop)

- **Mã tính năng**: FEAT-TOEIC-009
- **Mục tiêu tính năng**: Ghi nhận lỗi sai của học viên (bài luyện Foundation/Listening/Reading, bài nói Speaking, bài viết Writing, gia sư AI) vào bảng `user_error_logs`, gộp lỗi lặp lại bằng `occurrence_count`, rồi tổng hợp cùng từ vựng SM-2 chưa vững thành tab **Mục tiêu & Lỗi sai** (`AdaptiveView`) gồm Daily Mix, nhật ký lỗi tồn đọng và nút gọi Gemini sinh bài sửa lỗi cá nhân hóa. Giá trị: học viên luyện lại đúng điểm yếu thay vì học lan man. Tính năng chưa có phần quản trị trên admin.
- **Trạng thái**: Unverified (code đã viết, chưa commit, chưa chạy kiểm chứng)
- **Phạm vi phụ trách**: Full-stack — memofit-api (schema/migration, service, controller, route, validator, AI) + memofit-web (AdaptiveView, toeicService, gameStore, điều hướng). Không có phần memofit-admin.
- **Kế hoạch tổng**: FEAT-TOEIC-001 (xác minh và chốt bản tái cấu trúc)
- **Thay thế tài liệu cũ**: Không

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADP-01, BR-ADP-02, BR-ADP-03, BR-ONB-02, BR-ONB-03, BR-ONB-04, BR-PAY-07, BR-LIM-02, BR-LIM-03, BR-FND-02
> - Chênh lệch với đặc tả: (1) lỗi được đóng bằng nút tự bấm "Đã nắm vững" thay vì tự khắc phục sau N lần đúng liên tiếp ở các phiên khác nhau (BR-ADP-03); (2) tài khoản Free gọi được AI sinh bài sửa lỗi bằng credit chung, bài AI không có nhãn "Bài tập luyện nhanh tạo bởi AI" và nút báo lỗi (BR-PAY-07, BR-LIM-02); (3) Daily Mix là 4 thẻ cố định thay vì 3 nhiệm vụ theo dữ liệu học viên, chưa có Bản đồ điểm yếu, Dashboard theo mảng và bộ 3 nhãn lỗi (BR-ONB-02/03/04, BR-ADP-01).
> - Sai lệch với code: rủi ro Cao #1 — `GET /adaptive/drills` lộ nội dung PRO và đáp án (`transcript`, `metadata`) cho Free (`errorAdaptive.service.js:201-228`); rủi ro Cao #2 — trừ credit trước khi gọi AI, không hoàn khi 503 hoặc 0 câu (`toeic.service.js:971-988`, `ai.service.js:503-509`).
> - Điểm chờ chốt: OQ-03, OQ-04, OQ-09 (liên quan: OQ-01, OQ-02, OQ-06; 6 đề xuất mới ở mục 5.3)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: [ Model: Gemini Pro ] | [ Thinking: High ]
- **Lý do**: Khoảng 20 file trên 2 repo + e2e; phần còn lại đụng trừ AI credit (không hoàn credit khi AI lỗi, race khi trừ), lộ nội dung PRO và đáp án qua `GET /adaptive/drills`, 4 nơi ghi lỗi dùng khóa gộp yếu, và vòng lặp chưa khép kín (bài drill không được chấm/ghi lại phía server) — cần quyết định thiết kế chứ không chỉ sửa cục bộ.
- **Hành động đề xuất cho bạn**: Chuyển sang Gemini Pro + Thinking High trước khi gõ `/execute FEAT-TOEIC-009`.

---

## 1. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · Schema | `memofit-api/prisma/schema.prisma` | Modified | Thêm `model user_error_logs` (dòng 643-664) và quan hệ ngược ở `users` (129), `vocabularies` (360), `questions` (422) |
| API · Migration | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql` | Created | Migration dùng chung TOEIC 4 kỹ năng. Phần của tính năng: `CREATE TABLE user_error_logs` (110-128), index `(user_id, resolved, skill)` (137), 3 khóa ngoại (161-167); cột `users.ai_credits_remaining` / `ai_credits_reset_at` (55-56) dùng khi trừ credit |
| API · Seed | `memofit-api/prisma/seed_toeic_4skills.js` | Created | Seed 4 tiến độ SM-2 `warning` đã đến hạn (240-258) và 2 lỗi mẫu chưa khắc phục (696-724) cho `learner@memofit.vn` |
| API · Seed | `memofit-api/prisma/seed_master.js` | Modified | Gọi `seedToeicFourSkills` (dòng 3, 1412) |
| API · Service | `memofit-api/src/services/errorAdaptive.service.js` | Created | `logUserError`, `getAdaptiveOverview` (Daily Mix), `getAdaptiveDrillQuestions`, `resolveErrorLog` |
| API · Service | `memofit-api/src/services/toeic.service.js` | Created | `generateAdaptiveDrill` (969-996); ghi lỗi khi nộp bài luyện sai (577-601) và khi chấm Speaking (834-847) |
| API · Service | `memofit-api/src/services/ai.service.js` | Modified | Thêm `generateAdaptivePractice` (472-511); `evaluateSpeaking` trả `errorPatterns` (459-461); `analyzeGrammarError` trả `error_pattern` (283-289) |
| API · Service | `memofit-api/src/services/subscriptionGuard.service.js` | Created | `consumeAiCredit` (106-134) dùng cho generate-drill |
| API · Service | `memofit-api/src/services/writing.service.js` | Created | Ghi tối đa 2 lỗi từ `corrections` khi chấm bài viết (423-437) |
| API · Controller | `memofit-api/src/controllers/toeic.controller.js` | Created | 4 handler adaptive (181-215) |
| API · Controller | `memofit-api/src/controllers/ai.controller.js` | Modified | `analyzeError` ghi lỗi theo `error_pattern` do AI trả (164-178) |
| API · Route | `memofit-api/src/routes/toeic.route.js` | Created | 4 route `/adaptive/*` (107-118) sau `router.use(auth)` (24) |
| API · Validator | `memofit-api/src/validators/toeic.validators.js` | Created | `idParamSchema` (3-5), `generateAdaptiveDrillSchema` (99-101) |
| API · Swagger | `memofit-api/src/docs/toeic.js` | Created | Mô tả 4 endpoint adaptive (235-279) |
| Web · View | `memofit-web/src/features/adaptive/AdaptiveView.tsx` | Created | Tab "Mục tiêu & Lỗi sai": Daily Mix, nhật ký lỗi, từ yếu SM-2, drill AI chấm tại client |
| Web · Service | `memofit-web/src/services/toeicService.ts` | Created | Type `AdaptiveOverview` (201-235), `AdaptiveGeneratedQuestion` (237-245); `getAdaptiveOverview`, `generateAdaptiveDrill`, `resolveErrorLog` (316-341) |
| Web · Store | `memofit-web/src/stores/gameStore.ts` | Modified | `ActiveTab` thêm `adaptive` (11); `aiCreditsRemaining` / `setAiCreditsRemaining` (30, 37, 70) |
| Web · Shell | `memofit-web/src/App.tsx` | Modified | Render `AdaptiveView` khi `activeTab === 'adaptive'` (14, 124) |
| Web · Nav | `memofit-web/src/components/layout/navItems.ts` | Modified | Mục điều hướng `adaptive` "Mục tiêu & Lỗi sai" (29) |
| E2E | `e2e/specs/02-curriculum-learning-loop.spec.ts` | Modified | Kiểm tra lỗi Dictation được ghi vào `user_error_logs` và hiển thị "Nhật ký lỗi sai gần đây (1)" (98-113) |

Phụ thuộc không đổi (không thuộc File Matrix): `memofit-api/src/services/sm2.service.js` (`calculateSM2`, `getMasteredIntervalDays`, `getMaxIntervalDays`), `memofit-api/src/routes/ai.route.js` (route `POST /ai/analyze-error` có sẵn).

## 2. Chi Tiết API

Router được mount 2 lần: `/api/v1/toeic` và `/api/toeic` (`memofit-api/src/app.js:87-91`). Envelope thành công: `{ success: true, data, message?, timestamp }`; lỗi: `{ success: false, error: { code, message, details? }, timestamp }` (`utils/apiResponse.js:11-40`). Cả 4 endpoint chỉ có `auth` (`toeic.route.js:24`), không có `requireRole` → mọi tài khoản đăng nhập hợp lệ (USER, PRO_USER, ADMIN, SUPER_ADMIN, MODERATOR) đều gọi được.

### 2.1. `GET /api/v1/toeic/adaptive/overview`
- **Quyền**: `auth`.
- **Request**: không có params/query/body.
- **Response 200**: `data = { unresolvedErrorCount, dueSrsCount, errorLogs[], weakVocabularies[], dailyMix[] }`
  - `errorLogs`: tối đa 12 bản ghi `user_error_logs` chưa khắc phục của user, đủ mọi cột + `vocabulary { id, word, pos, ipa, meaning }` + `question { id, question_text, grammar_point, toeic_part, skill }`, sắp xếp `occurrence_count desc, last_occurred_at desc`.
  - `unresolvedErrorCount`: bằng `errorLogs.length` (tối đa 12, không phải tổng thật).
  - `weakVocabularies`: tối đa 10 phần tử `{ progressId, status, easeFactor, vocabulary { id, word, pos, ipa, meaning, example_sentence } }`.
  - `dueSrsCount`: số `user_vocabulary_progress` có `next_review_date <= now` hoặc `null`.
  - `dailyMix`: tối đa 4 thẻ `{ tab, label, title, subtitle, targetId, accessTier }`.
- **Tác dụng phụ**: chỉ đọc (7 truy vấn song song), không trừ credit.

### 2.2. `GET /api/v1/toeic/adaptive/drills`
- **Quyền**: `auth`. Không kiểm tra `access_tier`.
- **Request**: không có.
- **Response 200**: `data = { targetedPatterns: [{ id, skill, toeicPart, errorCategory, errorPattern, occurrenceCount }] (≤ 6), questions: [...] (≤ 8) }`; mỗi `question` là toàn bộ cột `questions` trừ `correct_answer`, `wrong_answers`, `explanation`, kèm `passage { id, title, content, level }` và `vocabularies { id, word, meaning, ipa, pos }`.
- **Tác dụng phụ**: chỉ đọc. Không có nơi gọi trong memofit-web / memofit-admin / e2e.

### 2.3. `POST /api/v1/toeic/adaptive/generate-drill`
- **Quyền**: `auth` + `consumeAiCredit` trong service (FREE trừ 1 lượt; PRO_USER, staff hoặc có `user_subscriptions` ACTIVE còn hạn thì không giới hạn).
- **Request body** (`generateAdaptiveDrillSchema`): `{ count?: number }` — `z.coerce.number().int().min(1).max(8)`, mặc định 4. Body phải là object JSON; gửi request không body → 400 (xem rủi ro #13).
- **Response 200**: `data = { items: [{ skill, toeic_part, grammar_point, question_text, options[], correct_answer, explanation }], targetedErrors: [{ skill, toeicPart, errorPattern }] (≤ 4), targetedVocabularies: string[] (≤ 6), aiCreditsRemaining: number hoặc null }`.
- **Lỗi**: 400 `VALIDATION_ERROR`; 403 `AI_CREDITS_EXHAUSTED` (hết lượt, chưa gọi AI); 503 `AI_UNAVAILABLE` (thiếu `GEMINI_API_KEY`, Gemini lỗi hoặc JSON hỏng — credit đã bị trừ).
- **Tác dụng phụ**: trừ 1 credit (FREE) **trước** khi gọi AI, 1 lượt cho mọi `count` 1-8; không lưu câu hỏi AI vào DB; không ghi error log.

### 2.4. `PATCH /api/v1/toeic/adaptive/errors/:id/resolve`
- **Quyền**: `auth` + kiểm tra sở hữu trong service (`findFirst { id, user_id }`).
- **Request**: `params.id` theo `idParamSchema` (`z.coerce.number().int().positive()`).
- **Response 200**: `data` = bản ghi `user_error_logs` sau cập nhật (`resolved: true`), `message: 'Đã đánh dấu khắc phục lỗi sai'`. 404 `NOT_FOUND` "Không tìm thấy bản ghi lỗi sai" nếu id không tồn tại hoặc thuộc user khác; 400 nếu id không hợp lệ.
- **Tác dụng phụ**: đặt `resolved = true`; gọi lại trên bản ghi đã resolve vẫn 200; không có API mở lại.

### 2.5. Các API ghi lỗi gián tiếp (thuộc tính năng khác, gọi `logUserError`)

| Endpoint | Điều kiện ghi | `error_pattern` | skill / category / source_type | Trừ credit |
|---|---|---|---|---|
| `POST /api/v1/toeic/practice/:id/submit` | `isCorrect === false` | DICTATION: `Nghe chép chính tả: sót từ (<tối đa 3 từ>)`; dạng khác: `grammar_point`, nếu trống thì `Sai dạng bài <toeic_part hoặc question_type>` | `question.skill` (mặc định READING) / `DICTATION` hoặc `GRAMMAR` / `DICTATION` hoặc `QUIZ` | Không |
| `POST /api/v1/toeic/speaking-submissions` | Mỗi chuỗi trong `evaluation.errorPatterns` của AI | Chuỗi AI | `SPEAKING` / `PRONUNCIATION` / `SPEAKING`, `source_id` = id bài nói | Có, trước khi gọi AI (`toeic.service.js:787`) |
| `POST /api/v1/writing-submissions` (mode `EVALUATE`, mặc định) | 2 phần tử đầu của `corrections` | `corr.reason`, nếu trống thì `Sửa câu viết: <original>` | `WRITING` / `VOCABULARY` nếu `type = vocabulary`, còn lại `GRAMMAR` / `WRITING` | Có, trước khi gọi AI (`writing.service.js:374`) |
| `POST /api/v1/ai/analyze-error` | AI trả `error_pattern` khác rỗng | `error_pattern` của AI | `question.skill` (mặc định READING) / `GRAMMAR` / `QUIZ` | Không (`ai.route.js:11` chỉ có `auth` + validate) |

Không ghi lỗi: `POST /api/v1/writing-submissions/:id/evaluate`, nộp bài thi (exams), ôn SRS (`quiz_results`, `user_vocabulary_progress`).

## 3. Phương Án & Từng Bước Thực Hiện

### 3.1. Tầng Dữ Liệu (as-built + việc còn lại)
**As-built**
- Bảng `user_error_logs` (15 cột): `skill`, `toeic_part`, `error_category`, `error_pattern` (VarChar 255), `source_type`, `source_id`, `question_id`, `vocabulary_id`, `detail` (JSONB), `resolved` (mặc định false), `occurrence_count` (mặc định 1), `last_occurred_at`, `created_at`. FK `user_id` → `users` CASCADE; `question_id`, `vocabulary_id` → SET NULL.
- Chỉ có index thường `(user_id, resolved, skill)`; không có unique cho khóa gộp → việc gộp dựa hoàn toàn vào `findFirst` trong code.
- Nguồn "từ hay quên" là bảng có sẵn `user_vocabulary_progress` (enum `status_type`: learning, mastered, warning, expired; mặc định `learning`).
- Seed demo: 2 lỗi chưa khắc phục + 4 từ `warning` đã đến hạn cho `learner@memofit.vn`. Nộp bài luyện cần 2 khóa cấu hình `SM2_MASTERED_INTERVAL_DAYS`, `SRS_MAX_INTERVAL_DAYS` (`seed_master.js:30-31`).

**Việc còn lại**
1. Xác minh migration `20261126140834` đã áp dụng trên DB dev (bảng, index, FK) — chưa làm trong đợt tài liệu hóa vì không được chạm DB.
2. Quyết định lại khóa gộp: tách mã lỗi chuẩn hóa khỏi văn bản AI, chuẩn hóa chữ thường, và cân nhắc unique index một phần `(user_id, skill, error_pattern) WHERE resolved = false` để chặn trùng khi ghi đồng thời.
3. Nếu khép vòng lặp: cần nơi lưu bài drill/kết quả làm bài (bảng mới hoặc tái dùng bảng sẵn có) — cần quyết định thiết kế trước khi code.

### 3.2. Tầng Logic Nghiệp Vụ (as-built + việc còn lại)
**As-built**
- `logUserError` (`errorAdaptive.service.js:4-65`): bỏ qua nếu thiếu `userId` hoặc pattern rỗng; tìm bản ghi chưa resolve theo `(user_id, skill, error_pattern)`; có thì `occurrence_count + 1`, cập nhật `last_occurred_at`, ghi đè `toeic_part` / `question_id` / `vocabulary_id` / `detail` nếu có giá trị; chưa có thì tạo mới. Nhận `client` để chạy trong transaction của nơi gọi.
- `getAdaptiveOverview` (67-180): 12 lỗi, 10 từ yếu, đếm SRS đến hạn, 4 mẫu Daily Mix (lấy bản ghi `id` nhỏ nhất của từng nguồn).
- `getAdaptiveDrillQuestions` (182-230): lấy 6 lỗi + 10 từ `warning/learning`, trả 8 câu mới nhất khớp `id` câu sai, `vocabulary_id` từ yếu hoặc cùng `skill`.
- `generateAdaptiveDrill` (`toeic.service.js:969-996`): `consumeAiCredit` → `getAdaptiveOverview` → `generateAdaptivePractice` (4 lỗi + 6 từ yếu) → trả `items` (không lưu).
- `resolveErrorLog` (232-245): kiểm tra sở hữu rồi đặt `resolved = true`; đây là nơi duy nhất trong code đóng một lỗi.

**Việc còn lại** (qua `/fix-bug logic FEAT-TOEIC-009` hoặc `/execute`)
1. `GET /adaptive/drills`: áp dụng kiểm tra `access_tier` theo `isPro` và loại `transcript`, `metadata` khỏi câu trả về; bỏ hoặc hạ ưu tiên điều kiện `skill in errorSkills`; hoặc gỡ endpoint nếu không dùng.
2. `generateAdaptiveDrill`: chỉ trừ credit khi AI trả ít nhất 1 item hợp lệ (hoặc hoàn credit khi lỗi); không gọi AI khi chưa có lỗi/từ yếu thay vì dùng prompt hardcode.
3. `consumeAiCredit`: trừ nguyên tử có điều kiện (ví dụ `updateMany` với `ai_credits_remaining > 0`) — dùng chung với Speaking/Writing.
4. `generateAdaptivePractice`: kiểm tra `correct_answer ∈ options`, đủ số lựa chọn và các trường bắt buộc; prompt bám đúng kỹ năng của lỗi.
5. Khóa gộp: pattern Dictation không nhúng từ cụ thể (đưa vào `detail`); tránh ghi trùng từ `analyze-error` cho câu đã được practice submit ghi.
6. `unresolvedErrorCount` dùng `count()` riêng; thống nhất tiêu chí "từ hay quên" giữa overview và drills.
7. Daily Mix: chọn theo lỗi/kỹ năng yếu và lọc theo quyền PRO của học viên.
8. Khép vòng lặp: API nộp kết quả drill, cập nhật `occurrence_count` / tự resolve theo quy tắc được duyệt.

### 3.3. Tầng Giao Diện (as-built + việc còn lại)
**As-built**
- `AdaptiveView.tsx`: tải overview khi mount; khối Daily Mix (nút "Vào luyện ngay" chỉ gọi `setActiveTab(mix.tab)`); nút "AI Sinh bài sửa lỗi sai" gọi `generateAdaptiveDrill(4)`, cập nhật `aiCreditsRemaining` trong store; câu drill chấm tại client (`chosen === correct_answer`) và hiện đáp án + giải thích ngay khi chọn; nhật ký lỗi với nút "Đã nắm vững" (resolve, xóa khỏi danh sách, trừ bộ đếm cục bộ); danh sách từ yếu + nút "Ôn tập ngay ở SM-2" (`setActiveTab('srs')`).
- Điều hướng: `navItems.ts:29` (nhóm `progress`), `App.tsx:124`.
- Type check web (`tsc -p tsconfig.app.json --noEmit`, chạy ngày 2026-11-27): 0 lỗi.

**Việc còn lại** (tuân thủ Strict UI Guardrails — chỉ sửa hành vi, không thêm component/layout khi chưa có yêu cầu)
1. Làm mới credit trong store khi generate-drill lỗi sau khi đã trừ (ví dụ gọi `refreshAccessContext`).
2. Chặn bấm "Đã nắm vững" nhiều lần khi request đang chạy.
3. Xử lý trường hợp `items` rỗng (hiện đang toast "Đã tạo 0 câu...").
4. Hành vi sau khi có API nộp kết quả drill (mục 3.2 bước 8) — cần yêu cầu UI trực tiếp.

### 3.4. Các bước xác minh để chuyển trạng thái sang Verified
1. Schema: `cd memofit-api && npx prisma validate && npx prisma migrate status` → migration `20261126140834_add_toeic_4skills_and_adaptive` đã áp dụng; `\d user_error_logs` trong psql → đủ 15 cột, index `user_error_logs_user_id_resolved_skill_idx`, 3 FK.
2. Seed (chỉ DB dev): `MEMOFIT_ALLOW_RESEED=1 ./memofit seed` → `SELECT e.error_pattern, e.occurrence_count FROM user_error_logs e JOIN users u ON u.id = e.user_id WHERE u.email = 'learner@memofit.vn' AND NOT e.resolved;` trả 2 dòng.
3. Chạy stack `./memofit run`; lấy token: `TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login -H 'Content-Type: application/json' -d '{"email":"learner@memofit.vn","password":"Learner@123456"}' | jq -r .data.accessToken)`.
4. Overview: `curl -s http://localhost:3000/api/v1/toeic/adaptive/overview -H "Authorization: Bearer $TOKEN" | jq '.data | {unresolvedErrorCount, dueSrsCount, n: (.errorLogs | length), mix: [.dailyMix[].tab]}'` → 200, lỗi sắp xếp đúng, `dueSrsCount >= 4`; lặp lại với `prolearner@memofit.vn` để so Daily Mix (rủi ro #9).
5. Ghi lỗi: nộp sai 2 lần cùng một câu READING có `grammar_point` qua `POST /api/v1/toeic/practice/<id>/submit` với body `{"answer":"<sai>"}` → 1 bản ghi `occurrence_count = 2`; nộp sai Dictation 2 lần với từ sót khác nhau → đếm bản ghi (rủi ro #5); trên web mở gia sư AI cho câu sai → đếm bản ghi tăng thêm (rủi ro #6).
6. Resolve: `curl -s -X PATCH http://localhost:3000/api/v1/toeic/adaptive/errors/<id>/resolve -H "Authorization: Bearer $TOKEN"` → 200 `resolved: true`; id của user khác → 404 `NOT_FOUND`; id `abc` → 400.
7. Generate drill (FREE): ghi lại `users.ai_credits_remaining`, gọi `curl -s -X POST http://localhost:3000/api/v1/toeic/adaptive/generate-drill -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"count":4}'` → 200, `aiCreditsRemaining` giảm 1, `SELECT count(*) FROM questions` không đổi; kiểm tra từng item có `correct_answer` nằm trong `options`.
8. Nhánh lỗi credit/AI: khởi động API không có `GEMINI_API_KEY` rồi lặp bước 7 → 503 `AI_UNAVAILABLE`, xác nhận credit vẫn bị trừ (rủi ro #2); đặt `ai_credits_remaining = 0, ai_credits_reset_at = now()` cho learner trên DB dev → 403 `AI_CREDITS_EXHAUSTED`; token `prolearner@memofit.vn` → `aiCreditsRemaining: null`, DB không đổi.
9. Race: còn 1 credit, bắn 3 request song song (`for i in 1 2 3; do curl ... & done; wait`) → kiểm tra `ai_credits_remaining` có âm không (rủi ro #3).
10. Validation: không gửi body → 400; `{"count":9}` → 400; `{"count":"3"}` → 200, tối đa 3 item.
11. Bảo mật drills: learner FREE có lỗi LISTENING chưa resolve, DB có câu `access_tier = 'PRO'` → `curl .../adaptive/drills` và kiểm tra `questions[].access_tier`, `transcript`, `metadata` (rủi ro #1).
12. E2E: `./memofit test` hoặc `cd e2e && E2E_WEB_URL=http://localhost:5173 E2E_ADMIN_URL=http://localhost:4200 E2E_API_URL=http://localhost:3000/api E2E_DATABASE_URL='postgresql://postgres@localhost/memofit_db?host=/tmp' npx playwright test specs/02-curriculum-learning-loop.spec.ts` → pass.
13. Web thủ công (http://localhost:5173, learner): tab "Mục tiêu & Lỗi sai" hiện Daily Mix, nhật ký lỗi, từ yếu; "AI Sinh bài sửa lỗi sai" → thẻ câu hỏi + header credit giảm; chọn đáp án → phản hồi đúng/sai; "Đã nắm vững" → mục biến mất; "Ôn tập ngay ở SM-2" → tab SRS.
14. Tĩnh: `cd memofit-web && npx tsc -p tsconfig.app.json --noEmit` → 0 lỗi; sau mỗi lần sửa chạy `python3 .agents/scripts/lint_rules.py --files <các file đã đổi>`.
15. Chỉ khi bước 1-14 đạt và các rủi ro mức Cao đã xử lý mới chuyển trạng thái sang Verified và ghi changelog.

## 4. Rủi Ro & Điểm Cần Xác Minh

| # | Mức | Mô tả | Bằng chứng (file:line) |
|---|---|---|---|
| 1 | Cao | `GET /adaptive/drills` không kiểm tra `access_tier`/`isPro` và chỉ bỏ `correct_answer`, `wrong_answers`, `explanation` → trả nguyên `transcript` (chính là đáp án Dictation), `metadata` (`pairs`/`answers` của COLLOCATION_MATCHING/GAP_FILL_AUDIO) và `passage.content` của câu PRO cho học viên FREE. Endpoint không có nơi dùng. | `errorAdaptive.service.js:201-228`; `toeic.service.js:518, 522, 535` (transcript/metadata là đáp án khi chấm) |
| 2 | Cao | `generateAdaptiveDrill` trừ credit trước khi lấy overview và gọi AI; AI lỗi/thiếu key → 503 nhưng không hoàn credit; AI trả 0 item hợp lệ → 200 `items: []` vẫn mất credit (web vẫn toast "Đã tạo 0 câu..."). | `toeic.service.js:971-988`; `ai.service.js:503-509`; `subscriptionGuard.service.js:106-134` (không có hàm hoàn); `AdaptiveView.tsx:55` |
| 3 | TB | `consumeAiCredit` đọc rồi `decrement` không điều kiện → request song song có thể vượt hạn mức ngày, `ai_credits_remaining` có thể âm (giá trị trả về bị che bởi `Math.max(0, …)`). | `subscriptionGuard.service.js:108-132` |
| 4 | TB | Vòng lặp chưa khép kín: câu AI chỉ trả về (không lưu), `correct_answer` + `explanation` gửi xuống client, chấm `chosen === correct_answer` trên trình duyệt; không có API nộp kết quả drill, không cập nhật SM-2/`occurrence_count`, không tự resolve. Lỗi chỉ đóng khi học viên tự bấm "Đã nắm vững" (không kiểm chứng). Tải lại trang là mất drill. | `toeic.service.js:984-995`; `AdaptiveView.tsx:151-154, 186, 223-225`; `errorAdaptive.service.js:241-244` (nơi duy nhất đặt `resolved: true`) |
| 5 | TB | Khóa gộp = (`user_id`, `skill`, `error_pattern` khớp chính xác, phân biệt hoa thường, `resolved = false`). Pattern từ văn bản AI tự do (analyze-error, `corr.reason`, `errorPatterns` Speaking) và pattern Dictation nhúng từ bị sót → hầu như không gộp, `occurrence_count` mất ý nghĩa; ngược lại pattern chung `Sai dạng bài <part>` gộp nhiều câu khác nhau, `question_id` bị ghi đè bằng câu mới nhất, `error_category`/`source_type` giữ giá trị lần đầu (đã mô phỏng bằng client giả). Học viên chỉ gõ thừa từ → pattern `Nghe chép chính tả: sót từ ()`. Không có unique index → ghi đồng thời có thể tạo bản ghi trùng. | `errorAdaptive.service.js:20, 25-46`; `toeic.service.js:72, 578-581, 841`; `writing.service.js:430`; `ai.controller.js:172`; `migration.sql:137` |
| 6 | TB | Ghi trùng ở Reading: câu sai đã ghi qua practice submit (pattern = `grammar_point`), mỗi lần bấm gia sư SOCRATIC/EXPLAIN lại ghi thêm theo pattern AI. `analyze-error` không trừ AI credit và tin `questionText`/`userAnswer`/`correctAnswer` do client gửi. | `ai.controller.js:153-178`; `ai.route.js:11`; `ReadingView.tsx:74, 99-107, 256-257` |
| 7 | TB | Item AI không được kiểm tra `correct_answer ∈ options`, số lựa chọn, hay `skill`/`toeic_part`/`grammar_point`/`explanation` → web có thể chấm mọi lựa chọn là sai hoặc hiện badge rỗng. | `ai.service.js:503-504`; `AdaptiveView.tsx:153, 158-159` |
| 8 | TB | Prompt dùng giá trị hardcode khi chưa có lỗi/từ yếu (`word families and prepositions`, `schedule, confirm, shipment, agreement`) → vẫn trừ credit cho bộ câu chung chung; prompt luôn yêu cầu Part 5/Cloze (READING) kể cả khi lỗi thuộc LISTENING/SPEAKING/WRITING. | `ai.service.js:480-483` |
| 9 | TB | Daily Mix không cá nhân hóa: mỗi thẻ là bản ghi `id` nhỏ nhất của collection FOUNDATION công khai / câu READING / câu LISTENING / writing prompt → giống nhau cho mọi học viên, không dựa vào lỗi, không lọc `access_tier` (đoạn `question_text` của câu PRO vẫn hiện ở subtitle cho FREE); `targetId` không được web dùng. | `errorAdaptive.service.js:107-126, 138-171`; `AdaptiveView.tsx:135` |
| 10 | TB | "Từ vựng hay quên" lấy mọi bản ghi `status = learning` (trạng thái mặc định của từ đang học bình thường) hoặc `ease_factor < 2.5` → thực chất là "chưa thuộc"; tiêu chí khác `getAdaptiveDrillQuestions` (`status in [warning, learning]`). Text rỗng của web nói "trạng thái cảnh báo". | `errorAdaptive.service.js:90, 191`; `sm2.service.js:53-61`; `AdaptiveView.tsx:239` |
| 11 | Thấp | `unresolvedErrorCount = errorLogs.length` với `take: 12` → tối đa 12; web tự trừ 1 mỗi lần resolve, bấm nhanh 2 lần sẽ trừ 2; khi generate-drill lỗi sau khi đã trừ credit, store không làm mới `aiCreditsRemaining`; `AdaptiveView` không nhận `onOpenPayment` nên hết lượt chỉ hiện toast. | `errorAdaptive.service.js:84, 174`; `AdaptiveView.tsx:56-59, 64-76, 203`; `App.tsx:124` |
| 12 | Thấp | Lỗi Speaking luôn gắn `error_category = PRONUNCIATION` dù AI chấm trên transcript văn bản. | `toeic.service.js:840` |
| 13 | Thấp | `POST /adaptive/generate-drill` không body → 400 (Express 5/body-parser 2.2.2 để `req.body = undefined`, `z.object` từ chối — đã thử `safeParse(undefined)` = false) trong khi Swagger ghi body không bắt buộc. | `middleware/validate.js:25-32`; `docs/toeic.js:257`; `toeic.validators.js:99-101` |
| 14 | Thấp | `idParamSchema` chấp nhận id > 2147483647 (đã thử `99999999999` → hợp lệ); Prisma sẽ lỗi vì cột INT4 và `errorHandler` không map mã này → khả năng 500 (cần xác minh). | `toeic.validators.js:3-5`; `middleware/errorHandler.js:27-57` |
| 15 | Thấp | Lệch tài liệu: map ghi `GET /adaptive/overview & /drills` cùng trả Daily Mix/errorLogs/từ hay quên, thực tế `/drills` trả `{ targetedPatterns, questions }`; kiến trúc ghi lỗi được ghi tại "Foundation, Listening, Reading hoặc Speaking", code ghi cả Writing và gia sư AI, nhưng không ghi ở Exam, ôn SRS và `POST /writing-submissions/:id/evaluate`. | `docs/architecture/project-tabs-and-features-map.md:77`; `docs/architecture/toeic-4skills-system-architecture.md:90`; `writing.service.js:457-540` |
| 16 | Thấp | Tích hợp SM-2 khi nộp bài luyện: luôn đọc 2 cấu hình SM-2 (ném 500 nếu thiếu, kể cả câu không gắn từ vựng) trước khi ghi lỗi; web không gửi `responseTimeMs` (mặc định 0) → mọi câu đúng có quality 5. | `toeic.service.js:563-574`; `sm2.service.js:13-51`; `toeic.validators.js:18`; `FoundationView.tsx:154-157`, `ListeningView.tsx:87-90`, `ReadingView.tsx:74-77` |
| 17 | TB | (Phát hiện khi đối chiếu đặc tả) Luồng luyện TOEIC không lưu lịch sử làm bài, chỉ lưu lần sai đã gộp → không tính được tỷ lệ sai (BR-ONB-04) và chuỗi đúng liên tiếp (BR-ADP-03). Bảng `quiz_results` có `is_correct` nhưng không service TOEIC nào ghi vào. | `toeic.service.js:576-642`; `schema.prisma:554-560` |
| 18 | TB | (Phát hiện khi đối chiếu đặc tả) Dictation chỉ ghi lỗi khi cả câu trượt (độ chính xác < 85%); từ gõ sai trong câu vẫn đạt không vào Sổ lỗi, trái BR-ADP-01. | `toeic.service.js:78, 520, 577` |
| 19 | Thấp | (Phát hiện khi đối chiếu đặc tả) Không có nguồn "Quên" ở Nền tảng: tab SRS dùng 4 mức SM-2 (Học lại / Khó / Tốt / Dễ) và `recordReview` không ghi lỗi (BR-FND-02, BR-ADP-01, OQ-02). | `SrsFlashcardSession.tsx:26-31, 61`; `user_vocabulary_progress.controller.js:61-133` |
| 20 | Thấp | (Phát hiện khi đối chiếu đặc tả) Không lưu hệ kỹ năng (2 hay 4 kỹ năng) của học viên → Daily Mix luôn có thẻ Writing; khi chốt OQ-01 cần bổ sung dữ liệu này. | `errorAdaptive.service.js:122-126, 163-170`; `schema.prisma:221-225` (`track_type` chỉ có ở `learning_paths`) |

## 5. Đối Chiếu Đặc Tả Nghiệp Vụ

Nguồn: `docs/architecture/memofit-business-spec.md` (ban hành 2026-11-27). Đặc tả là nguồn sự thật về nghiệp vụ; cột "Hiện trạng code" phản ánh code chưa commit tại thời điểm rà soát.

### 5.1. Bảng đối chiếu

| Mã BR | Yêu cầu (tóm tắt) | Hiện trạng code (Đáp ứng / Một phần / Chưa có / Mâu thuẫn) | Bằng chứng file:line | Việc cần làm để đạt đặc tả |
|---|---|---|---|---|
| BR-ADP-01 | Tự thu thập vào Sổ lỗi sai khi: sai câu Reading/Listening; gõ sai từ trong Dictation; đánh dấu "Quên" ở Nền tảng; AI phát hiện lỗi ngữ pháp **lặp lại** khi chấm Writing/Speaking. Mỗi lỗi gắn nhãn Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu | **Một phần** — có ghi khi sai câu luyện và khi Dictation trượt cả câu; thiếu nguồn "Quên"; Writing/Speaking ghi ở mọi lần chấm, không xét lặp lại; có thêm nguồn gia sư AI ngoài đặc tả. Riêng nhãn là **mâu thuẫn**: code dùng GRAMMAR / DICTATION / PRONUNCIATION / VOCABULARY, không có "Part yếu" | `toeic.service.js:520, 577-601, 834-847`; `writing.service.js:423-437`; `ai.controller.js:164-178`; `schema.prisma:643-664` | DB: cột nhãn 3 giá trị + khóa gộp chuẩn hóa (vocabulary_id / grammar_point / toeic_part). API: ghi từng từ gõ sai trong Dictation; ghi thẻ "Quên"; Writing/Speaking chỉ ghi nhóm lỗi ngữ pháp lặp lại (1–2 nhóm mỗi lần chấm theo BR-WRT-05), bỏ PRONUNCIATION; chốt có ghi từ gia sư AI hay không |
| BR-ADP-02 | Chế độ "Luyện tập khắc phục điểm yếu" (vào từ Dashboard hoặc từng Tab): lọc bài có nhãn đúng điểm yếu, không ngẫu nhiên; Pro có thể yêu cầu AI sinh bài ngắn xoáy vào lỗi | **Một phần** — chỉ có nút AI sinh bài trong `AdaptiveView` (mở cho cả Free); lọc từ kho đề chỉ có ở `GET /adaptive/drills`, không ai gọi, và lọc theo cả kỹ năng nên ra câu mới nhất; không có lối vào từ các Tab | `errorAdaptive.service.js:201-217`; `toeic.service.js:969-996`; `AdaptiveView.tsx:111-114`; `navItems.ts:29` | API: truy vấn lọc theo nhãn đang yếu, chặn PRO, bỏ `transcript`/`metadata`. Web: lối vào từ Dashboard và từng Tab; nộp bài qua API chấm để cập nhật tiến độ khắc phục |
| BR-ADP-03 | Lỗi chỉ "Đã khắc phục" khi trả lời đúng dạng kiến thức đó liên tiếp đủ số lần quy định (ví dụ 2–3) trong các phiên học khác nhau | **Mâu thuẫn** — học viên tự bấm "Đã nắm vững" là `resolved = true` ngay; không theo dõi chuỗi đúng; trả lời đúng sau đó không tác động tới lỗi | `errorAdaptive.service.js:232-245`; `AdaptiveView.tsx:223-225`; `toeic.service.js:576-642` (nhánh đúng không chạm `user_error_logs`) | DB: lưu chuỗi đúng và ngày/phiên đúng gần nhất theo lỗi. API: cập nhật khi chấm câu cùng nhãn, tự chuyển "Đã khắc phục" theo N (OQ-09). Web: bỏ hoặc giới hạn nút "Đã nắm vững" |
| BR-ONB-02 | Dashboard hiển thị mức độ hoàn thành theo từng mảng: Nền tảng và từng kỹ năng | **Chưa có** — không có màn/API Dashboard; chỉ có `masteredCount` theo lesson/chủ đề trong tab Nền tảng | `toeic.service.js:217-220, 269-271`; `toeic.route.js:26-118` (không có endpoint tổng hợp) | API: endpoint tổng hợp mức hoàn thành theo mảng (cần định nghĩa "hoàn thành", đề xuất N6). Web: màn Dashboard (cần yêu cầu UI) |
| BR-ONB-03 | Daily Mix: 3 nhiệm vụ ngắn dựa trên dữ liệu thực tế của học viên (ví dụ ôn 5 từ sắp quên + 1 bài Reading Part 5 + sửa 2 lỗi gần nhất), không phá cấu trúc Tab | **Mâu thuẫn** — tối đa 4 thẻ; mỗi thẻ là bản ghi `id` nhỏ nhất của từng nguồn, giống nhau cho mọi học viên (chỉ `dueSrsCount` theo user); không dùng lỗi; nút chỉ chuyển Tab | `errorAdaptive.service.js:107-126, 138-171`; `AdaptiveView.tsx:117-144` | API: sinh đúng 3 nhiệm vụ từ từ sắp quên + Part yếu nhất + lỗi chưa khắc phục gần nhất (OQ-03), lọc theo gói và hệ kỹ năng (OQ-01). Web: điều hướng tới đúng nội dung bằng `targetId` |
| BR-ONB-04 | Bản đồ điểm yếu: chủ đề từ vựng hay quên và dạng ngữ pháp / Part có tỷ lệ trả lời sai cao nhất | **Chưa có** — chỉ có danh sách từ "chưa thuộc" và lỗi xếp theo `occurrence_count`; không tính được tỷ lệ sai vì không lưu lịch sử làm bài; không gom theo chủ đề | `errorAdaptive.service.js:73-99`; `toeic.service.js:576-642` | DB: bảng lịch sử làm bài. API: tỷ lệ sai trên 20 lần gần nhất, tối thiểu 5 lần (OQ-04); gom từ hay quên theo chủ đề. Web: khối Bản đồ điểm yếu (cần yêu cầu UI) |
| BR-PAY-07 | Free: xem danh sách lỗi và ôn lại câu cũ đã làm sai. Pro: thêm AI sinh biến thể bài tập mới đánh vào lỗi cá nhân | **Mâu thuẫn** — Free gọi được generate-drill bằng credit chung; route/service không kiểm tra gói; trên web Free chưa có cách ôn lại câu cũ đã sai | `toeic.route.js:109-113`; `toeic.service.js:969-971`; `subscriptionGuard.service.js:106-134`; `AdaptiveView.tsx:111-114, 214-227` | API: generate-drill trả 403 `PRO_REQUIRED` với Free (kiểm soát tại API theo BR-PAY-01), hạn mức riêng cho Pro (OQ-06). API + Web: luồng "ôn lại câu cũ đã sai" cho Free |
| BR-LIM-02 | Câu hỏi AI không tự xuất bản cho toàn bộ học viên; riêng bài ôn tập cá nhân hóa ngắn cho Pro gắn nhãn "Bài tập luyện nhanh tạo bởi AI" và có nút báo lỗi | **Một phần** — bài AI chỉ trả cho người yêu cầu, không xuất bản chung; nhưng mở cho Free, tiêu đề là "Bài luyện tập AI cá nhân hóa theo lỗi sai của bạn", không có nút báo lỗi, bài không được lưu nên không truy vết được | `toeic.service.js:984-995`; `AdaptiveView.tsx:146-196` | Web: nhãn đúng văn bản trên bài AI + nút báo lỗi. API/DB: lưu bài AI sinh, nhận báo lỗi. Admin: nơi xem báo lỗi (chờ chốt, đề xuất N4) |
| BR-LIM-03 | Chấm/sinh đề bằng AI có trạng thái chờ rõ ràng theo từng bước và chống bấm nộp lặp để không trừ oan hạn mức | **Một phần** — nút bị khóa + spinner + chữ "AI đang tạo đề..." khi chờ; không có trạng thái theo bước; server không chống request trùng; credit trừ trước khi gọi AI, không hoàn khi 503 hoặc 0 câu (trừ oan) | `components/ui/button.tsx:64-73`; `AdaptiveView.tsx:111-114`; `toeic.service.js:971-988`; `ai.service.js:503-510` | API: trừ lượt sau khi AI trả bài hợp lệ hoặc hoàn lượt khi lỗi; trừ nguyên tử và chống request trùng. Web: trạng thái chờ theo bước |
| BR-FND-02 (phần "Quên" thành lỗi) | Sau mỗi thẻ học viên tự đánh giá Quên / Khó nhớ / Đã thuộc; "Quên" lặp lại trong phiên và vào hôm sau; theo BR-ADP-01 thẻ "Quên" phải vào Sổ lỗi sai | **Chưa có** — tab Nền tảng không có thẻ tự đánh giá; tab SRS dùng 4 mức SM-2 Học lại / Khó / Tốt / Dễ; `recordReview` không ghi lỗi; từ "Học lại" chỉ đổi trạng thái SM-2 nên hiện ở "Từ vựng hay quên", không vào Sổ lỗi | `SrsFlashcardSession.tsx:26-31, 61`; `srsService.ts:74-79`; `user_vocabulary_progress.controller.js:61-133`; `errorAdaptive.service.js:86-99` | Theo OQ-02: đổi thang đánh giá. API: ghi lỗi "Từ vựng yếu" khi học viên chọn "Quên". Web: nút Quên / Khó nhớ / Đã thuộc ở Nền tảng |

Tổng hợp 10 BR: Đáp ứng 0 · Một phần 4 (BR-ADP-01, BR-ADP-02, BR-LIM-02, BR-LIM-03) · Chưa có 3 (BR-ONB-02, BR-ONB-04, BR-FND-02) · Mâu thuẫn 3 (BR-ADP-03, BR-ONB-03, BR-PAY-07).

### 5.2. Việc cần làm theo đặc tả (xếp theo ưu tiên)
1. **[API]** BR-PAY-07, BR-PAY-01: `POST /adaptive/generate-drill` kiểm tra gói ngay tại API, trả 403 `PRO_REQUIRED` với Free; Pro dùng hạn mức riêng cho "sinh bài khắc phục" (OQ-06) thay vì quỹ chung `ai_credits_remaining`.
2. **[API]** BR-LIM-03: chỉ trừ lượt khi AI trả bài hợp lệ (hoặc hoàn lượt khi 503 / 0 câu), trừ nguyên tử có điều kiện và chống request trùng — xử lý cùng rủi ro #2, #3.
3. **[API]** BR-PAY-07 (phần Free), BR-ADP-02: biến `GET /adaptive/drills` thành chế độ khắc phục từ kho đề — lọc theo nhãn đang yếu và câu cũ đã sai, chặn nội dung PRO với Free, bỏ `transcript`/`metadata` — xử lý cùng rủi ro #1.
4. **[Web + API + Admin]** BR-LIM-02: bài AI cho Pro gắn nhãn "Bài tập luyện nhanh tạo bởi AI" và nút báo lỗi; lưu bài AI sinh để nhận và truy vết báo lỗi; Admin có nơi xem báo lỗi (N4).
5. **[DB + API]** Nền dữ liệu: bảng lịch sử làm bài (user, câu, kỹ năng, Part, chủ điểm, đúng/sai, thời điểm) ghi ở mọi lần chấm — điều kiện cho BR-ADP-03, BR-ONB-04, BR-ONB-03 (rủi ro #17).
6. **[DB + API + Web]** BR-ADP-03: theo dõi chuỗi đúng theo từng lỗi, tự chuyển "Đã khắc phục" sau N lần đúng liên tiếp ở các phiên khác nhau (OQ-09); bỏ hoặc giới hạn nút "Đã nắm vững".
7. **[DB + API]** BR-ADP-01: cột nhãn 3 giá trị + khóa gộp chuẩn hóa; nguồn thu thập đúng đặc tả (từng từ gõ sai Dictation — rủi ro #18; Writing/Speaking chỉ ghi nhóm lỗi ngữ pháp lặp lại, bỏ PRONUNCIATION; chốt nguồn gia sư AI — N1, N2).
8. **[API + Web]** BR-FND-02 + BR-ADP-01: thang Quên / Khó nhớ / Đã thuộc ở Nền tảng (OQ-02); thẻ "Quên" ghi lỗi "Từ vựng yếu" (rủi ro #19).
9. **[Web]** BR-ADP-02: lối vào "Luyện tập khắc phục điểm yếu" từ Dashboard và từng Tab; kết quả nộp qua API chấm để cập nhật tiến độ khắc phục.
10. **[API + Web]** BR-ONB-03: Daily Mix đúng 3 nhiệm vụ sinh từ dữ liệu học viên (OQ-03, N5), lọc theo gói và hệ kỹ năng (OQ-01, rủi ro #20), điều hướng tới đúng nội dung.
11. **[API + Web]** BR-ONB-04: Bản đồ điểm yếu — tỷ lệ sai theo Part/chủ điểm (OQ-04) và chủ đề từ vựng hay quên.
12. **[API + Web]** BR-ONB-02: Dashboard mức độ hoàn thành theo mảng (Nền tảng + từng kỹ năng), sau khi chốt định nghĩa "hoàn thành" (N6).

Kịch bản kiểm thử theo đặc tả cho các việc trên: `technical-spec.md` mục 6, TC-FEAT-TOEIC-009-13 → 22.

### 5.3. Điểm chờ chốt
- **Đã có trong Phụ lục B, ảnh hưởng trực tiếp**: OQ-03 (Daily Mix 3 nhiệm vụ), OQ-04 (cách tính tỷ lệ sai), OQ-09 (số lần đúng liên tiếp, định nghĩa phiên, nút tự đánh dấu).
- **Liên quan**: OQ-01 (hệ 2 kỹ năng ẩn Speaking/Writing khỏi Daily Mix), OQ-02 (thang Quên / Khó nhớ / Đã thuộc), OQ-06 (hạn mức AI tách theo tính năng; đề xuất sinh bài khắc phục Free 0 / Pro 10 mỗi ngày).
- **Đề xuất bổ sung (chưa có mã, chờ chủ dự án chốt)**:
  - N1 · Gia sư AI (`POST /ai/analyze-error`) không nằm trong danh sách nguồn của BR-ADP-01 nhưng code đang ghi lỗi từ đây, trùng với lỗi do nộp bài ghi. Đề xuất: không ghi từ gia sư AI.
  - N2 · "Lỗi ngữ pháp lặp lại" (BR-ADP-01) khác "mỗi lần chấm đẩy 1–2 nhóm lỗi nghiêm trọng nhất" (BR-WRT-05). Đề xuất: mỗi lần chấm lấy tối đa 2 nhóm theo danh mục chủ điểm ngữ pháp chuẩn; chỉ hiện trong Sổ lỗi khi nhóm đó xuất hiện ở ít nhất 2 bài khác nhau.
  - N3 · Lỗi không gắn câu trắc nghiệm (Writing/Speaking, từ gõ sai Dictation) được khắc phục thế nào theo BR-ADP-03. Đề xuất: ánh xạ về nhãn chủ điểm ngữ pháp/từ vựng có câu luyện trong kho; lỗi từ vựng khắc phục qua ôn ngắt quãng.
  - N4 · Bài AI sinh cho Pro: có lưu không, nút báo lỗi gửi về đâu, kết quả có tính cho BR-ADP-03 không. Đề xuất: lưu bài và kết quả; báo lỗi vào hàng đợi kiểm duyệt của Admin; chỉ câu trong kho đề đã duyệt mới tính để tự khắc phục.
  - N5 · Daily Mix cho học viên mới chưa có dữ liệu (OQ-03 cần dữ liệu). Đề xuất: 3 nhiệm vụ nhập môn theo hệ kỹ năng, chỉ dùng nội dung Free.
  - N6 · "Mức độ hoàn thành" từng kỹ năng ở Dashboard (BR-ONB-02) chưa định nghĩa. Đề xuất: Nền tảng = % từ đạt "Đã thuộc"; kỹ năng = % câu đã làm đúng ít nhất 1 lần trên tổng câu đã xuất bản thuộc quyền gói, tách theo Part.

## 6. Ràng Buộc Kỹ Thuật
- Zero-Comment Policy trong code; camelCase / PascalCase / kebab-case cho API.
- Không tự thêm layout, component, modal, helperText ngoài yêu cầu.
- Triển khai/sửa qua `/execute FEAT-TOEIC-009` hoặc `/fix-bug`.

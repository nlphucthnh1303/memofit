---
id: features-toeic-feat-toeic-009-vong-lap-thich-ung-theo-loi-sai-error-driven-adaptive-loop-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-009", "toeic", "vong", "lap", "thich", "ung", "theo", "loi", "sai", "error", "driven", "adaptive"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-009 - Vòng lặp thích ứng theo lỗi sai (Error-Driven Adaptive Loop)

- **Mã tính năng**: FEAT-TOEIC-009
- **Trạng thái**: Unverified

## 1. Kiến Trúc & Luồng Dữ Liệu

```mermaid
sequenceDiagram
  autonumber
  actor HV as Học viên
  participant V as View kỹ năng (Foundation, Listening, Reading, Speaking, Writing)
  participant AV as AdaptiveView.tsx
  participant API as Express routes (auth)
  participant SG as subscriptionGuard.service
  participant EA as errorAdaptive.service
  participant AI as ai.service (Gemini)
  participant DB as PostgreSQL

  Note over HV,DB: A. Ghi lỗi từ 4 nguồn
  HV->>V: Trả lời sai, nộp bài nói/viết, mở gia sư AI
  V->>API: POST practice/:id/submit, speaking-submissions, writing-submissions, ai/analyze-error
  API->>EA: logUserError(payload, tx hoặc prisma)
  EA->>DB: findFirst user_error_logs theo user_id, skill, error_pattern, resolved=false
  alt Đã có bản ghi chưa khắc phục
    EA->>DB: update occurrence_count+1, last_occurred_at, ghi đè toeic_part/question_id/vocabulary_id/detail
  else Chưa có
    EA->>DB: create occurrence_count=1
  end

  Note over HV,DB: B. Xem tổng quan
  HV->>AV: Mở tab Mục tiêu và Lỗi sai
  AV->>API: GET /toeic/adaptive/overview
  API->>EA: getAdaptiveOverview(userId)
  EA->>DB: 7 truy vấn song song (12 lỗi, 10 từ yếu, đếm SRS đến hạn, 4 mẫu Daily Mix)
  EA-->>AV: unresolvedErrorCount, dueSrsCount, errorLogs, weakVocabularies, dailyMix

  Note over HV,DB: C. Sinh bài sửa lỗi bằng AI
  HV->>AV: Bấm AI Sinh bài sửa lỗi sai
  AV->>API: POST /toeic/adaptive/generate-drill với count=4
  API->>SG: consumeAiCredit(userId)
  SG->>DB: FREE thì decrement ai_credits_remaining, PRO/staff bỏ qua
  API->>EA: getAdaptiveOverview(userId)
  API->>AI: generateAdaptivePractice(4 lỗi, 6 từ yếu, count)
  alt Thiếu GEMINI_API_KEY, Gemini lỗi hoặc JSON hỏng
    AI-->>AV: 503 AI_UNAVAILABLE, credit đã trừ không hoàn
  else Thành công
    AI-->>AV: items kèm correct_answer và explanation, không lưu DB
    AV->>AV: Chấm tại client chosen === correct_answer, không gửi kết quả về server
  end

  Note over HV,DB: D. Đánh dấu đã nắm vững
  HV->>AV: Bấm Đã nắm vững
  AV->>API: PATCH /toeic/adaptive/errors/:id/resolve
  API->>EA: resolveErrorLog(userId, id)
  EA->>DB: findFirst id và user_id, không có thì 404
  EA->>DB: update resolved=true
```

Ghi chú: `GET /toeic/adaptive/drills` (`getAdaptiveDrillQuestions`) tồn tại ở API nhưng không có nơi gọi trong web/admin/e2e nên không nằm trong luồng trên.

> ⚠️ Lệch đặc tả BR-PAY-07, BR-LIM-02: luồng C (hiện trạng code) cho mọi tài khoản, kể cả Free (trừ credit), gọi AI sinh bài. Đặc tả chỉ cho Pro dùng AI sinh biến thể; bài phải gắn nhãn "Bài tập luyện nhanh tạo bởi AI" và có nút báo lỗi.

> ⚠️ Lệch đặc tả BR-ADP-03: luồng D (hiện trạng code) cho học viên tự đánh dấu "Đã nắm vững". Đặc tả chỉ đóng lỗi khi học viên trả lời đúng dạng kiến thức đó liên tiếp đủ số lần quy định trong các phiên học khác nhau (OQ-09).

## 2. Schema Dữ Liệu

### 2.1. Bảng `user_error_logs` (mới — `schema.prisma:643-664`, `migration.sql:110-128`)

| Cột | Kiểu | Null | Mặc định | Ghi chú |
|---|---|---|---|---|
| `id` | SERIAL / Int | Không | autoincrement | PK |
| `user_id` | Int | Không | — | FK → `users.id`, ON DELETE CASCADE |
| `skill` | VarChar(30) | Không | — | Code ghi: READING, LISTENING, FOUNDATION (theo `question.skill`), SPEAKING, WRITING |
| `toeic_part` | VarChar(30) | Có | — | |
| `error_category` | VarChar(50) | Không | — | Code ghi: GRAMMAR, DICTATION, PRONUNCIATION, VOCABULARY |
| `error_pattern` | VarChar(255) | Không | — | Code cắt `trim().slice(0, 250)`; là một phần khóa gộp |
| `source_type` | VarChar(30) | Không | — | Code ghi: QUIZ, DICTATION, SPEAKING, WRITING |
| `source_id` | Int | Có | — | id bài nói/bài viết; không có FK |
| `question_id` | Int | Có | — | FK → `questions.id`, ON DELETE SET NULL |
| `vocabulary_id` | Int | Có | — | FK → `vocabularies.id`, ON DELETE SET NULL |
| `detail` | JSONB | Có | — | Practice: `{ userAnswer, correctAnswer, missedWords }`; Writing: object correction; analyze-error: `{ userAnswer, correctAnswer }` |
| `resolved` | Boolean | Không | `false` | |
| `occurrence_count` | Int | Không | `1` | |
| `last_occurred_at` | Timestamp(6) | Không | `CURRENT_TIMESTAMP` | |
| `created_at` | Timestamp(6) | Có | `CURRENT_TIMESTAMP` | |

- Index: `user_error_logs_user_id_resolved_skill_idx (user_id, resolved, skill)` — index thường, **không unique** (`migration.sql:137`).
- Quan hệ ngược: `users.user_error_logs` (`schema.prisma:129`), `vocabularies.user_error_logs` (360), `questions.user_error_logs` (422).
- Không có cột `is_delete` (khác quy ước soft-delete của các bảng khác).

> ⚠️ Lệch đặc tả BR-ADP-01: `error_category` (hiện trạng code) nhận GRAMMAR / DICTATION / PRONUNCIATION / VOCABULARY. Đặc tả yêu cầu mỗi lỗi gắn một trong 3 nhãn Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu; bảng chưa có cột nhãn tương ứng.

### 2.2. Bảng/cột liên quan (đọc hoặc cập nhật bởi tính năng)

| Bảng | Cột dùng | Vai trò |
|---|---|---|
| `users` | `ai_credits_remaining` Int NOT NULL DEFAULT 5, `ai_credits_reset_at` Timestamp(6) NULL (`migration.sql:55-56`), `role` | Hạn mức AI hằng ngày cho FREE; xác định PRO/staff |
| `user_subscriptions` | `status = 'ACTIVE'`, `end_date > now` | Có gói còn hạn → coi như PRO |
| `system_configurations` | `FREE_DAILY_AI_CREDITS` (mặc định code 5), `SM2_MASTERED_INTERVAL_DAYS` (seed 21), `SRS_MAX_INTERVAL_DAYS` (seed 365) | Hạn mức AI; tham số SM-2 khi nộp bài luyện |
| `user_vocabulary_progress` | `status` (enum `status_type`: learning, mastered, warning, expired; mặc định learning), `ease_factor` (Float, 2.5), `next_review_date`, `repetitions`, `interval_days`, `is_delete` | Nguồn "từ yếu" và `dueSrsCount`; được cập nhật SM-2 khi nộp bài luyện có `vocabulary_id` |
| `questions` | `skill`, `toeic_part`, `grammar_point`, `question_type`, `access_tier`, `is_approved`, `is_delete`, `vocabulary_id`, `transcript`, `metadata`, `correct_answer` | Nguồn pattern lỗi, mẫu Daily Mix, câu của `/drills` |
| `collections` | `skill_category` (mặc định FOUNDATION), `is_public`, `access_tier`, `title`, `cefr_level` | Thẻ Daily Mix "Nền tảng TOEIC" |
| `writing_prompts` | `title`, `toeic_part`, `level`, `access_tier`, `is_delete` | Thẻ Daily Mix Writing |

### 2.3. Dữ liệu seed (`seed_toeic_4skills.js`)
- 240-258: 4 bản ghi `user_vocabulary_progress` cho `learner@memofit.vn` (`status: 'warning'`, `ease_factor: 2.3`, `next_review_date` lùi 30 phút).
- 696-724: nếu learner chưa có lỗi chưa khắc phục, tạo 2 lỗi mẫu: READING/PART_5/GRAMMAR "Nhầm trạng từ (-ly) và tính từ bổ nghĩa động từ" (`occurrence_count: 2`) và LISTENING/PART_3/DICTATION "Nghe sót cụm danh từ ghép (renewal clause)".

## 3. DTOs & Validation

### 3.1. Zod (`memofit-api/src/validators/toeic.validators.js`)

```js
const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID phải là số nguyên dương')
});

const generateAdaptiveDrillSchema = z.object({
  count: z.coerce.number().int().min(1).max(8).optional().default(4)
});
```

- Middleware `validate` (`middleware/validate.js:3-44`): `body` hợp lệ thì gán lại `req.body = parsed.data`; `params` hợp lệ chỉ lưu `req.validatedParams` (controller vẫn đọc `req.params.id` dạng chuỗi, service tự `Number()`); lỗi → 400 `VALIDATION_ERROR` kèm `details[{ path, message }]`.
- Đã thử trực tiếp: `generateAdaptiveDrillSchema.safeParse(undefined)` → thất bại; `{}` → `{ count: 4 }`; `{ count: 9 }` → thất bại; `{ count: '3' }` → `{ count: 3 }`; `idParamSchema` với `'abc'`, `'0'` → thất bại, với `'99999999999'` → hợp lệ.
- Body của nguồn ghi lỗi `POST /ai/analyze-error` (`analyzeErrorSchema`, `validators/admin.validators.js:243-251`): `questionText`, `userAnswer`, `correctAnswer` (chuỗi trim, bắt buộc), `passageContent` (tùy chọn), `mode` (`SOCRATIC` | `EXPLAIN`, mặc định SOCRATIC), `hintLevel` (1-3, mặc định 1), `questionId` (số nguyên dương, tùy chọn).

### 3.2. TypeScript (`memofit-web/src/services/toeicService.ts:201-245`)

```ts
export interface AdaptiveOverview {
  unresolvedErrorCount: number;
  dueSrsCount: number;
  errorLogs: {
    id: number;
    skill: string;
    toeic_part?: string | null;
    error_category: string;
    error_pattern: string;
    occurrence_count: number;
    last_occurred_at: string;
    vocabulary?: { id: number; word: string; meaning: string } | null;
  }[];
  weakVocabularies: {
    progressId: number;
    status: string;
    easeFactor: number;
    vocabulary: {
      id: number;
      word: string;
      pos?: string;
      ipa?: string;
      meaning: string;
      example_sentence?: string;
    };
  }[];
  dailyMix: {
    tab: 'foundation' | 'listening' | 'reading' | 'speaking' | 'writing';
    label: string;
    title: string;
    subtitle: string;
    targetId: number;
    accessTier: string;
  }[];
}

export interface AdaptiveGeneratedQuestion {
  skill: string;
  toeic_part: string;
  grammar_point: string;
  question_text: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}
```

Kiểu trả về của `generateAdaptiveDrill` (`toeicService.ts:321-337`): `{ items: AdaptiveGeneratedQuestion[]; targetedErrors: { skill: string; toeicPart?: string | null; errorPattern: string }[]; targetedVocabularies: string[]; aiCreditsRemaining: number | null }`. `resolveErrorLog(logId)` trả `Promise<void>` (bỏ qua body).

### 3.3. Đối chiếu type web với response API

| Trường | API thực tế | Type web | Ảnh hưởng |
|---|---|---|---|
| `errorLogs[]` | Toàn bộ cột bảng + `vocabulary { id, word, pos, ipa, meaning }` + `question {...}` | Chỉ khai báo một phần, không có `question`, `detail`, `source_type` | Không lỗi (web không dùng) |
| `weakVocabularies[].status` / `easeFactor` | Có thể `null` (cột nullable) | `string` / `number` | Badge có thể rỗng |
| `dailyMix[].tab` | Chỉ sinh `foundation`, `reading`, `listening`, `writing` | Có thêm `speaking` | Không lỗi |
| `dailyMix[].targetId`, `accessTier` | Có trả | Khai báo nhưng UI không dùng | Không điều hướng tới đúng mục |
| `items[]` (generate-drill) | Object JSON thô từ Gemini, chỉ lọc có `question_text`, `correct_answer`, `options` là mảng | Mọi trường là `string` bắt buộc | Trường thiếu thành `undefined` lúc chạy |
| `aiCreditsRemaining` | `number` (FREE) hoặc `null` (PRO/staff) | `number \| null` | Khớp |

## 4. Logic Nghiệp Vụ Cốt Lõi

### 4.1. `logUserError` (`errorAdaptive.service.js:4-65`)
- Tham số mặc định: `skill = 'READING'`, `errorCategory = 'GRAMMAR'`, `sourceType = 'QUIZ'`; tham số thứ 2 `client` (mặc định `prisma`) cho phép chạy trong transaction của nơi gọi.
- Trả `null` (không ghi) nếu `Number(userId)` falsy hoặc pattern sau `trim().slice(0, 250)` rỗng (20-23).
- **Khóa gộp** (25-32): `{ user_id, skill, error_pattern, resolved: false }` — so khớp chính xác, phân biệt hoa thường; không xét `toeic_part`, `error_category`, `source_type`, `question_id`.
- Trùng (34-46): `occurrence_count: { increment: 1 }`, `last_occurred_at = now`, ghi đè `toeic_part`, `question_id`, `vocabulary_id`, `detail` khi giá trị truyền vào truthy; **giữ nguyên** `error_category`, `source_type`, `source_id` của lần đầu.
- Không trùng (48-64): tạo bản ghi `occurrence_count = 1`.
- `findFirst` rồi `update/create` không nguyên tử và không có unique index → 2 request đồng thời có thể tạo 2 bản ghi trùng khóa.
- Đã mô phỏng bằng client giả trong bộ nhớ: "Word Family" và "Word Family " (cùng skill) gộp thành 1 bản ghi `occurrence_count = 2` với `question_id`/`toeic_part` của lần sau nhưng `error_category`/`source_type` của lần đầu; "word family" tạo bản ghi riêng; cùng pattern khác skill tạo bản ghi riêng.

### 4.2. Nơi gọi `logUserError`

| Nơi gọi | Trong transaction | Ghi chú |
|---|---|---|
| `toeic.service.js:577-601` (`submitPracticeExercise`) | Có — cùng transaction cập nhật SM-2 và `recordDailyActivity` (576-642) | Chỉ khi sai; Dictation đạt khi `accuracyPercent >= 85` (`computeDictationDiff`, 27-82) |
| `toeic.service.js:834-847` (`submitSpeakingAttempt`) | Có — cùng transaction tạo `speaking_submissions` (807-859) | Credit đã trừ ở 787 trước khi gọi `evaluateSpeaking` |
| `writing.service.js:423-437` (`createSubmission`, mode ≠ DRAFT) | Có — cùng transaction tạo `writing_submissions` (387-449) | Credit đã trừ ở 374; tối đa 2 `corrections`; `style` được xếp vào `GRAMMAR` |
| `ai.controller.js:164-178` (`analyzeError`) | Không | Ghi sau khi AI trả; nếu ghi lỗi DB thì cả request lỗi dù đã có phản hồi AI |

> ⚠️ Lệch đặc tả BR-ADP-01, BR-FND-02: nguồn theo đặc tả gồm câu Reading/Listening sai, từ gõ sai trong Dictation, thẻ "Quên" ở Nền tảng và lỗi ngữ pháp **lặp lại** khi chấm Writing/Speaking. Hiện trạng code: Dictation chỉ ghi khi cả câu dưới 85%; không có nguồn "Quên"; Writing/Speaking ghi ở mọi lần chấm (Speaking gắn PRONUNCIATION); gia sư AI không có trong danh sách nguồn nhưng vẫn ghi.

### 4.3. `getAdaptiveOverview` & Daily Mix (`errorAdaptive.service.js:67-180`)
- 7 truy vấn `Promise.all` (71-127):
  1. `user_error_logs` chưa resolve, include `vocabulary`, `question`, sắp `occurrence_count desc, last_occurred_at desc`, `take 12`.
  2. Từ yếu: `user_vocabulary_progress` với `is_delete = '0'` và (`status = warning` HOẶC `status = learning` HOẶC `ease_factor < 2.5`), sắp `ease_factor asc, next_review_date asc`, `take 10` (86-99).
  3. `dueSrsCount`: đếm `next_review_date <= now` hoặc `null` (100-106) — cùng tiêu chí với danh sách ôn SRS (`user_vocabulary_progress.controller.js:29-43`).
  4. `collections` đầu tiên (`id asc`) có `skill_category = 'FOUNDATION'`, `is_public = true`.
  5. Câu READING đầu tiên (`id asc`) đã duyệt.
  6. Câu LISTENING đầu tiên (`id asc`) đã duyệt.
  7. `writing_prompts` đầu tiên (`id asc`) chưa xóa.
- `weakVocabularies` bỏ phần tử không có `vocabulary` (129-136).
- **Daily Mix** (138-171): mảng tối đa 4 thẻ theo thứ tự foundation → reading → listening → writing, bỏ nguồn không có dữ liệu:
  - foundation: `label 'Nền tảng TOEIC'`, `title = collection.title`, `subtitle = '<dueSrsCount> từ cần ôn tập theo lịch SM-2'`.
  - reading: `label 'Reading <toeic_part hoặc PART_5>'`, `title = grammar_point` hoặc "Luyện đọc hiểu ngữ cảnh", `subtitle` = 72 ký tự đầu `question_text`.
  - listening: `label 'Listening <toeic_part hoặc PART_1>'`, `title` "Nghe chép chính tả" nếu DICTATION, ngược lại "Luyện nghe TOEIC", `subtitle` = 72 ký tự đầu `question_text`.
  - writing: `label 'Writing <toeic_part hoặc WRITING_PART_1>'`, `title = prompt.title` hoặc "Luyện viết theo từ khóa", `subtitle 'Trình độ <level hoặc B1>'`.
  - Không dùng lỗi của học viên, không lọc `access_tier`, giống nhau cho mọi học viên (chỉ `dueSrsCount` khác).
- `unresolvedErrorCount = errorLogs.length` (174) → tối đa 12.

> ⚠️ Lệch đặc tả BR-ONB-03: Daily Mix phải là **3 nhiệm vụ ngắn** sinh từ dữ liệu học viên (OQ-03 đề xuất: từ sắp quên + Part yếu nhất + lỗi chưa khắc phục gần nhất). Hiện trạng code là tối đa 4 thẻ cố định theo `id` nhỏ nhất, giống nhau cho mọi học viên.

> ⚠️ Lệch đặc tả BR-ONB-04: "Bản đồ điểm yếu" cần chủ đề từ vựng hay quên và chủ điểm ngữ pháp/Part có tỷ lệ sai cao nhất (OQ-04). Hiện trạng code chỉ có danh sách từ chưa thuộc và lỗi xếp theo `occurrence_count`; không tính được tỷ lệ sai vì luồng luyện không lưu lịch sử làm bài.

### 4.4. Tích hợp SM-2
- `sm2.service.js` (không đổi): `calculateSM2` (63-104) trả `status` qua `resolveStatus` (53-61): quality < 3 → `warning` nếu đã có `repetitions > 0`, ngược lại `learning`; quality ≥ 3 và `interval >= SM2_MASTERED_INTERVAL_DAYS` → `mastered`, còn lại `learning`. `getMasteredIntervalDays` / `getMaxIntervalDays` (13-51) đọc `system_configurations`, ném lỗi `statusCode 500` nếu thiếu hoặc không phải số nguyên dương.
- `submitPracticeExercise`: quality = 5 nếu đúng và `responseTimeMs < 4000`, 4 nếu < 9000, 3 nếu chậm hơn, 1 nếu sai (563-569); luôn đọc 2 cấu hình SM-2 (571-574) trước transaction; chỉ cập nhật `user_vocabulary_progress` khi câu có `vocabulary_id` (603-632). Web không gửi `responseTimeMs` nên giá trị mặc định 0 → câu đúng luôn quality 5.
- Tính năng chỉ **đọc** SM-2 để hiển thị "từ yếu"; không có đường ghi ngược từ drill AI vào SM-2.

> ⚠️ Lệch đặc tả BR-FND-02: đặc tả dùng thang tự đánh giá Quên / Khó nhớ / Đã thuộc (Đã thuộc giãn 3 → 7 → 14 ngày) và theo BR-ADP-01 thẻ "Quên" phải vào Sổ lỗi sai. Hiện trạng code là SM-2 4 mức (Học lại / Khó / Tốt / Dễ, `SrsFlashcardSession.tsx:26-31`), `recordReview` (`user_vocabulary_progress.controller.js:61-133`) không ghi lỗi (OQ-02).

### 4.5. `getAdaptiveDrillQuestions` (`errorAdaptive.service.js:182-230`)
- Lấy 6 lỗi chưa resolve (sắp như overview) và 10 tiến độ `status in [warning, learning]` (184-195).
- `questions.findMany` với `is_delete = '0'`, `is_approved = true`, `OR` của: `id in` câu đã sai, `vocabulary_id in` từ yếu, `skill in` kỹ năng có lỗi (201-210); include `passage`, `vocabularies`; `take 8`, `orderBy id desc` → câu mới nhất của cùng kỹ năng có thể chiếm hết 8 chỗ.
- Bỏ `correct_answer`, `wrong_answers`, `explanation` (228) nhưng giữ `transcript`, `metadata`, `access_tier`; không gọi `subscriptionGuard`.
- Hành vi khi cả 3 điều kiện rỗng (`OR: []`) phụ thuộc Prisma — cần xác minh.

> ⚠️ Lệch đặc tả BR-ADP-02, BR-PAY-07: chế độ khắc phục phải lọc bài theo đúng nhãn học viên đang yếu (không ngẫu nhiên) và Free phải ôn lại được câu cũ đã làm sai trong phạm vi quyền gói. Hiện trạng code lọc theo cả kỹ năng (lấy câu mới nhất), không giới hạn theo gói, và web không dùng endpoint này.

### 4.6. `generateAdaptiveDrill` & `generateAdaptivePractice`
- `toeic.service.js:969-996`: `consumeAiCredit` (971) → `getAdaptiveOverview` (972) → `errorPatterns` = 4 lỗi đầu `{ skill, toeicPart, errorPattern }` → `weakVocabularies` = 6 từ đầu → `generateAdaptivePractice` (984-988) → trả `{ items, targetedErrors, targetedVocabularies, aiCreditsRemaining }`.
- `ai.service.js:472-511`: `getGenerativeModel` (3-19, model mặc định `gemini-2.5-flash`, `responseMimeType: application/json`; thiếu `GEMINI_API_KEY` → lỗi 503). Prompt yêu cầu `count` câu "TOEIC Part 5 / Cloze multiple-choice"; khi danh sách rỗng dùng chuỗi cố định `word families and prepositions` và `schedule, confirm, shipment, agreement` (480-481). Kết quả: `items.slice(0, count)` rồi lọc phần tử có `question_text`, `correct_answer`, `options` là mảng (503-504). Mọi exception → `Error` với `statusCode 503`, `code 'AI_UNAVAILABLE'`, message "Dịch vụ AI hiện không khả dụng" (505-510).
- `errorHandler.js:51-54` chuyển lỗi có `statusCode` + `code` thành `{ success: false, error: { code: 'AI_UNAVAILABLE', message } }` HTTP 503.
- Câu sinh ra **không được lưu**; không có endpoint nộp/chấm kết quả drill.

> ⚠️ Lệch đặc tả BR-PAY-07, BR-LIM-02, BR-LIM-03: chỉ Pro được AI sinh biến thể; bài phải gắn nhãn "Bài tập luyện nhanh tạo bởi AI" và có nút báo lỗi; không được trừ oan hạn mức khi AI lỗi. Hiện trạng code: Free gọi được (trừ credit), không có nhãn và nút báo lỗi, credit trừ trước khi gọi AI và không hoàn.

### 4.7. Quy tắc credit & PRO (`subscriptionGuard.service.js`)
- `getUserAccessContext` (21-89): PRO khi `role = PRO_USER`, là staff (`ADMIN`, `SUPER_ADMIN`, `MODERATOR`) hoặc có `user_subscriptions` ACTIVE còn hạn. Với FREE, nếu `ai_credits_reset_at` null hoặc trước 0h ngày hiện tại (giờ máy chủ) thì đặt lại `ai_credits_remaining = FREE_DAILY_AI_CREDITS` (mặc định 5).
- `consumeAiCredit` (106-134): PRO → `{ isPro: true, aiCreditsRemaining: null }`, không ghi DB; FREE còn ≤ 0 → `AppError 403 AI_CREDITS_EXHAUSTED`; còn lại → `decrement 1` (không điều kiện), trả `Math.max(0, remaining)`. Không có hàm hoàn credit.
- Endpoint adaptive dùng credit: chỉ `generate-drill` (1 lượt/lần gọi, không phụ thuộc `count`). `overview`, `drills`, `resolve` không dùng credit và không kiểm tra PRO.

> ⚠️ Lệch đặc tả BR-PAY-07: Free không có quyền AI sinh bài khắc phục (OQ-06 đề xuất hạn mức riêng cho tính năng này: Free 0, Pro 10 mỗi ngày, reset 00:00 giờ Việt Nam). Hiện trạng code dùng quỹ chung `ai_credits_remaining` cho Free và coi Pro là không giới hạn.

### 4.8. `resolveErrorLog` (`errorAdaptive.service.js:232-245`)
- `findFirst { id, user_id }` → không có thì `notFound('Không tìm thấy bản ghi lỗi sai')` (404) → chặn resolve lỗi của người khác.
- `update { resolved: true }` theo `id`; không kiểm tra trạng thái cũ (idempotent). Không có cơ chế tự resolve ở nơi khác.

> ⚠️ Lệch đặc tả BR-ADP-03: lỗi chỉ được "Đã khắc phục" khi trả lời đúng liên tiếp đủ số lần ở các phiên học khác nhau (OQ-09 đề xuất 2 lần ở 2 ngày khác nhau, bỏ nút tự đánh dấu hoặc chỉ giữ cho lỗi từ vựng). Hiện trạng code: `resolveErrorLog` là nơi duy nhất đóng lỗi và do học viên tự bấm.

## 5. Giao Diện

### 5.1. memofit-web
- **Điều hướng**: `navItems.ts:29` (`id: 'adaptive'`, nhãn "Mục tiêu & Lỗi sai", nhãn ngắn "Lỗi sai", nhóm `progress`, icon `Sparkles`); `App.tsx:124` render `<AdaptiveView />` khi `activeTab === 'adaptive'`; `gameStore.ts` khai báo `ActiveTab` có `adaptive` và giữ `aiCreditsRemaining`.
- **`AdaptiveView.tsx`**:
  - State: `overview`, `isLoading`, `loadError`, `drillQuestions`, `drillAnswers` (theo chỉ số câu), `isGenerating`.
  - `loadOverview` (30-46) gọi `toeicService.getAdaptiveOverview()` khi mount và khi bấm "Làm mới"; lỗi → `ErrorAlert` có nút thử lại (92-94); đang tải → 2 `Skeleton`.
  - `handleGenerateDrill` (48-62) gọi `generateAdaptiveDrill(4)`, thay toàn bộ drill cũ, cập nhật `setAiCreditsRemaining`, toast "Đã tạo N câu..."; lỗi → toast message từ API.
  - `handleResolveError` (64-81) gọi `resolveErrorLog(id)`, lọc bản ghi khỏi danh sách và trừ `unresolvedErrorCount` cục bộ; không khóa nút khi đang gửi.
  - Daily Mix (117-144): lưới thẻ `label` / `title` / `subtitle`, nút "Vào luyện ngay" → `setActiveTab(mix.tab)` (không dùng `targetId`).
  - Drill (146-196): mỗi câu hiện `toeic_part`, `grammar_point`, `question_text`, các `options`; chọn đáp án → so `chosen === q.correct_answer`, hiện "Chính xác!" hoặc "Chưa đúng — Đáp án: ..." + `explanation`; có thể đổi lựa chọn; không gửi kết quả lên server.
  - Nhật ký lỗi (198-230): tiêu đề "Nhật ký lỗi sai gần đây (`unresolvedErrorCount`)", mỗi mục có badge `skill toeic_part`, "Lặp N lần", `error_pattern`, nút "Đã nắm vững".
  - Từ vựng hay quên (232-257): `word`, `meaning`, badge `status`; nút "Ôn tập ngay ở SM-2" → `setActiveTab('srs')`.
- **Service**: `toeicService.getAdaptiveOverview` (316-319), `generateAdaptiveDrill` (321-337), `resolveErrorLog` (339-341); `apiClient` trả `response.data` (envelope) và chuẩn hóa lỗi thành `{ message, code, status }`; 401 → logout.
- Không có hàm web cho `GET /toeic/adaptive/drills`.

> ⚠️ Lệch đặc tả BR-ADP-03, BR-PAY-07, BR-LIM-02, BR-ONB-02, BR-ONB-03, BR-ONB-04: giao diện trên là hiện trạng code — nút "Đã nắm vững" (đặc tả: tự khắc phục theo chuỗi đúng); nút "AI Sinh bài sửa lỗi sai" hiện cho mọi tài khoản (đặc tả: chỉ Pro); tiêu đề drill khác nhãn bắt buộc "Bài tập luyện nhanh tạo bởi AI" và không có nút báo lỗi; Daily Mix 4 thẻ (đặc tả: 3 nhiệm vụ theo dữ liệu); chưa có Dashboard mức hoàn thành theo mảng và Bản đồ điểm yếu.

### 5.2. memofit-admin
- Không có màn hình, service hay route nào liên quan `user_error_logs` hoặc `/toeic/adaptive/*`.

## 6. Kịch Bản Kiểm Thử Xác Minh

| Mã | Loại | Kịch bản | Bước | Kết quả mong đợi |
|---|---|---|---|---|
| TC-FEAT-TOEIC-009-01 | API | Overview của learner đã seed | Đăng nhập `learner@memofit.vn`; `GET /api/v1/toeic/adaptive/overview` | 200; `errorLogs` ≥ 2 sắp `occurrence_count` giảm dần; `weakVocabularies` ≤ 10; `dueSrsCount` ≥ 4; `dailyMix` ≤ 4 thẻ, `tab` thuộc foundation/reading/listening/writing |
| TC-FEAT-TOEIC-009-02 | API | Gộp lỗi trùng ở bài luyện | Nộp sai 2 lần cùng câu READING có `grammar_point` qua `POST /toeic/practice/:id/submit`; sau đó nộp đúng | 1 bản ghi `occurrence_count = 2`, `resolved = false`; nộp đúng không thay đổi bản ghi |
| TC-FEAT-TOEIC-009-03 | API | Dictation sai với từ sót khác nhau | Nộp 2 câu trả lời Dictation sai, mỗi lần sót từ khác | Theo code: 2 bản ghi riêng (xác nhận rủi ro #5); ghi nhận kết quả |
| TC-FEAT-TOEIC-009-04 | API | Resolve lỗi của chính mình | `PATCH /toeic/adaptive/errors/<id của mình>/resolve`, gọi lại lần 2, rồi `GET overview` | 200 `resolved: true` cả 2 lần; bản ghi biến mất khỏi `errorLogs` |
| TC-FEAT-TOEIC-009-05 | API | Quyền sở hữu & validation id | Resolve id thuộc user khác; id `abc`; id `0`; không token | 404 `NOT_FOUND`; 400 `VALIDATION_ERROR`; 400; 401 |
| TC-FEAT-TOEIC-009-06 | API | Sinh drill — FREE còn credit | Ghi `ai_credits_remaining`; `POST /toeic/adaptive/generate-drill` `{"count":4}` | 200; `items` ≤ 4, mỗi item có `correct_answer` thuộc `options`; `aiCreditsRemaining` = trước − 1; bảng `questions` không đổi |
| TC-FEAT-TOEIC-009-07 | API | Sinh drill — FREE hết credit | Đặt `ai_credits_remaining = 0`, `ai_credits_reset_at = now()` (DB dev); gọi generate-drill | 403 `AI_CREDITS_EXHAUSTED`; không gọi Gemini |
| TC-FEAT-TOEIC-009-08 | API | Sinh drill — PRO và staff | Token `prolearner@memofit.vn` và `admin@memofit.vn`; gọi generate-drill | 200; `aiCreditsRemaining = null`; `ai_credits_remaining` trong DB không đổi |
| TC-FEAT-TOEIC-009-09 | API | AI không khả dụng | Chạy API không có `GEMINI_API_KEY`; learner FREE gọi generate-drill | 503 `AI_UNAVAILABLE`; theo code credit vẫn bị trừ 1 (xác nhận rủi ro #2) |
| TC-FEAT-TOEIC-009-10 | API | Validation body generate-drill | Gửi không body; `{"count":9}`; `{"count":"3"}` | 400; 400; 200 với tối đa 3 item |
| TC-FEAT-TOEIC-009-11 | API | Bảo mật `/adaptive/drills` với FREE | Learner FREE có lỗi LISTENING chưa resolve, DB có câu PRO cùng kỹ năng; `GET /toeic/adaptive/drills` | Yêu cầu đúng: không trả nội dung PRO, `transcript`, `metadata`. Code hiện tại dự kiến không đạt (rủi ro #1) — ghi lại để sửa |
| TC-FEAT-TOEIC-009-12 | E2E | Vòng lặp trên web | Chạy `specs/02-curriculum-learning-loop.spec.ts`; thủ công: mở tab "Mục tiêu & Lỗi sai", bấm "AI Sinh bài sửa lỗi sai", chọn đáp án, bấm "Đã nắm vững" | Spec pass (lỗi LISTENING/DICTATION được ghi, hiện "(1)"); thẻ drill hiển thị, header credit giảm; chọn đáp án hiện phản hồi; mục lỗi biến mất và bộ đếm giảm |
| TC-FEAT-TOEIC-009-13 | API | (Theo đặc tả, code chưa đáp ứng) BR-PAY-07, BR-PAY-01: Free không được AI sinh biến thể | Learner Free gọi `POST /toeic/adaptive/generate-drill` | 403 `PRO_REQUIRED` từ API; không gọi Gemini; hạn mức không đổi; web không mở chức năng sinh bài cho Free |
| TC-FEAT-TOEIC-009-14 | API | (Theo đặc tả, code chưa đáp ứng) BR-PAY-07: Free ôn lại câu cũ đã sai | Learner Free có lỗi từ một câu READING đã làm sai; mở chế độ luyện khắc phục | Thấy danh sách lỗi; làm lại được đúng các câu đã sai thuộc quyền Free; response không chứa `correct_answer`, `transcript`, `metadata` trước khi nộp |
| TC-FEAT-TOEIC-009-15 | E2E | (Theo đặc tả, code chưa đáp ứng) BR-LIM-02: bài AI cho Pro có nhãn và nút báo lỗi | Đăng nhập Pro, sinh bài khắc phục, bấm báo lỗi ở một câu | Mỗi câu hiển thị nhãn "Bài tập luyện nhanh tạo bởi AI" và nút báo lỗi; báo lỗi được lưu và Admin xem được (nơi nhận chờ chốt N4) |
| TC-FEAT-TOEIC-009-16 | API | (Theo đặc tả, code chưa đáp ứng) BR-LIM-03: không trừ oan hạn mức | Pro gọi generate-drill khi AI lỗi (không có `GEMINI_API_KEY`); gửi 2 request giống nhau liên tiếp khi AI hoạt động | AI lỗi → 503 và hạn mức không đổi; 2 request trùng chỉ tính 1 lượt; giao diện hiện trạng thái chờ theo bước và khóa nút |
| TC-FEAT-TOEIC-009-17 | API | (Theo đặc tả, code chưa đáp ứng) BR-ADP-03: tự khắc phục sau N lần đúng ở các phiên khác nhau | Theo OQ-09 mặc định: có lỗi chủ điểm X; ngày 1 trả lời đúng 1 câu cùng chủ điểm, ngày 2 đúng tiếp; thử thêm: đúng 2 lần trong cùng ngày; đúng rồi sai rồi đúng | Chỉ sau 2 lần đúng liên tiếp ở 2 ngày khác nhau lỗi mới chuyển "Đã khắc phục"; 2 lần cùng ngày hoặc chuỗi bị ngắt bởi câu sai thì chưa; học viên không tự đánh dấu được (trừ lỗi từ vựng nếu OQ-09 giữ) |
| TC-FEAT-TOEIC-009-18 | API | (Theo đặc tả, code chưa đáp ứng) BR-ADP-01: nguồn thu thập và 3 nhãn | Lần lượt: sai 1 câu Listening; gõ sai 1 từ trong câu Dictation vẫn đạt; nộp Writing có lỗi ngữ pháp đã gặp ở bài trước; chấm Speaking | Mỗi lần sai tạo hoặc tăng đúng 1 lỗi; từ gõ sai được ghi kể cả khi câu đạt; Writing/Speaking chỉ ghi nhóm lỗi ngữ pháp lặp lại; mọi bản ghi có nhãn thuộc Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu, không còn DICTATION/PRONUNCIATION |
| TC-FEAT-TOEIC-009-19 | E2E | (Theo đặc tả, code chưa đáp ứng) BR-FND-02 + BR-ADP-01: "Quên" ở Nền tảng thành lỗi | Ở tab Nền tảng, đánh giá một thẻ là "Quên"; kiểm tra lại trong phiên và ngày hôm sau | Thẻ xuất hiện lại trong phiên và vào ngày hôm sau; Sổ lỗi sai có mục "Từ vựng yếu" cho từ đó; thẻ "Đã thuộc" giãn 3 → 7 → 14 ngày |
| TC-FEAT-TOEIC-009-20 | API | (Theo đặc tả, code chưa đáp ứng) BR-ONB-03: Daily Mix 3 nhiệm vụ từ dữ liệu | Hai learner có dữ liệu khác nhau (từ sắp quên, Part yếu, lỗi gần nhất) lấy Daily Mix | Mỗi người nhận đúng 3 nhiệm vụ theo OQ-03, khác nhau theo dữ liệu; không đề xuất nội dung vượt quyền gói hoặc ngoài hệ kỹ năng (OQ-01) |
| TC-FEAT-TOEIC-009-21 | API | (Theo đặc tả, code chưa đáp ứng) BR-ONB-04: Bản đồ điểm yếu | Learner có ≥ 5 lượt làm ở Part 5 và Part 2 với tỷ lệ sai khác nhau, 1 Part chỉ có 3 lượt | Part/chủ điểm xếp theo tỷ lệ sai trên 20 lượt gần nhất; Part dưới 5 lượt không được xếp hạng (OQ-04); có danh sách chủ đề từ vựng hay quên |
| TC-FEAT-TOEIC-009-22 | E2E | (Theo đặc tả, code chưa đáp ứng) BR-ADP-02 + BR-ONB-02: chế độ khắc phục và Dashboard | Từ Dashboard và từ tab Reading chọn "Luyện tập khắc phục điểm yếu"; mở Dashboard | Bài trả về chỉ gồm câu gắn nhãn học viên đang yếu (không ngẫu nhiên, không lấy câu mới nhất của cả kỹ năng); Dashboard hiển thị mức hoàn thành Nền tảng và từng kỹ năng |

> ⚠️ Lệch đặc tả BR-ADP-03, BR-PAY-07: TC-04 (học viên tự resolve), TC-06, TC-07, TC-09 (Free sinh drill bằng credit chung) và TC-08 (Pro không giới hạn, chờ OQ-06) mô tả hiện trạng code, trái đặc tả. Khi code được sửa theo đặc tả, thay các kịch bản này bằng TC-13, TC-16 và TC-17.

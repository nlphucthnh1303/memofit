---
id: features-toeic-feat-toeic-005-listening-toeic-part-1-4-va-chep-chinh-ta-dictation-levenshtein-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-005", "toeic", "listening", "toeic", "part", "chep", "chinh", "dictation", "levenshtein"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-005 - Listening TOEIC Part 1–4 và chép chính tả Dictation (Levenshtein)

- **Mã tính năng**: FEAT-TOEIC-005
- **Trạng thái**: Unverified

## 1. Kiến Trúc & Luồng Dữ Liệu

```mermaid
sequenceDiagram
  actor L as Học viên
  participant W as ListeningView.tsx
  participant T as useSpeech speechSynthesis
  participant R as toeic.route.js auth
  participant S as toeic.service.js
  participant G as subscriptionGuard
  participant E as errorAdaptive
  participant DB as PostgreSQL Prisma

  L->>W: Chọn tab Part ALL hoặc PART_1..PART_4
  W->>R: GET /toeic/practice?skill=LISTENING&part=PART_n
  R->>S: listPracticeExercises(userId, req.query, isStaff)
  S->>G: getUserAccessContext(userId)
  G->>DB: users + user_subscriptions, UPDATE reset credit nếu sang ngày
  S->>DB: questions.findMany kèm passage, collection, vocabularies
  S-->>W: accessContext + items đã qua sanitizeQuestionForLearner
  alt câu có audio_url
    W->>L: Thẻ audio phát file resolveAssetUrl(audio_url)
  else không có audio_url
    L->>W: Bấm Phát audio câu hỏi
    W->>T: speak(transcript hoặc options hoặc question_text, speed)
  end
  L->>W: Chọn option, gõ Dictation hoặc điền chỗ trống
  W->>R: POST /toeic/practice/:id/submit answer + studyTimeSeconds 45
  R->>S: submitPracticeExercise(userId, id, body)
  S->>DB: questions.findFirst id, is_delete 0, is_approved true
  S->>G: assertTierAccess(uid, access_tier), 403 PRO_REQUIRED
  S->>S: DICTATION computeDictationDiff, GAP_FILL_AUDIO so theo thứ tự, còn lại normalizeSentence
  S->>DB: BEGIN transaction
  opt isCorrect = false
    S->>E: logUserError(..., tx)
    E->>DB: user_error_logs tạo mới hoặc tăng occurrence_count
  end
  opt question.vocabulary_id có giá trị
    S->>DB: user_vocabulary_progress cập nhật SM-2
  end
  S->>DB: recordDailyActivity, user_streak_history và streak
  S-->>W: isCorrect, correctAnswer, explanation, transcript, dictationDetails
  W->>L: Kết quả, diff tô màu, transcript, giải thích
```

> ⚠️ Lệch đặc tả BR-LIS-01, BR-LIS-02, BR-LIS-04, BR-ADM-05: sơ đồ mô tả hiện trạng — âm thanh mặc định là TTS trình duyệt đọc `transcript` (nên transcript có sẵn ở client trước khi nộp), các lựa chọn Part 1/2 không được phát; đặc tả yêu cầu tệp âm thanh do Admin quản lý, phát đủ câu lựa chọn và chỉ mở transcript sau khi nộp.

## 2. Schema Dữ Liệu

### 2.1. `questions` (cột liên quan — `memofit-api/prisma/schema.prisma:391-432`, migration `20261126140834`)

| Cột | Kiểu Prisma / SQL | Mặc định | Ghi chú cho Listening |
|---|---|---|---|
| `id` | Int, SERIAL | autoincrement | Khóa chính, dùng làm `:id` khi nộp bài |
| `skill` | String? VARCHAR(30) | `'READING'` | `'LISTENING'` cho bài nghe; không phải enum DB |
| `toeic_part` | String? VARCHAR(30) | null | `PART_1`..`PART_4`; không có ràng buộc giá trị |
| `question_type` | enum `question_mode` | — (bắt buộc) | `LISTEN_SELECT`, `DICTATION`, `GAP_FILL_AUDIO` |
| `question_text` | String? | null | Đề bài hiển thị |
| `options` | Json? | null | Mảng chuỗi lựa chọn cho `LISTEN_SELECT` |
| `correct_answer` | String? | null | Đáp án; Dictation dùng khi thiếu `transcript`; Gap-fill dùng khi thiếu `metadata.answers` (tách dấu phẩy) |
| `wrong_answers` | Json? | null | Bị ẩn với người học |
| `explanation` | String? TEXT | null | Bị ẩn trong GET, trả về sau khi nộp |
| `audio_url` | String? VARCHAR(500) | null | Có giá trị thì web phát file; seed hiện để trống |
| `image_url` | String? VARCHAR(500) | null | Ảnh Part 1, đường dẫn tương đối `/uploads/...` |
| `transcript` | String? TEXT | null | Nội dung TTS đọc; đồng thời là đáp án Dictation |
| `metadata` | Json? | null | Gap-fill: `{ templateSentence, answers[] }` |
| `access_tier` | String VARCHAR(20) | `'FREE'` | `'PRO'` → khóa với người không PRO |
| `cefr_level` | String? VARCHAR(20) | `'B1'` | Bộ lọc `cefrLevel` |
| `grammar_point` | String? VARCHAR(150) | null | Dùng làm `errorPattern` khi sai (trừ Dictation) |
| `collection_id` | Int? | null | FK `collections.id`, ON DELETE SET NULL |
| `vocabulary_id` | Int? | null | FK `vocabularies.id`; có giá trị thì cập nhật SM-2 |
| `passage_id` | Int? | null | FK `reading_passages.id` (Listening trong seed không dùng) |
| `is_reference` | Boolean | `false` | Bộ lọc `onlyReference` |
| `template_id` | Int? | null | FK tự tham chiếu (Template bank, FEAT-TOEIC-010) |
| `is_approved` | Boolean? | `true` | Learner chỉ thấy và nộp được câu đã duyệt |
| `is_delete` | String BIT(1) | `'0'` | Xóa mềm |

Index: `@@index([skill, toeic_part, is_approved, is_delete])`, `@@index([is_reference, is_delete])`.

> ⚠️ Lệch đặc tả BR-LIS-04, BR-ADM-05: `transcript` đang là nguồn cho TTS nên được gửi cho người học trước khi nộp; chưa có trường bản dịch/từ khóa cho transcript song ngữ; `audio_url` chỉ nhập được dạng chuỗi qua API, chưa có upload/quản lý tệp ở Admin.

### 2.2. Bảng bị ghi khi nộp bài

| Bảng | Cột bị ghi | Điều kiện |
|---|---|---|
| `user_error_logs` (`schema.prisma:643-664`) | `user_id`, `skill`, `toeic_part`, `error_category`, `error_pattern` (≤ 250 ký tự), `source_type`, `question_id`, `vocabulary_id`, `detail` (JSONB `{ userAnswer, correctAnswer, missedWords }`), `occurrence_count`, `last_occurred_at`, `resolved = false` | Chấm sai |
| `user_vocabulary_progress` | Kết quả `calculateSM2` | `question.vocabulary_id` có giá trị |
| `user_streak_history` (`schema.prisma:143-153`, unique `user_id + study_date`) | `words_learned` (+1 nếu đúng), `study_time_seconds` | Mọi lần nộp |
| `users` | `current_streak`, `longest_streak`; `ai_credits_remaining`, `ai_credits_reset_at` (từ `getUserAccessContext`) | Theo `recordDailyActivity` và khi sang ngày mới |

### 2.3. Dữ liệu seed Listening (`seed_toeic_4skills.js:351-430`)

| Part | `question_type` | `access_tier` | Collection (tier) | Ghi chú |
|---|---|---|---|---|
| PART_1 | `LISTEN_SELECT` | FREE | Office & Workplace Essentials (FREE) | `image_url = '/uploads/toeic/office-meeting.svg'`, 4 option có tiền tố "A. ".."D. " |
| PART_2 | `LISTEN_SELECT` | FREE | Business Travel & Transit (FREE) | 3 option |
| PART_3 | `DICTATION` | FREE | Contracts & Negotiations (PRO) | `transcript` = `correct_answer` (14 từ) |
| PART_4 | `GAP_FILL_AUDIO` | PRO | Finance & Logistics (PRO) | `metadata.answers = ['shipment', 'inventory']` |

Không câu nào có `audio_url`. Tài khoản kiểm thử: `learner@memofit.vn` (USER), `prolearner@memofit.vn` (PRO_USER + gói `PRO_6M`), mật khẩu chung `Learner@123456`; `admin@memofit.vn` / `Admin@123456`.

> ⚠️ Lệch đặc tả BR-LIS-03, BR-PAY-03: PART_3/PART_4 trong seed là Dictation/Gap-fill, không phải bộ 1 audio + 3 câu trắc nghiệm; PART_3 để FREE trong khi Free chỉ gồm bộ mẫu Part 1, 2 (Listening).

## 3. DTOs & Validation

### 3.1. Zod (`memofit-api/src/validators/toeic.validators.js`)

```js
const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID phải là số nguyên dương')
});

const listPracticeQuerySchema = z.object({
  skill: z.enum(['FOUNDATION', 'LISTENING', 'READING', 'SPEAKING', 'WRITING']).optional(),
  part: z.string().trim().max(40).optional(),
  collectionId: z.coerce.number().int().positive().optional(),
  cefrLevel: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  includeUnapproved: z.enum(['true', 'false']).optional(),
  onlyReference: z.enum(['true', 'false']).optional()
});

const submitPracticeSchema = z.object({
  answer: z.union([z.string(), z.array(z.any()), z.record(z.string(), z.any())]),
  responseTimeMs: z.coerce.number().int().min(0).optional().default(0),
  studyTimeSeconds: z.coerce.number().int().min(0).optional().default(0)
});
```

Middleware `validate` trả 400 `{ success: false, error: { code: 'VALIDATION_ERROR', message: 'Dữ liệu không hợp lệ', details: [{ path, message }] } }`. Body được thay bằng dữ liệu đã parse (có mặc định); query và params đã parse chỉ được lưu vào `req.validatedQuery` / `req.validatedParams`, controller vẫn đọc `req.query` / `req.params`.

### 3.2. TypeScript (`memofit-web/src/services/toeicService.ts`)

```ts
export interface AccessContext {
  isPro: boolean;
  aiCreditsRemaining: number | null;
  dailyLimit: number;
  role: string;
}

export interface ToeicExercise {
  id: number;
  skill?: string | null;
  toeic_part?: string | null;
  cefr_level?: string | null;
  grammar_point?: string | null;
  vocabulary_tags?: string[] | null;
  audio_url?: string | null;
  image_url?: string | null;
  transcript?: string | null;
  metadata?: {
    pairs?: { left: string; right: string }[];
    tokens?: string[];
    translation?: string;
    sentence?: string;
    errorTarget?: string;
    correction?: string;
    templateSentence?: string;
    answers?: string[];
  } | null;
  access_tier?: string;
  isLocked?: boolean;
  question_type: string;
  question_text: string;
  options?: string[] | null;
  passage?: { id: number; title: string; content: string; level?: string | null; audio_url?: string | null } | null;
  collection?: { id: number; title: string; cefr_level?: string | null } | null;
}

export interface DictationWordDiff {
  expected: string;
  actual: string;
  status: 'correct' | 'wrong' | 'missing' | 'extra';
}

export interface PracticeSubmitResult {
  questionId: number;
  questionType: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation?: string | null;
  transcript?: string | null;
  passageContent?: string | null;
  dictationDetails?: {
    distance: number;
    accuracyPercent: number;
    isExact: boolean;
    isPassed: boolean;
    diff: DictationWordDiff[];
    missedWords: string[];
  } | null;
}
```

Hàm gọi API: `toeicService.getPractice({ skill, part?, collectionId?, cefrLevel? })` → `GET /toeic/practice`; `toeicService.submitPractice(questionId, { answer, responseTimeMs?, studyTimeSeconds? })` → `POST /toeic/practice/:id/submit`. `apiClient` trả về envelope (`response.data`), service lấy tiếp `.data`; lỗi bị chuyển thành `{ message, code, status }`.

Đối chiếu field: shape response khớp type, trừ `correctAnswer` (API có thể trả `null` vì `correct_answer String?`) và `question_text` (type bắt buộc `string`, cột cho phép `null`). Response còn có các field không khai báo trong type (`vocabularies`, `is_reference`, `template_id`, `is_approved`...), web không dùng.

## 4. Logic Nghiệp Vụ Cốt Lõi

### 4.1. Chuẩn hóa (`toeic.service.js:14-25`)
- `normalizeToken(str)`: `lowercase` → xóa các ký tự `. , ! ? ; : ' " ( ) [ ] { }` → `trim`. Không xử lý dấu gạch nối, gạch ngang dài, khoảng trắng bên trong.
- `normalizeSentence(str)`: `lowercase` → thay các ký tự trên bằng khoảng trắng → gộp khoảng trắng → `trim`. `normalizeSentence(null) === normalizeSentence('')`.

### 4.2. `computeDictationDiff(expectedText, userText)` (`toeic.service.js:27-82`)
1. Tách hai chuỗi theo khoảng trắng (giữ token gốc để hiển thị), chuẩn hóa từng token bằng `normalizeToken`.
2. Bảng DP `(m+1)×(n+1)`: `dp[i][0] = i`, `dp[0][j] = j`, `dp[i][j] = min(dp[i-1][j] + 1, dp[i][j-1] + 1, dp[i-1][j-1] + cost)` với `cost = 0` khi hai token chuẩn hóa bằng nhau — đúng định nghĩa Levenshtein mức từ, chi phí O(m·n).
3. Truy vết từ `(m, n)` về `(0, 0)` theo thứ tự ưu tiên: khớp → `correct`; thay thế → `wrong`; xóa → `missing`; còn lại → `extra`. Đường truy vết luôn là một phép căn chỉnh tối thiểu hợp lệ; khi hòa chi phí, thay thế được ưu tiên nên vị trí `wrong`/`extra` có thể không trực quan (ví dụ `I'd like` vs `I would like` → `extra(I)`, `wrong(I'd→would)`).
4. `distance = dp[m][n]`; `accuracyPercent = max(0, round((maxLen − distance) / maxLen × 100))` với `maxLen = max(m, n, 1)`; `isExact = distance === 0`; `isPassed = accuracyPercent >= 85`; `missedWords` = token gốc của các mục `missing` và `wrong`.

Kết quả chạy thử bản trích nguyên văn của hàm (Node, không dùng DB), transcript seed 14 từ "We need to finalize the renewal clause before sending the contract to our client.":

| Câu học viên nhập | distance | accuracy | isPassed |
|---|---|---|---|
| Nguyên văn | 0 | 100 | true |
| Viết thường, bỏ dấu câu | 0 | 100 | true |
| Thiếu 1 từ | 1 | 93 | true |
| Sai 2 từ (`finalise`, `renew`) | 2 | 86 | true |
| 3 lỗi | 3 | 79 | false |
| "We need to finalize the contract." (input của E2E) | 8 | 43 | false |
| Nguyên văn + 4 từ thừa | 4 | 78 | false (`missedWords` rỗng) |
| Chuỗi rỗng | 14 | 0 | false |

Ca biên khác: câu 7 từ thiếu 1 → 86 (đạt); câu 6 từ sai 1 → 83 (trượt); `well-known` vs `well known` → 2 lỗi; `I'd` vs `I would` → 2 lỗi; `manager's` vs `managers` → khớp; transcript và câu nhập đều rỗng → 100 (đạt). 400×400 token chạy khoảng 6 ms.

> ⚠️ Lệch đặc tả BR-LIS-05, BR-ADP-01: đặc tả không có ngưỡng 85%; bài "đạt" vẫn có thể có từ sai nhưng không ghi vào Sổ lỗi; Dictation chép cả câu đơn, không theo từng câu rời trong đoạn Part 3/4.

### 4.3. Chấm các dạng khác (`toeic.service.js:534-561`)
- `GAP_FILL_AUDIO`: `expected = metadata.answers` hoặc `correct_answer.split(',')`; `submitted` = mảng `answer` chuẩn hóa hoặc chuỗi tách dấu phẩy; đúng khi số lượng bằng nhau và từng vị trí khớp sau `normalizeToken` (phân biệt thứ tự).
- `LISTEN_SELECT`: không có nhánh riêng, rơi vào nhánh mặc định `normalizeSentence(answer) === normalizeSentence(correct_answer)`; web gửi nguyên chuỗi option nên khớp với dữ liệu seed.

### 4.4. Khóa PRO
- `isPro` (`subscriptionGuard.service.js:63-66`): `role === 'PRO_USER'` hoặc role thuộc `ADMIN`, `SUPER_ADMIN`, `MODERATOR` hoặc có `user_subscriptions` `status = 'ACTIVE'` và `end_date > now`.
- GET: `sanitizeQuestionForLearner` (`toeic.service.js:98-120`) thay câu PRO bằng bản rút gọn `isLocked: true`; staff (`STAFF_CONTENT`) nhận bản thô.
- POST: `assertTierAccess(uid, question.access_tier)` ném `AppError(403, 'PRO_REQUIRED')` trước khi chấm và trước transaction ghi kết quả (riêng `getUserAccessContext` bên trong vẫn có thể cập nhật cột reset credit của `users`).
- Chỉ xét `questions.access_tier`; tier của `collections` không được kiểm tra.

> ⚠️ Lệch đặc tả BR-PAY-03: quyền Free/Pro theo cờ từng câu do dữ liệu quyết định, không theo Part/bộ đề (Free: bộ mẫu Part 1, 2; Pro: đủ Part, Dictation và Highlight đầy đủ).

### 4.5. Điểm SM-2 và ghi nhận
- `sm2Score` (`toeic.service.js:563-569`): đúng và `responseTimeMs < 4000` → 5, `< 9000` → 4, còn lại 3; sai → 1. Web không gửi `responseTimeMs` nên câu đúng luôn được 5 (chỉ có tác dụng khi câu có `vocabulary_id`).
- Ghi lỗi qua `errorAdaptive.logUserError` trong cùng transaction: tìm bản ghi chưa xử lý cùng `user_id + skill + error_pattern` để tăng `occurrence_count`, nếu không có thì tạo mới (`errorAdaptive.service.js:25-64`). Chi tiết vòng lặp thích ứng thuộc FEAT-TOEIC-009.

> ⚠️ Lệch đặc tả BR-ADP-01: nhãn lỗi là `DICTATION`/`GRAMMAR`, chưa theo 3 nhãn Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu.

## 5. Giao Diện

`memofit-web/src/features/listening/ListeningView.tsx` (render tại `App.tsx:120`, nhận `onOpenPayment` mở `PaymentModal`):
- **State**: `partFilter`, `exercises`, `isLoading`, `loadError`, `speed` (0.85 / 1 / 1.15), `answersMap` (Dictation và option đã chọn), `gapAnswersMap`, `resultsMap`, `submittingId`.
- **Tải dữ liệu**: `loadExercises` gọi `toeicService.getPractice({ skill: 'LISTENING', part? })` mỗi khi đổi tab; lỗi hiển thị `ErrorAlert` có nút thử lại; đang tải hiển thị `Skeleton`.
- **Audio**: có `audio_url` → thẻ `audio controls`; không có → nút "Phát audio câu hỏi"/"Dừng phát" gọi `useSpeech().speak(script, speed)` với `script = transcript`, hoặc nối `options` nếu Part 1 không có transcript, hoặc `question_text`. `useSpeech` hủy câu đang đọc, đặt `lang = 'en-US'`, `rate = speed`. `isSpeaking` là trạng thái chung nên mọi thẻ cùng đổi nhãn khi đang đọc.

> ⚠️ Lệch đặc tả BR-LIS-06, BR-ADM-05: tốc độ là 0.85/1/1.15 (đặc tả 0.8/1.0/1.2) và chỉ áp cho TTS, không áp cho thẻ `audio`; âm thanh mặc định là TTS trình duyệt thay vì tệp do Admin quản lý.
- **Ảnh**: `resolveAssetUrl(image_url)` ghép origin rút từ `VITE_API_URL` (chỉ bóc `/api/v1`).
- **Làm bài**: Dictation → `Textarea` + nút "Chấm chính tả (Levenshtein)" (vô hiệu khi rỗng); Gap-fill → các `Input` "Chỗ trống [n]" theo số phần tử `metadata.answers` (mặc định 2) + nút "Kiểm tra đáp án điền từ"; câu có `options` → mỗi option là một nút, bấm là nộp ngay. Mọi lần nộp gửi `studyTimeSeconds: 45`.

> ⚠️ Lệch đặc tả BR-LIS-01, BR-LIS-02: lựa chọn Part 1/Part 2 hiển thị sẵn bằng chữ và không được phát thành âm thanh; đặc tả yêu cầu phát 4 câu mô tả (Part 1), câu hỏi + 3 phản hồi (Part 2) và ẩn chữ lúc nghe.
- **Kết quả**: khung đúng/sai; với Dictation hiển thị badge "Độ chính xác: n%", `ProgressBar`, diff (`correct` hiện từ đúng, `wrong` gạch từ đã nhập → từ đúng, `missing` hiện "[thiếu: từ]", `extra` gạch ngang); hiển thị `transcript` và `explanation`. Đúng → toast thành công + `refreshStreak()`; sai → toast cảnh báo.

> ⚠️ Lệch đặc tả BR-LIS-04, BR-LIS-05: transcript sau khi nộp chỉ có tiếng Anh, không bôi đậm từ khóa; từ thiếu tô màu accent thay vì đỏ; Gap-fill không chỉ ra ô sai.
- **Khóa PRO**: item `isLocked` hiển thị thẻ PRO, `question_text` thay thế và nút "Mở khóa PRO".
- **Bộ đếm**: "Hoàn thành phiên" = số kết quả đúng / tổng số item (kể cả item bị khóa).

## 6. Kịch Bản Kiểm Thử Xác Minh

| Mã | Loại (API/E2E/Unit) | Kịch bản | Bước | Kết quả mong đợi |
|---|---|---|---|---|
| TC-FEAT-TOEIC-005-01 | API | Learner FREE lấy danh sách Listening | Login `learner@memofit.vn`; `GET /api/v1/toeic/practice?skill=LISTENING` | 200; 4 item sắp theo Part; PART_4 `isLocked: true`, không có `options`/`transcript`; các item khác không có `correct_answer`, `wrong_answers`, `explanation` |
| TC-FEAT-TOEIC-005-02 | API | Không lộ đáp án Dictation/Gap-fill trong GET | Như 01, kiểm tra item PART_3 và (bằng tài khoản PRO) PART_4 | Không có `transcript` của câu Dictation, không có `metadata.answers` (hiện tại dự kiến trượt — Rủi ro #1) |
| TC-FEAT-TOEIC-005-03 | API | Dictation đúng nguyên văn | `POST /practice/<id PART_3>/submit` với transcript gốc | 200; `isCorrect: true`, `accuracyPercent: 100`, `isExact: true`; không có dòng `user_error_logs` mới |
| TC-FEAT-TOEIC-005-04 | API | Dictation sai nhiều từ | Nộp `"We need to finalize the contract."` | `isCorrect: false`, `distance: 8`, `accuracyPercent: 43`; 1 dòng `user_error_logs` `skill = 'LISTENING'`, `error_category = 'DICTATION'`, `source_type = 'DICTATION'` |
| TC-FEAT-TOEIC-005-05 | Unit | Ngưỡng 85% của `computeDictationDiff` | Gọi hàm với transcript 14 từ: sai 2 từ, sai 3 từ; câu 6 từ sai 1 từ; câu 7 từ thiếu 1 từ | 86 → đạt; 79 → trượt; 83 → trượt; 86 → đạt |
| TC-FEAT-TOEIC-005-06 | API | FREE nộp câu PRO | Learner FREE `POST /practice/<id PART_4>/submit` | 403 `PRO_REQUIRED`; không ghi `user_error_logs`, `user_streak_history` |
| TC-FEAT-TOEIC-005-07 | API | PRO làm Gap-fill | `prolearner@memofit.vn` nộp `["shipment","inventory"]`, rồi `["inventory","shipment"]`, rồi `["Shipment.", " inventory"]` | Lần 1 đúng; lần 2 sai (phân biệt thứ tự); lần 3 đúng (chuẩn hóa) |
| TC-FEAT-TOEIC-005-08 | API | `LISTEN_SELECT` Part 1 | Nộp nguyên chuỗi option A; nộp `"A"` | Lần 1 `isCorrect: true`; lần 2 `false` và ghi lỗi `error_category = 'GRAMMAR'` (ghi nhận Rủi ro #8) |
| TC-FEAT-TOEIC-005-09 | API | Validation và không tìm thấy | Nộp không có `answer`; `id = abc`; `id` không tồn tại; `GET ?cefrLevel=Z9` | 400 `VALIDATION_ERROR`; 400; 404 `NOT_FOUND`; 400 |
| TC-FEAT-TOEIC-005-10 | API | Staff và câu chưa duyệt | `admin@memofit.vn` gọi `GET ?skill=LISTENING&includeUnapproved=true`; learner gọi cùng query | Admin nhận bản ghi thô có `correct_answer`; learner vẫn chỉ nhận câu đã duyệt, đã ẩn đáp án |
| TC-FEAT-TOEIC-005-11 | E2E | Giao diện tab Listening | Mở web, vào tab Listening: xem ảnh Part 1, bấm phát audio, đổi tốc độ, nộp Dictation, bấm "Mở khóa PRO" ở PART_4 | Ảnh tải được (hiện dự kiến 404 — Rủi ro #3); TTS đọc và nút đổi "Dừng phát"; diff tô màu và badge độ chính xác; `PaymentModal` mở |
| TC-FEAT-TOEIC-005-12 | E2E | Spec có sẵn | Chạy `e2e/specs/02-curriculum-learning-loop.spec.ts` | Pass, gồm bước Dictation (accuracy trong khoảng 20–85) và kiểm tra `user_error_logs` LISTENING/DICTATION |
| TC-FEAT-TOEIC-005-13 | E2E | BR-LIS-01 · Part 1 phát 4 câu mô tả, ẩn chữ khi nghe | Mở câu Part 1, bấm phát | Ảnh hiển thị; phát lần lượt 4 câu (A–D) từ tệp audio; khi nghe chỉ có nhãn A/B/C/D, chữ chỉ hiện sau khi nộp (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-005-14 | E2E | BR-LIS-02 · Part 2 phát câu hỏi + 3 phản hồi | Mở câu Part 2, bấm phát, chọn rồi nộp | Audio gồm câu hỏi và 3 phản hồi; chữ phản hồi ẩn khi nghe (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-005-15 | API/E2E | BR-LIS-03 · Part 3/4 một audio + 3 câu hỏi | `GET /toeic/practice?skill=LISTENING&part=PART_3`; mở trên web | API trả nhóm gồm 1 audio và 3 câu trắc nghiệm; web hiển thị 3 câu liên tiếp dưới một trình phát; chấm xác định từng câu (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-005-16 | API/E2E | BR-LIS-04 · Transcript song ngữ chỉ mở sau khi nộp | GET danh sách; nộp một câu; xem kết quả | GET không có `transcript`; response nộp có transcript tiếng Anh + bản dịch tiếng Việt + từ khóa; web bôi đậm từ khóa (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-005-17 | E2E | BR-LIS-05 · Dictation từng câu rời, bôi đỏ từ thiếu/sai | Mở Dictation của một đoạn Part 3/4, chép từng câu; nộp Gap-fill sai 1 ô | Mỗi câu có nút phát riêng; từ thiếu và từ sai đều bôi đỏ; Gap-fill chỉ ra đúng ô sai (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-005-18 | E2E | BR-LIS-06 · Tốc độ 0.8/1.0/1.2 cho cả tệp audio | Chọn từng tốc độ với câu có `audio_url` và câu dùng TTS | Có đúng 3 nút 0.8×/1.0×/1.2×; `audio.playbackRate` và tốc độ TTS đổi theo (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-005-19 | API | BR-PAY-03, OQ-07 · Free chỉ bộ mẫu Part 1, 2 | Learner FREE: GET Listening, nộp câu PART_3 | Part 3/4 `isLocked: true`; nộp PART_3 → 403 `PRO_REQUIRED`; Transcript/Dictation/Highlight của Free theo kết quả OQ-07 (theo đặc tả, code chưa đáp ứng — seed để PART_3 FREE) |
| TC-FEAT-TOEIC-005-20 | API | BR-ADP-01 · Ghi từng từ sai Dictation, đúng nhãn | Nộp Dictation sai 2 từ (86%, vẫn đạt); nộp LISTEN_SELECT sai | Mỗi từ sai/thiếu có bản ghi Sổ lỗi dù bài đạt; nhãn thuộc Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-005-21 | E2E | BR-ADM-05 · Admin quản lý ảnh và tệp audio | Admin tạo câu Listening Part 1: tải ảnh + tệp audio, nhập transcript; learner mở câu | Admin có ô tải ảnh/audio; web phát đúng tệp `audio_url`, ảnh tải được (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-005-22 | E2E | BR-LIM-03 · Chống nộp lặp, không dùng AI | Bấm đúp "Chấm chính tả (Levenshtein)", theo dõi network | Chỉ 1 request submit; không có lời gọi `/ai/*`; `ai_credits_remaining` không đổi (theo đặc tả, code dự kiến đáp ứng) |

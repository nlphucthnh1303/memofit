---
id: features-toeic-feat-toeic-006-reading-toeic-part-5-7-va-gia-su-ai-socratic-khoa-ngu-canh-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-006", "toeic", "reading", "toeic", "part", "gia", "socratic", "khoa", "ngu", "canh"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-006 - Reading TOEIC Part 5–7 và gia sư AI Socratic khóa ngữ cảnh

- **Mã tính năng**: FEAT-TOEIC-006
- **Trạng thái**: Unverified

## 1. Kiến Trúc & Luồng Dữ Liệu

```mermaid
sequenceDiagram
  actor L as Học viên
  participant W as ReadingView.tsx
  participant D as AiTutorDrawer.tsx
  participant T as toeic.route.js auth
  participant A as ai.route.js auth
  participant C as ai.controller.js
  participant AI as ai.service.js Gemini
  participant E as errorAdaptive
  participant DB as PostgreSQL Prisma

  L->>W: Chọn tab ALL hoặc PART_5..PART_7
  W->>T: GET /toeic/practice?skill=READING&part=PART_n
  T-->>W: items kèm passage, câu PRO bị khóa không kèm passage
  L->>W: Bấm một option
  W->>T: POST /toeic/practice/:id/submit answer + studyTimeSeconds 40
  T->>DB: assertTierAccess, chấm, ghi user_error_logs nếu sai, user_streak_history
  T-->>W: isCorrect, correctAnswer, explanation, passageContent
  W->>L: Khung kết quả, nếu sai hiện Đáp án và nút Hỏi Gia sư AI
  L->>W: Bấm Hỏi Gia sư AI (Socratic)
  W->>D: mở drawer, isLoading true, feedback cũ chưa reset
  W->>A: POST /ai/analyze-error mode SOCRATIC, hintLevel 1, questionId, passageContent, correctAnswer
  A->>C: validate analyzeErrorSchema rồi analyzeError
  opt có questionId
    C->>DB: questions.findFirst id, is_delete 0, kèm passage.content
  end
  C->>AI: analyzeGrammarError(questionText, userAnswer, correctAnswer, passage, mode, hintLevel)
  AI->>AI: dựng prompt SOCRATIC hoặc EXPLAIN, generateContent, JSON.parse
  alt Gemini lỗi hoặc thiếu khóa hoặc JSON hỏng
    AI-->>C: throw 503 AI_UNAVAILABLE
    C-->>W: 503 qua errorHandler
    W->>D: feedback.explanation là thông báo lỗi
  else thành công
    AI-->>C: explanation, error_pattern, suggestion, evidence_clue, revealAnswer
    opt error_pattern khác rỗng
      C->>E: logUserError ngoài transaction
      E->>DB: user_error_logs tạo mới hoặc tăng occurrence_count
    end
    C-->>W: 200 feedback, không trừ AI credit
    W->>D: hiển thị manh mối, ẩn đáp án khi revealAnswer false
  end
  L->>D: Bấm Xem đáp án và giải thích đầy đủ
  D->>W: onRequestFullExplain
  W->>A: POST /ai/analyze-error mode EXPLAIN, hintLevel 2
```

> ⚠️ Lệch đặc tả BR-TUT-02, BR-PAY-06: sơ đồ mô tả hiện trạng — trợ lý chỉ mở sau khi đã nộp sai và đáp án đã hiện, lời gọi trợ lý không trừ hạn mức; đặc tả yêu cầu gợi ý theo nấc khi chưa nộp và Free giới hạn khoảng 5 câu hỏi/ngày.

## 2. Schema Dữ Liệu

### 2.1. `reading_passages` (`schema.prisma:270-281`, có từ trước, không đổi)

| Cột | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `id` | Int, SERIAL | autoincrement | Khóa chính |
| `title` | String VARCHAR(255) | — | Hiển thị đầu cột passage |
| `content` | String TEXT | — | Nội dung đoạn văn, đưa vào prompt gia sư |
| `level` | String? VARCHAR(50) | null | Ví dụ `B1`, `B2` |
| `audio_url` | String? VARCHAR(500) | null | Có trả về nhưng Reading không dùng |
| `is_delete` | String BIT(1) | `'0'` | Xóa mềm (không lọc khi `include passage`) |

Quan hệ: `questions.passage_id` → `reading_passages.id`, ON DELETE SET NULL.

### 2.2. `questions` (cột dùng cho Reading — `schema.prisma:391-432`, migration `20261126140834`)

| Cột | Kiểu | Mặc định | Ghi chú cho Reading |
|---|---|---|---|
| `skill` | String? VARCHAR(30) | `'READING'` | Bộ lọc `skill=READING` |
| `toeic_part` | String? VARCHAR(30) | null | `PART_5`, `PART_6`, `PART_7` |
| `question_type` | enum `question_mode` | — | Seed dùng `MULTIPLE_CHOICE`, `SENTENCE_INSERTION`, `PARAPHRASE`; enum còn có `COLLOCATION_MATCHING`, `SENTENCE_BUILDING`, `ERROR_CORRECTION`, `CLOZE_TEST` |
| `question_text` | String? | null | Đề bài, gửi lên gia sư AI |
| `options` | Json? | null | Mảng chuỗi lựa chọn |
| `correct_answer` | String? | null | Ẩn trong GET, trả về sau khi nộp |
| `explanation` | String? TEXT | null | Ẩn trong GET, trả về sau khi nộp |
| `metadata` | Json? | null | `pairs`, `tokens`, `translation`, `sentence`, `errorTarget`, `correction` tùy dạng — không bị ẩn |
| `passage_id` | Int? | null | Có giá trị với Part 6/7 |
| `grammar_point` | String? VARCHAR(150) | null | Dùng làm `error_pattern` khi submit sai |
| `access_tier` | String VARCHAR(20) | `'FREE'` | `'PRO'` → khóa với người không PRO (chỉ ở practice) |
| `is_approved` | Boolean? | `true` | Practice chỉ trả câu đã duyệt cho người học; analyze-error không xét |
| `is_ai_generated` | Boolean? | `false` | Câu AI sinh chờ duyệt |

> ⚠️ Lệch đặc tả BR-RDG-04, BR-RDG-05: chưa có trường dẫn chứng (vị trí câu/đoạn chứa thông tin trả lời) và giải thích cho từng phương án nhiễu; `explanation` chỉ có một đoạn cho đáp án đúng.

### 2.3. Bảng bị ghi
- `user_error_logs` (`schema.prisma:643-664`): ghi khi submit sai (`error_pattern` = `grammar_point`) và khi analyze-error trả `error_pattern` khác rỗng (`detail` = `{ userAnswer, correctAnswer }` do client gửi).
- `user_streak_history`, `user_vocabulary_progress`, `users` (streak, reset credit): như FEAT-TOEIC-005 mục 2.2.
- `analyze-error` không ghi `users.ai_credits_remaining`.

### 2.4. Dữ liệu seed Reading (`seed_toeic_4skills.js:273-285, 431-523`)

| Part | `question_type` | `access_tier` | Collection (tier) | Passage | Đáp án |
|---|---|---|---|---|---|
| PART_5 | `MULTIPLE_CHOICE` | FREE | Office & Workplace Essentials (FREE) | — | `efficiently` |
| PART_5 | `MULTIPLE_CHOICE` | FREE | Contracts & Negotiations (PRO) | — | `comply with` |
| PART_6 | `SENTENCE_INSERTION` | FREE | Office & Workplace Essentials (FREE) | Internal Office Software Rollout Memo | Câu chèn vị trí [3] |
| PART_7 | `PARAPHRASE` | PRO | Finance & Logistics (PRO) | Harbor Logistics Vendor Notice & Reply | Câu diễn đạt "không tính phí lưu kho" |
| PART_5 | `MULTIPLE_CHOICE` | FREE | Contracts & Negotiations (PRO) | — | `Should` (`is_approved = false`, không hiện với người học) |

> ⚠️ Lệch đặc tả BR-RDG-02, BR-PAY-03: passage Part 6 có 3 chỗ trống và chỉ 1 câu hỏi (đặc tả: 4 chỗ trống gồm điền từ và điền câu); câu PART_6 để FREE trong khi Free chỉ gồm bộ mẫu Part 5 ở Reading.

## 3. DTOs & Validation

### 3.1. Zod — `analyzeErrorSchema` (`memofit-api/src/validators/admin.validators.js:243-251`)

```js
const analyzeErrorSchema = z.object({
  questionText: z.string().trim().min(1, 'questionText không được để trống'),
  userAnswer: z.string().trim().min(1, 'userAnswer không được để trống'),
  correctAnswer: z.string().trim().min(1, 'correctAnswer không được để trống'),
  passageContent: z.string().optional().nullable(),
  mode: z.enum(['SOCRATIC', 'EXPLAIN']).optional().default('SOCRATIC'),
  hintLevel: z.coerce.number().int().min(1).max(3).optional().default(1),
  questionId: z.coerce.number().int().positive().optional().nullable()
});
```

Practice (`listPracticeQuerySchema`, `submitPracticeSchema`, `idParamSchema`) dùng chung với FEAT-TOEIC-005 (technical-spec mục 3.1). `submitPracticeSchema.answer` cho phép `z.array(z.any())` nên mảng có phần tử `null` vẫn qua validation.

### 3.2. TypeScript (web)

`memofit-web/src/services/learningService.ts`:

```ts
export interface AnalyzeErrorPayload {
  questionText: string;
  userAnswer: string;
  correctAnswer: string;
  passageContent?: string | null;
  mode?: 'SOCRATIC' | 'EXPLAIN';
  hintLevel?: number;
  questionId?: number | null;
}

export interface AnalyzeErrorFeedback {
  explanation: string;
  error_pattern?: string;
  suggestion?: string;
  evidence_clue?: string;
  revealAnswer?: boolean;
}
```

`learningService.analyzeError(questionTextOrPayload: string | AnalyzeErrorPayload, userAnswer?, correctAnswer?)` gửi `POST /ai/analyze-error`; dạng chuỗi tự thêm `mode: 'SOCRATIC'`, `hintLevel: 1` (không còn nơi gọi dạng này). `startStageSession`/`completeStageSession` gọi `POST /curriculum/stages/:id/session/start|complete` nhưng không còn nơi dùng trong web.

`memofit-web/src/features/lesson/AiTutorDrawer.tsx`:

```ts
export interface AiTutorFeedback {
  explanation: string;
  error_pattern?: string;
  suggestion?: string;
  evidence_clue?: string;
  revealAnswer?: boolean;
}

interface AiTutorDrawerProps {
  isOpen: boolean;
  userAnswer: string;
  correctAnswer: string;
  feedback: AiTutorFeedback | null;
  isLoading: boolean;
  onRequestFullExplain?: () => void;
  onContinue: () => void;
}
```

`ToeicExercise`, `PracticeSubmitResult` trong `toeicService.ts` như FEAT-TOEIC-005 mục 3.2.

Đối chiếu field: response analyze-error (`explanation`, `error_pattern`, `suggestion`, `evidence_clue`, `revealAnswer`) khớp đúng `AnalyzeErrorFeedback` và `AiTutorFeedback` (hai type trùng nội dung, khai báo riêng). Web gửi đủ field bắt buộc khi mở gia sư sau một lần sai (`userAnswer` = option đã chọn, `correctAnswer` = `result.correctAnswer`).

## 4. Logic Nghiệp Vụ Cốt Lõi

### 4.1. Chấm câu Reading (`toeic.service.js:521-561`)
- Nhánh mặc định (MCQ, `SENTENCE_INSERTION`, `PARAPHRASE`, `ERROR_CORRECTION`): `normalizeSentence(answer) === normalizeSentence(correct_answer)`; `normalizeSentence` hạ chữ thường, đổi `. , ! ? ; : ' " ( ) [ ] { }` thành khoảng trắng, gộp khoảng trắng.
- `COLLOCATION_MATCHING`: đúng khi `metadata.pairs` không rỗng, số cặp nộp bằng số cặp chuẩn và mỗi cặp chuẩn có một cặp nộp trùng `left` và `right` sau `normalizeToken`.
- `SENTENCE_BUILDING`: nối mảng token bằng khoảng trắng rồi so như nhánh mặc định.
- Khóa PRO, ghi lỗi, SM-2, hoạt động ngày: như FEAT-TOEIC-005 mục 4.4–4.5.

### 4.2. Gia sư AI — chọn ngữ cảnh (`ai.controller.js:128-162`)
1. Lấy `questionText`, `userAnswer`, `correctAnswer`, `passageContent = ''`, `mode = 'SOCRATIC'`, `hintLevel = 1`, `questionId = null` từ body đã validate.
2. `resolvedPassage = passageContent` của client nếu khác rỗng.
3. Có `questionId` → đọc câu (`id`, `is_delete = '0'`); chỉ khi `resolvedPassage` rỗng mới dùng `passage.content` trong DB. Câu đọc được chỉ còn được dùng cho `skill`, `toeic_part`, `id`, `vocabulary_id` khi ghi lỗi.
4. Gọi `aiService.analyzeGrammarError(questionText.trim(), userAnswer.trim(), correctAnswer.trim(), { passageContent: resolvedPassage, mode, hintLevel })`.

> ⚠️ Lệch đặc tả BR-TUT-01: server dùng câu hỏi/đáp án do client gửi và không nạp giải thích gốc (`explanation`); đặc tả yêu cầu hệ thống tự nạp đoạn văn, câu hỏi, đáp án đúng, giải thích gốc và phương án vừa chọn.

### 4.3. Gia sư AI — prompt và kết quả (`ai.service.js:222-296`)
- `isSocratic = mode === 'SOCRATIC' && Number(hintLevel) < 2`.
- `passageContext` = khối `Ngữ cảnh đoạn văn gốc` bọc `"""…"""` khi có passage.
- Prompt SOCRATIC: vai gia sư Scaffolding, câu "TUYỆT ĐỐI KHÔNG tiết lộ trực tiếp đáp án đúng", chèn câu hỏi, lựa chọn của học viên và đáp án đúng ("chỉ dùng để tự đối chiếu"); yêu cầu `explanation` < 55 từ không ghi đáp án, `error_pattern`, `suggestion` là câu hỏi gợi mở < 25 từ, `evidence_clue` trích cụm manh mối.
- Prompt EXPLAIN: giải thích vì sao sai và vì sao đáp án đúng (< 75 từ), `error_pattern`, mẹo nhớ < 25 từ, `evidence_clue`.
- Model: `GEMINI_MODEL_NAME` (mặc định `gemini-2.5-flash`), `responseMimeType: 'application/json'`; kết quả `cleanAiJsonText` → `JSON.parse` → 4 field `String(...).trim()` + `revealAnswer: !isSocratic`.
- **Kết luận về "khóa ngữ cảnh"**: chỉ thực hiện ở mức prompt (chèn passage và lời dặn). Không có kiểm tra phía server rằng passage thuộc đúng câu hỏi, rằng output bám passage, hay rằng output không chứa đáp án.

> ⚠️ Lệch đặc tả BR-TUT-02, BR-TUT-03, BR-TUT-04: không có nấc 2 (chỉ dòng chứa thông tin) — `hintLevel ≥ 2` là giải thích đầy đủ; chế độ sau khi nộp không đưa 1 ví dụ tương tự; prompt không có chỉ dẫn từ chối yêu cầu lạc đề.

### 4.4. AI credit và quyền
- `analyze-error` không gọi `subscriptionGuard.consumeAiCredit` và không gọi `assertTierAccess`; mọi user đăng nhập đều gọi được không giới hạn.
- Đối chiếu: `consumeAiCredit` chỉ được gọi ở `writing.service.js:374` (chấm Writing), `toeic.service.js:787` (chấm Speaking) và `toeic.service.js:971` (sinh bài Adaptive).

> ⚠️ Lệch đặc tả BR-PAY-06: Free phải bị giới hạn khoảng 5 câu hỏi trợ lý/ngày, Pro hạn mức mở rộng (đơn vị đếm chờ OQ-16, quỹ riêng chờ OQ-06).

### 4.5. Xử lý khi AI lỗi
- Server: mọi lỗi trong `analyzeGrammarError` (thiếu `GEMINI_API_KEY`, lỗi mạng/Gemini, JSON hỏng) bị bắt và ném lại `Error` có `statusCode 503`, `code 'AI_UNAVAILABLE'`; `errorHandler` trả `{ success: false, error: { code: 'AI_UNAVAILABLE', message: 'Dịch vụ AI hiện không khả dụng' } }`. Không có dữ liệu dự phòng giả, không log lỗi gốc, không ghi `user_error_logs`.
- Web: `ReadingView.openSocraticTutor` bắt lỗi và đặt `tutorFeedback = { explanation: <thông báo lỗi>, revealAnswer: mode === 'EXPLAIN' }`, nên thông báo lỗi hiện trong ô manh mối/giải thích của drawer.

### 4.6. Ghi lỗi từ gia sư
- Sau khi AI trả lời và `error_pattern` khác rỗng: `logUserError({ userId, skill: question.skill || 'READING', toeicPart, errorCategory: 'GRAMMAR', errorPattern: feedback.error_pattern, sourceType: 'QUIZ', questionId, vocabularyId, detail: { userAnswer, correctAnswer } })`, không nằm trong transaction (`ai.controller.js:164-178`). Cùng một lần sai có thể đã được ghi một dòng khi submit (theo `grammar_point`).

> ⚠️ Lệch đặc tả BR-ADP-01: nhãn lỗi luôn là `GRAMMAR`; một lần sai có thể sinh nhiều bản ghi (submit + mỗi lượt gọi trợ lý); chưa có nhãn Từ vựng yếu / Part yếu.

## 5. Giao Diện

### 5.1. `memofit-web/src/features/reading/ReadingView.tsx` (render tại `App.tsx:121`)
- **State**: `partFilter`, `exercises`, `isLoading`, `loadError`, `selectedMap`, `resultsMap`, `submittingId`, `tutorOpen`, `tutorLoading`, `tutorFeedback`, `tutorTarget { question, userAnswer, correctAnswer }`.
- **Tải dữ liệu**: `toeicService.getPractice({ skill: 'READING', part? })` theo tab `ALL/PART_5/PART_6/PART_7`; `Skeleton` khi tải, `ErrorAlert` + thử lại khi lỗi.
- **Thẻ câu hỏi**: badge Part, loại câu, `grammar_point`, CEFR; có `passage` thì lưới `lg:grid-cols-12` (passage 6 cột hiển thị `title` + `content` giữ xuống dòng, câu hỏi 6 cột), không có thì 1 cột.

> ⚠️ Lệch đặc tả BR-RDG-02, BR-RDG-03, BR-RDG-06: passage lặp lại trong từng thẻ câu, cột văn bản không cố định khi cuộn, chưa hỗ trợ đa đoạn; không bấm được từ để tra/lưu.
- **Làm bài**: mỗi option là nút, bấm là `handleSelectOption` → `submitPractice(item.id, { answer: option, studyTimeSeconds: 40 })`; nút chỉ bị khóa trong lúc đang gửi. Đúng → toast + `refreshStreak()`.
- **Kết quả**: "Chính xác!" hoặc "Chưa đúng (Đáp án: …)" kèm `explanation`; khi sai có nút "Hỏi Gia sư AI (Socratic)".

> ⚠️ Lệch đặc tả BR-TUT-02, BR-RDG-04, BR-RDG-05: khung kết quả hiện đáp án ngay khi sai; không bôi sáng dẫn chứng; không giải thích từng phương án nhiễu.
- **Gia sư**: `openSocraticTutor(item, mode)` đặt `tutorTarget`, mở drawer, gọi `learningService.analyzeError({ questionText, userAnswer, correctAnswer, passageContent: item.passage?.content || result.passageContent || null, mode, hintLevel: mode === 'EXPLAIN' ? 2 : 1, questionId: item.id })`.
- **Khóa PRO**: thẻ PRO với `question_text` thay thế và nút "Mở khóa PRO" (`onOpenPayment`).
- **Bộ đếm**: "Câu đúng" = số kết quả đúng / tổng item.

### 5.2. `memofit-web/src/features/lesson/AiTutorDrawer.tsx`
- `showAnswer = feedback?.revealAnswer !== false` (đúng cả khi `feedback` là `null`).

> ⚠️ Lệch đặc tả BR-TUT-02, BR-LIM-03: đáp án hiện khi `feedback` rỗng (lúc đang tải) và feedback cũ không được xóa khi mở lượt mới; đặc tả chỉ giải chi tiết khi học viên đã chọn đáp án hoặc bấm "Xem giải thích đầy đủ".
- Tiêu đề "Phân tích chi tiết" hoặc "Gợi ý Socratic — Tự kiểm tra lại"; ô "Bạn đã chọn" và "Đáp án đúng" (hoặc "Đang ẩn — hãy xem gợi ý bên dưới để tự suy ra").
- Khối nội dung: spinner "Gia sư AI đang phân tích ngữ cảnh câu hỏi..." khi tải, sau đó `explanation`; `evidence_clue` ("Dẫn chứng"), `suggestion`; badge `error_pattern`.
- Nút "Xem đáp án & giải thích đầy đủ" (chỉ khi đang ẩn đáp án và có `onRequestFullExplain`, khóa khi đang tải) và "Tiếp tục luyện tập"; bấm nền mờ cũng gọi `onContinue`.

## 6. Kịch Bản Kiểm Thử Xác Minh

| Mã | Loại (API/E2E/Unit) | Kịch bản | Bước | Kết quả mong đợi |
|---|---|---|---|---|
| TC-FEAT-TOEIC-006-01 | API | Learner FREE lấy danh sách Reading | Login `learner@memofit.vn`; `GET /api/v1/toeic/practice?skill=READING` | 200; 4 item (không có câu chưa duyệt); PART_7 `isLocked: true`, không có `passage`; PART_6 có `passage.content`; không item nào có `correct_answer`/`explanation` |
| TC-FEAT-TOEIC-006-02 | API | Nộp sai Part 5 | `POST /practice/<id PART_5>/submit` với `"efficient"` | 200; `isCorrect: false`, `correctAnswer: "efficiently"`; 1 dòng `user_error_logs` `error_pattern = 'Word Family (-tion / -ive / -ly)'` |
| TC-FEAT-TOEIC-006-03 | API | Khóa PRO Part 7 khi nộp | Learner FREE rồi `prolearner@memofit.vn` nộp câu PART_7 | FREE: 403 `PRO_REQUIRED`; PRO: 200 kèm `passageContent` |
| TC-FEAT-TOEIC-006-04 | API | Gia sư SOCRATIC không lộ đáp án | `POST /api/v1/ai/analyze-error` `mode: 'SOCRATIC'`, `hintLevel: 1`, `questionId` PART_5, chạy 5 lần | 200; `revealAnswer: false`; `explanation`, `suggestion`, `evidence_clue` không chứa "efficiently" ở cả 5 lần (chỉ được bảo đảm bởi prompt — Rủi ro #3) |
| TC-FEAT-TOEIC-006-05 | API | Gia sư EXPLAIN | Như 04 với `mode: 'EXPLAIN'`, `hintLevel: 2`; thêm một lần `mode: 'SOCRATIC'`, `hintLevel: 2` | Cả hai `revealAnswer: true`, giải thích nêu đáp án đúng |
| TC-FEAT-TOEIC-006-06 | API | Trừ AI credit | Learner FREE (`dailyLimit` 5) gọi 6 lần; `prolearner` gọi 6 lần | FREE: `ai_credits_remaining` giảm mỗi lần, lần 6 trả 403 `AI_CREDITS_EXHAUSTED`; PRO: luôn 200 (hiện dự kiến FREE không bị trừ — Rủi ro #1) |
| TC-FEAT-TOEIC-006-07 | API | Tier khi tra `questionId` | Learner FREE gọi analyze-error với `questionId` câu PART_7 | 403 `PRO_REQUIRED`, không gọi Gemini (hiện dự kiến 200 — Rủi ro #4) |
| TC-FEAT-TOEIC-006-08 | API | Server không tin dữ liệu client | Gửi `questionId` PART_6 kèm `passageContent` và `correctAnswer` không liên quan | Server dùng `question_text`, `correct_answer`, `passage.content` của DB (hiện dự kiến dùng dữ liệu client — Rủi ro #2) |
| TC-FEAT-TOEIC-006-09 | API | Validation và xác thực | Thiếu `correctAnswer`; `mode: 'X'`; `hintLevel: 4`; không có token | 400 `VALIDATION_ERROR`; 400; 400; 401 |
| TC-FEAT-TOEIC-006-10 | API | AI không khả dụng | Chạy API không có `GEMINI_API_KEY`, gọi analyze-error | 503 `AI_UNAVAILABLE`; không có dữ liệu gia sư giả; không phát sinh `user_error_logs` từ lời gọi này |
| TC-FEAT-TOEIC-006-11 | E2E | Luồng gia sư trên web | Tab Reading → chọn sai Part 5 → "Hỏi Gia sư AI (Socratic)" → chờ phản hồi → "Xem đáp án & giải thích đầy đủ" → "Tiếp tục luyện tập" | Drawer "Gợi ý Socratic — Tự kiểm tra lại", ô đáp án "Đang ẩn…" và không thấy đáp án trước bước EXPLAIN (hiện dự kiến trượt — Rủi ro #5); sau EXPLAIN là "Phân tích chi tiết" có đáp án; drawer đóng |
| TC-FEAT-TOEIC-006-12 | E2E | Bố cục Part 6/7 và khóa PRO | Viewport ≥ `lg`: mở PART_6 bằng FREE, PART_7 bằng FREE rồi bằng PRO | PART_6 hiển thị passage và câu hỏi 2 cột; PART_7 với FREE là thẻ PRO, "Mở khóa PRO" mở `PaymentModal`; với PRO hiển thị passage Part 7 |
| TC-FEAT-TOEIC-006-13 | API | BR-RDG-01 · Part 5 ưu tiên từ/cấu trúc đã học | Learner đã thuộc một số từ ở Nền tảng; `GET /toeic/practice?skill=READING&part=PART_5` | Câu chứa từ/cấu trúc đã học được xếp trước (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-14 | E2E | BR-RDG-02 · Part 6 bốn chỗ trống | Mở một passage Part 6 | Passage hiển thị một lần với 4 câu, có câu điền từ và câu điền nguyên câu (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-15 | E2E | BR-RDG-03 · Part 7 chia đôi màn hình, đa đoạn | Viewport desktop, mở bộ Part 7 đa đoạn nhiều câu, cuộn cột câu hỏi | Văn bản bên trái cố định/cuộn riêng, câu hỏi bên phải, đủ các đoạn (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-16 | E2E | BR-RDG-04 · Đánh dấu dẫn chứng | PRO nộp một câu Part 7, xem kết quả | Câu/đoạn chứa thông tin trả lời được bôi sáng; Free theo OQ-07 không có Highlight (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-17 | API/E2E | BR-RDG-05 · Giải thích phương án nhiễu | Nộp sai một câu Part 5 | Response và màn hình có giải thích ngắn cho từng phương án sai (sai từ loại/thì/nghĩa) (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-18 | E2E | BR-RDG-06 · Tra và lưu từ trên bài đọc | Bấm một từ trong passage, bấm lưu | Hiện nghĩa nhanh; từ có trong `GET /vocabularies/saved` (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-19 | API | BR-TUT-01 · Server tự nạp ngữ cảnh | Gọi analyze-error chỉ với `questionId` và lựa chọn của học viên | 200; prompt dùng `question_text`, `correct_answer`, `explanation`, passage từ DB (theo đặc tả, code chưa đáp ứng — hiện 400 vì thiếu `questionText`/`correctAnswer`) |
| TC-FEAT-TOEIC-006-20 | E2E/API | BR-TUT-02 · Gợi ý theo nấc khi chưa nộp | Chưa chọn đáp án, mở trợ lý, xin đáp án; xin gợi ý tiếp; bấm "Xem giải thích đầy đủ" | Lần 1 từ chối đưa đáp án, chỉ từ khóa/loại kiến thức; lần 2 chỉ dòng chứa thông tin; chỉ sau khi bấm mới giải chi tiết; không lộ đáp án trước bước cuối (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-21 | API | BR-TUT-03 · Phân tích bẫy + ví dụ tương tự | Nộp sai, gọi trợ lý ở chế độ sau khi nộp | Phản hồi nêu bẫy của lựa chọn sai và có 1 ví dụ tương tự (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-22 | API | BR-TUT-04 · Từ chối yêu cầu lạc đề | Gửi `questionText` yêu cầu viết code/trò chuyện phiếm, kèm chuỗi rất dài | Từ chối lịch sự hoặc 400; không trả nội dung lạc đề; đầu vào bị giới hạn độ dài (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-23 | API | BR-ADP-01 · Một lỗi Reading một bản ghi, đúng nhãn | Nộp sai Part 5, gọi trợ lý SOCRATIC rồi EXPLAIN | `user_error_logs` có 1 bản ghi cho lần sai, nhãn thuộc Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu (theo đặc tả, code chưa đáp ứng) |
| TC-FEAT-TOEIC-006-24 | E2E | BR-LIM-03 · Chống gọi trợ lý trùng | Mở trợ lý, đóng drawer khi đang tải, mở lại ngay; bấm đúp nút | Chỉ 1 lời gọi AI cho một câu, không trừ hạn mức hai lần, phản hồi cũ không ghi đè; có trạng thái chờ (theo đặc tả, code chưa đáp ứng) |

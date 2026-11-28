---
id: features-toeic-feat-toeic-008-writing-toeic-part-1-3-va-cham-rubric-ai-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-008", "toeic", "writing", "toeic", "part", "cham", "rubric"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-008 - Writing TOEIC Part 1–3 và chấm Rubric AI

- **Mã tính năng**: FEAT-TOEIC-008
- **Trạng thái**: Unverified

## 1. Kiến Trúc & Luồng Dữ Liệu

Ba đường ghi bài viết trong code (`writing.service.js:323-540`, `WritingView.tsx:227-284`). Đường số 2 là đường UI dùng mỗi khi bài đang mở là bản nháp:

```mermaid
sequenceDiagram
  autonumber
  actor HV as Học viên
  participant WV as WritingView (web)
  participant API as writing-submissions.route (auth + validate)
  participant WS as writing.service
  participant SG as subscriptionGuard
  participant AI as ai.service evaluateParagraph (Gemini)
  participant DB as PostgreSQL (Prisma)

  HV->>WV: Chọn đề hoặc Chủ đề tự do, viết đoạn văn
  alt 1. Lưu nháp
    WV->>API: POST /writing-submissions mode DRAFT
    API->>WS: createSubmission
    WS->>SG: assertTierAccess theo đề (nếu có promptId)
    WS->>DB: INSERT writing_submissions status DRAFT
    WS-->>WV: 201 bản nháp (không gọi AI, không trừ credit)
  end
  alt 2. Chấm khi bài đang mở là DRAFT
    WV->>API: POST /writing-submissions/ID/evaluate
    API->>WS: evaluateSubmission (lọc theo user_id)
    WS->>AI: evaluateParagraph không truyền toeicPart
    AI-->>WS: điểm, corrections, suggestedWords, modelRewrite
    WS->>DB: UPDATE status EVALUATED, cộng user_streak_history
    WS-->>WV: 200 (không kiểm PRO, không trừ credit, không ghi user_error_logs)
  else 3. Chấm trực tiếp
    WV->>API: POST /writing-submissions mode EVALUATE
    API->>WS: createSubmission
    WS->>SG: assertTierAccess rồi consumeAiCredit
    SG-->>WS: 403 PRO_REQUIRED, 403 AI_CREDITS_EXHAUSTED hoặc trừ 1 lượt
    WS->>AI: evaluateParagraph với toeicPart và số từ của đề
    alt Gemini lỗi hoặc JSON hỏng
      WS-->>WV: 503 AI_UNAVAILABLE (lượt đã trừ không hoàn)
    else Thành công
      WS->>DB: Transaction INSERT EVALUATED, tối đa 2 user_error_logs, cộng user_streak_history
      WS-->>WV: 201 bài đã chấm + aiCreditsRemaining
    end
  end
  WV-->>HV: WritingFeedbackPane hiển thị điểm, sửa lỗi, bài viết lại, từ gợi ý
```

Luồng quản trị: `ToeicStudioComponent` (tab `WRITING`) → `ToeicAdminService` → `GET/POST/PUT/DELETE /api/v1/writing-prompts` → `writing.service` → `writing_prompts`. Lối vào phía học viên ngoài tab Writing: `FoundationView` và `VocabularyNotebookModal` gọi `openWritingStudio({ title, level, collectionId, targetKeywords })` → `gameStore.writingContext` → `WritingView.loadPrompts` mở đề khớp hoặc không gian "Chủ đề tự do" có sẵn từ khóa.

## 2. Schema Dữ Liệu

Nguồn: `schema.prisma:458-505`, baseline `20261121000000_baseline/migration.sql:314-323`, migration `20261125150017_add_writing_studio`, `20261126140834_add_toeic_4skills_and_adaptive:59-62`.

### 2.1. `writing_prompts`
| Cột | Kiểu | Null | Mặc định | Có từ | Ghi chú |
|---|---|---|---|---|---|
| `id` | SERIAL (Int) | Không | autoincrement | baseline | PK |
| `stage_id` | INTEGER | Có | — | baseline | FK → `path_stages.id` SET NULL (di sản lộ trình cũ) |
| `prompt_text` | TEXT | Không | — | baseline | |
| `target_keywords` | JSONB | Có | — | baseline | Mảng chuỗi |
| `model_answer` | TEXT | Có | — | baseline | |
| `created_at` | TIMESTAMP(6) | Có | `CURRENT_TIMESTAMP` | baseline | Không có `updated_at` |
| `collection_id` | INTEGER | Có | — | 20261125150017 | FK → `collections.id` SET NULL; nguồn "Từ điển nhanh" |
| `is_delete` | BIT(1) | Không | `'0'` | 20261125150017 | Xóa mềm |
| `level` | VARCHAR(20) | Có | `'B1'` | 20261125150017 | CEFR |
| `min_words` / `max_words` | INTEGER | Không | 60 / 150 | 20261125150017 | Không có ràng buộc min ≤ max |
| `outline_hints` | JSONB | Có | — | 20261125150017 | Mảng chuỗi |
| `title` | VARCHAR(255) | **Có** | — | 20261125150017 | Đề có trước migration sẽ là NULL |
| `access_tier` | VARCHAR(20) | Không | `'FREE'` | 20261126140834 | Khác Speaking (`'PRO'`) |
| `image_url` | VARCHAR(500) | Có | — | 20261126140834 | Tranh Part 1 |
| `is_reference` | BOOLEAN | Không | `false` | 20261126140834 | |
| `toeic_part` | VARCHAR(30) | Có | `'WRITING_PART_3'` | 20261126140834 | Validator giới hạn `WRITING_PART_1..3` |

### 2.2. `writing_submissions` (tạo ở 20261125150017)
| Cột | Kiểu | Null | Mặc định | Ghi chú |
|---|---|---|---|---|
| `id` | SERIAL (Int) | Không | autoincrement | PK |
| `user_id` | INTEGER | Không | — | FK → `users.id` ON DELETE CASCADE; dùng để kiểm chủ sở hữu |
| `prompt_id` | INTEGER | Có | — | FK → `writing_prompts.id` ON DELETE SET NULL; null với chủ đề tự do |
| `title` | VARCHAR(255) | Có | — | |
| `content` | TEXT | Không | — | ≤ 5000 ký tự theo validator |
| `word_count` | INTEGER | Không | 0 | Tách theo khoảng trắng |
| `target_keywords` / `used_keywords` | JSONB | Có | — | Mảng chuỗi |
| `score`, `grammar_score`, `vocabulary_score`, `coherence_score` | INTEGER | Có | — | 0–100 sau `clampScore`; null với bản nháp |
| `ai_feedback` | JSONB | Có | — | `{ summary, strengths[], corrections[{original, corrected, reason, type}], suggestedWords[{word, pos, ipa, meaning, exampleSentence}] }` |
| `model_rewrite` | TEXT | Có | — | |
| `status` | VARCHAR(30) | Không | `'DRAFT'` | `DRAFT` hoặc `EVALUATED` (không có CHECK ở DB) |
| `created_at` | TIMESTAMP(6) | Có | `CURRENT_TIMESTAMP` | |
| `updated_at` | TIMESTAMP(6) | Có | — | Prisma `@updatedAt`; danh sách sắp theo cột này (không có index) |
| `is_delete` | BIT(1) | Không | `'0'` | Xóa mềm |

Index: `(user_id, created_at)`, `(prompt_id)`.

### 2.3. Bảng khác bị đọc/ghi
| Bảng | Thao tác |
|---|---|
| `users.ai_credits_remaining`, `ai_credits_reset_at` | Reset đầu ngày, trừ 1 lượt chỉ ở `mode = EVALUATE` |
| `user_subscriptions`, `system_configurations (FREE_DAILY_AI_CREDITS)` | Đọc để xác định PRO và hạn mức |
| `user_error_logs` | `skill = 'WRITING'`, `error_category = 'GRAMMAR'/'VOCABULARY'`, `source_type = 'WRITING'`, `source_id = submission.id` (không FK), `detail = correction` — chỉ đường chấm trực tiếp |
| `user_streak_history` | Cộng `words_learned` (số keyword dùng) và `study_time_seconds` ở cả 2 đường chấm |
| `collections`, `vocabularies` | Đọc cho chi tiết đề (`vocabularies` của collection) |
| `vocabularies`/`user_saved_vocabularies`/`user_vocabulary_progress` | Ghi qua `POST /vocabularies/personal-save` khi bấm "Lưu SM-2" (tính năng từ vựng) |

## 3. DTOs & Validation

### 3.1. Zod (API) — `memofit-api/src/validators/writing.validators.js`
```js
const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const WRITING_PARTS = ['WRITING_PART_1', 'WRITING_PART_2', 'WRITING_PART_3'];

const listWritingPromptsQuerySchema = z.object({
  level: z.enum(CEFR_LEVELS).optional(),
  toeicPart: z.enum(WRITING_PARTS).optional(),
  collectionId: z.coerce.number().int().positive().optional(),
  stageId: z.coerce.number().int().positive().optional()
});

const createWritingPromptSchema = z.object({
  title: z.string().trim().min(1).max(255),
  level: z.enum(CEFR_LEVELS).optional().default('B1'),
  toeic_part: z.enum(WRITING_PARTS).optional().default('WRITING_PART_3'),
  image_url: z.string().max(500).optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE'),
  is_reference: z.boolean().optional().default(false),
  prompt_text: z.string().trim().min(5),
  target_keywords: z.array(z.string().trim().min(1)).optional(),
  outline_hints: z.array(z.string().trim().min(1)).optional(),
  model_answer: z.string().optional().nullable(),
  min_words: z.coerce.number().int().min(5).max(500).optional().default(60),
  max_words: z.coerce.number().int().min(10).max(1000).optional().default(150),
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  stage_id: z.coerce.number().int().positive().optional().nullable()
});

const updateWritingPromptSchema = createWritingPromptSchema.partial();

const listWritingSubmissionsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
  status: z.enum(['DRAFT', 'EVALUATED']).optional()
});

const createWritingSubmissionSchema = z.object({
  promptId: z.coerce.number().int().positive().optional().nullable(),
  title: z.string().trim().max(255, 'Tiêu đề tối đa 255 ký tự').optional().nullable(),
  content: z.string().trim().min(1, 'Nội dung đoạn văn không được để trống').max(5000, 'Nội dung đoạn văn tối đa 5000 ký tự'),
  targetKeywords: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  mode: z.enum(['DRAFT', 'EVALUATE']).optional().default('EVALUATE'),
  studyTimeSeconds: z.coerce.number().int().min(0).max(7200).optional().default(0)
});

const evaluateExistingSubmissionSchema = z.object({
  title: z.string().trim().max(255, 'Tiêu đề tối đa 255 ký tự').optional().nullable(),
  content: z.string().trim().min(1, 'Nội dung đoạn văn không được để trống').max(5000, 'Nội dung đoạn văn tối đa 5000 ký tự').optional(),
  targetKeywords: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  studyTimeSeconds: z.coerce.number().int().min(0).max(7200).optional().default(0)
});
```

### 3.2. Hành vi validate cần biết
- Zod 4.4.3: `updateWritingPromptSchema.safeParse({ title: 'New title' })` cho ra `{ title, level: 'B1', toeic_part: 'WRITING_PART_3', access_tier: 'FREE', is_reference: false, min_words: 60, max_words: 150 }` (kiểm ngày 2026-11-27) → PUT thiếu trường sẽ ghi đè 6 trường này.
- `createWritingSubmissionSchema.safeParse({ content: 'Hello world' })` cho `mode: 'EVALUATE'`: client bỏ `mode` là chấm AI và tốn lượt.
- `validate` chỉ thay `req.body`; `listSubmissions` tự kiểm `page/limit` lần nữa bằng `parsePagination` (mặc định `limit = 100` nếu không gửi).

### 3.3. TypeScript web — `memofit-web/src/services/writingService.ts:4-106`
```ts
export interface WritingPromptSummary {
  id: number;
  stage_id?: number | null;
  collection_id?: number | null;
  title?: string | null;
  level?: string | null;
  toeic_part?: string | null;
  image_url?: string | null;
  access_tier?: string;
  isLocked?: boolean;
  prompt_text: string;
  target_keywords: string[];
  outline_hints: string[];
  model_answer?: string | null;
  min_words: number;
  max_words: number;
  collection?: { id: number; title: string; description?: string | null } | null;
  stage?: { id: number; title: string } | null;
  submission_count?: number;
  best_score?: number | null;
}

export interface WritingPromptDetail extends WritingPromptSummary {
  vocabularies: Vocabulary[];
}

export interface WritingCorrection {
  original: string;
  corrected: string;
  reason: string;
  type: 'grammar' | 'vocabulary' | 'style';
}

export interface SuggestedVocabularyWord {
  word: string;
  pos?: string;
  ipa?: string;
  meaning: string;
  exampleSentence?: string;
}

export interface WritingAiFeedback {
  summary: string;
  strengths: string[];
  corrections: WritingCorrection[];
  suggestedWords: SuggestedVocabularyWord[];
}

export interface WritingSubmission {
  id: number;
  user_id: number;
  prompt_id?: number | null;
  title?: string | null;
  content: string;
  word_count: number;
  target_keywords?: string[];
  used_keywords?: string[];
  score?: number | null;
  grammar_score?: number | null;
  vocabulary_score?: number | null;
  coherence_score?: number | null;
  ai_feedback?: WritingAiFeedback | null;
  model_rewrite?: string | null;
  aiCreditsRemaining?: number | null;
  status: 'DRAFT' | 'EVALUATED';
  created_at?: string;
  updated_at?: string;
  prompt?: {
    id: number;
    title?: string | null;
    level?: string | null;
    toeic_part?: string | null;
    prompt_text: string;
    target_keywords?: string[];
    outline_hints?: string[];
    model_answer?: string | null;
    min_words?: number;
    max_words?: number;
  } | null;
}

export interface CreateWritingSubmissionPayload {
  promptId?: number | null;
  title?: string | null;
  content: string;
  targetKeywords?: string[];
  mode?: 'DRAFT' | 'EVALUATE';
  studyTimeSeconds?: number;
}

export interface EvaluateSubmissionPayload {
  title?: string | null;
  content?: string;
  targetKeywords?: string[];
  studyTimeSeconds?: number;
}
```
Các hàm `getPrompts`, `getPrompt`, `getSubmissions`, `getSubmission`, `createSubmission`, `evaluateSubmission`, `deleteSubmission` đều ép `res: any` (`writingService.ts:108-145`).

### 3.4. TypeScript admin — `memofit-admin/src/app/services/toeic-admin.service.ts:106-122`
```ts
export interface WritingPromptItem {
  id: number;
  collection_id?: number | null;
  stage_id?: number | null;
  toeic_part?: string | null;
  title: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  prompt_text: string;
  image_url?: string | null;
  access_tier?: 'FREE' | 'PRO';
  is_reference?: boolean;
  target_keywords?: string[] | null;
  outline_hints?: string[] | null;
  model_answer?: string | null;
  min_words: number;
  max_words: number;
}
```

### 3.5. Đối chiếu type với response API
| Điểm | Kết luận |
|---|---|
| `WritingPromptDetail.vocabularies` vs select của API (`id, word, pos, ipa, meaning, example_sentence, example_meaning`) | Khớp với `Vocabulary` (`vocabularyService.ts:3-12`). |
| `WritingSubmission.aiCreditsRemaining` | Chỉ có ở `POST /writing-submissions` mode EVALUATE; web chỉ cập nhật store khi khác `undefined` (`WritingView.tsx:273-275`). |
| `WritingSubmission.prompt.toeic_part`, `image_url` | `toeic_part` chỉ có trong response tạo bài; danh sách, chi tiết, evaluate không trả; `image_url` không trả ở đâu. |
| Admin `WritingPromptItem.title: string` | DB cho phép NULL (`schema.prisma:462`). |
| Type check | `tsc --noEmit` web và admin 0 lỗi ngày 2026-11-27, nhưng `any` trong `writingService.ts` làm tsc không kiểm được response. |

## 4. Logic Nghiệp Vụ Cốt Lõi

### 4.1. Quy tắc khóa PRO
- Danh sách: `isLocked = !isStaff && access_tier === 'PRO' && !isPro` (`writing.service.js:106`) → che `prompt_text`, `image_url`, `target_keywords`, `outline_hints`, `model_answer`.
- Chi tiết đề và tạo bài (cả `DRAFT` lẫn `EVALUATE`): `assertTierAccess` → `403 PRO_REQUIRED` (`writing.service.js:172-174, 334`).
- `POST /:id/evaluate` không kiểm gói: bài nháp tạo khi còn PRO vẫn chấm được sau khi hết hạn.
- Đề mới mặc định FREE ở DB, validator, service và form admin (`toeic-studio.ts:102`).

> ⚠️ Lệch đặc tả BR-PAY-04: Free chỉ được học thử đề mẫu đầu tiên (đề xuất OQ-08: 1 đề đầu tiên mỗi Part). Khóa theo cờ từng đề với seed Part 2–3 đều PRO khiến Free không có đề Part 2–3; bài tự do không gắn đề không qua kiểm tra gói (`writing.service.js:327-335`).

### 4.2. Lưu nháp và thời điểm trừ AI credit
| Đường | Kiểm gói | Trừ credit | Gọi AI | Ghi lỗi sai | Ghi hoạt động học |
|---|---|---|---|---|---|
| `POST /writing-submissions` `mode = DRAFT` | Có (nếu có đề) | **Không** | Không | Không | Không |
| `POST /writing-submissions` `mode = EVALUATE` (mặc định) | Có | **Có, trước khi gọi AI**, không hoàn khi lỗi | Có, kèm `toeicPart` | Tối đa 2 | Có |
| `POST /writing-submissions/:id/evaluate` | **Không** | **Không** | Có, không kèm `toeicPart` | Không | Có |

- Không PRO và số dư ≤ 0 → `403 AI_CREDITS_EXHAUSTED`; PRO/staff không trừ và nhận `aiCreditsRemaining = null` (`subscriptionGuard.service.js:106-134`).
- Trừ bằng `decrement: 1` không điều kiện sau khi đọc số dư → race khi gửi song song.
- Hệ quả của bảng trên: học viên FREE có thể chấm AI không giới hạn bằng chuỗi "Lưu nháp → Chấm", và UI tự dẫn vào chuỗi này khi lượt chấm trực tiếp thất bại (`WritingFeedbackPane.tsx:111-122` + `WritingView.tsx:255-261`).

> ⚠️ Lệch đặc tả BR-PAY-05: mọi lần AI chấm Viết đều tính vào hạn mức (Free khoảng 2/ngày, Pro khoảng 30–50/ngày); code có đường chấm không trừ lượt, dùng quỹ chung 5 lượt và Pro không giới hạn (OQ-06).
> ⚠️ Lệch đặc tả BR-LIM-03: phải chống trừ oan hạn mức; đường chấm trực tiếp trừ trước khi gọi AI, không hoàn khi lỗi, API không có khóa chống nộp trùng.

### 4.3. Phân tích văn bản — `analyzeTextMetrics` (`writing.service.js:23-44`)
- `word_count` = số token tách theo khoảng trắng.
- Keyword: chuẩn hóa, bỏ trùng (`normalizeKeywordList`); từ ghép dùng `\bkw\b`, từ đơn `\bkw(?:s|es|ed|d|ing|ly|er|est)?\b`, không phân biệt hoa thường. Web dùng đúng regex này (`WritingEditorPane.tsx:32-40`) nên chip "đã dùng" khớp server.
- Nguồn keyword: `targetKeywords` client nếu có, ngược lại keyword của đề (đường evaluate: keyword đã lưu trong bài).

### 4.4. Chấm AI — `evaluateParagraph` (`ai.service.js:298-396`)
- Đầu vào: `toeicPart` (mặc định `WRITING_PART_3`), `level`, `promptText` (đề, hoặc `title` khi tự do, hoặc "Bài viết tự do"), `minWords/maxWords` (đề hoặc 60/150), keyword mục tiêu và đã dùng, nội dung bài giữa `"""`. Không có ảnh, không có mô tả tranh.
- Đầu ra chuẩn hóa: `overallScore, grammarScore, vocabularyScore, coherenceScore` qua `clampScore` (0–100, không phải số → 0); `summary`; `strengths` (chuỗi khác rỗng); `corrections` (giữ phần tử có `original` và `corrected` là chuỗi, `type` ngoài `grammar/vocabulary/style` → `grammar`); `suggestedWords` (cần `word`, `meaning`; `pos` mặc định `phrase`); `modelRewrite`.
- Rubric: prompt yêu cầu "chấm theo Rubric TOEIC Writing" nhưng định nghĩa thang là 4 điểm 0–100 tự đặt; không mã hóa thang ETS từng câu (thang ETS từng câu chưa được xác minh theo đặc tả Phụ lục A, không dùng làm căn cứ). Kết luận: rubric chung, gắn nhãn TOEIC.
- Part 1 (câu theo tranh) không thể chấm mức liên quan đến tranh vì AI không thấy tranh.

> ⚠️ Lệch đặc tả BR-WRT-05: phần (1) phải có điểm "mức độ hoàn thành yêu cầu đề" cùng ngữ pháp, từ vựng (gồm dùng đúng ngữ cảnh từ mục tiêu), mạch lạc; prompt và bảng `writing_submissions` không có tiêu chí này.
> ⚠️ Lệch đặc tả BR-GRD-02 / OQ-10: khung tiêu chí phải cố định theo từng Part để điểm ổn định (đề xuất: Part 1 theo 2 tiêu chí ETS ngữ pháp + liên quan tranh, thang nội bộ 0–100, không quy đổi 0–200); code dùng chung 4 tiêu chí, không định nghĩa mức điểm, đường bản nháp không truyền `toeicPart`.

### 4.5. Nguồn của "diff từng câu"
- Không có thuật toán diff ở API hay web. Phần "Chi tiết sửa lỗi & Nâng cấp câu" render trực tiếp mảng `ai_feedback.corrections` do Gemini tự liệt kê: dòng gạch `original`, mũi tên `corrected`, badge loại lỗi, `reason` (`WritingFeedbackPane.tsx:177-205`).
- Không kiểm `original` có thật trong bài, không định vị trong editor, không bảo đảm phủ hết mọi câu. Hàm Levenshtein `computeDictationDiff` của Listening (`toeic.service.js:27-82`) không được dùng cho Writing.

### 4.6. Ghi lỗi sai và hoạt động học
- Chỉ đường chấm trực tiếp: với 2 `corrections` đầu, `logUserError({ skill: 'WRITING', toeicPart, errorCategory: type === 'vocabulary' ? 'VOCABULARY' : 'GRAMMAR', errorPattern: reason || 'Sửa câu viết: ' + original, sourceType: 'WRITING', sourceId, detail: correction })` (`writing.service.js:423-437`).
- Cả hai đường chấm: `recordDailyActivity({ wordsLearned: usedKeywords.length, studyTimeSeconds })` (439-446, 529-536). Lưu nháp không ghi.

> ⚠️ Lệch đặc tả BR-WRT-05 (4) / BR-ADP-01: phải trích **1–2 nhóm lỗi ngữ pháp nghiêm trọng nhất** (lỗi lặp lại) vào Sổ lỗi ở mọi lần chấm; code lấy 2 `corrections` đầu tiên bất kể loại/mức nặng, chỉ ở đường chấm trực tiếp, `error_pattern` là câu giải thích tự do.

### 4.7. Chủ sở hữu và xóa
- `GET /:id`, `POST /:id/evaluate`, `DELETE /:id` đều `findFirst({ id, user_id: currentUser, is_delete: '0' })`; bài của người khác trả `404 NOT_FOUND` như không tồn tại (`writing.service.js:293-318, 461-474, 546-556`). Học viên A không xem, chấm, xóa được bài của B. Không có endpoint cho staff xem bài học viên.
- Danh sách luôn lọc `user_id` của người gọi (252-255).
- Xóa là xóa mềm `is_delete = '1'` (558-561). Xóa tài khoản thì bài bị xóa cứng theo FK CASCADE.

### 4.8. Quản trị đề
- Tạo: service điền default lần nữa (`level`, `toeic_part`, `access_tier = FREE`, `target_keywords/outline_hints = []`, `min/max = 60/150`) (`writing.service.js:205-225`).
- Sửa: `update({ data: payload })` nguyên khối (227-237) → kết hợp 3.2 gây ghi đè khi PUT thiếu trường.
- Xóa: xóa mềm, `{ id, deleted: true }` (239-247).

### 4.9. AI lỗi trả về gì
- `evaluateParagraph` bắt mọi lỗi (thiếu key, lỗi mạng/quota, `JSON.parse`) và ném `503 AI_UNAVAILABLE` "Dịch vụ AI hiện không khả dụng" (`ai.service.js:390-395`); lỗi gốc không được log.
- Đường chấm trực tiếp: lượt đã trừ không hoàn, không có bản ghi mới. Đường evaluate: bản nháp giữ nguyên.
- Web: `evaluationError` hiện trong `ErrorAlert` "Chấm bài AI tạm thời gián đoạn" kèm nút thử lại và nút "Lưu bản nháp bài viết vào hệ thống" (`WritingFeedbackPane.tsx:111-122`).

## 5. Giao Diện

### 5.1. Web — `WritingView.tsx`
- Gắn vào tab `writing` (`App.tsx:123`), nhận `onOpenPayment`; store: `writingContext`, `clearWritingContext`, `refreshStreak`, `setAiCreditsRemaining`.
- State chính: `activeSubTab` (`STUDIO`/`HISTORY`), `partFilter`, `prompts`, `selectedPromptId` (số, `CUSTOM` hoặc null), `selectedPromptLocked`, `vocabularies`, thông tin đề (`title, promptText, level, toeicPart, imageUrl, minWords, maxWords, outlineHints, modelAnswer, targetKeywords`), `content`, `elapsedSeconds`, `activeSubmission`, `submissions`, cờ tải/lỗi.
- Khởi tạo: `GET /writing-prompts` không filter; nếu có `writingContext` thì chọn theo `promptId` → `stageId` → `collectionId`, hoặc mở "Chủ đề tự do" với keyword truyền vào (40–180 từ, nạp từ vựng collection nếu có); không có context thì mở đề đầu tiên (148-202).
- Chọn đề: `applyPromptDetail` cập nhật state và gọi `GET /writing-prompts/:id` lấy từ vựng (bỏ qua nếu đề khóa) (83-111). Lọc Part phía client (326-328).
- Đồng hồ: `setInterval` tăng mỗi giây từ khi mount, reset khi đổi đề (76-81); giá trị gửi làm `studyTimeSeconds`.

> ⚠️ Lệch đặc tả BR-WRT-02 / BR-WRT-03 (Phụ lục A2): Part 2 cần đồng hồ đếm ngược 10 phút; Part 3 cần mốc 30 phút và khoảng 300 từ. Code chỉ có đồng hồ đếm lên, giống nhau cho mọi Part.
- Đề khóa: thẻ "Gói PRO" + nút "Nâng cấp PRO để mở khóa", ẩn editor (462-481).
- Lưu nháp: luôn `POST mode DRAFT` tạo bản ghi mới (227-247). Chấm: bài đang mở là DRAFT → `POST /:id/evaluate`, ngược lại `POST mode EVALUATE`; thành công cập nhật bài, lượt AI (nếu có), streak; lỗi → `evaluationError` (249-284).
- Lịch sử: khi vào tab gọi `GET /writing-submissions?limit=30`; mở bài → `GET /:id` rồi nạp nội dung vào editor (không khôi phục Part/ảnh/khóa); xóa → `DELETE /:id` không xác nhận (204-215, 286-324).
- Ảnh: `resolveAssetUrl` chỉ cắt `/api/v1` (32-38) → hỏng với `VITE_API_URL=http://localhost:3000/api`.

### 5.2. `WritingEditorPane.tsx`
- Header: badge Part, CEFR, "Mục tiêu min–max từ", đồng hồ `mm:ss`; tiêu đề sửa được chỉ ở chế độ tự do; đề bài; ảnh Part 1.
- Từ khóa: đếm "x/y đã dùng", chip xanh khi khớp regex, bấm chip xem nghĩa/IPA/ví dụ nếu có trong `vocabularies`, thêm/xóa keyword chỉ ở chế độ tự do.
- Textarea `aria-label="Nội dung đoạn văn"`; footer đếm từ, câu (tách theo `.!?`), trạng thái độ dài; nút "Lưu nháp" và "Chấm bài với AI" (vô hiệu khi rỗng hoặc đang xử lý nút kia).

> ⚠️ Lệch đặc tả BR-WRT-04 / BR-WRT-01 / OQ-13: Part 2–3 hiển thị 3–5 từ mục tiêu; Part 1 dùng đúng 2 từ bắt buộc của đề. Code không ràng số lượng (lối vào Sổ tay truyền tới 6 từ) và áp cùng cơ chế cho Part 1. BR-FND-05: từ mục tiêu phải ưu tiên từ đã học xong ở Nền tảng; lối vào Foundation lấy 5 từ đầu của Lesson/Unit, không xét đã học.

### 5.3. `WritingFeedbackPane.tsx`
- Đang chấm: Skeleton. Lỗi: `ErrorAlert` + thử lại + nút lưu nháp dự phòng.
- Chưa chấm: dàn ý gợi ý (hoặc câu hướng dẫn mặc định), "Từ điển nhanh" tối đa 8 từ có nút phát âm TTS, bài mẫu ẩn/hiện.
- Đã chấm (`status = EVALUATED`): điểm tổng /100, badge "x/y từ khóa", 3 ô Ngữ pháp/Từ vựng/Mạch lạc, `summary`, `strengths`, danh sách `corrections`, "Bản viết lại gợi ý" có nút sao chép, "Từ vựng gợi ý nên lưu vào SM-2" với nút "Lưu SM-2" gọi `POST /vocabularies/personal-save`.

### 5.4. `WritingHistoryList.tsx`
- Lọc Tất cả / Đã chấm AI / Bản nháp phía client, đếm số bài, `EmptyState` khi rỗng; mỗi dòng: tiêu đề, CEFR, trạng thái + điểm, 2 dòng nội dung, số từ, keyword, thời gian `vi-VN`, nút "Mở trong Studio" và nút xóa.

### 5.5. Admin — tab `WRITING` trong `toeic-studio`
- Tải `getWritingPrompts()` không filter (`toeic-studio.ts:195-197`).
- Form signal: `wrPart` (mặc định `WRITING_PART_2`), `wrLevel` (`B1`), `wrTier` (`FREE`), `wrTitle`, `wrMinWords` (60), `wrMaxWords` (150), `wrPromptText`, `wrKeywordsText` (dấu phẩy), `wrHintsText` (mỗi dòng 1 ý), `wrImageUrl`, `wrModelAnswer`, `wrIsReference` (không có control).
- Lưu: kiểm tiêu đề và đề ≥ 5 ký tự, gửi payload đầy đủ (không có `collection_id`, `stage_id`), tạo/cập nhật, tải lại, toast (669-717). Xóa có `confirm()` (719-730).
- Bảng: ID, tiêu đề + đề, Part + "min–max từ", gói, sửa/xóa (template 668-799).

> ⚠️ Lệch đặc tả BR-ADM-05: Admin phải quản lý được ảnh Writing Part 1; form chỉ có ô gõ đường dẫn (`toeic-studio.html:736-737`), không dùng API tải ảnh `POST /api/v1/media/upload` (`media.route.js:16`) đã có.

## 6. Kịch Bản Kiểm Thử Xác Minh

Tài khoản seed: `learner@memofit.vn` (FREE), `prolearner@memofit.vn` (PRO_USER), mật khẩu `Learner@123456`; `admin@memofit.vn` / `Admin@123456`. MODERATOR và tài khoản FREE thứ hai phải tạo tay (spec E2E số 10 tự đăng ký).

| Mã | Loại | Kịch bản | Bước | Kết quả mong đợi |
|---|---|---|---|---|
| TC-FEAT-TOEIC-008-01 | API | FREE xem danh sách, đề PRO bị che | learner `GET /api/v1/writing-prompts` | 200, `data` là mảng 11 đề; Part 2–3 TOEIC `isLocked = true`, `prompt_text` = câu thông báo PRO, `target_keywords = []`, `outline_hints = []`, `model_answer = null`, `image_url = null` |
| TC-FEAT-TOEIC-008-02 | API | Chi tiết đề theo gói | learner `GET /writing-prompts/<Part 2>`; prolearner gọi lại; learner `GET /writing-prompts/<Part 1>` | learner 403 `PRO_REQUIRED`; prolearner 200; Part 1 trả 200 kèm `vocabularies[]` của collection |
| TC-FEAT-TOEIC-008-03 | API | Lưu nháp không tốn lượt | Ghi `aiCreditsRemaining`; learner `POST /writing-submissions` `{ promptId: <Part 1>, content: "Two colleagues review the agenda.", mode: "DRAFT" }` | 201, message "Lưu bản nháp thành công", `status = DRAFT`, `word_count = 5`, `used_keywords` gồm `colleague`, `agenda`; số lượt không đổi; `user_streak_history` hôm nay không được cộng thêm |
| TC-FEAT-TOEIC-008-04 | API | Chấm trực tiếp (happy path) | learner `POST /writing-submissions` cùng nội dung, bỏ `mode` | 201, `status = EVALUATED`, 4 điểm 0–100, `ai_feedback.corrections` là mảng, `model_rewrite` có nội dung, `aiCreditsRemaining` giảm 1; `user_error_logs` có tối đa 2 dòng `source_type = WRITING` |
| TC-FEAT-TOEIC-008-05 | API | Hết lượt không được chấm qua đường nháp | Dùng learner đến khi `aiCreditsRemaining = 0`; `POST mode EVALUATE`; `POST mode DRAFT`; `POST /writing-submissions/<id nháp>/evaluate` | EVALUATE 403 `AI_CREDITS_EXHAUSTED`; DRAFT 201; evaluate kỳ vọng 403 `AI_CREDITS_EXHAUSTED`. Code hiện tại trả 200 và chấm (xác nhận rủi ro #1) |
| TC-FEAT-TOEIC-008-06 | API | Cách ly chủ sở hữu | User A tạo nháp; user B gọi `GET`, `POST /:id/evaluate`, `DELETE` trên id đó | Cả 3 trả 404 `NOT_FOUND`; bài của A không đổi (`updated_at`, `status` giữ nguyên) |
| TC-FEAT-TOEIC-008-07 | API | Xóa mềm | A `DELETE /writing-submissions/<id>`; `GET /writing-submissions`; truy vấn DB | 200 `{ id, deleted: true }`; danh sách không còn bài; DB `is_delete = '1'`; `GET /:id` trả 404 |
| TC-FEAT-TOEIC-008-08 | API | Validation | Gửi lần lượt `content: "   "`; `content` 5001 ký tự; `targetKeywords` 21 phần tử; `studyTimeSeconds: 7201`; `promptId: 9999999` (mode DRAFT); `GET /writing-submissions?limit=51` | 4 lần đầu 400 `VALIDATION_ERROR` (path lần lượt `content`, `content`, `targetKeywords`, `studyTimeSeconds`); `promptId` không tồn tại 404 `NOT_FOUND`; `limit=51` 400 `VALIDATION_ERROR` (path `limit`) |
| TC-FEAT-TOEIC-008-09 | API | Quyền và PUT một phần | learner `POST /writing-prompts` → 403; admin `PUT /writing-prompts/<Part 3 PRO>` body `{ "title": "Hybrid Work mới" }`; MODERATOR `DELETE` | learner 403 `FORBIDDEN`; kỳ vọng PUT chỉ đổi `title` — code hiện tại đổi `access_tier → FREE`, `toeic_part → WRITING_PART_3`, `level → B1`, `min/max → 60/150` (xác nhận rủi ro #2); MODERATOR 403 |
| TC-FEAT-TOEIC-008-10 | Unit | Đường evaluate truyền đúng Part | Mock `aiService.evaluateParagraph`, gọi `writingService.evaluateSubmission` với bản nháp gắn đề `WRITING_PART_1` | Kỳ vọng mock nhận `toeicPart = 'WRITING_PART_1'` và có gọi `consumeAiCredit`; code hiện tại không truyền `toeicPart`, không gọi `consumeAiCredit` (rủi ro #1, #6) |
| TC-FEAT-TOEIC-008-11 | E2E | Từ Foundation sang Writing và lưu nháp | Chạy `specs/10-writing-and-vocab-studio.spec.ts` (case UI): đăng nhập, mở Lesson, bấm "Viết với 5 từ chủ đề", gõ đoạn văn, "Lưu nháp", mở "Lịch sử bài viết" | Studio mở chế độ tự do có 5 từ khóa, chip "đã dùng trong bài" cập nhật, lịch sử có "Bản nháp" với nội dung vừa gõ, DB `status = DRAFT` |
| TC-FEAT-TOEIC-008-12 | E2E | Chấm Part 1 có tranh và lưu từ gợi ý | Đăng nhập learner, chọn "Part 1 · Câu theo tranh", kiểm ảnh, viết 1–2 câu có `colleague`, `agenda`, "Chấm bài với AI", bấm "Lưu SM-2" một từ gợi ý | Ảnh hiển thị (dự kiến lỗi theo rủi ro #3); khối kết quả có điểm, 3 điểm thành phần, sửa lỗi, bài viết lại; toast lưu từ thành công; header giảm 1 lượt AI |

> ⚠️ Lệch đặc tả: TC-04 và TC-12 kỳ vọng 4 điểm (tổng + 3 thành phần) và "tối đa 2 dòng lỗi" theo hiện trạng, chưa đủ 4 tiêu chí và cách trích lỗi của BR-WRT-05; TC-12 viết "1–2 câu" cho Part 1 trong khi BR-WRT-01 yêu cầu 1 câu. Các kỳ vọng này dùng để xác nhận hiện trạng, không phải tiêu chí nghiệm thu.

#### 6.1. Kịch bản theo đặc tả nghiệp vụ (theo đặc tả, code chưa đáp ứng)

| Mã | Loại | BR | Kịch bản | Bước | Kết quả mong đợi theo đặc tả |
|---|---|---|---|---|---|
| TC-FEAT-TOEIC-008-13 | API | BR-WRT-01, OQ-13 | Part 1 đúng 2 từ, 1 câu | learner nộp Part 1: (a) 1 câu có đủ `colleague`, `agenda` (đổi dạng `colleagues`); (b) 1 câu thiếu `agenda`; (c) 2 câu | (a) được chấm; (b), (c) bị từ chối hoặc chấm với nhận xét không đạt yêu cầu đề, theo quy tắc được chốt — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-008-14 | E2E | BR-WRT-02, OQ-WRT-B | Đếm ngược 10 phút Part 2 | prolearner mở đề Part 2, chờ hết giờ (giả lập đồng hồ) | Đồng hồ đếm ngược từ 10:00; hết giờ xử lý theo OQ-WRT-B — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-008-15 | E2E | BR-WRT-03, Phụ lục A2 | Part 3 mốc 30 phút / 300 từ | prolearner mở đề Part 3, gõ 300 từ | Bộ đếm từ cập nhật theo từng phím; 300 từ hiện "đạt", không hiện "Vượt"; có đồng hồ 30 phút — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-008-16 | E2E | BR-WRT-04, BR-FND-05 | 3–5 từ mục tiêu từ Nền tảng | learner học xong 1 Lesson, mở Writing Part 2/3 hoặc từ Sổ tay chọn 6 từ | Hiện 3–5 từ, ưu tiên từ đã học xong; gõ đúng từ (kể cả đổi dạng) thì chip tích xanh ngay — theo đặc tả, code chưa đáp ứng (không ưu tiên từ đã học, nhận 6 từ) |
| TC-FEAT-TOEIC-008-17 | API | BR-WRT-05 | Phản hồi đủ 4 phần | Chấm 1 bài Part 3 có 3 lỗi chia thì, 1 lỗi từ vựng, lạc 1 ý đề | Response có điểm 4 tiêu chí gồm "hoàn thành yêu cầu đề" (thấp vì lạc ý); sửa lỗi theo từng câu; bản viết lại giữ ý người học; 1–2 nhóm lỗi ngữ pháp nặng nhất (chia thì) — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-008-18 | API | BR-GRD-02, OQ-10 | Rubric cố định theo Part, điểm ổn định | Chấm cùng 1 bài Part 2 ba lần qua cả 2 đường (trực tiếp và bản nháp → chấm) | AI nhận đúng `toeicPart` ở cả 2 đường; tiêu chí đúng của Part 2; chênh lệch điểm giữa các lần nhỏ theo ngưỡng được chốt — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-008-19 | API | BR-PAY-04, OQ-08 | Học thử Free | learner gọi danh sách đề Writing | Mỗi Part 1–3 có đề đầu tiên mở; đề khác khóa, nộp trả `403 PRO_REQUIRED` — theo đặc tả, code chưa đáp ứng (Part 2–3 khóa toàn bộ) |
| TC-FEAT-TOEIC-008-20 | API | BR-PAY-05, OQ-06 | Hạn mức chấm theo gói trên mọi đường | learner: chấm trực tiếp 2 bài, rồi lưu nháp và gọi `/:id/evaluate`; prolearner chấm vượt trần Pro đã chốt | learner: lần thứ 3 (kể cả qua `/:id/evaluate`) `403 AI_CREDITS_EXHAUSTED`; prolearner bị chặn khi vượt trần — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-008-21 | API | BR-ADP-01, BR-WRT-05 | Sổ lỗi nhận nhóm lỗi nặng/lặp lại | Chấm 2 bài cùng lỗi chia thì, 1 qua đường bản nháp | `user_error_logs` có 1 dòng nhóm lỗi chia thì, `occurrence_count = 2`, nhãn ngữ pháp, có `toeic_part`; không có dòng `style` — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-008-22 | E2E Admin | BR-ADM-05 | Tải ảnh Part 1 | admin tạo đề Part 1, tải ảnh từ máy | Ảnh lưu qua `/media/upload`, đường dẫn tự điền; web học viên hiển thị ảnh với `VITE_API_URL` dạng `/api` — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-008-23 | API + E2E | BR-LIM-03 | Chống nộp lặp, không trừ oan | Gửi 2 request chấm đồng thời cùng nội dung; gửi 1 request khi Gemini lỗi | Chỉ 1 lần chấm, trừ 1 lượt; khi AI lỗi số lượt không đổi; giao diện hiện trạng thái chờ theo bước — theo đặc tả, code chưa đáp ứng |

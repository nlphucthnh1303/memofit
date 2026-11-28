---
id: features-toeic-feat-toeic-007-speaking-toeic-part-1-5-va-ai-cham-transcript-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-007", "toeic", "speaking", "toeic", "part", "cham", "transcript"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-007 - Speaking TOEIC Part 1–5 và AI chấm transcript

- **Mã tính năng**: FEAT-TOEIC-007
- **Trạng thái**: Unverified

## 1. Kiến Trúc & Luồng Dữ Liệu

Luồng học viên nộp bài nói (đúng thứ tự trong `toeic.service.js:773-865` và `SpeakingView.tsx:60-137`):

```mermaid
sequenceDiagram
  autonumber
  actor HV as Học viên
  participant SV as SpeakingView (web)
  participant SR as useSpeech (Web Speech API)
  participant API as toeic.route (auth + validate)
  participant TS as toeic.service
  participant SG as subscriptionGuard
  participant AI as ai.service evaluateSpeaking (Gemini)
  participant DB as PostgreSQL (Prisma)

  SV->>API: GET /toeic/speaking-prompts và GET /toeic/speaking-submissions
  API->>TS: listSpeakingPrompts và listSpeakingSubmissions
  TS->>SG: getUserAccessContext (có thể reset lượt ngày)
  TS-->>SV: accessContext + items (đề PRO bị che nếu không PRO), lịch sử tối đa 25 bài
  HV->>SV: Bấm Bắt đầu nói (STT)
  alt Trình duyệt có SpeechRecognition
    SV->>SR: startRecognition en-US, continuous, interimResults
    SR-->>SV: transcript dạng chữ (không có confidence, không có audio)
  else Firefox hoặc không hỗ trợ
    SV-->>HV: Nút thu âm bị vô hiệu, học viên gõ tay vào Textarea
  end
  HV->>SV: Gửi AI chấm TOEIC Speaking
  SV->>API: POST /toeic/speaking-submissions (promptId, transcript, durationSeconds, targetKeywords)
  API->>TS: submitSpeakingAttempt
  TS->>DB: Tìm speaking_prompts chưa xóa (404 nếu không có)
  TS->>SG: assertTierAccess (403 PRO_REQUIRED)
  TS->>SG: consumeAiCredit (403 AI_CREDITS_EXHAUSTED hoặc trừ 1 lượt nếu không PRO)
  TS->>TS: analyzeKeywordUsage (regex ranh giới từ)
  TS->>AI: evaluateSpeaking với văn bản transcript
  alt Gemini lỗi, thiếu API key hoặc JSON hỏng
    TS-->>SV: 503 AI_UNAVAILABLE (lượt đã trừ không hoàn, không lưu bài)
  else Thành công
    AI-->>TS: 5 điểm 0-100, summary, strengths, improvements, errorPatterns, suggestedResponse
    TS->>DB: Transaction INSERT speaking_submissions, upsert user_error_logs (PRONUNCIATION), upsert user_streak_history
    TS-->>SV: 201 submission + aiCreditsRemaining
    SV-->>HV: Khối kết quả, cập nhật lượt AI trên header, làm mới streak
  end
```

Luồng quản trị: `ToeicStudioComponent` (tab `SPEAKING`) → `ToeicAdminService` → `GET/POST/PUT/DELETE /api/v1/toeic/speaking-prompts` → `toeic.service` → bảng `speaking_prompts`. Admin dùng chung endpoint danh sách với học viên; staff không bị che nội dung (`toeic.controller.js:8`, `toeic.service.js:683`).

## 2. Schema Dữ Liệu

Nguồn: migration `20261126140834_add_toeic_4skills_and_adaptive/migration.sql` và `schema.prisma:596-641`.

### 2.1. `speaking_prompts`
| Cột | Kiểu | Null | Mặc định | Ghi chú |
|---|---|---|---|---|
| `id` | SERIAL (Int) | Không | autoincrement | PK |
| `collection_id` | INTEGER | Có | — | FK → `collections.id`, ON DELETE SET NULL |
| `toeic_part` | VARCHAR(30) | Không | `'SPEAKING_PART_1'` | Validator giới hạn `SPEAKING_PART_1..5` |
| `title` | VARCHAR(255) | Không | — | Seed upsert theo `title` |
| `level` | VARCHAR(20) | Không | `'B1'` | CEFR |
| `prompt_text` | TEXT | Không | — | Đoạn đọc (Part 1) hoặc yêu cầu |
| `context_text` | TEXT | Có | — | Bảng thông tin Part 4 |
| `image_url` | VARCHAR(500) | Có | — | Đường dẫn tương đối `/uploads/...` |
| `audio_url` | VARCHAR(500) | Có | — | Không có UI nhập, web không phát |
| `prep_seconds` | INTEGER | Không | 30 | Web chỉ hiển thị chữ |
| `speak_seconds` | INTEGER | Không | 45 | Web hiển thị mẫu số của bộ đếm |
| `target_keywords` | JSONB | Có | — | Mảng chuỗi |
| `sample_answer` | TEXT | Có | — | Bị che khi đề khóa |
| `access_tier` | VARCHAR(20) | Không | `'PRO'` | Khác `writing_prompts` (`'FREE'`) |
| `is_reference` | BOOLEAN | Không | `false` | Seed đặt `true` |
| `is_delete` | BIT(1) | Không | `'0'` | Xóa mềm |
| `created_at` | TIMESTAMP(6) | Có | `CURRENT_TIMESTAMP` | Không có `updated_at` |

Index: `(toeic_part, is_delete)`.

### 2.2. `speaking_submissions`
| Cột | Kiểu | Null | Mặc định | Ghi chú |
|---|---|---|---|---|
| `id` | SERIAL (Int) | Không | autoincrement | PK |
| `user_id` | INTEGER | Không | — | FK → `users.id`, ON DELETE CASCADE |
| `prompt_id` | INTEGER | Có | — | FK → `speaking_prompts.id`, ON DELETE SET NULL; null khi nộp tự do |
| `transcript` | TEXT | Không | — | STT hoặc gõ tay, không phân biệt |
| `duration_seconds` | INTEGER | Không | 0 | Service ghi `durationSeconds || 30` |
| `target_keywords` / `used_keywords` | JSONB | Có | — | Mảng chuỗi |
| `score` | INTEGER | Có | — | `overallScore` |
| `fluency_score`, `pronunciation_score`, `grammar_score`, `vocabulary_score` | INTEGER | Có | — | 0–100 sau `clampScore` |
| `ai_feedback` | JSONB | Có | — | `{ summary, strengths[], improvements[{spoken, better, reason}] }` |
| `suggested_response` | TEXT | Có | — | Câu trả lời mẫu AI |
| `created_at` | TIMESTAMP(6) | Có | `CURRENT_TIMESTAMP` | |
| `is_delete` | BIT(1) | Không | `'0'` | Không có API xóa |

Index: `(user_id, created_at)`.

### 2.3. Bảng khác bị đọc/ghi
| Bảng | Cột | Thao tác |
|---|---|---|
| `users` | `ai_credits_remaining` (INT NOT NULL DEFAULT 5), `ai_credits_reset_at` (TIMESTAMP NULL) — migration dòng 55–56 | Reset đầu ngày, trừ 1 lượt/lần nộp (`subscriptionGuard.service.js:71-81, 122-128`) |
| `user_subscriptions` | `status`, `end_date` | Đọc để xác định PRO |
| `system_configurations` | `config_key = 'FREE_DAILY_AI_CREDITS'` | Đọc hạn mức ngày (mặc định 5) |
| `user_error_logs` | `skill='SPEAKING'`, `error_category='PRONUNCIATION'`, `source_type='SPEAKING'`, `source_id = submission.id` (không có FK) | Tạo mới hoặc tăng `occurrence_count` |
| `user_streak_history` | `words_learned`, `study_time_seconds` | Cộng dồn theo ngày (`analytics.service.js:103-133`) |

## 3. DTOs & Validation

### 3.1. Zod (API) — `memofit-api/src/validators/toeic.validators.js:60-90`
```js
const listSpeakingPromptsQuerySchema = z.object({
  part: z.string().trim().max(40).optional(),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  collectionId: z.coerce.number().int().positive().optional()
});

const createSpeakingPromptSchema = z.object({
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  toeic_part: z.enum(['SPEAKING_PART_1', 'SPEAKING_PART_2', 'SPEAKING_PART_3', 'SPEAKING_PART_4', 'SPEAKING_PART_5']).default('SPEAKING_PART_1'),
  title: z.string().trim().min(1).max(255),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).default('B1'),
  prompt_text: z.string().trim().min(5),
  context_text: z.string().optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  audio_url: z.string().max(500).optional().nullable(),
  prep_seconds: z.coerce.number().int().min(5).max(120).optional().default(30),
  speak_seconds: z.coerce.number().int().min(10).max(180).optional().default(45),
  target_keywords: z.array(z.string().trim().min(1)).optional(),
  sample_answer: z.string().optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('PRO'),
  is_reference: z.boolean().optional().default(false)
});

const updateSpeakingPromptSchema = createSpeakingPromptSchema.partial();

const createSpeakingSubmissionSchema = z.object({
  promptId: z.coerce.number().int().positive().optional().nullable(),
  transcript: z.string().trim().min(1, 'Nội dung bài nói không được để trống').max(4000),
  durationSeconds: z.coerce.number().int().min(0).max(300).optional().default(30),
  targetKeywords: z.array(z.string().trim().min(1)).optional()
});
```

### 3.2. Hành vi validate cần biết
- Zod 4.4.3 (`memofit-api/package.json`): `.partial()` vẫn điền default. Kết quả kiểm `updateSpeakingPromptSchema.safeParse({ title: 'New title' })` ngày 2026-11-27: `{ toeic_part: 'SPEAKING_PART_1', title: 'New title', level: 'B1', prep_seconds: 30, speak_seconds: 45, access_tier: 'PRO', is_reference: false }`.
- `validate` gán `req.body = parsedBody.data` (`middleware/validate.js:30`) nhưng query/params chỉ lưu ở `req.validatedQuery/req.validatedParams`; controller đọc `req.query`, `req.params.id` gốc rồi tự `Number()`.
- `z.object` loại bỏ key lạ trong body, nên `data: payload` của PUT không chứa trường ngoài schema.

### 3.3. TypeScript web — `memofit-web/src/services/toeicService.ts:154-199, 298-309`
```ts
export interface SpeakingPrompt {
  id: number;
  collection_id?: number | null;
  toeic_part: string;
  title: string;
  level: string;
  access_tier: string;
  isLocked: boolean;
  prep_seconds: number;
  speak_seconds: number;
  target_keywords: string[];
  prompt_text: string;
  context_text?: string | null;
  image_url?: string | null;
  audio_url?: string | null;
  sample_answer?: string | null;
  submission_count?: number;
  best_score?: number | null;
}

export interface SpeakingSubmission {
  id: number;
  prompt_id?: number | null;
  transcript: string;
  duration_seconds: number;
  target_keywords?: string[];
  used_keywords?: string[];
  score?: number | null;
  fluency_score?: number | null;
  pronunciation_score?: number | null;
  grammar_score?: number | null;
  vocabulary_score?: number | null;
  ai_feedback?: {
    summary: string;
    strengths: string[];
    improvements: { spoken: string; better: string; reason: string }[];
  } | null;
  suggested_response?: string | null;
  created_at?: string;
  prompt?: { id: number; title: string; toeic_part: string; level: string } | null;
}

submitSpeaking(payload: {
  promptId?: number | null;
  transcript: string;
  durationSeconds?: number;
  targetKeywords?: string[];
}): Promise<{ submission: SpeakingSubmission; aiCreditsRemaining: number | null }>;
```

### 3.4. TypeScript admin — `memofit-admin/src/app/services/toeic-admin.service.ts:84-104`
```ts
export interface SpeakingPromptItem {
  id: number;
  collection_id?: number | null;
  toeic_part: string;
  title: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  prompt_text: string;
  context_text?: string | null;
  image_url?: string | null;
  audio_url?: string | null;
  prep_seconds: number;
  speak_seconds: number;
  target_keywords?: string[] | null;
  sample_answer?: string | null;
  access_tier: 'FREE' | 'PRO';
  is_reference: boolean;
  collection?: { id: number; title: string } | null;
}
```

### 3.5. Đối chiếu web/admin type với response API
| Điểm | Kết luận |
|---|---|
| `GET /speaking-prompts` trả object `{ accessContext, items }` | Web đọc `promptsRes.items`; admin tự map `res.data.items` (`toeic-admin.service.ts:262-267`). Khớp. |
| Trường API có nhưng type thiếu (`is_reference`, `collection` ở web; `isLocked`, `submission_count`, `best_score`, `collection.cefr_level` ở admin) | Không gây lỗi, không được dùng. |
| `improvements[].reason` khai báo `string` | Server chỉ lọc `spoken`, `better` là chuỗi (`ai.service.js:456-458`); `reason` có thể thiếu → UI hiện trống. |
| Type check | `npx tsc -p tsconfig.app.json --noEmit` ở web và admin ngày 2026-11-27: 0 lỗi (admin chưa kiểm template Angular). |

## 4. Logic Nghiệp Vụ Cốt Lõi

### 4.1. Quy tắc khóa PRO
- `isPro = role === 'PRO_USER' || role ∈ {ADMIN, SUPER_ADMIN, MODERATOR} || có user_subscriptions ACTIVE còn hạn` (`subscriptionGuard.service.js:63-66`).
- Danh sách: `isLocked = !isStaff && access_tier === 'PRO' && !isPro` (`toeic.service.js:683`); đề khóa thay `prompt_text` bằng câu thông báo và null hóa `context_text, image_url, audio_url, sample_answer`.
- Chi tiết và nộp bài: `assertTierAccess(userId, access_tier)` ném `AppError(403, 'PRO_REQUIRED')` (`subscriptionGuard.service.js:91-104`); chi tiết bỏ qua kiểm tra nếu là staff (`toeic.service.js:723`), nộp bài thì không (staff vốn là PRO).
- Mặc định đề mới là PRO ở DB, validator (`toeic.validators.js:79`), service (`toeic.service.js:744`) và form admin (`toeic-studio.ts:87`).

> ⚠️ Lệch đặc tả BR-PAY-04: Free phải được học thử đề mẫu đầu tiên (đề xuất OQ-08: 1 đề đầu tiên của mỗi Part). Khóa theo cờ từng đề cộng seed Part 3–5 đều PRO khiến Free không có đề nào ở Part 3–5.

### 4.2. Trừ AI credit
- Thời điểm: sau khi tìm đề và kiểm tra gói, **trước** khi gọi Gemini (`toeic.service.js:784-787` rồi `797`).
- PRO/staff: trả `{ isPro: true, aiCreditsRemaining: null }`, không trừ (`subscriptionGuard.service.js:110-112`).
- Không PRO: số dư ≤ 0 → `403 AI_CREDITS_EXHAUSTED` kèm `dailyLimit` trong message (114-120); ngược lại `decrement: 1` không điều kiện (122-128) → có race khi gửi song song.
- Hạn mức ngày đọc từ `FREE_DAILY_AI_CREDITS`, mặc định 5; reset khi `ai_credits_reset_at` trước 0h theo giờ máy chủ (`startOfLocalDay`, 7-11, 71-81).
- Không có nhánh hoàn lượt khi Gemini hoặc transaction lỗi.

> ⚠️ Lệch đặc tả BR-PAY-05: hạn mức chấm Viết & Nói là Free khoảng 2 lượt/ngày, Pro khoảng 30–50 lượt/ngày; code dùng quỹ chung 5 lượt cho mọi tính năng AI và Pro không giới hạn (OQ-06).
> ⚠️ Lệch đặc tả BR-LIM-03: phải chống trừ oan hạn mức; code trừ trước khi gọi AI, không hoàn khi lỗi, không có khóa chống nộp trùng ở API.

### 4.3. Phân tích từ khóa — `analyzeKeywordUsage` (`toeic.service.js:84-96`)
- Nguồn keyword: `payload.targetKeywords` nếu có phần tử, ngược lại `prompt.target_keywords` (789-794). Web luôn gửi keyword của đề (`SpeakingView.tsx:120`).
- Từ ghép (có dấu cách): `\bkeyword\b`; từ đơn: `\bkeyword(?:s|es|ed|d|ing|ly|er|est)?\b`, không phân biệt hoa thường.
- Kết quả `{ targetKeywords, usedKeywords }` được gửi cho AI và lưu vào bài nộp; `usedKeywords.length` được cộng vào `words_learned`.

### 4.4. Chấm AI — `evaluateSpeaking` (`ai.service.js:398-470`)
- Đầu vào prompt: `toeicPart`, `level`, `promptText`, `contextText` (nếu có), danh sách keyword mục tiêu và đã dùng, transcript đặt giữa `"""` và được mô tả là "Bản ghi lời nói từ STT". Không có `durationSeconds`, ảnh, audio.
- Không có `promptId`: dùng `promptText = 'Free TOEIC Speaking Response'`, `toeicPart = 'SPEAKING_PART_1'`, `level = 'B1'` (`toeic.service.js:797-805`).
- Model: `GEMINI_MODEL_NAME` hoặc `gemini-2.5-flash`, `responseMimeType: 'application/json'` (`ai.service.js:3-19`).
- Chuẩn hóa: 5 điểm qua `clampScore` (số hữu hạn → làm tròn, kẹp 0–100; không phải số → 0); `strengths` lọc chuỗi; `improvements` lọc phần tử có `spoken` và `better`; `errorPatterns` lọc chuỗi khác rỗng; `suggestedResponse` trim. Nếu Gemini đặt sai tên khóa, điểm thành 0 và vẫn được lưu như bài hợp lệ.
- Rubric: 0–100 cho 5 tiêu chí do prompt tự đặt, không theo thang chấm ETS từng câu.

> ⚠️ Lệch đặc tả BR-GRD-02 / BR-SPK-08 / OQ-12: AI chỉ được chấm Speaking Part 2–5; Part 1 phải so khớp transcript với văn bản gốc (chấm xác định, không tốn lượt AI). Code đưa cả Part 1 vào `evaluateSpeaking`.
> ⚠️ Lệch đặc tả BR-SPK-09: tiêu chí phải gồm nội dung trúng ý, độ đầy đủ thông tin, ngữ pháp, từ vựng; prompt hiện yêu cầu `fluencyScore`, `pronunciationScore` và không có tiêu chí trúng ý/đầy đủ. Prompt cũng không định nghĩa mức điểm từng tiêu chí nên chưa đạt "khung tiêu chí cố định" (BR-GRD-02). Thang điểm ETS từng câu chưa xác minh (Phụ lục A), không dùng làm căn cứ.

### 4.5. Giới hạn của điểm "Phát âm" và "Trôi chảy" (bắt buộc đọc trước khi dùng số liệu)
1. AI chỉ nhận văn bản. Web không ghi âm, `useSpeech` chỉ lấy `results[i][0].transcript` và bỏ `confidence` (`useSpeech.ts:82-88`); server không nhận thời lượng hay mốc thời gian.
2. STT của trình duyệt quy âm thanh về từ có nghĩa gần nhất: âm sai thường bị "sửa" thành từ đúng (điểm phát âm bị thổi phồng) hoặc thành từ khác (bị AI hiểu là lỗi từ vựng/ngữ pháp). Ngữ điệu, trọng âm, nối âm, ngắt nghỉ không tồn tại trong văn bản.
3. Bài gõ tay (Firefox, micro bị chặn, hoặc học viên chủ động gõ) đi cùng đường với bài STT; AI vẫn được bảo đó là bản ghi STT nên điểm phát âm là điểm tưởng tượng.
4. Part 1 (Đọc to): transcript gần như trùng `prompt_text`, nên AI có xu hướng chấm cao bất kể chất lượng giọng đọc. Chỉ số khách quan khả thi nhất từ dữ liệu hiện có là độ khớp giữa `prompt_text` và transcript (ví dụ `computeDictationDiff`), hiện chưa dùng.
5. Kết luận: `pronunciation_score` không có giá trị đo lường; `fluency_score` chỉ phản ánh độ trôi chảy câu chữ; `grammar_score`, `vocabulary_score`, độ phủ từ khóa và gợi ý diễn đạt có ý nghĩa trong giới hạn độ chính xác của STT. Lỗi AI trả về bị gán nhãn `PRONUNCIATION` khi ghi vào vòng lặp lỗi sai (`toeic.service.js:840`).
6. Phương án chờ Product chọn: (a) ẩn hoặc đổi nhãn thành điểm ước lượng từ văn bản; (b) Part 1 dùng độ khớp văn bản làm chỉ số chính; (c) thiết kế riêng việc ghi âm và chấm phát âm trên audio. Không phương án nào đã được code.

> ⚠️ Lệch đặc tả BR-LIM-01: đặc tả đã chốt hướng: chỉ đánh giá "mức phát âm đủ rõ để máy nhận đúng từ", không tuyên bố chấm âm vị hay ngữ điệu. Phương án (c) nằm ngoài đặc tả; phương án (b) trùng BR-SPK-08. Cột `pronunciation_score`, `fluency_score` và nhãn "Phát âm"/"Trôi chảy" hiện có là trái đặc tả.

### 4.6. Ghi lỗi sai và hoạt động học
- Trong transaction sau khi AI thành công: với mỗi `errorPattern`, `logUserError({ skill: 'SPEAKING', toeicPart, errorCategory: 'PRONUNCIATION', sourceType: 'SPEAKING', sourceId })` (`toeic.service.js:834-847`). `logUserError` cắt 250 ký tự, gộp theo `(user_id, skill, error_pattern, resolved = false)` (`errorAdaptive.service.js:20-46`).
- `recordDailyActivity(uid, { wordsLearned: usedKeywords.length, studyTimeSeconds: durationSeconds || 30 })` (849-856).

> ⚠️ Lệch đặc tả BR-ADP-01: chỉ đẩy vào Sổ lỗi khi AI phát hiện lỗi ngữ pháp **lặp lại**, gắn nhãn Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu. Code ghi mọi `errorPatterns` của mỗi lần nộp với nhãn cố định `PRONUNCIATION`.

### 4.7. Quản trị đề
- Tạo: service điền lại default (`toeic_part`, `level`, `prep/speak`, `target_keywords = []`, `access_tier = 'PRO'`) (`toeic.service.js:729-749`).
- Sửa: kiểm tồn tại rồi `update({ data: payload })` nguyên khối (751-761) → kết hợp 3.2 gây ghi đè khi PUT thiếu trường.
- Xóa: xóa mềm, trả `{ id, deleted: true }` (763-771). Danh sách và nộp bài đều lọc `is_delete = '0'`.

### 4.8. AI lỗi trả về gì
- Mọi lỗi trong `evaluateSpeaking` (thiếu key, lỗi mạng/quota, `JSON.parse` thất bại) bị bắt và thay bằng `Error('Dịch vụ AI hiện không khả dụng')` với `statusCode 503`, `code 'AI_UNAVAILABLE'` (`ai.service.js:464-469`); lỗi gốc không được log.
- `errorHandler` trả HTTP 503 `{ success: false, error: { code: 'AI_UNAVAILABLE', message: 'Dịch vụ AI hiện không khả dụng' }, timestamp }` (`errorHandler.js:51-53`).
- Hệ quả: lượt AI đã trừ không hoàn, không có bản ghi `speaking_submissions`; web hiện toast lỗi với message trên và không làm mới số lượt (`SpeakingView.tsx:127-133`).

## 5. Giao Diện

### 5.1. Web — `memofit-web/src/features/speaking/SpeakingView.tsx`
- Gắn vào tab `speaking` (`App.tsx:122`), nhận `onOpenPayment`. Dùng store `setAiCreditsRemaining`, `refreshStreak`.
- State: `partFilter` (`ALL` hoặc `SPEAKING_PART_x`), `subView` (`STUDIO`/`HISTORY`), `prompts`, `selectedId`, `submissions`, `activeResult`, `transcript`, `elapsedSeconds`, `isLoading`, `loadError`, `isEvaluating`.
- Tải dữ liệu: `loadData` gọi song song `getSpeakingPrompts({ part })` và `getSpeakingSubmissions()`; tự chọn đề đầu nếu đề đang chọn không có trong danh sách; dependency `[partFilter, selectedId]` gây gọi lại mỗi lần chọn đề (60-83).
- Bộ đếm: tăng 1 giây khi `isListening`; về 0 khi bắt đầu thu; hiển thị "Thời lượng nói: x s / speak_seconds s"; không có đếm ngược chuẩn bị, không tự dừng (85-89, 268).

> ⚠️ Lệch đặc tả BR-SPK-01..05 / OQ-11: mỗi Part cần thời gian chuẩn bị rồi thu âm có giới hạn (đề xuất theo Phụ lục A1: P1 45/45, P2 45/30, P3 3 giây rồi 15/15/30, P4 45 giây đọc + 3 giây rồi 15/15/30, P5 45/60). Part 3/4 cần 3 câu hỏi liên tiếp; mô hình hiện tại chỉ có 1 câu mỗi đề.
- Đề khóa: thẻ "Gói PRO" với nút "Nâng cấp PRO để mở khóa Speaking" (241-260).
- Đề mở: badge Part, tiêu đề, ảnh (`resolveAssetUrl`, lỗi với `/api`), `context_text`, `prompt_text`, nút "Nghe đọc mẫu" (TTS `sample_answer || prompt_text`), chip từ khóa (`includes`), thông báo lỗi STT, nút thu âm (vô hiệu khi không hỗ trợ), Textarea, nút gửi.
- Nộp: payload `{ promptId, transcript.trim(), durationSeconds: Math.max(5, elapsedSeconds || 25), targetKeywords: prompt.target_keywords }`; thành công thì hiện kết quả, chèn đầu lịch sử, cập nhật lượt AI, làm mới streak, toast thành công; lỗi `AI_CREDITS_EXHAUSTED`/`PRO_REQUIRED` toast cảnh báo, lỗi khác toast lỗi (111-137).
- Kết quả: Tổng /100, 4 điểm Trôi chảy/Phát âm/Ngữ pháp/Từ vựng có thanh tiến độ, `summary`, danh sách `improvements` (gạch câu cũ → câu tốt hơn → lý do), câu trả lời mẫu có nút nghe (355-407).
- Lịch sử: thẻ gồm tiêu đề đề, điểm, transcript, `summary`; không có xem chi tiết, không xóa (166-190).

> ⚠️ Lệch đặc tả BR-SPK-06 / OQ-15: học viên phải nghe lại được bản thu của mình (đề xuất: phát lại cục bộ, không tải lên máy chủ); web không ghi âm. BR-SPK-09 / OQ-14: âm thanh mẫu shadowing hiện là TTS nhưng không ghi rõ là giọng máy. BR-SPK-05: nhãn "Part 5 · Giải pháp" và mô tả "Đề xuất giải pháp" (`SpeakingView.tsx:32, 150`) là dạng đề đã bỏ; Part 5 là Trình bày quan điểm.

### 5.2. Hook `useSpeech` và hỗ trợ trình duyệt — `memofit-web/src/hooks/useSpeech.ts`
- `isSttSupported` = có `window.SpeechRecognition` hoặc `window.webkitSpeechRecognition` (31-36).
- `startRecognition`: `lang = 'en-US'`, `continuous = true`, `interimResults = true`; `onresult` nối transcript của mọi kết quả (kể cả tạm thời) rồi gọi callback thay thế toàn bộ transcript; `onerror` dừng và hiện "Không thể thu âm từ micro..."; `onend` dừng (64-104).
- TTS `speak(text, rate)` dùng `speechSynthesis`, `en-US`.

| Trình duyệt | STT | Hành vi trong SpeakingView |
|---|---|---|
| Chrome / Edge desktop | Có (`webkitSpeechRecognition`) | Thu âm được; nhận dạng do dịch vụ của trình duyệt xử lý, cần mạng — cần xác minh chính sách dữ liệu giọng nói |
| Firefox | Không có mặc định | `isSttSupported = false`: nút "Bắt đầu nói (STT)" bị vô hiệu, hiện "Trình duyệt không hỗ trợ Web Speech STT — bạn có thể nhập nội dung nói bên dưới để AI chấm", học viên gõ tay; TTS vẫn chạy |
| Safari / iOS | Cần xác minh | Chưa kiểm |
| Micro bị từ chối | — | `onerror` → thông báo lỗi, học viên gõ tay |

### 5.3. Admin — tab `SPEAKING` trong `toeic-studio`
- Tải: `loadAllStudioData` gọi `getSpeakingPrompts()` không lọc (`toeic-studio.ts:191-193`).
- Form (signal): `spPart` (mặc định `SPEAKING_PART_1`), `spLevel` (`B1`), `spTier` (`PRO`), `spTitle`, `spPrepSeconds` (30), `spSpeakSeconds` (45), `spPromptText`, `spContextText`, `spImageUrl`, `spKeywordsText` (phân tách dấu phẩy), `spSampleAnswer`, `spIsReference` (không có control trên template).
- Lưu: kiểm tiêu đề và đề ≥ 5 ký tự phía client, gửi payload đầy đủ, tạo hoặc cập nhật theo `editingSpeakingId`, tải lại danh sách, toast (577-622). Input số không có min/max; vượt khoảng của validator → API 400, toast chỉ hiện câu chung.
- Bảng: ID, tiêu đề + đề, Part + "prep/speak", gói, nút sửa/xóa; xóa có `confirm()` (624-635, template 537-667).

> ⚠️ Lệch đặc tả BR-ADM-05: Admin phải quản lý được ảnh đính kèm Speaking Part 2; form chỉ có ô gõ đường dẫn (`toeic-studio.html:605-606`), không dùng API tải ảnh `POST /api/v1/media/upload` (`media.route.js:16`) đã có.

## 6. Kịch Bản Kiểm Thử Xác Minh

Tài khoản seed: `learner@memofit.vn` (FREE), `prolearner@memofit.vn` (PRO_USER), mật khẩu `Learner@123456`; `admin@memofit.vn` / `Admin@123456` (ADMIN). MODERATOR phải tạo tay.

| Mã | Loại | Kịch bản | Bước | Kết quả mong đợi |
|---|---|---|---|---|
| TC-FEAT-TOEIC-007-01 | API | FREE xem danh sách, đề PRO bị che | learner gọi `GET /api/v1/toeic/speaking-prompts` | 200; `accessContext.isPro = false`; Part 3–5 `isLocked = true`, `prompt_text` = câu thông báo PRO, `context_text/image_url/audio_url/sample_answer = null`; Part 1–2 đủ nội dung |
| TC-FEAT-TOEIC-007-02 | API | FREE nộp bài đề FREE | Ghi `aiCreditsRemaining` từ `GET /toeic/access-context`; `POST /toeic/speaking-submissions` `{ promptId: <Part 1>, transcript: "Please confirm your seat ... boarding pass ...", durationSeconds: 40 }` | 201; 5 điểm trong 0–100; `used_keywords` gồm `confirm`, `boarding`; `aiCreditsRemaining` giảm 1; có dòng mới ở `speaking_submissions`; `user_streak_history` hôm nay tăng 40 giây |
| TC-FEAT-TOEIC-007-03 | API | FREE nộp đề PRO | learner `POST` với `promptId` của Part 3 | 403 `PRO_REQUIRED`; `ai_credits_remaining` không đổi; không có dòng mới |
| TC-FEAT-TOEIC-007-04 | API | FREE hết lượt | Nộp đến khi `aiCreditsRemaining = 0`, nộp thêm 1 lần | 403 `AI_CREDITS_EXHAUSTED`, message nêu hạn mức ngày; không có dòng mới |
| TC-FEAT-TOEIC-007-05 | API | PRO không bị trừ lượt | prolearner `POST` với đề Part 5 | 201; `aiCreditsRemaining = null`; `users.ai_credits_remaining` không đổi |
| TC-FEAT-TOEIC-007-06 | API | Validation | Lần lượt gửi `transcript: "   "`; transcript 4001 ký tự; `durationSeconds: 301`; `promptId: 0`; thiếu `transcript` | Mỗi lần 400 `VALIDATION_ERROR`, `details[].path` lần lượt `transcript`, `transcript`, `durationSeconds`, `promptId`, `transcript` |
| TC-FEAT-TOEIC-007-07 | API | Gemini lỗi | Khởi động API với `GEMINI_API_KEY` sai; learner nộp đề Part 1 | 503 `AI_UNAVAILABLE` "Dịch vụ AI hiện không khả dụng"; không có dòng mới. Kỳ vọng nghiệp vụ: không mất lượt — code hiện tại mất 1 lượt (xác nhận rủi ro #2) |
| TC-FEAT-TOEIC-007-08 | API | Quyền CRUD đề | learner `POST /toeic/speaking-prompts`; admin `POST` `{ title, prompt_text }`; MODERATOR `DELETE`; admin `DELETE` | learner 403 `FORBIDDEN`; admin 201 với `access_tier = PRO`, `toeic_part = SPEAKING_PART_1`, `prep_seconds = 30`, `speak_seconds = 45`; MODERATOR 403; admin 200 `{ id, deleted: true }`, đề biến khỏi danh sách, DB `is_delete = '1'` |
| TC-FEAT-TOEIC-007-09 | API | PUT một phần | admin `PUT /toeic/speaking-prompts/<Part 2 FREE>` body `{ "title": "Part 2 mới" }` | Kỳ vọng: chỉ `title` đổi. Code hiện tại: `toeic_part → SPEAKING_PART_1`, `access_tier → PRO`, `prep/speak → 30/45`, `is_reference → false` (xác nhận rủi ro #4) |
| TC-FEAT-TOEIC-007-10 | API | Lịch sử tách theo người dùng | learner và prolearner mỗi người nộp 1 bài rồi gọi `GET /toeic/speaking-submissions` | Mỗi người chỉ thấy bài của mình, tối đa 25, mới nhất trước, có `prompt.title` |
| TC-FEAT-TOEIC-007-11 | E2E | Chrome có micro | learner mở tab "Speaking (P1–5)", chọn Part 2, bấm "Bắt đầu nói (STT)", nói 20–40 giây, dừng, gửi chấm | Ảnh tranh hiển thị (dự kiến lỗi theo rủi ro #3); transcript tự điền; bộ đếm tăng; kết quả có Tổng + 4 điểm + gợi ý + câu mẫu; Lịch sử tăng 1; header cập nhật lượt AI |
| TC-FEAT-TOEIC-007-12 | E2E | Firefox nhập tay | learner mở Firefox, tab Speaking, chọn Part 1, gõ đoạn văn vào Textarea, gửi chấm | Nút thu âm bị vô hiệu, có dòng thông báo không hỗ trợ; nộp thành công như TC-02 với `duration_seconds = 25` |

> ⚠️ Lệch đặc tả: TC-02 và TC-12 kỳ vọng Part 1 được AI chấm 5 điểm và trừ lượt, trái BR-SPK-08 / BR-GRD-02; TC-05 kỳ vọng Pro không giới hạn, trái BR-PAY-05; TC-11 kỳ vọng 4 điểm gồm "Phát âm", trái BR-LIM-01. Các kỳ vọng này mô tả hiện trạng code, dùng để xác nhận rủi ro, không phải tiêu chí nghiệm thu.

#### 6.1. Kịch bản theo đặc tả nghiệp vụ (theo đặc tả, code chưa đáp ứng)

| Mã | Loại | BR | Kịch bản | Bước | Kết quả mong đợi theo đặc tả |
|---|---|---|---|---|---|
| TC-FEAT-TOEIC-007-13 | E2E | BR-SPK-01, BR-SPK-02, OQ-11 | Đồng hồ chuẩn bị và giới hạn thu | Chọn đề Part 2, bấm bắt đầu | Đếm ngược chuẩn bị theo `prep_seconds` của đề, hết giờ tự bắt đầu thu, hết `speak_seconds` tự dừng thu; thời lượng theo quyết định OQ-11 (đề xuất 45/30) — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-14 | API + E2E | BR-SPK-03 | Part 3 có 3 câu hỏi liên tiếp | Mở đề Part 3, trả lời lần lượt | Hiện lần lượt 3 câu, mỗi câu có giới hạn thời gian riêng (đề xuất 15/15/30), lưu 3 transcript, chấm theo bộ — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-15 | E2E | BR-SPK-04 | Part 4 đọc bảng rồi trả lời 3 câu | Mở đề Part 4 | Bảng thông tin hiển thị trong thời gian đọc (đề xuất 45 giây) trước câu 1; 3 câu hỏi liên tiếp — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-16 | Dữ liệu + E2E | BR-SPK-05 | Part 5 là Trình bày quan điểm | `SELECT title FROM speaking_prompts WHERE toeic_part='SPEAKING_PART_5' AND is_delete='0';` và xem nhãn Part 5 trên web | Không còn đề "Propose a solution"; nhãn Part 5 là quan điểm; thời lượng nói 60 giây — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-17 | E2E | BR-SPK-06, OQ-15 | Nghe lại bản thu | Chrome có micro: thu 20 giây, dừng, bấm nghe lại | Phát lại đúng giọng vừa thu; DevTools Network không có request tải file âm thanh lên máy chủ — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-18 | API | BR-SPK-08, BR-GRD-02, OQ-12 | Part 1 so khớp xác định | FREE nộp Part 1 với transcript thiếu 2 từ và sai 1 từ so với `prompt_text` | 2xx; kết quả liệt kê đúng 2 từ thiếu, 1 từ sai; `ai_credits_remaining` không đổi; không gọi Gemini (chạy được cả khi `GEMINI_API_KEY` sai) — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-19 | API | BR-SPK-09, BR-GRD-02 | Tiêu chí chấm Part 2–5 và bài mẫu | Nộp Part 2 có transcript lạc đề | Phản hồi có điểm theo tiêu chí trúng ý, đầy đủ thông tin, ngữ pháp, từ vựng; điểm trúng ý thấp; có 1 bài nói mẫu; nộp lại cùng transcript 3 lần cho điểm chênh lệch nhỏ — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-20 | E2E | BR-SPK-09, OQ-14 | Âm thanh mẫu shadowing | Sau khi chấm, bấm nghe bài mẫu | Phát âm thanh bài mẫu, có ghi rõ là giọng máy — theo đặc tả, code chưa đáp ứng (chưa có ghi chú giọng máy) |
| TC-FEAT-TOEIC-007-21 | API + E2E | BR-LIM-01 | Không tuyên bố chấm phát âm | Nộp Part 2, xem response và màn kết quả | Response không có `pronunciation_score`/`fluency_score` (hoặc null); giao diện không có nhãn "Phát âm"/"Trôi chảy", không có câu "chấm phát âm" — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-22 | API | BR-PAY-04, OQ-08 | Học thử Free | learner gọi danh sách đề | Mỗi Part 1–5 có ít nhất 1 đề (đề đầu tiên) không khóa; đề còn lại khóa, API trả `403 PRO_REQUIRED` khi nộp — theo đặc tả, code chưa đáp ứng (Part 3–5 khóa toàn bộ) |
| TC-FEAT-TOEIC-007-23 | API | BR-PAY-05, OQ-06 | Hạn mức chấm theo gói | learner nộp 3 bài Part 2 trong ngày; prolearner nộp vượt trần Pro đã chốt | learner: bài thứ 3 bị `403 AI_CREDITS_EXHAUSTED` (Free khoảng 2/ngày); prolearner bị chặn khi vượt trần — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-24 | API | BR-ADP-01 | Sổ lỗi chỉ nhận lỗi lặp lại | Nộp 2 bài Part 2 cùng lỗi chia thì, 1 bài có lỗi xuất hiện 1 lần | Lỗi lặp lại được ghi với nhãn ngữ pháp/từ vựng và `toeic_part`; lỗi đơn lẻ không ghi; không có dòng `PRONUNCIATION` — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-25 | E2E Admin | BR-ADM-05 | Tải ảnh Part 2 | admin tạo đề Part 2, tải ảnh từ máy | Ảnh được lưu qua `/media/upload`, đường dẫn tự điền; web học viên hiển thị ảnh với `VITE_API_URL` dạng `/api` — theo đặc tả, code chưa đáp ứng |
| TC-FEAT-TOEIC-007-26 | API + E2E | BR-LIM-03 | Chống nộp lặp, không trừ oan | Gửi 2 request nộp đồng thời cùng nội dung; gửi 1 request khi Gemini lỗi | Chỉ 1 bài được chấm và trừ 1 lượt; khi AI lỗi số lượt không đổi; giao diện hiện trạng thái chờ theo bước — theo đặc tả, code chưa đáp ứng |

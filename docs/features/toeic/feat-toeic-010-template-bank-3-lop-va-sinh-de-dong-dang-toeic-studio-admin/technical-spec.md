---
id: features-toeic-feat-toeic-010-template-bank-3-lop-va-sinh-de-dong-dang-toeic-studio-admin-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-010", "toeic", "template", "bank", "lop", "sinh", "dong", "dang", "toeic", "studio", "admin"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-010 - Template Bank 3 lớp và sinh đề đồng dạng (TOEIC Studio Admin)

- **Mã tính năng**: FEAT-TOEIC-010
- **Trạng thái**: Unverified

## 1. Kiến Trúc & Luồng Dữ Liệu

```mermaid
sequenceDiagram
  autonumber
  actor AD as Admin hoặc Moderator
  participant ST as toeic-studio tab TEMPLATES
  participant QG as question-generator chế độ ISOMORPHIC
  participant QB as question-bank
  participant API as memofit-api
  participant AI as ai.service và Gemini
  participant DB as PostgreSQL questions
  actor HV as Học viên

  Note over AD,DB: Lớp 1 - Template chuẩn
  AD->>ST: Nhập câu mẫu, lựa chọn, đáp án, dạng bài
  ST->>API: POST /questions (is_reference true, is_approved true)
  API->>DB: INSERT questions
  AD->>QB: Hoặc bấm bookmark trên câu có sẵn
  QB->>API: PUT /questions/:id (is_reference true)

  Note over AD,DB: Lớp 2 - Sinh bản nháp đồng dạng
  QG->>API: GET /toeic/templates
  AD->>QG: Chọn template, collection, số biến thể
  QG->>API: POST /toeic/templates/:id/generate-isomorphic (autoSaveDraft false)
  API->>DB: Đọc câu nguồn và tối đa 8 từ vựng của collection
  API->>AI: generateIsomorphicQuestions
  alt Thiếu GEMINI_API_KEY, Gemini lỗi hoặc JSON hỏng
    AI-->>API: Error 503 AI_UNAVAILABLE
    API-->>QG: 503, hiện app-error-state
  else Không còn item hợp lệ
    API-->>QG: 400 VALIDATION_ERROR
  else Thành công
    API-->>QG: 201 danh sách item chưa lưu, không có id
  end
  AD->>QG: Bỏ bớt câu, bấm Lưu tất cả vào Ngân hàng chờ duyệt
  QG->>API: POST /questions x N song song bằng forkJoin (template_id, is_ai_generated true, is_approved false)
  API->>DB: INSERT bản nháp

  Note over AD,DB: Lớp 3 - Duyệt xuất bản
  AD->>QB: Tab Chờ phê duyệt
  QB->>API: GET /questions với is_approved=false, limit=100
  AD->>QB: Bấm Duyệt
  QB->>API: PUT /questions/:id/moderate (is_approved true)
  API->>DB: UPDATE is_approved = true
  HV->>API: GET /toeic/practice
  API->>DB: SELECT câu is_approved = true
  API-->>HV: Câu đã duyệt, đã bỏ đáp án
```

Ghi chú: API còn đường lưu phía server khi gọi `generate-isomorphic` với `autoSaveDraft=true` (mặc định của validator) — INSERT trực tiếp N bản nháp; admin UI hiện không dùng đường này.

## 2. Schema Dữ Liệu

### 2.1. Enum `question_mode` (`schema.prisma:10-31`)
6 giá trị cũ: `LISTEN_TYPE_MEANING`, `LISTEN_TYPE_WORD`, `SEE_WORD_TYPE_MEANING`, `SEE_MEANING_TYPE_WORD`, `CLOZE_TEST`, `MULTIPLE_CHOICE`.
14 giá trị mới (migration `20261126140834:9-22`): `COLLOCATION_MATCHING`, `SENTENCE_INSERTION`, `PARAPHRASE`, `SENTENCE_BUILDING`, `ERROR_CORRECTION`, `LISTEN_SELECT`, `DICTATION`, `GAP_FILL_AUDIO`, `SPEAK_READ_ALOUD`, `SPEAK_DESCRIBE_PICTURE`, `SPEAK_RESPOND_PROMPT`, `WRITE_PICTURE_SENTENCE`, `WRITE_EMAIL_RESPONSE`, `WRITE_OPINION_ESSAY`.

### 2.2. Bảng `questions` (`schema.prisma:391-432`, migration `20261126140834:40-52,140-149`)
| Cột | Kiểu | Mặc định / Ràng buộc | Vai trò trong 3 lớp |
|---|---|---|---|
| `collection_id` | INTEGER NULL | FK → `collections.id` ON DELETE SET NULL | Chủ đề liên kết (Foundation exercises, chọn từ vựng khi sinh) |
| `skill` | VARCHAR(30) NULL | DEFAULT 'READING' | Lọc theo kỹ năng |
| `toeic_part` | VARCHAR(30) NULL | | Lọc theo Part (`PART_1`..`PART_7`, `VOCAB`, `GRAMMAR`, …) |
| `cefr_level` | VARCHAR(20) NULL | DEFAULT 'B1' | |
| `grammar_point` | VARCHAR(150) NULL | | Đưa vào prompt |
| `vocabulary_tags` | JSONB NULL | | Gemini trả về |
| `audio_url`, `image_url` | VARCHAR(500) NULL | | Không được sao chép sang bản nháp |
| `transcript` | TEXT NULL | | Không được sao chép sang bản nháp |
| `metadata` | JSONB NULL | | Dữ liệu dạng bài (`pairs`, `tokens`, `answers`, …); không được sao chép |
| `is_reference` | BOOLEAN | NOT NULL DEFAULT false | Lớp 1 |
| `template_id` | INTEGER NULL | FK tự tham chiếu `questions.id` ON DELETE SET NULL | Lớp 2 trỏ về Lớp 1 |
| `access_tier` | VARCHAR(20) | NOT NULL DEFAULT 'FREE' | Khóa PRO phía học viên |
| `is_ai_generated` | BOOLEAN NULL | DEFAULT false (cột cũ) | Bản nháp = true |
| `is_approved` | BOOLEAN NULL | DEFAULT **true** (cột cũ) | Lớp 3; bản nháp phải ghi tường minh `false` |

Quan hệ Prisma: `template questions? @relation("QuestionTemplates")`, `variants questions[] @relation("QuestionTemplates")`.
Index: `questions_skill_toeic_part_is_approved_is_delete_idx (skill, toeic_part, is_approved, is_delete)`, `questions_is_reference_is_delete_idx (is_reference, is_delete)`.

> ⚠️ Lệch đặc tả BR-ADM-04, BR-ADM-07, BR-ADM-09: cột `is_approved` mặc định `true` (đặc tả: câu AI sinh luôn là Draft); không có cột độ khó theo dải 450 / 650 / 800+ (đang dùng `cefr_level`, chờ OQ-05) và cột dạng bẫy; không có trạng thái Từ chối hay lý do từ chối. Đây là hiện trạng code.

## 3. DTOs & Validation

### 3.1. Zod — `memofit-api/src/validators/toeic.validators.js`
```js
const generateIsomorphicSchema = z.object({
  count: z.coerce.number().int().min(1).max(10).optional().default(3),
  collectionId: z.coerce.number().int().positive().optional(),
  vocabularyIds: z.array(z.coerce.number().int().positive()).optional(),
  autoSaveDraft: z.boolean().optional().default(true)
});

const listPracticeQuerySchema = z.object({
  skill: z.enum(['FOUNDATION', 'LISTENING', 'READING', 'SPEAKING', 'WRITING']).optional(),
  part: z.string().trim().max(40).optional(),
  collectionId: z.coerce.number().int().positive().optional(),
  cefrLevel: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  includeUnapproved: z.enum(['true', 'false']).optional(),
  onlyReference: z.enum(['true', 'false']).optional()
});
```
- Đã chạy thử: `generateIsomorphicSchema.safeParse({})` → `{ count: 3, autoSaveDraft: true }`; `safeParse(undefined)` → lỗi "expected object".
- `GET /toeic/templates` không có validator query.

### 3.2. Zod — `memofit-api/src/validators/content.validators.js` (phần đã sửa)
```js
const createQuestionSchema = z.object({
  vocabulary_id: z.coerce.number().int().positive().optional().nullable(),
  stage_id: z.coerce.number().int().positive().optional().nullable(),
  passage_id: z.coerce.number().int().positive().optional().nullable(),
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  step_number: z.coerce.number().int().positive().optional().nullable(),
  skill: z.enum(['FOUNDATION', 'LISTENING', 'READING', 'SPEAKING', 'WRITING']).optional().default('READING'),
  toeic_part: z.string().trim().max(30).optional().nullable(),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional().default('B1'),
  grammar_point: z.string().trim().max(150).optional().nullable(),
  vocabulary_tags: z.any().optional().nullable(),
  audio_url: z.string().max(500).optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  transcript: z.string().optional().nullable(),
  metadata: z.any().optional().nullable(),
  is_reference: z.boolean().optional(),
  template_id: z.coerce.number().int().positive().optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE'),
  question_type: z.enum(QUESTION_MODES),
  question_text: z.string().min(5),
  correct_answer: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(6).optional().nullable(),
  wrong_answers: z.any().optional().nullable(),
  explanation: z.string().optional().nullable(),
  is_ai_generated: z.boolean().optional(),
  is_approved: z.boolean().optional()
}).superRefine((data, ctx) => {
  if (data.question_type === 'MULTIPLE_CHOICE') {
    if (!Array.isArray(data.options) || data.options.length < 2 || data.options.length > 6) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'options phải là mảng từ 2 đến 6 phần tử cho câu hỏi trắc nghiệm',
        path: ['options']
      });
    } else if (!data.options.includes(data.correct_answer)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'options phải chứa correct_answer',
        path: ['options']
      });
    }
  }
});

const moderateQuestionSchema = z.object({
  is_approved: z.boolean().optional(),
  question_text: z.string().min(5).optional(),
  correct_answer: z.string().min(1).optional(),
  wrong_answers: z.any().optional().nullable()
});
```
- `QUESTION_MODES` = 20 giá trị của enum (dòng 119-141).
- `updateQuestionSchema` (dòng 186-212): các trường như trên nhưng không có default, đều optional; không có `superRefine` (controller tự gọi `validateMultipleChoice` trên giá trị gộp).
- `createMultipleQuestionsSchema = z.array(createQuestionSchema).min(1)` (controller chỉ ghi các trường cũ).

> ⚠️ Lệch đặc tả BR-ADM-04, BR-ADM-08: nhãn câu gốc không bắt buộc (`toeic_part`, `grammar_point` tùy chọn, `skill` mặc định READING), không có Độ khó theo dải điểm và Dạng bẫy; `superRefine` chỉ kiểm tra `correct_answer` nằm trong `options`, không chặn phương án trùng nên chưa bảo đảm đáp án đúng duy nhất.

### 3.3. Dạng item Gemini sau chuẩn hóa (`ai.service.js:200-213`)
```js
{
  question_text: string,
  options: string[] | null,
  correct_answer: string,
  wrong_answers: string[] | null,
  explanation: string,
  grammar_point: string,
  vocabulary_tags: string[]
}
```

### 3.4. TypeScript — admin
- `QuestionItem` (`memofit-admin/src/app/services/ai.service.ts:22-62`) bổ sung: `collection_id`, `passage_id`, `skill`, `toeic_part`, `cefr_level`, `grammar_point`, `vocabulary_tags`, `audio_url`, `image_url`, `transcript`, `explanation`, `access_tier`, `is_reference`, `template_id`, `collection { id, title }`, `_count { variants }`; `options`, `wrong_answers` thành optional. Không có trường `metadata`.
- `ToeicAdminService.getReferenceTemplates(params?: { skill?; part? }): Observable<ApiResponse<QuestionItem[]>>` và `generateIsomorphicDrafts(templateId, { count?, collectionId?, vocabularyIds?, autoSaveDraft? }): Observable<ApiResponse<QuestionItem[]>>` (`toeic-admin.service.ts:232-252`).
- `AiService.createQuestion(data: Partial<QuestionItem>)` → `POST /questions`; `updateQuestion(id, data)` → `PUT /questions/:id`; `moderateQuestion(id, data)` → `PUT /questions/:id/moderate` (`ai.service.ts:97-108`).

## 4. Logic Nghiệp Vụ Cốt Lõi

### 4.1. Lớp 1 — Template chuẩn
- Tạo từ TOEIC Studio: `createReferenceTemplate` kiểm tra có câu hỏi và đáp án; với `MULTIPLE_CHOICE` cần ≥ 2 lựa chọn và chứa đáp án; gửi `is_reference: true`, `is_ai_generated: false`, `is_approved: true` (`toeic-studio.ts:489-543`).
- `createQuestion`: `isStaff = role ∈ STAFF_CONTENT`; `is_reference = isStaff && Boolean(is_reference)`; `is_approved = isStaff && req.body.is_approved === true` (`questions.controller.js:107-172`).
- Gắn/gỡ cờ ở Ngân hàng: `PUT /questions/:id { is_reference }`, controller chỉ nhận khi staff (`questions.controller.js:266`).
- Liệt kê: `listReferenceTemplates` lọc `is_delete='0'`, `is_reference=true`, tùy chọn `skill`, `toeic_part`; include `collection { id, title }`, `_count.variants` (`toeic.service.js:879-895`).

### 4.2. Lớp 2 — Sinh bản nháp (`toeic.service.js:897-967`, `ai.service.js:151-220`)
1. Tìm câu nguồn `id`, `is_delete='0'` → 404 nếu không có (không kiểm tra `is_reference`).
2. Từ vựng: nếu có `vocabularyIds` → các từ đó (chưa xóa); ngược lại nếu có `collectionId` hoặc `template.collection_id` → `take: 8` từ của collection (không sắp xếp).
3. Prompt tiếng Anh: vai trò "senior TOEIC exam item writer", liệt kê Skill, Part, Question Type, Grammar Focus, Template Question/Options/Correct Answer/Explanation và danh sách `word (pos - meaning)`; yêu cầu `count` câu mới trong "completely new workplace scenarios", giữ nguyên kiểu bẫy; trả JSON `{ items: [...] }`, giải thích bằng tiếng Việt. Không gửi `metadata`, `transcript`, passage.
4. Model: `GEMINI_MODEL_NAME` hoặc `gemini-2.5-flash`, `responseMimeType: 'application/json'`; `cleanAiJsonText` bỏ rào ```json.
5. Chuẩn hóa: cắt `items.slice(0, count)`; `options` trim, bỏ rỗng; `wrong_answers = options` khác `correct_answer`; `grammar_point` mặc định lấy từ câu nguồn; loại item thiếu `question_text` hoặc `correct_answer`.
6. Lỗi bất kỳ trong khối `try` (thiếu key, lỗi mạng, JSON hỏng) → `Error` với `statusCode=503`, `code='AI_UNAVAILABLE'`; `errorHandler` trả 503 nhờ nhánh `explicitStatus` + `code` dạng chuỗi (`memofit-api/src/middleware/errorHandler.js:51-54`).
7. Danh sách rỗng → `badRequest('AI không sinh được câu hỏi đồng dạng hợp lệ')`.
8. `autoSaveDraft=false` → trả item chưa lưu. `autoSaveDraft=true` → `Promise.all` INSERT với các giá trị nêu ở plan mục 2.2.
9. Không trừ AI credit (route chỉ dành cho staff).

> ⚠️ Lệch đặc tả BR-ADM-06, BR-ADM-07, BR-LIM-02: mỗi lần sinh chỉ dùng 1 câu nguồn, không chọn Part/độ khó; từ vựng lấy 8 từ bất kỳ của collection khi không có `vocabularyIds`; prompt không yêu cầu giữ độ dài và không mang `metadata`/`transcript`/đoạn văn; không kiểm tra câu nguồn có `is_reference=true`. Đây là hiện trạng code.

### 4.3. Lưu bản nháp từ admin (`question-generator.ts:252-294`)
- `targetCollectionId` = collection đã chọn hoặc `tpl.collection_id`.
- Mỗi item → `createQuestion({ collection_id, passage_id: tpl.passage_id, skill, toeic_part, cefr_level, grammar_point, vocabulary_tags, question_type: tpl.question_type, question_text, options (nếu ≥ 2), correct_answer, wrong_answers, explanation, access_tier: tpl.access_tier, is_reference: false, template_id: tpl.id, is_ai_generated: true, is_approved: false })`.
- Gửi song song bằng `forkJoin`; thành công → thông báo và gọi lại `loadTemplates()` để cập nhật số biến thể.

### 4.4. Lớp 3 — Duyệt và hiển thị cho học viên
- `moderateQuestion` (`questions.controller.js:419-447`): chạy `validateMultipleChoice(existing.question_type, existing.options, mergedCorrectAnswer)` → với `MULTIPLE_CHOICE` đáp án phải nằm trong `options` hiện có; cập nhật `is_approved`, `question_text`, `correct_answer`, `wrong_answers`.
- Bộ lọc phía học viên: `listPracticeExercises` thêm `is_approved: true` trừ khi `includeUnapproved === 'true' && isStaff` (`toeic.service.js:461-464`), sau đó `sanitizeQuestionForLearner` bỏ `correct_answer`, `wrong_answers`, `explanation`; `submitPracticeExercise` chỉ tìm câu `is_approved: true` (`toeic.service.js:497-503`); exercises Nền tảng (`toeic.service.js:170-176,186-192`); Adaptive (`errorAdaptive.service.js:112-121,201-205`).
- Quyền: `requireRole(STAFF_CONTENT)` cho `/toeic/templates*` (`toeic.route.js:120-126`) và mọi route quản trị `/questions` (`questions.route.js:29-44`). `requireRole` đọc `req.user.role` do `auth` nạp lại từ DB.

> ⚠️ Lệch đặc tả BR-ADM-08, BR-ADM-09: không có bước duyệt cạnh đề gốc; `moderate` không sửa được `options`, `explanation`; không có Từ chối — nút "Hoãn" ở Ngân hàng (`rejectQuestion`) chỉ đưa câu về chờ duyệt, xóa là xóa mềm không lý do; Xuất bản không bắt chọn Free/Pro (gói lấy theo câu gốc).

### 4.5. Ngân hàng câu hỏi (`question-bank.ts:58-178`)
- Tab → query: `PENDING` → `is_approved=false`; `APPROVED` → `true`; `AI` → `is_ai_generated=true`; `REFERENCE` → `is_reference=true`; `ALL` → không lọc; kèm `skill`, `access_tier`, `cefr_level` từ hàng lọc; luôn `limit=100`.
- Hành động: duyệt/bỏ duyệt (`moderate`), gắn/gỡ template (`PUT is_reference`), đổi gói (`PUT access_tier`), xóa (`DELETE`), "Duyệt tất cả câu chờ" lặp `approveQuestion` trên danh sách đang tải.

## 5. Giao Diện

### 5.1. TOEIC Studio — tổng quan component (`toeic-studio.ts`, `toeic-studio.html`)
- Standalone component `app-toeic-studio`, route `/dashboard/toeic-studio` (`app.routes.ts:45`, `headerTitle: 'TOEIC 4 Kỹ Năng Studio'`).
- `activeTab: 'FOUNDATION' | 'TEMPLATES' | 'SPEAKING' | 'WRITING'` (mặc định `FOUNDATION`).
- `loadAllStudioData()` (dòng 165-198) gọi song song: `getFoundationModules`, `getReferenceTemplates`, `getSpeakingPrompts`, `getWritingPrompts`; chỉ request Nền tảng có xử lý lỗi (`errorMessage` → `app-error-state`), 3 request còn lại bỏ qua lỗi.
- Header với nút "Làm mới dữ liệu"; 4 thẻ thống kê (Unit Nền tảng, Template Chuẩn Lớp 1, Đề Speaking, Đề Writing); thanh tab có bộ đếm.
- Tab `FOUNDATION`: quản trị Unit/Lesson/từ vựng/ngữ pháp — xem FEAT-TOEIC-004.
- Tab `TEMPLATES` (dòng 401-536): form trái — Kỹ năng (5 lựa chọn), TOEIC Part (text, mặc định `PART_5`), Dạng bài (10 dạng: `MULTIPLE_CHOICE`, `CLOZE_TEST`, `COLLOCATION_MATCHING`, `SENTENCE_INSERTION`, `PARAPHRASE`, `SENTENCE_BUILDING`, `ERROR_CORRECTION`, `LISTEN_SELECT`, `DICTATION`, `GAP_FILL_AUDIO`), CEFR + Gói, Chủ đề Foundation liên kết (danh sách `topics`), Điểm ngữ pháp, Nội dung câu hỏi, Lựa chọn (mỗi dòng một phương án), Đáp án chuẩn, Giải thích; nút "Tạo Template Chuẩn". Bảng phải — ID, câu hỏi + điểm ngữ pháp, skill/Part/gói, đáp án + "N biến thể AI". Không có nút sửa/xóa/sinh biến thể trong tab này. Template mới được chèn lên đầu bảng.

> ⚠️ Lệch đặc tả BR-ADM-03, BR-ADM-05: form Template không có ô ảnh, âm thanh, `transcript`, `metadata` nên chưa nhập được câu gốc Listening Part 1 hay dạng ghép cặp/sắp xếp câu đầy đủ; độ khó chọn theo CEFR. Đây là hiện trạng code.
- Tab `SPEAKING`: CRUD `speaking_prompts` qua `/toeic/speaking-prompts` (xem FEAT-TOEIC-007).
- Tab `WRITING`: CRUD `writing_prompts` qua `/writing-prompts` (xem FEAT-TOEIC-008).

### 5.2. AI Question Generator (`question-generator.ts`, `question-generator.html`)
- 2 tab chế độ: "Sinh đồng dạng từ Template Chuẩn" (`ISOMORPHIC`, mặc định) và "Sinh theo Bộ từ vựng" (`VOCABULARY`); tóm tắt "N Template chuẩn sẵn sàng".
- Form `ISOMORPHIC` (`isoForm`): `template_id` (bắt buộc, mặc định template đầu tiên), `collection_id` ("Giữ chủ đề gốc của Template" hoặc một collection từ `CollectionsService.getCollections()`), `count` 1-10. Chọn template tự điền `collection_id` của template. Thẻ xem trước template (skill, Part, gói, số biến thể, câu, điểm ngữ pháp).
- Kết quả: danh sách "Bản nháp câu hỏi vừa tạo" (track theo `$index`), tô đáp án đúng trong lựa chọn, nút bỏ từng câu; nút "Lưu tất cả vào Ngân hàng chờ duyệt"; lỗi hiện `app-error-state` với nút thử lại.

> ⚠️ Lệch đặc tả BR-ADM-06, BR-LIM-02: chỉ chọn được 1 template và 1 collection (không chọn từng từ, Part, độ khó); bản nháp xem trước không sửa được; chế độ "Sinh theo Bộ từ vựng" sinh câu không có đề gốc làm khuôn. Đây là hiện trạng code.

### 5.3. Ngân hàng câu hỏi (`question-bank.ts`, `question-bank.html`)
- Tiêu đề phụ mới; nút "Duyệt tất cả câu chờ" bị vô hiệu khi `pendingCount() === 0`.
- 5 tab; hàng lọc Kỹ năng / Gói / CEFR + nút "Xoá lọc".
- Cột: ID; nội dung (+ từ vựng, điểm ngữ pháp, tên collection); Kỹ năng & Part (+ CEFR); Dạng & Đáp án; Lớp & Gói (badge "Template Chuẩn" / "AI" kèm "· từ #template_id" khi có / "Thủ công" + nút đổi FREE/PRO); Trạng thái; Thao tác (bookmark template, duyệt/bỏ duyệt, xóa). Toast cho mỗi hành động.

### 5.4. Điều hướng và guard
- Sidebar nhóm "NỘI DUNG TOEIC & CEFR": "TOEIC 4 Kỹ Năng", "Kho Từ vựng", "Ngân Hàng Câu Hỏi", "Quản Lý Đề Thi", "Khung CEFR (Legacy)", "Ải & Bài Đọc (Legacy)", "Video Bài Giảng"; nhóm "AI STUDIO" giữ "AI Question Gen". Mục hiển thị lọc bằng `isRouteAllowedForRole(role, link)` (`sidebar.ts:161-166`).
- `role-routes.ts`: `/dashboard/toeic-studio` có trong danh sách của ADMIN, SUPER_ADMIN, MODERATOR; `/dashboard/ai-studio`, `/dashboard/question-bank` đã có sẵn cho cả 3.
- `authGuard` (không đổi) chặn khi thiếu token, role không phải staff, hoặc URL ngoài danh sách prefix; gắn `canActivate` ở route cha `dashboard`.

## 6. Kịch Bản Kiểm Thử Xác Minh

| Mã | Loại (API/E2E/Unit) | Kịch bản | Bước | Kết quả mong đợi |
|---|---|---|---|---|
| TC-FEAT-TOEIC-010-01 | API | Học viên bị chặn ở API template | Token `learner@memofit.vn` → `GET /api/v1/toeic/templates`; `POST /api/v1/toeic/templates/1/generate-isomorphic` body `{}` | Cả hai 403 `FORBIDDEN` |
| TC-FEAT-TOEIC-010-02 | API | Admin liệt kê template | Token admin → `GET /api/v1/toeic/templates`, rồi `?skill=READING&part=PART_5` | 200; sau seed có 11 item `is_reference=true` kèm `collection`, `_count.variants`; lần 2 chỉ còn câu READING Part 5 |
| TC-FEAT-TOEIC-010-03 | API | Validation và không tìm thấy | `generate-isomorphic` với id không tồn tại; với body `{"count":11}`; gửi không có body | 404 `NOT_FOUND`; 400 `VALIDATION_ERROR`; 400 (cần xác minh) |
| TC-FEAT-TOEIC-010-04 | API | Gemini không khả dụng | Bỏ `GEMINI_API_KEY`, khởi động lại API, gọi `generate-isomorphic` body `{"count":2}` | 503 `AI_UNAVAILABLE`; `SELECT count(*) FROM questions` không đổi |
| TC-FEAT-TOEIC-010-05 | API | Sinh và lưu phía server | Có key, body `{"count":2,"autoSaveDraft":true}` | 201; 2 dòng mới `is_approved=false`, `is_ai_generated=true`, `is_reference=false`, `template_id=<id>`, `question_type` = của câu nguồn |
| TC-FEAT-TOEIC-010-06 | API | Sinh không lưu | Body `{"count":2,"autoSaveDraft":false}` | 201; `data` không có `id`; DB không thêm dòng (message hiện vẫn ghi "chờ Admin kiểm duyệt") |
| TC-FEAT-TOEIC-010-07 | API | Bản nháp không lộ cho học viên | Học viên `GET /api/v1/toeic/practice?skill=READING&part=PART_5&includeUnapproved=true`; `POST /api/v1/toeic/practice/<draftId>/submit` body `{"answer":"x"}` | Danh sách không chứa `draftId`; submit trả 404 |
| TC-FEAT-TOEIC-010-08 | API | Duyệt Lớp 3 | Admin `PUT /api/v1/questions/<draftId>/moderate` body `{"is_approved":true}` rồi học viên gọi lại `GET /toeic/practice` | 200; câu xuất hiện với học viên, không có `correct_answer`/`explanation` |
| TC-FEAT-TOEIC-010-09 | API | Staff mới được đặt cờ template/duyệt | Học viên `POST /api/v1/questions` body hợp lệ có `is_reference:true, is_approved:true` | 403 `FORBIDDEN` (route `STAFF_CONTENT`) |
| TC-FEAT-TOEIC-010-10 | E2E | Điều hướng admin | `cd e2e && npm run test:admin` | Mở được `/dashboard/toeic-studio`, thấy tab "Template Chuẩn Lớp 1" và form; trang AI Question Gen có "Sinh đồng dạng từ Template Chuẩn"; Ngân hàng có tab "Template Chuẩn" |
| TC-FEAT-TOEIC-010-11 | E2E | Vòng 3 lớp trên UI | Studio tạo template `MULTIPLE_CHOICE` hợp lệ → AI Question Gen chọn template đó, sinh 2 câu, lưu → Ngân hàng tab "Chờ phê duyệt" → Duyệt | Template hiện đầu bảng; 2 bản nháp có badge "AI · từ #id"; số biến thể của template tăng; sau duyệt câu chuyển sang tab "Đã phê duyệt" |
| TC-FEAT-TOEIC-010-12 | E2E | Dạng bài cần dữ liệu phụ | Sinh và lưu bản nháp từ template `COLLOCATION_MATCHING` (Foundation) và `SENTENCE_INSERTION` (Part 6); duyệt; học viên làm bài | Bản nháp có `metadata.pairs` / passage phù hợp và chấm đúng (theo code hiện tại sẽ FAIL — xem plan rủi ro 1, 2) |
| TC-FEAT-TOEIC-010-13 | E2E | BR-ADM-03, BR-ADM-05 · Nhập câu gốc có tài nguyên (theo đặc tả, code chưa đáp ứng) | Studio tạo template Listening Part 1: tải ảnh và tệp âm thanh, nhập transcript | Câu gốc lưu đủ `image_url`, `audio_url`, `transcript`; tệp phát được trên web |
| TC-FEAT-TOEIC-010-14 | API | BR-ADM-04 · Nhãn bắt buộc (theo đặc tả, code chưa đáp ứng) | Admin `POST /api/v1/questions` với `is_reference:true` thiếu Part, độ khó, chủ điểm ngữ pháp hoặc dạng bẫy; lặp lại với đủ nhãn, độ khó `650` | Thiếu nhãn → 400 `VALIDATION_ERROR`; đủ nhãn → 201, độ khó lưu theo dải điểm |
| TC-FEAT-TOEIC-010-15 | API | BR-ADM-06 · Tham số bước 1 (theo đặc tả, code chưa đáp ứng) | Sinh từ 2 câu gốc, chọn Part, độ khó và 3 từ Nền tảng cụ thể | Bản nháp đúng Part/độ khó đã chọn và dùng đúng 3 từ đã chọn |
| TC-FEAT-TOEIC-010-16 | API | BR-ADM-07 · Luôn là Draft, giữ cấu trúc (theo đặc tả, code chưa đáp ứng) | INSERT câu hỏi không chỉ định `is_approved`; sinh bản nháp từ câu gốc 4 phương án | Câu mới ở trạng thái Draft; bản nháp có đúng 4 phương án, độ dài tương đương câu gốc |
| TC-FEAT-TOEIC-010-17 | E2E | BR-ADM-08 · Duyệt cạnh đề gốc (theo đặc tả, code chưa đáp ứng) | Mở bản nháp trong màn duyệt; sửa `options` và `explanation`; nhập hai phương án trùng nhau | Đề gốc hiện cạnh bản nháp; sửa được mọi trường; phương án trùng bị chặn |
| TC-FEAT-TOEIC-010-18 | API | BR-ADM-09 · Xuất bản hoặc Từ chối (theo đặc tả, code chưa đáp ứng) | Xuất bản bản nháp A kèm cờ Pro; Từ chối bản nháp B kèm lý do; học viên Free và Pro gọi `GET /api/v1/toeic/practice` | A hiện với Pro, bị khóa với Free; B không hiện với học viên, lý do từ chối được lưu và B không còn ở tab chờ duyệt |
| TC-FEAT-TOEIC-010-19 | API | BR-LIM-02 · Bắt buộc dùng khuôn (theo đặc tả, code chưa đáp ứng) | `POST /api/v1/toeic/templates/<id câu không phải câu gốc>/generate-isomorphic`; gọi luồng sinh theo bộ từ vựng | Cả hai bị từ chối (400/403); không có câu AI nào được tạo nếu không có câu gốc |

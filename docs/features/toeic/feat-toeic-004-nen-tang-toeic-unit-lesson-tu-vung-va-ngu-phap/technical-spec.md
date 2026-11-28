---
id: features-toeic-feat-toeic-004-nen-tang-toeic-unit-lesson-tu-vung-va-ngu-phap-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-004", "toeic", "nen", "tang", "toeic", "unit", "lesson", "vung", "ngu", "phap"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-004 - Nền tảng TOEIC: Unit → Lesson → Từ vựng & Ngữ pháp

- **Mã tính năng**: FEAT-TOEIC-004
- **Trạng thái**: Unverified

## 1. Kiến Trúc & Luồng Dữ Liệu

```mermaid
sequenceDiagram
  autonumber
  actor HV as Học viên
  participant FV as FoundationView.tsx
  participant API as toeic.route.js và toeic.controller.js
  participant SVC as toeic.service.js
  participant SG as subscriptionGuard.service.js
  participant DB as PostgreSQL
  actor AD as Admin
  participant ST as toeic-studio tab FOUNDATION

  HV->>FV: Mở tab foundation
  FV->>API: GET /toeic/foundation
  API->>SVC: getFoundationModules(userId, isStaff)
  SVC->>SG: getUserAccessContext(userId)
  SG->>DB: users, user_subscriptions, system_configurations
  SG-->>SVC: isPro, aiCreditsRemaining (có thể UPDATE reset credit)
  SVC->>DB: collections FOUNDATION công khai và foundation_units kèm lessons, vocabularies, progress
  SVC-->>API: units (Unit hoặc Lesson khóa chỉ còn 2 từ preview) và topics
  API-->>FV: 200 accessContext, units, topics
  HV->>FV: Bấm Mở danh sách từ vựng
  alt lesson.isLocked
    FV-->>HV: Hiện 2 từ preview có sẵn, không gọi API
  else Lesson mở
    FV->>API: GET /toeic/foundation/lessons/:id
    API->>SVC: getFoundationLessonById
    alt Tier hiệu lực PRO, user không PRO, không phải staff
      SVC->>SG: assertTierAccess(userId, PRO)
      SG-->>API: AppError 403 PRO_REQUIRED qua errorHandler
      API-->>FV: 403 PRO_REQUIRED (toast lỗi)
    else
      SVC-->>API: Lesson kèm vocabularies đầy đủ
      API-->>FV: 200 Lesson
    end
  end
  HV->>FV: Bấm Viết với N từ chủ đề
  FV->>FV: gameStore.openWritingStudio, chuyển tab writing
  AD->>ST: Lưu Unit, Lesson, từ vựng, ngữ pháp
  ST->>API: POST, PUT, DELETE /toeic/foundation-units và /toeic/foundation-lessons
  ST->>API: PUT /toeic/foundation/:collectionId (cefr_level, access_tier, grammar_notes)
  ST->>API: POST /vocabularies (lesson_id), DELETE /vocabularies/:id
  API->>DB: create, update, xóa mềm is_delete bằng 1
  ST->>API: GET /toeic/foundation (tải lại toàn bộ sau mỗi thao tác)
```

## 2. Schema Dữ Liệu

Nguồn: `memofit-api/prisma/schema.prisma:283-366` và 2 migration `20261126140834`, `20261126145631`. Ứng dụng chỉ xóa mềm (`is_delete = '1'`), nên các hành vi `ON DELETE` của FK chỉ có tác dụng khi xóa cứng bằng SQL.

### 2.1. `foundation_units` (mới)
| Cột | Kiểu | Mặc định / Ràng buộc | Ghi chú |
|---|---|---|---|
| `id` | SERIAL | PK | |
| `collection_id` | INTEGER NULL | FK → `collections.id` ON DELETE SET NULL, ON UPDATE CASCADE | Nguồn `grammar_notes` và `exercises` của Unit |
| `unit_number` | INTEGER | NOT NULL DEFAULT 1 | Không unique |
| `title` | VARCHAR(255) | NOT NULL | |
| `description` | TEXT NULL | | |
| `cefr_level` | VARCHAR(20) NULL | DEFAULT 'A2' | |
| `access_tier` | VARCHAR(20) | NOT NULL DEFAULT 'FREE' | `FREE` / `PRO` |
| `image_url` | VARCHAR(500) NULL | | Đường dẫn tương đối `/uploads/...` hoặc URL tuyệt đối |
| `order_index` | INTEGER | NOT NULL DEFAULT 0 | |
| `is_delete` | BIT(1) | NOT NULL DEFAULT '0' | Xóa mềm |
| `created_at` | TIMESTAMP(6) NULL | DEFAULT CURRENT_TIMESTAMP | |

Index: `foundation_units_order_index_is_delete_idx (order_index, is_delete)`.

> ⚠️ Lệch đặc tả BR-ADM-01, BR-PAY-02: `foundation_units` và `foundation_lessons` không có cột ẩn/hiện (chỉ xóa mềm); độ khó lưu theo CEFR (`cefr_level`) thay vì dải điểm TOEIC 0–450 / 650 / 800+ (chờ chốt OQ-05). Đây là hiện trạng code.

### 2.2. `foundation_lessons` (mới)
| Cột | Kiểu | Mặc định / Ràng buộc | Ghi chú |
|---|---|---|---|
| `id` | SERIAL | PK | |
| `unit_id` | INTEGER | NOT NULL, FK → `foundation_units.id` ON DELETE CASCADE, ON UPDATE CASCADE | |
| `lesson_number` | INTEGER | NOT NULL DEFAULT 1 | |
| `title` | VARCHAR(255) | NOT NULL | |
| `topic_summary` | VARCHAR(500) NULL | | |
| `image_url` | VARCHAR(500) NULL | | |
| `order_index` | INTEGER | NOT NULL DEFAULT 0 | |
| `access_tier` | VARCHAR(20) | NOT NULL DEFAULT 'FREE' | |
| `is_delete` | BIT(1) | NOT NULL DEFAULT '0' | |
| `created_at` | TIMESTAMP(6) NULL | DEFAULT CURRENT_TIMESTAMP | |

Index: `foundation_lessons_unit_id_order_index_is_delete_idx (unit_id, order_index, is_delete)`.

### 2.3. `vocabularies` (cột mới)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| `lesson_id` | INTEGER NULL | FK → `foundation_lessons.id` ON DELETE SET NULL; index `idx_vocab_lesson` | Một từ thuộc tối đa 1 Lesson |
| `image_url` | VARCHAR(500) NULL | | |

Giữ nguyên: `collection_id` (FK ON DELETE CASCADE), `@@unique([word, pos, collection_id])`.

### 2.4. `collections` (cột mới)
| Cột | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `skill_category` | VARCHAR(50) NULL | 'FOUNDATION' | Áp cho cả các dòng đã có khi migrate |
| `cefr_level` | VARCHAR(20) NULL | 'A2' | |
| `access_tier` | VARCHAR(20) NOT NULL | 'FREE' | |
| `grammar_notes` | JSONB NULL | | Mảng `{ title, formula, explanation, examples: string[] }` |

Quan hệ mới: `collections.foundation_units[]`, `foundation_units.lessons[]`, `foundation_lessons.vocabularies[]`.

## 3. DTOs & Validation

### 3.1. Zod — `memofit-api/src/validators/toeic.validators.js`
```js
const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID phải là số nguyên dương')
});

const createFoundationUnitSchema = z.object({
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  unit_number: z.coerce.number().int().min(1).optional().default(1),
  title: z.string().trim().min(1).max(255),
  description: z.string().max(1000).optional().nullable(),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional().default('A2'),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE'),
  image_url: z.string().max(500).optional().nullable(),
  order_index: z.coerce.number().int().min(0).optional().default(0)
});

const updateFoundationUnitSchema = createFoundationUnitSchema.partial();

const createFoundationLessonSchema = z.object({
  unit_id: z.coerce.number().int().positive(),
  lesson_number: z.coerce.number().int().min(1).optional().default(1),
  title: z.string().trim().min(1).max(255),
  topic_summary: z.string().max(500).optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  order_index: z.coerce.number().int().min(0).optional().default(0),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE')
});

const updateFoundationLessonSchema = createFoundationLessonSchema.partial();

const updateFoundationTopicSchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
  description: z.string().max(1000).optional().nullable(),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  access_tier: z.enum(['FREE', 'PRO']).optional(),
  grammar_notes: z.array(z.object({
    title: z.string().min(1),
    formula: z.string().min(1),
    explanation: z.string().min(1),
    examples: z.array(z.string()).default([])
  })).optional()
});
```

Kết quả chạy thử với Zod 4.4.3 của repo (middleware `validate` gán `req.body = parsed.data`):
- `updateFoundationUnitSchema.safeParse({ title: 'X' })` → `{ unit_number: 1, title: 'X', cefr_level: 'A2', access_tier: 'FREE', order_index: 0 }`.
- `updateFoundationLessonSchema.safeParse({ title: 'X' })` → `{ lesson_number: 1, title: 'X', order_index: 0, access_tier: 'FREE' }`.
- `updateFoundationTopicSchema.safeParse({})` → `{}` (không có default nên an toàn).

### 3.2. Zod — `memofit-api/src/validators/content.validators.js` (phần đã sửa)
```js
const singleVocabularySchema = z.object({
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  lesson_id: z.coerce.number().int().positive().optional().nullable(),
  word: z.string().min(1).max(255),
  meaning: z.string().min(1),
  pos: z.string().max(50).optional().nullable(),
  ipa: z.string().max(100).optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  audio_url: z.string().max(500).optional().nullable(),
  example_sentence: z.string().optional().nullable(),
  example_meaning: z.string().optional().nullable(),
  collocations: z.any().optional().nullable()
});
```
- `updateVocabularySchema` thêm đúng 2 trường `lesson_id`, `image_url` cùng kiểu.
- `createCollectionSchema` / `updateCollectionSchema` thêm `skill_category: z.string().max(50).optional().nullable()`, `cefr_level: enum.optional().nullable()`, `access_tier: z.enum(['FREE','PRO']).optional().nullable()`, `grammar_notes: z.any().optional().nullable()`.
- `collection_id` của từ vựng từ bắt buộc chuyển thành optional.

### 3.3. TypeScript — web `memofit-web/src/services/toeicService.ts`
```ts
export interface GrammarNote {
  title: string;
  formula: string;
  explanation: string;
  examples: string[];
}

export interface FoundationVocab {
  id: number;
  collection_id?: number | null;
  lesson_id?: number | null;
  word: string;
  pos?: string | null;
  ipa?: string | null;
  meaning: string;
  image_url?: string | null;
  audio_url?: string | null;
  example_sentence?: string | null;
  example_meaning?: string | null;
  collocations?: { pair: string; meaning: string }[] | null;
  progress?: {
    status?: string;
    repetitions?: number;
    interval_days?: number;
  } | null;
}

export interface FoundationLesson {
  id: number;
  unit_id: number;
  lesson_number: number;
  title: string;
  topic_summary?: string | null;
  image_url?: string | null;
  access_tier: string;
  order_index: number;
  isLocked: boolean;
  totalVocabularies: number;
  masteredCount: number;
  vocabularies: FoundationVocab[];
}

export interface FoundationUnit {
  id: number;
  collection_id?: number | null;
  unit_number: number;
  title: string;
  description?: string | null;
  cefr_level?: string | null;
  access_tier: string;
  image_url?: string | null;
  order_index: number;
  isLocked: boolean;
  totalLessons: number;
  totalVocabularies: number;
  masteredCount: number;
  grammar_notes: GrammarNote[];
  exercises: ToeicExercise[];
  lessons: FoundationLesson[];
}
```
- `getFoundation(): Promise<{ accessContext; units; topics }>` gọi `GET /toeic/foundation`; `getFoundationLesson(lessonId): Promise<FoundationLesson>` gọi `GET /toeic/foundation/lessons/:id`. Interceptor `apiClient` trả `response.data` và chuẩn hóa lỗi thành `{ message, code, status }`.
- Lệch type: response chi tiết Lesson không có `order_index` (type bắt buộc) và có thêm `unit`.

### 3.4. TypeScript — admin `memofit-admin/src/app/services/toeic-admin.service.ts`
- `GrammarNoteItem`, `FoundationVocabItem` (không có `audio_url`, `progress`), `FoundationLessonItem`, `FoundationUnitItem` (không có `isLocked`, `exercises`), `FoundationTopicItem`, `FoundationModulesResponse` (dòng 8-82).
- Phương thức: `getFoundationModules`, `updateFoundationTopic(id, { title?, description?, cefr_level?, access_tier?, grammar_notes? })`, `createFoundationUnit`, `updateFoundationUnit(id, Partial<...>)`, `deleteFoundationUnit`, `createFoundationLesson`, `updateFoundationLesson(id, Partial<...>)`, `deleteFoundationLesson`, `createLessonVocabulary` (POST `/vocabularies`), `deleteVocabulary` (DELETE `/vocabularies/:id`) (dòng 133-230).

## 4. Logic Nghiệp Vụ Cốt Lõi

### 4.1. Xác định PRO và staff
- `isStaffUser(req)`: `role ∈ STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) — `toeic.controller.js:8`.
- `getUserAccessContext(userId)`: `isPro = role === 'PRO_USER' || role ∈ ['ADMIN','SUPER_ADMIN','MODERATOR'] || có user_subscriptions ACTIVE và end_date > now`; tài khoản không PRO được reset `ai_credits_remaining` theo ngày (UPDATE) — `subscriptionGuard.service.js:21-89`.
- `assertTierAccess(userId, 'PRO')`: ném `AppError(403, 'PRO_REQUIRED')` nếu không PRO — `subscriptionGuard.service.js:91-104`.

### 4.2. Quy tắc khóa trong `getFoundationModules` (`toeic.service.js:146-290`)
1. `unitLocked = !isStaff && unit.access_tier === 'PRO' && !isPro` (dòng 213).
2. `lessonLocked = unitLocked || (!isStaff && lesson.access_tier === 'PRO' && !isPro)` (dòng 215-216).
3. Lesson khóa: `vocabularies = 2 từ đầu`, qua `formatFoundationVocab(v, true)` chỉ giữ `id, collection_id, lesson_id, word, pos, ipa, meaning, image_url` (dòng 124-135, 233-235).
4. Unit khóa hoặc không có collection: `grammar_notes = []`, `exercises = []` (dòng 257-259).
5. `exercises` của Unit mở: câu hỏi của collection gắn Unit với `is_delete='0'`, `is_approved=true`, `skill='FOUNDATION'`, qua `sanitizeQuestionForLearner(q, isPro || isStaff)` — bỏ `correct_answer`, `wrong_answers`, `explanation`; câu `access_tier='PRO'` với user không PRO bị thay bằng bản rút gọn có `question_text = 'Nội dung nâng cao dành cho tài khoản PRO'` (dòng 98-120).
6. `totalVocabularies`, `masteredCount` tính trên danh sách đầy đủ (kể cả khi khóa); `masteredCount` đếm `user_vocabulary_progress[0].status === 'mastered'` (dòng 217-220, 239-240).
7. `topics`: mọi collection `is_public=true`, `skill_category='FOUNDATION'`, chưa xóa; cùng quy tắc khóa theo `collection.access_tier` (dòng 158-180, 267-288).
8. Thứ tự: Unit theo `unit_number, order_index, id`; Lesson theo `lesson_number, order_index, id`; từ vựng theo `id`.

> ⚠️ Lệch đặc tả BR-PAY-01: quy tắc khóa trên chỉ áp cho `/toeic/foundation*`. Các endpoint dùng chung `/vocabularies` và `GET /collections/:id` không kiểm tra tier nên trả nội dung PRO cho tài khoản Free (plan.md mục 4, rủi ro 2).

### 4.3. Chi tiết Lesson (`getFoundationLessonById`, `toeic.service.js:292-349`)
- 404 nếu Lesson không tồn tại/đã xóa hoặc Unit đã xóa mềm (dòng 315-317).
- `effectiveTier = unit.access_tier === 'PRO' || lesson.access_tier === 'PRO' ? 'PRO' : 'FREE'`; nếu PRO và không phải staff → `assertTierAccess` (dòng 319-323). Trả `isLocked: false` và toàn bộ từ vựng.

### 4.4. CRUD Unit/Lesson/Topic (`toeic.service.js:351-457`)
- Tạo Unit: `order_index = payload.order_index ?? payload.unit_number ?? 1` — nhánh fallback không chạy vì validator gán `order_index = 0`.
- Tạo Lesson: kiểm tra Unit còn sống; `access_tier = payload.access_tier || unit.access_tier || 'FREE'` — luôn nhận `'FREE'` từ validator nếu client không gửi.
- Cập nhật: spread có điều kiện `!== undefined`, nhưng do default của Zod (mục 3.1) các trường vắng mặt vẫn có giá trị.
- Xóa: `update({ is_delete: '1' })` trên bản ghi cha, không động tới bản ghi con.
- `updateFoundationTopic`: cập nhật `title, description, cefr_level, access_tier, grammar_notes` của bất kỳ collection chưa xóa.

### 4.5. Từ vựng gắn Lesson (`vocabularies.controller.js`)
- `getVocabularies`: thêm `where.lesson_id` khi có `?lesson_id` (dòng 21-23); route không có `requireRole`.
- `createVocabulary` (đơn lẻ): nếu có `lesson_id` → kiểm tra Lesson còn sống (404), mượn `unit.collection_id` khi thiếu `collection_id`; kiểm tra collection còn sống (404) (dòng 149-188). Nhánh tạo hàng loạt (mảng) dùng `createMany` không kiểm tra `lesson_id`.
- `updateVocabulary`: kiểm tra `lesson_id` tồn tại khi khác `null`; cho phép `lesson_id: null` để gỡ khỏi Lesson (dòng 229-242).
- `deleteVocabulary`: xóa mềm toàn cục (dòng 260-278).

> ⚠️ Lệch đặc tả BR-PAY-01, BR-ADM-02: `GET /vocabularies` (kể cả `?lesson_id`) chỉ cần đăng nhập, không kiểm tra tier; nhập hàng loạt (`/vocabularies/import/*`) chỉ có các cột từ, loại từ, IPA, nghĩa, ví dụ, không có `lesson_id`, ảnh, audio, collocation; API upload chỉ nhận ảnh nên chưa quản lý được audio phát âm.

### 4.6. Seed (`seed_foundation_units.js:197-273`)
- Với mỗi blueprint Unit: tìm collection theo `title`, ghi SVG `unit-N.svg`, upsert Unit theo `unit_number`.
- Với mỗi Lesson: ghi `lesson-N-M.svg`, upsert theo `(unit_id, lesson_number)`.
- Với mỗi từ: ghi `word-<slug>.svg` rồi `vocabularies.updateMany({ where: { word, is_delete: '0' }, data: { lesson_id, image_url } })` — không lọc collection.
- Không trừ AI credit, không gọi Gemini, không ghi `user_error_logs` trong toàn bộ luồng Nền tảng (ngoại trừ khi nộp bài ở tab Vận dụng qua `POST /toeic/practice/:id/submit`).

## 5. Giao Diện

### 5.1. Web — `memofit-web/src/features/foundation/FoundationView.tsx`
- **State**: `units`, `selectedUnitId`, `selectedLessonId`, `lessonDetail`, `lessonLoading`, `subTab ('lessons' | 'grammar' | 'practice')`, `vocabViewMode ('LIST' | 'FLASHCARD')`, `isLoading`, `loadError`, `flippedMap`, `savingWordId`, cùng các map trả lời bài tập (`selectedTokensMap`, `textAnswersMap`, `matchedPairsMap`, `resultsMap`).
- **Tải dữ liệu**: `loadFoundation` → `toeicService.getFoundation()`; chỉ dùng `data.units` (dòng 77-97). Dependency `[selectedUnitId]` làm hàm tạo lại và gọi lại API mỗi khi chọn Unit.
- **Lưới Unit**: ảnh (`resolveAssetUrl` ghép origin của `VITE_API_URL`), badge tier/CEFR, % thuộc = `masteredCount / totalVocabularies`, icon khóa khi `isLocked`; `data-testid="unit-card-{unit_number}"`.
- **Unit khóa**: thẻ "… thuộc gói PRO" hiển thị 2 từ preview của Lesson đầu và nút "Mở khóa ngay với gói PRO" gọi `onOpenPayment` (mở `PaymentModal` ở `App.tsx`) (dòng 334-373).
- **Tab Lesson**: thẻ Lesson (`data-testid="lesson-card-{lesson_number}"`) → `handleOpenLesson`: Lesson khóa dùng luôn dữ liệu preview; Lesson mở gọi `getFoundationLesson` (dòng 117-136). Chi tiết (`data-testid="lesson-vocabulary-detail"`): chế độ "Danh sách từ" (thẻ `vocab-detail-card` gồm ảnh, từ, loại từ, IPA, nghĩa, ví dụ, collocation) hoặc "Flashcard" (lật thẻ cục bộ giữa nghĩa và câu ví dụ). Nút loa gọi `useSpeech().speak(word)` (TTS trình duyệt); nút lưu gọi `vocabularyService.saveVocabulary(id)` → `POST /vocabularies/saved`.

> ⚠️ Lệch đặc tả BR-FND-01, BR-FND-02: chế độ Flashcard không hiển thị collocation; âm thanh là TTS trình duyệt, không phát `audio_url` và không ghi rõ là giọng máy (OQ-14); không có tự đánh giá Quên / Khó nhớ / Đã thuộc (do FEAT-TOEIC-014 phụ trách). Đây là hiện trạng code.
- **Tab Ngữ pháp**: thẻ cho mỗi `grammar_notes` (tên, công thức, giải thích, ví dụ có nút loa).

> ⚠️ Lệch đặc tả BR-FND-03, BR-FND-04: ngữ pháp gắn theo collection của Unit, ví dụ không phân đúng/sai, không có bài kiểm tra nhanh 3–5 câu cho mỗi chủ điểm (do FEAT-TOEIC-013 phụ trách). Tab "Vận dụng" ghi sổ lỗi với nhãn `GRAMMAR` cho mọi dạng, chưa theo 3 nhãn của BR-ADP-01.
- **Tab Vận dụng**: render theo `question_type`: `COLLOCATION_MATCHING` (cần `metadata.pairs`), `SENTENCE_BUILDING` (cần `metadata.tokens`), `ERROR_CORRECTION`/`MULTIPLE_CHOICE` (cần `options`), `CLOZE_TEST` (ô nhập); nộp qua `toeicService.submitPractice` và hiện "Chính xác!" hoặc "Đáp án đúng: …". Dạng khác chỉ hiện tiêu đề, không có ô trả lời.
- **Nút "Viết với N từ chủ đề"**: lấy tối đa 5 từ của Lesson đang mở (nếu không khóa) hoặc của toàn Unit; gọi `openWritingStudio({ collectionId: activeUnit.collection_id ?? activeUnit.id, title, level, targetKeywords })` → `gameStore` đặt `activeTab='writing'`, `writingContext`; `WritingView.loadPrompts` thấy `targetKeywords` nên mở workspace `CUSTOM` và tải từ vựng của `collectionId` qua `GET /vocabularies/detail/collection/:id`.
- Gắn vào app: `App.tsx:119` render khi `activeTab === 'foundation'` (tab mặc định của `gameStore`); mục điều hướng `foundation` trong `memofit-web/src/components/layout/navItems.ts:24`.

### 5.2. Admin — TOEIC Studio tab `FOUNDATION`
- File: `toeic-studio.ts` / `toeic-studio.html`. `loadAllStudioData()` gọi song song `getFoundationModules`, `getReferenceTemplates`, `getSpeakingPrompts`, `getWritingPrompts`; chỉ lỗi của request Nền tảng được hiển thị (`app-error-state`).
- Cột trái: nút "Tạo Unit Nền tảng mới" + danh sách Unit (CEFR, tier, số Lesson/từ).
- Form Unit: số thứ tự, CEFR, gói, tên, đường dẫn ảnh, mô tả, collection liên kết (danh sách lấy từ `topics`). Lưu: tạo → `POST /toeic/foundation-units`; sửa → `PUT /toeic/foundation-units/:id` (không gửi `order_index`) rồi, nếu có collection, `PUT /toeic/foundation/:collectionId` với `cefr_level`, `access_tier`, `grammar_notes` đã lọc (dòng 261-342). Nút xóa Unit hiện cho mọi vai trò staff.
- Lesson: form số Lesson, tên, gói (mặc định theo gói Unit), tóm tắt, ảnh; bảng Lesson có Xem/Sửa/Xóa (dòng 171-258).
- Từ vựng của Lesson: form từ, loại từ (noun/verb/adjective/adverb), IPA, nghĩa, ảnh, câu ví dụ → `POST /vocabularies` với `lesson_id` và `collection_id` của Unit; bảng có ảnh thu nhỏ và nút xóa → `DELETE /vocabularies/:id` (dòng 260-350, ts 438-487).
- Ngữ pháp: chỉ hiện khi Unit có `collection_id`; thêm/xóa công thức, ví dụ mỗi dòng một câu (dòng 352-397).
- Mọi thao tác thành công gọi lại `loadAllStudioData()`. Toast lỗi đọc `err?.error?.message`.

### 5.3. Admin — Kho từ vựng
- `vocabulary.ts` / `vocabulary.html`: thêm control và ô nhập `image_url` ("Hình ảnh minh họa"), gửi `image_url || null` khi lưu; không có ô `lesson_id`. Model `Vocabularies` thêm `lesson_id`, `image_url`.

> ⚠️ Lệch đặc tả BR-ADM-01, BR-ADM-02: Studio và Kho từ vựng không có ô audio, collocation; không có thao tác ẩn/hiện hay sắp xếp Unit/Lesson; khi sửa, admin không gửi `order_index` nên thứ tự bị đặt lại về 0. Đây là hiện trạng code.

## 6. Kịch Bản Kiểm Thử Xác Minh

| Mã | Loại (API/E2E/Unit) | Kịch bản | Bước | Kết quả mong đợi |
|---|---|---|---|---|
| TC-FEAT-TOEIC-004-01 | API | Học viên FREE xem Nền tảng | Token `learner@memofit.vn` → `GET /api/v1/toeic/foundation` | 200; `accessContext.isPro=false`; Unit 4, 5 `isLocked=true`, mỗi Lesson ≤ 2 từ chỉ có trường cơ bản, `grammar_notes=[]`, `exercises=[]`; Unit 1 có 2 công thức ngữ pháp, 3 bài tập |
| TC-FEAT-TOEIC-004-02 | API | Học viên PRO xem Nền tảng | Token `prolearner@memofit.vn` → `GET /api/v1/toeic/foundation` | 200; `isPro=true`; Unit 4 `isLocked=false`, đủ từ kèm `example_sentence`, `collocations` |
| TC-FEAT-TOEIC-004-03 | API | Chặn chi tiết Lesson PRO | `GET /api/v1/toeic/foundation/lessons/<id Lesson 4.1>` với learner rồi với prolearner | Learner: 403 `PRO_REQUIRED`; prolearner: 200, `access_tier='PRO'`, `isLocked=false` |
| TC-FEAT-TOEIC-004-04 | API | Tham số và bản ghi đã xóa | `GET /toeic/foundation/lessons/abc`; xóa mềm một Lesson rồi gọi lại id đó | 400 `VALIDATION_ERROR`; 404 `NOT_FOUND` |
| TC-FEAT-TOEIC-004-05 | API | Phân quyền ghi | Learner `POST /toeic/foundation-units`; admin `POST` thiếu `title`; MODERATOR (tạo tạm) `DELETE /toeic/foundation-units/:id` | 403 `FORBIDDEN`; 400 `VALIDATION_ERROR`; 403 `FORBIDDEN` |
| TC-FEAT-TOEIC-004-06 | API | Cập nhật một phần không ghi đè | Admin `PUT /toeic/foundation-units/<id Unit 4>` body `{"title":"Unit 4 test"}`; kiểm tra DB | `access_tier='PRO'`, `unit_number=4`, `order_index` giữ nguyên (theo phân tích code hiện tại sẽ FAIL) |
| TC-FEAT-TOEIC-004-07 | API | Xóa mềm Unit | Admin `DELETE /toeic/foundation-units/:id` → `GET /toeic/foundation`, `GET /toeic/foundation/lessons/<lesson con>` | 200 `is_delete='1'`; Unit biến mất khỏi danh sách; Lesson con trả 404 |
| TC-FEAT-TOEIC-004-08 | API | Không lộ nội dung PRO qua endpoint chung | Learner `GET /api/v1/vocabularies?lesson_id=<id Lesson 4.1>` và `GET /api/v1/collections/<id collection Contracts>` | Không trả từ vựng đầy đủ / `grammar_notes` PRO (theo code hiện tại sẽ FAIL) |
| TC-FEAT-TOEIC-004-09 | API | Thêm từ vào Lesson | Admin `POST /api/v1/vocabularies` `{ lesson_id, word, meaning }` không có `collection_id`; lặp lại với `lesson_id` không tồn tại | 201, `collection_id` = collection của Unit; 404 "Không tìm thấy Lesson nền tảng" |
| TC-FEAT-TOEIC-004-10 | E2E | Drill-down học viên | `cd e2e && npm run test:curriculum` | Unit 1 → Lesson 1.1 có 5 thẻ từ có ảnh (`agenda`, `noun`, nghĩa), tab Ngữ pháp có "Word Families", Vận dụng chấm "efficient -> efficiently" ra "Chính xác!", Unit 4 hiện thẻ PRO |
| TC-FEAT-TOEIC-004-11 | E2E | Không tải lại khi đổi Unit và nút Writing | Mở tab Nền tảng, chọn Unit 2, mở Lesson, bấm "Viết với N từ chủ đề" | Không phát sinh `GET /toeic/foundation` mới khi đổi Unit (theo code hiện tại sẽ FAIL); tab Writing mở workspace CUSTOM với đúng các từ khóa |
| TC-FEAT-TOEIC-004-12 | E2E | Vòng quản trị admin | `npm run test:admin`; thủ công: tạo Unit → thêm Lesson → thêm từ có ảnh → sửa Lesson → xóa từ | Studio hiển thị Unit 1/Lesson 1.1/`agenda`; dữ liệu mới hiện trên web; sửa Lesson giữ `order_index`; xóa từ không làm mất từ trong collection gốc (theo code hiện tại hai điều sau sẽ FAIL) |
| TC-FEAT-TOEIC-004-13 | E2E | BR-FND-01 · Flashcard đủ trường (theo đặc tả, code chưa đáp ứng) | Mở Lesson 1.1, chuyển sang chế độ Flashcard, bấm nút nghe | Mỗi thẻ có từ, từ loại, phiên âm, nghĩa, collocation, ≥ 1 câu ví dụ công sở; nút nghe phát `audio_url`, nếu dùng TTS thì có ghi rõ giọng máy |
| TC-FEAT-TOEIC-004-14 | E2E | BR-FND-02 · Tự đánh giá thẻ (theo đặc tả, code chưa đáp ứng) | Lật thẻ, chọn Quên / Khó nhớ / Đã thuộc | Có đủ 3 mức và lịch nhắc theo đặc tả; kịch bản chi tiết thuộc FEAT-TOEIC-014 |
| TC-FEAT-TOEIC-004-15 | E2E | BR-FND-03, BR-FND-04 · Ngữ pháp và kiểm tra nhanh (theo đặc tả, code chưa đáp ứng) | Mở một chủ điểm ngữ pháp, làm bài kiểm tra | Có công thức, ví dụ đúng/sai và bài 3–5 câu được chấm; kịch bản chi tiết thuộc FEAT-TOEIC-013 |
| TC-FEAT-TOEIC-004-16 | API | BR-FND-05 · Ưu tiên từ đã học (theo đặc tả, code chưa đáp ứng) | Học viên đánh "Đã thuộc" các từ Lesson 1.1 → `GET /api/v1/toeic/practice?skill=READING&part=PART_5` | Câu có `vocabulary_id`/`vocabulary_tags` thuộc các từ vừa học đứng đầu danh sách |
| TC-FEAT-TOEIC-004-17 | API | BR-ADM-01 · Ẩn/hiện và sắp xếp chủ đề (theo đặc tả, code chưa đáp ứng) | Admin ẩn Unit 2, đổi thứ tự Unit 1 và Unit 3 → học viên `GET /api/v1/toeic/foundation` | Unit 2 không xuất hiện; thứ tự Unit theo thứ tự admin đã đặt, dữ liệu Unit 2 vẫn còn trong DB |
| TC-FEAT-TOEIC-004-18 | API | BR-ADM-02 · Nhập hàng loạt và audio (theo đặc tả, code chưa đáp ứng) | Admin tải mẫu `/api/v1/vocabularies/import/template`, điền dòng có Lesson, audio, collocation → preview → confirm; tải tệp audio | Từ được tạo đúng `lesson_id`, `audio_url`, `collocations`; tệp audio được nhận và phát được trên web |
| TC-FEAT-TOEIC-004-19 | API | BR-PAY-02 · Phân gói theo dải điểm (theo đặc tả, code chưa đáp ứng) | Gọi `GET /api/v1/toeic/foundation` bằng tài khoản Free | Mọi Unit mở cho Free thuộc dải 0–450; Unit dải 650 / 800+ bị khóa; mỗi Unit có nhãn dải điểm |
| TC-FEAT-TOEIC-004-20 | API | BR-ADP-01 · "Quên" vào sổ lỗi (theo đặc tả, code chưa đáp ứng) | Học viên đánh "Quên" một từ ở Nền tảng → `GET /api/v1/toeic/adaptive/overview` | Có bản ghi `user_error_logs` gắn `vocabulary_id` của từ đó, nhãn Từ vựng yếu |

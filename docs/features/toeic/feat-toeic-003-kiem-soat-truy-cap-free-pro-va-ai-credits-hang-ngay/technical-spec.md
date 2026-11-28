---
id: features-toeic-feat-toeic-003-kiem-soat-truy-cap-free-pro-va-ai-credits-hang-ngay-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-003", "toeic", "kiem", "soat", "truy", "cap", "free", "pro", "credits", "hang", "ngay"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-003 - Kiểm soát truy cập Free/Pro và AI Credits hằng ngày

- **Mã tính năng**: FEAT-TOEIC-003
- **Trạng thái**: Unverified

Đường dẫn ngắn: `api/` = `memofit-api/src/`, `web/` = `memofit-web/src/`, `prisma/` = `memofit-api/prisma/`.

## 1. Kiến Trúc & Luồng Dữ Liệu

Luồng đọc trạng thái truy cập và luồng trừ credit (lấy Speaking làm ví dụ; Writing và Adaptive drill có cùng thứ tự).

```mermaid
sequenceDiagram
  autonumber
  actor U as Học viên (memofit-web)
  participant H as Header + gameStore
  participant API as API (route, controller, service)
  participant G as subscriptionGuard.service
  participant DB as PostgreSQL
  participant AI as ai.service (Gemini)
  U->>H: Đăng nhập hoặc user thay đổi
  H->>API: GET /api/v1/toeic/access-context
  API->>DB: auth đọc users (role, status, is_delete)
  API->>G: getUserAccessContext(userId)
  par Đọc song song
    G->>DB: users.findFirst (role, ai_credits_remaining, ai_credits_reset_at)
  and
    G->>DB: user_subscriptions.findFirst (status ACTIVE, end_date sau now)
  and
    G->>DB: system_configurations FREE_DAILY_AI_CREDITS
  end
  alt FREE và reset_at NULL hoặc trước 00:00 giờ tiến trình Node
    G->>DB: users.update (ai_credits_remaining = dailyLimit, ai_credits_reset_at = now)
  end
  G-->>H: isPro, aiCreditsRemaining, dailyLimit, role
  U->>API: POST /api/v1/toeic/speaking-submissions
  API->>G: assertTierAccess(prompt.access_tier) nếu có promptId
  alt access_tier PRO và tài khoản không PRO
    G-->>U: 403 PRO_REQUIRED (không trừ credit)
  end
  API->>G: consumeAiCredit(uid)
  alt PRO hoặc staff
    G-->>API: aiCreditsRemaining null, không trừ
  else FREE còn lượt theo lần đọc trước
    G->>DB: users.update decrement 1 (không điều kiện)
  else FREE hết lượt
    G-->>U: 403 AI_CREDITS_EXHAUSTED
  end
  API->>AI: evaluateSpeaking
  alt Gemini lỗi hoặc JSON hỏng
    AI-->>U: 503 AI_UNAVAILABLE (credit không được hoàn)
  end
  API->>DB: transaction lưu speaking_submissions, user_error_logs, hoạt động ngày
  API-->>H: 201 submission + aiCreditsRemaining
  H->>H: setAiCreditsRemaining
```

## 2. Schema Dữ Liệu

### 2.1. Cột credit trên `users` (`prisma/schema.prisma:98-130`; migration `20261126140834…/migration.sql:55-56`)

| Cột | Kiểu Prisma | Kiểu SQL | Mặc định | Ghi chú |
|---|---|---|---|---|
| `role` | `user_role?` | enum `USER \| PRO_USER \| MODERATOR \| ADMIN \| SUPER_ADMIN` | `USER` | Có sẵn. `PRO_USER` và 3 role staff được coi là PRO. |
| `ai_credits_remaining` | `Int` | `INTEGER NOT NULL` | `5` | Mới. Có thể âm do race (xem `plan.md` rủi ro #1). |
| `ai_credits_reset_at` | `DateTime? @db.Timestamp(6)` | `TIMESTAMP(6)` không múi giờ | NULL | Mới. Ghi `now` khi reset; Prisma lưu theo UTC. |

> ⚠️ Lệch đặc tả BR-PAY-05, BR-PAY-06 (OQ-06): một cột quỹ chung cho mọi tính năng AI; đặc tả cần hạn mức tách cho chấm bài, trợ lý và AI sinh bài khắc phục, kèm hạn mức theo gói (BR-ADM-11, phía admin thuộc FEAT-TOEIC-012).

### 2.2. Bảng dùng để xác định PRO và hạn mức (có sẵn, không đổi)

| Bảng | Cột liên quan | Ghi chú |
|---|---|---|
| `user_subscriptions` (`schema.prisma:180-191`) | `user_id`, `status VARCHAR(50)` mặc định `ACTIVE`, `end_date TIMESTAMP(6)` | Được tính là PRO khi `status = 'ACTIVE'` và `end_date > now`. Chuyển `EXPIRED` chỉ khi chạy `expireOverdueSubscriptions`. |
| `system_configurations` (`schema.prisma:53-62`) | `config_key VARCHAR(100) UNIQUE`, `config_value TEXT`, `data_type` | Khóa `FREE_DAILY_AI_CREDITS`; chưa có seed. |

### 2.3. Cột `access_tier`

Tất cả là `VARCHAR(20) NOT NULL`, không có CHECK constraint và không có index.

| Bảng | Mặc định | Schema / Migration | Nơi thực thi trong code |
|---|---|---|---|
| `collections` | `FREE` | `schema.prisma:291`; `20261126140834:25` | Topic trong `getFoundationModules` (`toeic.service.js:268-286`); Daily Mix chỉ đọc để hiển thị (`errorAdaptive.service.js:107-145`) |
| `learning_paths` | `FREE` | `schema.prisma:226`; `20261126140834:31` | Không có code đọc |
| `path_stages` | `FREE` | `schema.prisma:255`; `20261126140834:35` | Không có code đọc |
| `questions` | `FREE` | `schema.prisma:409`; `20261126140834:40` | `sanitizeQuestionForLearner` (`toeic.service.js:98-120`), `submitPracticeExercise` (509) |
| `writing_prompts` | `FREE` | `schema.prisma:466`; `20261126140834:59` | `listPrompts` (`writing.service.js:106`), `getPromptById` (172-174), `createSubmission` (334) |
| `speaking_prompts` | `PRO` | `schema.prisma:610`; `20261126140834:79` | `listSpeakingPrompts` (`toeic.service.js:683`), `getSpeakingPromptById` (723-725), `submitSpeakingAttempt` (784) |
| `foundation_units` | `FREE` | `schema.prisma:312`; `20261126145631:13` | `getFoundationModules` (`toeic.service.js:213`), `getFoundationLessonById` (319-323) |
| `foundation_lessons` | `FREE` | `schema.prisma:331`; `20261126145631:31` | `getFoundationModules` (`toeic.service.js:215-216`), `getFoundationLessonById` (319-323) |

Seed: `prisma/seed_toeic_4skills.js:6-43` tạo `prolearner@memofit.vn` (`role: 'PRO_USER'`, `ai_credits_remaining: 999`) kèm thuê bao `PRO_6M` 180 ngày. `prisma/seed_foundation_units.js` gán Unit 4–5 và các Lesson của chúng `access_tier: 'PRO'`.

## 3. DTOs & Validation

### 3.1. Zod (API)

`GET /toeic/access-context` không có validator. Các schema liên quan:

```js
access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE')

access_tier: z.enum(['FREE', 'PRO']).optional().default('PRO')

const createSpeakingSubmissionSchema = z.object({
  promptId: z.coerce.number().int().positive().optional().nullable(),
  transcript: z.string().trim().min(1, 'Nội dung bài nói không được để trống').max(4000),
  durationSeconds: z.coerce.number().int().min(0).max(300).optional().default(30),
  targetKeywords: z.array(z.string().trim().min(1)).optional()
});

const generateAdaptiveDrillSchema = z.object({
  count: z.coerce.number().int().min(1).max(8).optional().default(4)
});

mode: z.enum(['DRAFT', 'EVALUATE']).optional().default('EVALUATE')

const updateConfigSchema = z.object({
  config_value: z.string({ required_error: 'config_value là bắt buộc' }),
  data_type: z.enum(['STRING', 'NUMBER', 'BOOLEAN', 'JSON']).optional(),
  description: z.string().optional().nullable(),
  is_public: z.boolean().optional()
});

role: z.enum(['USER', 'PRO_USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']).optional()
```

Nguồn:
- `access_tier` mặc định `FREE`: `api/validators/toeic.validators.js:28,42` (Unit, Lesson), `api/validators/writing.validators.js:22` (writing prompt), `api/validators/content.validators.js:159` (question).
- `access_tier` mặc định `PRO`: `toeic.validators.js:79` (speaking prompt).
- `access_tier` không mặc định: `toeic.validators.js:51` (topic), `content.validators.js:36,49` (collection, có `.nullable()`), `content.validators.js:203` (cập nhật question).
- `createSpeakingSubmissionSchema`: `toeic.validators.js:85-90`; `generateAdaptiveDrillSchema`: `toeic.validators.js:99-101`; `mode`: `writing.validators.js:51`.
- `updateConfigSchema`: `api/validators/admin.validators.js:102-107`; `role`: `admin.validators.js:129,141` (admin gán `PRO_USER` thủ công).

Hành vi thực tế của schema update dạng `.partial()` (zod 4.4.3, đã chạy thử `parse({ title: 'X' })` khi viết tài liệu):

| Schema | Kết quả parse |
|---|---|
| `updateFoundationUnitSchema` | `{ unit_number: 1, title: 'X', cefr_level: 'A2', access_tier: 'FREE', order_index: 0 }` |
| `updateFoundationLessonSchema` | `{ lesson_number: 1, title: 'X', order_index: 0, access_tier: 'FREE' }` |
| `updateSpeakingPromptSchema` | `{ toeic_part: 'SPEAKING_PART_1', title: 'X', level: 'B1', prep_seconds: 30, speak_seconds: 45, access_tier: 'PRO', is_reference: false }` |
| `updateWritingPromptSchema` | `{ title: 'X', level: 'B1', toeic_part: 'WRITING_PART_3', access_tier: 'FREE', is_reference: false, min_words: 60, max_words: 150 }` |

### 3.2. TypeScript (web)

```ts
export interface AccessContext {
  isPro: boolean;
  aiCreditsRemaining: number | null;
  dailyLimit: number;
  role: string;
}

submitSpeaking: (payload: {
  promptId?: number | null;
  transcript: string;
  durationSeconds?: number;
  targetKeywords?: string[];
}) => Promise<{ submission: SpeakingSubmission; aiCreditsRemaining: number | null }>;

generateAdaptiveDrill: (count?: number) => Promise<{
  items: AdaptiveGeneratedQuestion[];
  targetedErrors: { skill: string; toeicPart?: string | null; errorPattern: string }[];
  targetedVocabularies: string[];
  aiCreditsRemaining: number | null;
}>;
```

- Nguồn: `web/services/toeicService.ts:9-14,248-251,298-309,321-337`.
- `WritingSubmission` có `aiCreditsRemaining?: number | null` (`web/services/writingService.ts:74`). Response của `POST /writing-submissions/:id/evaluate` không có trường này.
- `gameStore`: `isPro: boolean`, `aiCreditsRemaining: number | null`, `refreshAccessContext(): Promise<void>`, `setPro(isPro)`, `setAiCreditsRemaining(credits)` (`web/stores/gameStore.ts:29-37`).
- `UserProfileData` (`web/services/analyticsService.ts:35-57`) và `UserProfile` của `authStore` (`web/stores/authStore.ts:3-10`) không khai báo `isPro`/`aiCreditsRemaining`, dù API `GET /users/me` và `POST /auth/login` có trả về.

## 4. Logic Nghiệp Vụ Cốt Lõi

Tất cả hàm dưới đây nằm trong `api/services/subscriptionGuard.service.js` trừ khi ghi khác.

### 4.1. Hằng số và hạn mức
- `DEFAULT_FREE_DAILY_AI_CREDITS = 5`, `STAFF_ROLES = ['ADMIN', 'SUPER_ADMIN', 'MODERATOR']` (dòng 4-5).
- `getConfiguredFreeDailyCredits()` (13-19): đọc `system_configurations` theo `config_key = 'FREE_DAILY_AI_CREDITS'`, `Number(config_value)`; dùng giá trị nếu hữu hạn và `> 0`, ngược lại 5. Không làm tròn, không cache.
- `startOfLocalDay(date)` (7-11): bản sao của `date` với `setHours(0, 0, 0, 0)` theo múi giờ tiến trình Node.

> ⚠️ Lệch đặc tả BR-PAY-05 (OQ-06): một hạn mức Free duy nhất mặc định 5 cho mọi tính năng AI, mốc reset theo múi giờ máy chủ; đề xuất chốt là Free 2 / 5 / 0, Pro 40 / 100 / 10 mỗi ngày, reset 00:00 giờ Việt Nam.

### 4.2. `getUserAccessContext(userId)` (21-89)
1. `uid = Number(userId)`; nếu falsy → `{ isPro: false, aiCreditsRemaining: 0, dailyLimit: 5, role: 'GUEST' }`.
2. `Promise.all`: `users.findFirst({ id: uid, is_delete: '0' })`, `user_subscriptions.findFirst({ user_id: uid, status: 'ACTIVE', end_date: { gt: now } })` sắp theo `end_date desc`, và hạn mức cấu hình.
3. Không thấy user → `{ isPro: false, aiCreditsRemaining: 0, dailyLimit, role: 'USER' }`.
4. `isPro = role === 'PRO_USER' || STAFF_ROLES.includes(role) || Boolean(activeSubscription)` (63-66).
5. Nếu không PRO và `ai_credits_reset_at` NULL hoặc `< startOfLocalDay(now)` → `users.update` gán `ai_credits_remaining = dailyLimit`, `ai_credits_reset_at = now` (71-81). Câu lệnh không có điều kiện nên có thể ghi đè lượt trừ của request song song.
6. Trả `{ isPro, aiCreditsRemaining: isPro ? null : remaining, dailyLimit, role }`. `remaining` không bị kẹp nên có thể âm.

### 4.3. `assertTierAccess(userId, accessTier = 'FREE')` (91-104)
- `String(accessTier || 'FREE').toUpperCase() !== 'PRO'` → trả context (vẫn chạy đủ 3 query và có thể reset).
- Tier PRO và `!context.isPro` → `AppError(403, 'PRO_REQUIRED', 'Nội dung chuyên sâu này thuộc gói PRO. Vui lòng nâng cấp tài khoản để mở khóa.')`.

### 4.4. `consumeAiCredit(userId)` (106-134)
1. `context = getUserAccessContext(uid)`; PRO hoặc staff → `{ isPro: true, aiCreditsRemaining: null }`, không ghi DB.
2. `(context.aiCreditsRemaining ?? 0) <= 0` → `AppError(403, 'AI_CREDITS_EXHAUSTED', 'Bạn đã dùng hết {dailyLimit} lượt AI miễn phí hôm nay. Nâng cấp gói PRO để sử dụng không giới hạn.')`.
3. `users.update({ data: { ai_credits_remaining: { decrement: 1 } } })`. Phép trừ tự nó nguyên tử, nhưng bước kiểm tra ở bước 2 dựa trên lần đọc trước đó nên không nguyên tử với bước trừ.
4. Trả `{ isPro: false, aiCreditsRemaining: Math.max(0, updated.ai_credits_remaining) }`.
- Không có hàm hoàn credit (không có `increment` cho `ai_credits_remaining` ở đâu trong `api/`).

> ⚠️ Lệch đặc tả BR-PAY-05, BR-PAY-06: PRO và staff không bị trừ và không có trần; message hết lượt mời "sử dụng không giới hạn". Đặc tả: Pro có hạn mức cao theo chính sách dùng hợp lý.

> ⚠️ Lệch đặc tả BR-LIM-03: kiểm tra và trừ không nguyên tử, không hoàn lượt khi AI lỗi, không chống nộp lặp phía API.

### 4.5. Điểm gọi guard

| Hàm (file:line) | Endpoint | Guard | Ghi chú |
|---|---|---|---|
| `getFoundationModules` (`toeic.service.js:146-290`) | `GET /toeic/foundation` | `getUserAccessContext` | Khóa Unit (213), Lesson (215-216), topic (268); bản khóa chỉ trả 2 từ vựng xem trước (234, 284) với `word`, `pos`, `ipa`, `meaning`, `image_url` (`formatFoundationVocab`, 124-144); `exercises` rỗng |
| `getFoundationLessonById` (`toeic.service.js:292-349`) | `GET /toeic/foundation/lessons/:id` | `assertTierAccess(userId, 'PRO')` khi Unit hoặc Lesson `=== 'PRO'` | Staff bỏ qua (321). So sánh phân biệt hoa thường |
| `listPracticeExercises` (`toeic.service.js:459-492`) | `GET /toeic/practice` | `getUserAccessContext` | Staff nhận bản đầy đủ (có đáp án); learner nhận bản đã ẩn đáp án, câu PRO bị thay nội dung |
| `submitPracticeExercise` (`toeic.service.js:494-654`) | `POST /toeic/practice/:id/submit` | `assertTierAccess(question.access_tier)` (509) | Chỉ câu `is_approved: true` |
| `listSpeakingPrompts` (`toeic.service.js:656-710`) | `GET /toeic/speaking-prompts` | `getUserAccessContext` | Khóa → ẩn `prompt_text`, `context_text`, `image_url`, `audio_url`, `sample_answer`; `target_keywords` vẫn trả |
| `getSpeakingPromptById` (`toeic.service.js:712-727`) | `GET /toeic/speaking-prompts/:id` | `assertTierAccess` | Staff bỏ qua |
| `submitSpeakingAttempt` (`toeic.service.js:773-865`) | `POST /toeic/speaking-submissions` | `assertTierAccess` (784) → `consumeAiCredit` (787) | Gọi AI ở 797, sau khi đã trừ |
| `generateAdaptiveDrill` (`toeic.service.js:969-996`) | `POST /toeic/adaptive/generate-drill` | `consumeAiCredit` (971) | Gọi AI ở 984; trừ cả khi AI trả 0 câu |
| `listPrompts` (`writing.service.js:48-131`) | `GET /writing-prompts` | `getUserAccessContext` (63) | Khóa → ẩn `prompt_text`, `image_url`, `target_keywords`, `outline_hints`, `model_answer` |
| `getPromptById` (`writing.service.js:134-203`) | `GET /writing-prompts/:id` | `assertTierAccess` (173) | Staff bỏ qua |
| `createSubmission` (`writing.service.js:323-455`) | `POST /writing-submissions` | `assertTierAccess` (334) → `consumeAiCredit` (374) | `mode: 'DRAFT'` trả về trước khi trừ (348-372) |
| `evaluateSubmission` (`writing.service.js:457-540`) | `POST /writing-submissions/:id/evaluate` | Không có | Gọi `evaluateParagraph` (485) |
| `analyzeError` (`ai.controller.js:128-183`) | `POST /ai/analyze-error` | Không có | Gọi `analyzeGrammarError` (153) |
| `login` (`auth.controller.js:83`) | `POST /auth/login` | `getUserAccessContext` | Có thể reset credit ngay khi đăng nhập |
| `getProfile` (`users.controller.js:267-321`) | `GET /users/me` | `getUserAccessContext` (293) | Thêm `isPro`, `aiCreditsRemaining` |

Staff được miễn ở hai lớp: controller truyền `isStaff` (`STAFF_CONTENT` = SUPER_ADMIN, ADMIN, MODERATOR — `toeic.controller.js:8`, `writing.controller.js:6`), và `getUserAccessContext` coi cùng 3 role đó là PRO. Vì vậy staff không bị khóa nội dung và không bị trừ credit.

> ⚠️ Lệch đặc tả BR-PAY-07: `generateAdaptiveDrill` cho cả tài khoản Free (chỉ trừ 1 lượt quỹ chung); đặc tả chỉ cho Pro dùng AI sinh biến thể bài.

> ⚠️ Lệch đặc tả BR-PAY-06: `analyzeError` (trợ lý) không tính hạn mức; đặc tả Free khoảng 5 câu hỏi/ngày (OQ-16: mỗi lượt hỏi tính 1).

> ⚠️ Lệch đặc tả BR-PAY-04: `submitSpeakingAttempt`/`createSubmission` không kèm đề bỏ qua kiểm tra tier.

### 4.6. Vòng đời trạng thái PRO (code có sẵn, không đổi trong đợt này)
- Webhook PayOS hợp lệ: tạo `user_subscriptions` (`ACTIVE`, `end_date = now + duration_days`) và đặt `users.role = 'PRO_USER'` trong cùng transaction (`api/services/subscription.service.js:189-217`).
- Hết hạn: `expireOverdueSubscriptions` (334-366) chuyển thuê bao quá hạn sang `EXPIRED` và đặt `role = 'USER'` nếu không còn thuê bao khác; chỉ được gọi qua `POST /subscriptions/admin/cron-expire` (`subscription.route.js:41`, STAFF_ADMIN).
- Vì điều kiện `role === 'PRO_USER'` đứng riêng trong `isPro`, tài khoản hết hạn vẫn là PRO cho tới khi lệnh trên chạy.

> ⚠️ Lệch đặc tả BR-PAY-08: hết hạn phải tự hạ về Free (khóa Part nâng cao, áp lại hạn mức cơ bản) mà giữ dữ liệu; hiện chỉ hạ khi admin gọi tay và còn đặt `USER` cho cả staff (`subscription.service.js:357-361`).

## 5. Giao Diện

| Thành phần | State / service | Hành vi |
|---|---|---|
| `Header` (`web/components/layout/Header.tsx`) | `gameStore.isPro`, `aiCreditsRemaining`, `refreshAccessContext` | Gọi `refreshAccessContext()` khi `user` đổi (34, lỗi bị nuốt). Badge từ `md`: PRO → "AI Không giới hạn", FREE → "AI: {aiCreditsRemaining ?? 5} lượt/ngày" (65-72). Nút "Nâng cấp PRO" / "PRO VIP" gọi `onOpenPayment` (84-94). |
| `gameStore` (`web/stores/gameStore.ts:58-70`) | `toeicService.getAccessContext()` | `refreshAccessContext` ghi `isPro = Boolean(ctx.isPro)` và `aiCreditsRemaining`; không tự bắt lỗi. |
| `App.tsx` (`web/App.tsx:28,117-141`) | `isPaymentOpen` | Truyền `onOpenPayment` cho AppShell, Foundation, Listening, Reading, Speaking, Writing, Profile; mount `PaymentModal` khi mở. |
| `PaymentModal` (`web/features/payment/PaymentModal.tsx:90-115`) | `subscriptionService` | Khi xác nhận thanh toán trả về không phải `PENDING` → `setPro(true)` cục bộ, không gọi lại access-context. |
| `SpeakingView` | `toeicService.submitSpeaking` | Cập nhật `aiCreditsRemaining` từ response (124); 403 `AI_CREDITS_EXHAUSTED`/`PRO_REQUIRED` → toast cảnh báo (129-131). |
| `WritingView` | `writingService.createSubmission` / `evaluateSubmission` | Chỉ cập nhật khi response có `aiCreditsRemaining` (273-275); bài DRAFT đi đường `evaluateSubmission` (255-261) nên không có số mới. |
| `AdaptiveView` | `toeicService.generateAdaptiveDrill` | Cập nhật `aiCreditsRemaining` (54); lỗi → toast chung. |
| `UserProfileView` | `analyticsService.getProfile` | Badge PRO/Miễn phí theo `!!profile.activeSubscription` (114, 217), không theo `isPro` của API. |
| Foundation/Listening/Reading/Speaking/Writing | Cờ `isLocked` từ API | Hiện khóa PRO và nút mở PaymentModal; không tự suy luận quyền ở client. |

> ⚠️ Lệch đặc tả BR-PAY-05: badge "AI Không giới hạn" cho PRO trái mô hình Pro có trần; badge FREE chỉ có một số lượt chung, không theo từng tính năng.

> ⚠️ Lệch đặc tả BR-PAY-07: `AdaptiveView` hiện nút "AI Sinh bài sửa lỗi sai" cho mọi tài khoản.

## 6. Kịch Bản Kiểm Thử Xác Minh

| Mã | Loại | Kịch bản | Bước | Kết quả mong đợi |
|---|---|---|---|---|
| TC-FEAT-TOEIC-003-01 | API | Access context của learner FREE | Đăng nhập learner mới (`ai_credits_reset_at` NULL), `GET /api/v1/toeic/access-context` | 200; `isPro: false`, `aiCreditsRemaining: 5`, `dailyLimit: 5`, `role: "USER"`; DB có `ai_credits_reset_at` vừa ghi |
| TC-FEAT-TOEIC-003-02 | API | PRO theo role, theo thuê bao, và khi hết hạn | Gọi access-context với `prolearner@memofit.vn`; với user `USER` có thuê bao `ACTIVE` còn hạn; rồi đặt `end_date` về quá khứ cho user `PRO_USER` | Hai trường hợp đầu `isPro: true`, `aiCreditsRemaining: null`. Trường hợp hết hạn: ghi nhận vẫn `isPro: true` cho tới khi `POST /subscriptions/admin/cron-expire` chạy (rủi ro #3) |
| TC-FEAT-TOEIC-003-03 | API | Staff không bị khóa, không bị trừ | ADMIN và MODERATOR gọi `POST /toeic/speaking-submissions` với đề PRO và `GET /toeic/foundation/lessons/<id PRO>` | 201/200; `ai_credits_remaining` trong DB không đổi; response `aiCreditsRemaining: null` |
| TC-FEAT-TOEIC-003-04 | API | Trừ 1 lượt khi chấm thành công | FREE còn 5 lượt, `POST /toeic/speaking-submissions` với `transcript` hợp lệ, không `promptId` | 201; `data.aiCreditsRemaining: 4`; DB = 4 |
| TC-FEAT-TOEIC-003-05 | API | Hết lượt | Đặt `ai_credits_remaining = 0`, `ai_credits_reset_at = now()`; gọi `POST /toeic/adaptive/generate-drill` | 403 `AI_CREDITS_EXHAUSTED`, message có `dailyLimit`; không có lời gọi Gemini |
| TC-FEAT-TOEIC-003-06 | API | Nội dung PRO không trừ credit | FREE gọi `POST /toeic/speaking-submissions` với `promptId` có `access_tier = 'PRO'` | 403 `PRO_REQUIRED`; `ai_credits_remaining` không đổi |
| TC-FEAT-TOEIC-003-07 | API | Cấp lại lượt theo ngày và múi giờ | Đặt `ai_credits_remaining = 0`, `ai_credits_reset_at = now() - interval '1 day'`; gọi access-context; lặp với API chạy `TZ=UTC` và `TZ=Asia/Ho_Chi_Minh` quanh 00:00 và 07:00 giờ Việt Nam | `aiCreditsRemaining = dailyLimit` sau mốc ngày; ghi lại mốc reset thực tế theo từng `TZ` |
| TC-FEAT-TOEIC-003-08 | API | Gọi song song khi còn 1 lượt | Đặt `ai_credits_remaining = 1`; 5 request `POST /toeic/adaptive/generate-drill` đồng thời | Mong đợi đúng 1 thành công, 4 lỗi 403, DB = 0 và không âm (code hiện tại dự kiến fail — rủi ro #1) |
| TC-FEAT-TOEIC-003-09 | API | AI lỗi không làm mất lượt | Chạy API với `GEMINI_API_KEY` rỗng; FREE gọi `POST /toeic/speaking-submissions` và `POST /writing-submissions` (`mode: EVALUATE`) | 503 `AI_UNAVAILABLE`; mong đợi `ai_credits_remaining` không đổi (hiện tại bị trừ 1 mỗi request — rủi ro #4) |
| TC-FEAT-TOEIC-003-10 | API | Không có đường gọi AI miễn phí ngoài hạn mức | FREE còn 0 lượt: tạo DRAFT (`POST /writing-submissions`, `mode: DRAFT`) rồi `POST /writing-submissions/:id/evaluate`; gọi `POST /ai/analyze-error` | DRAFT 201; hai lời gọi AI mong đợi 403 `AI_CREDITS_EXHAUSTED` (hiện tại 200 — rủi ro #2) |
| TC-FEAT-TOEIC-003-11 | API | Cấu hình hạn mức | ADMIN `PUT /system-configurations/FREE_DAILY_AI_CREDITS` với `config_value` `"3"`, `"0"`, `"abc"`, `"2.5"`; sau mỗi lần ép reset như TC-07 rồi gọi access-context và `POST /auth/login`; learner gọi cùng PUT | `"3"` → `dailyLimit: 3`; `"0"`/`"abc"` → 5; `"2.5"` → ghi nhận mã lỗi (dự kiến 500 — rủi ro #7); learner nhận 403 `FORBIDDEN` |
| TC-FEAT-TOEIC-003-12 | E2E | Header và đồng bộ trạng thái | Viewport ≥ 768px: đăng nhập FREE, chấm 1 bài Speaking; mở PaymentModal từ Header; đăng nhập PRO; đăng xuất rồi đăng nhập FREE khác | FREE: badge giảm từ N xuống N−1 sau khi chấm; nút "Nâng cấp PRO" mở PaymentModal. PRO: "AI Không giới hạn" + "PRO VIP". Sau khi đổi tài khoản không còn trạng thái PRO cũ; Hồ sơ và Header hiển thị cùng trạng thái PRO |
| TC-FEAT-TOEIC-003-13 | API | Hạn mức chấm bài tách riêng (theo đặc tả, code chưa đáp ứng; BR-PAY-05, OQ-06) | FREE gọi lần lượt 3 lần chấm (Speaking/Writing, gồm cả `/evaluate`) trong một ngày; PRO gọi tới vượt trần cấu hình | FREE: 2 lần đầu 201, lần 3 403 hết hạn mức chấm bài, hạn mức trợ lý không đổi. PRO: bị chặn khi vượt trần (mặc định đề xuất 40) |
| TC-FEAT-TOEIC-003-14 | API | Hạn mức trợ lý (theo đặc tả, code chưa đáp ứng; BR-PAY-06, OQ-16) | FREE gửi 6 lượt `POST /ai/analyze-error` trong ngày | 5 lượt đầu 200, lượt 6 403; hạn mức chấm bài không đổi |
| TC-FEAT-TOEIC-003-15 | API / E2E | AI sinh bài khắc phục chỉ Pro (theo đặc tả, code chưa đáp ứng; BR-PAY-07) | FREE gọi `POST /toeic/adaptive/generate-drill`; mở tab Mục tiêu & Lỗi sai | API 403 `PRO_REQUIRED`, không gọi Gemini; web khóa nút và mở PaymentModal. Danh sách lỗi và ôn câu sai vẫn dùng được |
| TC-FEAT-TOEIC-003-16 | API | Hết hạn Pro tự hạ quyền, giữ dữ liệu (theo đặc tả, code chưa đáp ứng; BR-PAY-08) | User mua gói, có tiến độ và bài đã chấm; đưa `end_date` về quá khứ, không gọi `cron-expire`, chờ lịch chạy | `isPro: false`, đề PRO trả 403, hạn mức về mức Free; tiến độ, từ đã thuộc, lịch sử bài chấm còn nguyên; tài khoản staff giữ role |
| TC-FEAT-TOEIC-003-17 | API | Nội dung Free của Listening & Reading (theo đặc tả, code chưa đáp ứng; BR-PAY-03, OQ-07) | FREE gọi `GET /toeic/practice` theo từng Part | Chỉ Part 1, 2, 5 có bộ mở (2 bộ mỗi Part) kèm Transcript và Dictation; Part 3, 4, 6, 7 và Highlight khóa |
| TC-FEAT-TOEIC-003-18 | API | Học thử Speaking & Writing (theo đặc tả, code chưa đáp ứng; BR-PAY-04, OQ-08) | FREE liệt kê đề Speaking/Writing; nộp bài không kèm `promptId` | Đúng đề đầu tiên của mỗi Part mở; nộp tự do áp cùng quy tắc tier |
| TC-FEAT-TOEIC-003-19 | API | Nền tảng theo dải điểm (theo đặc tả, code chưa đáp ứng; BR-PAY-02, OQ-05) | FREE gọi `GET /toeic/foundation` | Chỉ chủ đề mức 0–450 mở; chủ đề cao hơn khóa |
| TC-FEAT-TOEIC-003-20 | API | Chống nộp lặp, không trừ oan (theo đặc tả, code chưa đáp ứng; BR-LIM-03) | Gửi 2 lần cùng một bài với cùng khóa idempotency; gửi 1 bài khi Gemini lỗi | Lần lặp trả kết quả cũ, chỉ trừ 1 lượt; AI lỗi không trừ lượt |
| TC-FEAT-TOEIC-003-21 | API | Hạn mức theo gói (theo đặc tả, code chưa đáp ứng; BR-ADM-11) | Admin đặt hạn mức ngày/tháng cho gói (FEAT-TOEIC-012); user mua gói đó gọi AI | Guard áp đúng hạn mức của gói; hết gói rơi về hạn mức Free |
| TC-FEAT-TOEIC-003-22 | API | Đếm lượt gọi AI theo ngày (theo đặc tả, code chưa đáp ứng; BR-ADM-13) | Thực hiện N lượt chấm, M lượt trợ lý, K lượt sinh bài trong ngày; truy vấn thống kê | Tổng lượt theo ngày và theo tính năng đúng N, M, K |
| TC-FEAT-TOEIC-003-23 | E2E | Vòng đời thanh toán (theo đặc tả, code chưa đáp ứng; BR-LIM-04) | Tạo đơn, xác nhận qua Sandbox hoặc đường mô phỏng hợp lệ; nhập mã kích hoạt Admin; gia hạn; để hết hạn | Đơn chuyển `PENDING` → `PAID`, thuê bao kích hoạt; gia hạn cộng dồn thời hạn; hết hạn tự hạ quyền; gọi webhook không chữ ký bị từ chối |

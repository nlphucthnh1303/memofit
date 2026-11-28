---
id: features-toeic-feat-toeic-004-nen-tang-toeic-unit-lesson-tu-vung-va-ngu-phap-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-004", "toeic", "nen", "tang", "toeic", "unit", "lesson", "vung", "ngu", "phap"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-004 - Nền tảng TOEIC: Unit → Lesson → Từ vựng & Ngữ pháp

- **Mã tính năng**: FEAT-TOEIC-004
- **Mục tiêu tính năng**: Trụ cột 1 (Foundation) của lộ trình TOEIC 4 kỹ năng. Học viên chọn Unit theo chủ đề → mở Lesson → xem danh sách từ vựng (ảnh, loại từ, IPA, nghĩa, ví dụ, collocation), chế độ lật thẻ, công thức ngữ pháp và bài tập vận dụng của Unit; nội dung gắn nhãn FREE/PRO. Admin quản trị Unit, Lesson, từ vựng và ngữ pháp tại tab "Nền tảng Unit & Lesson" của TOEIC Studio.
- **Trạng thái**: Unverified (code đã viết, chưa commit, chưa chạy kiểm chứng)
- **Phạm vi phụ trách**: Full-stack — `memofit-api` (schema, 2 migration, seed, API `/toeic/foundation*`, mở rộng `/vocabularies`), `memofit-web` (`FoundationView`), `memofit-admin` (TOEIC Studio tab `FOUNDATION`, màn hình Kho từ vựng)
- **Kế hoạch tổng**: FEAT-TOEIC-001 (xác minh và chốt bản tái cấu trúc)
- **Thay thế tài liệu cũ**: FEAT-LEARNING-002, FEAT-LEARNING-003, FEAT-UIWEB-009

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-FND-01, BR-FND-02, BR-FND-03, BR-FND-04, BR-FND-05, BR-ADM-01, BR-ADM-02, BR-PAY-01, BR-PAY-02, BR-ADP-01
> - Chênh lệch với đặc tả: (1) khóa PRO bị lộ qua API dùng chung, trái BR-PAY-01; (2) flashcard chưa đủ trường của BR-FND-01 (không có audio thật, flashcard không có collocation, 40/64 từ Lesson thiếu collocation) và chưa có tự đánh giá Quên / Khó nhớ / Đã thuộc (BR-FND-02, do FEAT-TOEIC-014 phụ trách); (3) quản trị chủ đề thiếu ẩn/hiện và sắp xếp ổn định (BR-ADM-01), kho từ vựng không quản lý audio, không có kho ngữ pháp riêng (BR-ADM-02); độ khó dùng CEFR thay vì dải điểm TOEIC (BR-PAY-02, OQ-05).
> - Sai lệch với code: rủi ro Cao số 1 — schema cập nhật Unit/Lesson áp default của Zod, gửi `{ title }` là mở khóa Unit PRO (`memofit-api/src/validators/toeic.validators.js:33,45`); rủi ro Cao số 2 — `GET /vocabularies?lesson_id=` và `GET /collections/:id` trả nội dung PRO cho USER (`memofit-api/src/routes/vocabularies.route.js:67`, `memofit-api/src/routes/collections.route.js:26`).
> - Điểm chờ chốt: OQ-02, OQ-05, OQ-14; đề xuất bổ sung: "Chủ đề TOEIC" ứng với Unit, Lesson hay collection; định nghĩa "đã học xong ở Nền tảng" (BR-FND-05); câu ví dụ bối cảnh công sở có bắt buộc ở mức dữ liệu không.

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: [ Model: Gemini Pro ] | [ Thinking: High ]
- **Lý do**: 29 mục trong bảng file trên 3 repo; 2 migration chưa từng áp dụng; khóa PRO (nội dung trả phí) bị lộ qua endpoint dùng chung `/vocabularies` và `/collections/:id`; validator cập nhật của Zod 4 ghi đè dữ liệu (có thể tự mở khóa Unit PRO); cần DB thử + E2E để xác minh.
- **Hành động đề xuất cho bạn**: chuyển sang Gemini Pro + Thinking High trước khi gõ `/execute FEAT-TOEIC-004`.

---

## 1. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · Schema | `memofit-api/prisma/schema.prisma` | Modified | Model `foundation_units`, `foundation_lessons`; `vocabularies.lesson_id`, `vocabularies.image_url`; `collections.skill_category`, `cefr_level`, `access_tier`, `grammar_notes` |
| API · Migration | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql` | Created | Phần thuộc tính năng này: 4 cột mới của `collections` (dòng 25-28). Phần còn lại của file thuộc tính năng khác |
| API · Migration | `memofit-api/prisma/migrations/20261126145631_add_foundation_units_lessons_vocab_image/migration.sql` | Created | Tạo `foundation_units`, `foundation_lessons`; thêm `vocabularies.image_url`, `vocabularies.lesson_id`; index và FK |
| API · Route | `memofit-api/src/routes/toeic.route.js` | Created | 9 route Nền tảng (dòng 27-70), toàn router sau `auth` (dòng 24) |
| API · Controller | `memofit-api/src/controllers/toeic.controller.js` | Created | Handler Nền tảng (dòng 19-98); `isStaffUser` dựa trên `STAFF_CONTENT` (dòng 8) |
| API · Service | `memofit-api/src/services/toeic.service.js` | Created | `sanitizeQuestionForLearner`, `formatFoundationVocab`, `getFoundationModules`, `getFoundationLessonById`, CRUD Unit/Lesson, `updateFoundationTopic` (dòng 98-457) |
| API · Validator | `memofit-api/src/validators/toeic.validators.js` | Created | `idParamSchema`, schema tạo/cập nhật Unit, Lesson, Topic (dòng 3-58) |
| API · Service (dùng chung) | `memofit-api/src/services/subscriptionGuard.service.js` | Created | `getUserAccessContext`, `assertTierAccess` — nguồn quyết định khóa PRO (thuộc FEAT-TOEIC-003) |
| API · Vocabulary | `memofit-api/src/controllers/vocabularies.controller.js` | Modified | Lọc `?lesson_id` (dòng 21-23); tạo/cập nhật từ vựng với `lesson_id`, `image_url` (dòng 109-258) |
| API · Validator | `memofit-api/src/validators/content.validators.js` | Modified | `lesson_id`, `image_url` trong `singleVocabularySchema`, `updateVocabularySchema` (dòng 54-85); 4 cột mới trong schema tạo/cập nhật collection (dòng 33-36, 46-49) |
| API · Collection | `memofit-api/src/controllers/collections.controller.js` | Modified | `createCollection` gán mặc định `skill_category='FOUNDATION'`, `cefr_level='A2'`, `access_tier='FREE'` (dòng 75-89) |
| API · App | `memofit-api/src/app.js` | Modified | Gắn router `/toeic` cho cả tiền tố `/api/v1` và `/api` |
| API · Swagger | `memofit-api/src/docs/toeic.js` | Created | Mô tả các route Nền tảng (dòng 12-102) |
| API · Seed | `memofit-api/prisma/seed_foundation_units.js` | Created | 5 Unit, 13 Lesson, gắn 64 từ vào Lesson, sinh ảnh SVG |
| API · Seed | `memofit-api/prisma/seed_toeic_4skills.js` | Created | 4 collection chủ đề kèm `grammar_notes` + 24 từ (dòng 69-238); 3 câu `skill='FOUNDATION'`; gọi `seedFoundationUnits` (dòng 726) |
| API · Seed | `memofit-api/prisma/seed_master.js` | Modified | Gọi `seedToeicFourSkills` ở cuối `main()` |
| API · Asset | `memofit-api/uploads/vocab/` | Created | 82 file SVG do seed sinh (5 Unit + 13 Lesson + 64 từ) |
| Web · View | `memofit-web/src/features/foundation/FoundationView.tsx` | Created | Màn hình Nền tảng: Unit → Lesson → từ vựng, Flashcard, Ngữ pháp, Vận dụng, nút sang Writing |
| Web · Service | `memofit-web/src/services/toeicService.ts` | Created | Type `Foundation*`, `getFoundation`, `getFoundationLesson`, `submitPractice` |
| Web · Shell | `memofit-web/src/App.tsx` | Modified | Render `FoundationView` khi `activeTab === 'foundation'` (dòng 119) |
| Web · Điều hướng (dùng chung) | `memofit-web/src/components/layout/navItems.ts` | Modified | Mục `foundation` "Nền tảng TOEIC" (dòng 24); file còn chứa mục của các tab kỹ năng khác |
| Web · Store | `memofit-web/src/stores/gameStore.ts` | Modified | Tab mặc định `foundation` (dòng 44); `openWritingStudio` (dòng 72-76) |
| Web · Hook (dùng chung) | `memofit-web/src/hooks/useSpeech.ts` | Created | `speak()` dùng `window.speechSynthesis` cho nút nghe phát âm |
| Admin · Studio | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts` | Created | Tab `FOUNDATION`: state và thao tác Unit/Lesson/từ vựng/ngữ pháp (dòng 39-65, 165-487) |
| Admin · Studio | `memofit-admin/src/app/components/toeic-studio/toeic-studio.html` | Created | Giao diện tab `FOUNDATION` (dòng 72-400) |
| Admin · Service | `memofit-admin/src/app/services/toeic-admin.service.ts` | Created | Interface `Foundation*`, `getFoundationModules`, CRUD Unit/Lesson, `updateFoundationTopic`, `createLessonVocabulary`, `deleteVocabulary` (dòng 8-230) |
| Admin · Vocabulary | `memofit-admin/src/app/components/vocabulary/vocabulary.ts` | Modified | Control `image_url` trong form từ vựng (dòng 161, 362, 379, 454) |
| Admin · Vocabulary | `memofit-admin/src/app/components/vocabulary/vocabulary.html` | Modified | Ô nhập "Hình ảnh minh họa" (dòng 301-304) |
| Admin · Model | `memofit-admin/src/app/models/vocabularies.model.ts` | Modified | Thêm `lesson_id`, `image_url` |

Ghi chú phạm vi:
- `memofit-api/src/routes/vocabularies.route.js` (Modified) chỉ thêm `POST /personal-save` thuộc luồng Writing, không liên quan `lesson_id`/`image_url` → không đưa vào bảng. Xử lý `lesson_id`/`image_url` nằm ở `vocabularies.controller.js` và `content.validators.js`.
- Màn hình Kho từ vựng của admin chỉ thêm ô `image_url`, không có ô chọn `lesson_id`; gắn từ vào Lesson chỉ làm được qua TOEIC Studio (tạo từ mới) hoặc gọi API trực tiếp.
- Các file luồng học cũ bị xóa cùng đợt (`memofit-web/src/features/lesson/*`, `memofit-web/src/features/roadmap/*`) không được mô tả trong tài liệu này.

## 2. Chi Tiết API

Mọi route mount ở cả `/api/v1/toeic` và `/api/toeic`; router gắn `auth` toàn cục (JWT Bearer, nạp lại `role` từ DB). Envelope thành công `{ success: true, data, message?, timestamp }`; lỗi `{ success: false, error: { code, message, details? }, timestamp }`. Không endpoint nào trong tính năng này trừ AI credit hay ghi `user_error_logs`.

### 2.1. `GET /toeic/foundation`
- **Quyền**: `auth` (mọi tài khoản đăng nhập), không `requireRole`. SUPER_ADMIN/ADMIN/MODERATOR được coi là staff → không bị khóa.
- **Request**: không tham số.
- **Response 200**: `data = { accessContext: { isPro, aiCreditsRemaining, dailyLimit, role }, units: Unit[], topics: Topic[] }`, `message = 'Lấy nội dung nền tảng TOEIC thành công'`.
  - `Unit`: `id, collection_id, unit_number, title, description, cefr_level, access_tier, image_url, order_index, isLocked, totalLessons, totalVocabularies, masteredCount, grammar_notes[], exercises[], lessons[]`.
  - `Lesson`: `id, unit_id, lesson_number, title, topic_summary, image_url, access_tier, order_index, isLocked, totalVocabularies, masteredCount, vocabularies[]`.
  - Từ vựng mở khóa: `id, collection_id, lesson_id, word, pos, ipa, meaning, image_url, audio_url, example_sentence, example_meaning, collocations, progress`. Lesson bị khóa: chỉ 2 từ đầu với `id, collection_id, lesson_id, word, pos, ipa, meaning, image_url`.
  - Unit bị khóa: `grammar_notes = []`, `exercises = []`. Unit mở: `grammar_notes` lấy từ collection gắn với Unit; `exercises` là câu hỏi `skill='FOUNDATION'`, `is_approved=true` của collection đó, đã qua `sanitizeQuestionForLearner` (bỏ `correct_answer`, `wrong_answers`, `explanation`, giữ `metadata`).
  - `topics`: mọi collection `is_public=true`, `skill_category='FOUNDATION'`, chưa xóa, kèm toàn bộ từ vựng và `exercises` (web không dùng trường này).
- **Tác dụng phụ**: `getUserAccessContext` có thể UPDATE `users.ai_credits_remaining`, `users.ai_credits_reset_at` (reset credit theo ngày cho tài khoản không PRO).
- **Lỗi**: 401 thiếu/sai token.

### 2.2. `GET /toeic/foundation/lessons/:id`
- **Quyền**: `auth`.
- **Request**: `params.id` — `z.coerce.number().int().positive()`.
- **Response 200**: `{ id, unit_id, lesson_number, title, topic_summary, image_url, access_tier, isLocked: false, totalVocabularies, masteredCount, unit: { id, unit_number, title, cefr_level, collection_id }, vocabularies[] }` — `access_tier` là tier hiệu lực (PRO nếu Unit hoặc Lesson PRO); không trả `order_index`.
- **Lỗi**: 400 `VALIDATION_ERROR` (id sai); 404 `NOT_FOUND` (Lesson hoặc Unit đã xóa mềm); 403 `PRO_REQUIRED` khi tier hiệu lực PRO, user không PRO và không phải staff.
- **Tác dụng phụ**: chỉ khi tier hiệu lực PRO và không phải staff mới gọi `assertTierAccess` → có thể reset credit như 2.1.

### 2.3. `POST /toeic/foundation-units`
- **Quyền**: `requireRole(STAFF_CONTENT)` (SUPER_ADMIN, ADMIN, MODERATOR).
- **Body** (`createFoundationUnitSchema`): `title` string 1-255 (bắt buộc, trim); `collection_id?` số nguyên dương hoặc `null`; `unit_number` ≥ 1 (mặc định 1); `description?` ≤ 1000 hoặc `null`; `cefr_level` A1..C2 (mặc định A2); `access_tier` FREE|PRO (mặc định FREE); `image_url?` ≤ 500 hoặc `null`; `order_index` ≥ 0 (mặc định 0).
- **Response 201**: bản ghi `foundation_units` vừa tạo, `message = 'Tạo Unit nền tảng thành công'`.
- **Lỗi**: 400 validation hoặc `collection_id` không tồn tại (P2003); 401; 403 `FORBIDDEN`.

### 2.4. `PUT /toeic/foundation-units/:id`
- **Quyền**: `STAFF_CONTENT`.
- **Body**: `createFoundationUnitSchema.partial()`. Với Zod 4.4.3, default vẫn được áp khi trường vắng mặt: `safeParse({ title: 'X' })` trả `{ unit_number: 1, title: 'X', cefr_level: 'A2', access_tier: 'FREE', order_index: 0 }` (đã chạy thử) → service ghi đè các cột đó.
- **Response 200**: bản ghi sau cập nhật. **Lỗi**: 404 nếu không tồn tại hoặc đã xóa mềm; 400 validation.

### 2.5. `DELETE /toeic/foundation-units/:id`
- **Quyền**: `requireRole(STAFF_ADMIN)` (SUPER_ADMIN, ADMIN). MODERATOR nhận 403.
- **Response 200**: bản ghi với `is_delete='1'`, `message = 'Đã xóa Unit nền tảng'`.
- **Tác dụng phụ**: chỉ xóa mềm Unit; Lesson và từ vựng con giữ nguyên (FK `ON DELETE CASCADE` không chạy vì không xóa cứng).

### 2.6. `POST /toeic/foundation-lessons`
- **Quyền**: `STAFF_CONTENT`.
- **Body** (`createFoundationLessonSchema`): `unit_id` nguyên dương (bắt buộc); `title` 1-255; `lesson_number` ≥ 1 (mặc định 1); `topic_summary?` ≤ 500 hoặc `null`; `image_url?` ≤ 500 hoặc `null`; `order_index` ≥ 0 (mặc định 0); `access_tier` FREE|PRO (mặc định FREE).
- **Response 201**: bản ghi `foundation_lessons`. **Lỗi**: 404 `'Không tìm thấy Unit chứa Lesson này'` khi Unit không tồn tại hoặc đã xóa.

### 2.7. `PUT /toeic/foundation-lessons/:id`
- **Quyền**: `STAFF_CONTENT`. **Body**: `createFoundationLessonSchema.partial()` — cùng lỗi default: thiếu trường sẽ ghi `lesson_number=1`, `order_index=0`, `access_tier='FREE'`. Đổi `unit_id` không kiểm tra Unit còn sống.
- **Response 200**: bản ghi sau cập nhật. **Lỗi**: 404, 400 (P2003 nếu `unit_id` không tồn tại).

### 2.8. `DELETE /toeic/foundation-lessons/:id`
- **Quyền**: `STAFF_ADMIN`. **Response 200**: bản ghi với `is_delete='1'`. Từ vựng vẫn giữ `lesson_id`.

### 2.9. `PUT /toeic/foundation/:id`
- **Quyền**: `STAFF_CONTENT`. `:id` là `collections.id`.
- **Body** (`updateFoundationTopicSchema`): `title?` 1-255; `description?` ≤ 1000 hoặc `null`; `cefr_level?`; `access_tier?`; `grammar_notes?` = mảng `{ title, formula, explanation }` (chuỗi không rỗng) + `examples: string[]` (mặc định `[]`).
- **Response 200**: bản ghi `collections` sau cập nhật, `message = 'Cập nhật chủ đề nền tảng thành công'`. Không kiểm tra `skill_category` → cập nhật được mọi collection chưa xóa.

### 2.10. API dùng lại (đã sửa trong đợt này)
- `POST /vocabularies` (`STAFF_CONTENT`): nhận thêm `lesson_id`, `image_url`; nếu có `lesson_id` mà thiếu `collection_id` thì lấy `collection_id` của Unit; Lesson không tồn tại → 404; trùng `(word, pos, collection_id)` → 409.
- `PUT /vocabularies/:id` (`STAFF_CONTENT`): nhận `lesson_id` (kiểm tra tồn tại) và `image_url`.
- `GET /vocabularies?lesson_id=` (mọi tài khoản đăng nhập): lọc theo Lesson, trả đủ trường, không kiểm tra tier.
- `DELETE /vocabularies/:id` (`STAFF_CONTENT`): xóa mềm từ trên toàn hệ thống — admin dùng cho nút "Xoá từ" trong Lesson.
- `POST /vocabularies/saved`: web dùng cho nút "Lưu từ" (chỉ ghi `user_saved_vocabularies`).
- `POST /toeic/practice/:id/submit`: web dùng cho tab "Vận dụng"; chi tiết chấm điểm nằm ngoài tài liệu này.
- `POST /collections`, `PUT /collections/:id` (`STAFF_CONTENT`): nhận 4 cột mới; `grammar_notes` là `z.any()` (không kiểm tra cấu trúc).

## 3. Phương Án & Từng Bước Thực Hiện

### 3.1. Tầng Dữ Liệu (as-built + việc còn lại)
**As-built**
- Migration `20261126145631`: bảng `foundation_units` (FK `collection_id` → `collections` ON DELETE SET NULL), `foundation_lessons` (FK `unit_id` → `foundation_units` ON DELETE CASCADE), `vocabularies.lesson_id` (FK ON DELETE SET NULL, index `idx_vocab_lesson`), `vocabularies.image_url`.
- Migration `20261126140834` (phần liên quan): `collections.skill_category` DEFAULT `'FOUNDATION'`, `cefr_level` DEFAULT `'A2'`, `access_tier` NOT NULL DEFAULT `'FREE'`, `grammar_notes` JSONB.
- Seed: `seed_toeic_4skills.js` tạo/cập nhật 4 collection chủ đề (Office, Travel = FREE; Contracts, Finance = PRO) kèm `grammar_notes`, 24 từ, 3 câu `skill='FOUNDATION'` gắn collection Office; `seed_foundation_units.js` tạo 5 Unit (Unit 4, 5 PRO), 13 Lesson, gán `lesson_id` + `image_url` cho 64 từ theo chữ, sinh SVG vào `uploads/vocab/`.

**Việc còn lại**
1. Áp dụng migration trên DB thử theo thứ tự `20261125150017` → `20261126140834` → `20261126145631`; xác nhận không lỗi.
2. Xử lý default `skill_category='FOUNDATION'`: hiện mọi collection công khai cũ đều thành "topic Nền tảng" → cần backfill hoặc đổi default.
3. Sửa seed: gán `lesson_id` theo cặp (từ, collection) thay vì `updateMany({ where: { word } })`; quyết định có giữ ảnh SVG placeholder hay không.
4. Cân nhắc ràng buộc duy nhất cho `foundation_units.unit_number` (seed dựa vào trường này để upsert).

### 3.2. Tầng Logic Nghiệp Vụ (as-built + việc còn lại)
**As-built**
- `getFoundationModules`: đọc song song collection FOUNDATION và `foundation_units` (kèm Lesson, từ vựng, tiến độ SM-2 của user); khóa theo `access_tier` của Unit/Lesson và `accessContext.isPro`; staff không bị khóa; tính `totalVocabularies`, `masteredCount` (số từ `status='mastered'`).
- `getFoundationLessonById`: tier hiệu lực = PRO nếu Unit hoặc Lesson PRO → `assertTierAccess` (403 `PRO_REQUIRED`).
- CRUD Unit/Lesson xóa mềm; `updateFoundationTopic` ghi `grammar_notes` vào `collections`.
- `vocabularies.controller`: tạo từ có `lesson_id`, tự lấy collection của Unit.

**Việc còn lại**
1. Tách schema cập nhật không có `.default()` (hoặc chuyển default vào service) cho Unit và Lesson.
2. Bịt đường lộ nội dung PRO ở `GET /vocabularies` (`lesson_id`), `GET /vocabularies/:id`, `GET /vocabularies/detail/collection/:id`, `POST`/`GET /vocabularies/saved`, `GET /collections/:id` (`grammar_notes`).
3. Chốt ngữ nghĩa xóa Unit/Lesson (xóa mềm lan xuống con, hoặc chặn khi còn con).
4. Bỏ hoặc phân trang `topics` trong response cho học viên.
5. Cho Lesson kế thừa `access_tier` của Unit khi không gửi (hiện là code chết).
6. `PUT /collections/:id` với `access_tier: null` → cần chặn ở validator.

### 3.3. Tầng Giao Diện (as-built + việc còn lại)
**As-built**
- Web `FoundationView`: lưới Unit (ảnh, tier, CEFR, % thuộc, icon khóa), thẻ upsell PRO cho Unit khóa (2 từ preview + nút mở PaymentModal), 3 tab Lesson/Ngữ pháp/Vận dụng, chi tiết Lesson dạng danh sách hoặc lật thẻ, nút "Viết với N từ chủ đề" mở tab Writing.
- Admin TOEIC Studio tab `FOUNDATION`: danh sách Unit, form Unit (CEFR, gói, ảnh, collection liên kết), bảng Lesson (thêm/sửa/xóa), bảng từ vựng của Lesson (thêm có ảnh, xóa), editor công thức ngữ pháp khi Unit có collection.
- Admin Kho từ vựng: thêm ô `image_url`.

**Việc còn lại** (mọi thay đổi giao diện cần người dùng duyệt trước)
1. Web: bỏ `selectedUnitId` khỏi dependency của `loadFoundation` để chọn Unit không gọi lại API và không bật skeleton toàn trang.
2. Web: không dùng `activeUnit.id` làm `collectionId` khi Unit không gắn collection.
3. Web: thể hiện trạng thái khóa cho Lesson PRO nằm trong Unit FREE.
4. Admin: "Xoá từ" trong Lesson nên gỡ `lesson_id` thay vì xóa mềm toàn cục; đọc thông báo lỗi theo `err.error.error.message`; báo lỗi khi bước lưu ngữ pháp thất bại; lưu được ngữ pháp khi tạo Unit mới; xử lý quyền xóa của MODERATOR.

### 3.4. Các bước xác minh để chuyển trạng thái sang Verified
1. `cd memofit-api && npx prisma validate` (đã chạy ngày 2026-11-27: hợp lệ), sau đó `npx prisma migrate status` trên DB thử.
2. Trên DB thử (không dùng DB thật): `MEMOFIT_ALLOW_RESEED=1 ./memofit seed` (script cảnh báo seed xóa các bảng nội dung). Kiểm tra SQL: `SELECT count(*) FROM foundation_units WHERE is_delete='0'` = 5; `SELECT count(*) FROM foundation_lessons WHERE is_delete='0'` = 13; `SELECT count(*) FROM vocabularies WHERE lesson_id IS NOT NULL AND is_delete='0'` = 64.
3. `./memofit run`; lấy token: `curl -s -X POST http://localhost:3000/api/v1/auth/login -H 'Content-Type: application/json' -d '{"email":"learner@memofit.vn","password":"Learner@123456"}'` → `data.accessToken`. Lặp lại với `prolearner@memofit.vn` / `Learner@123456` và `admin@memofit.vn` / `Admin@123456`.
4. `GET /api/v1/toeic/foundation` với learner: Unit 4, 5 `isLocked=true`, mỗi Lesson ≤ 2 từ, `grammar_notes=[]`, `exercises=[]`; với prolearner: `isLocked=false`, đủ từ.
5. `GET /api/v1/toeic/foundation/lessons/<id Lesson 4.1>`: learner → 403 `PRO_REQUIRED`; prolearner → 200.
6. Tái hiện lỗi partial update: admin `PUT /api/v1/toeic/foundation-units/<id Unit 4>` body `{"title":"Unit 4 test"}` rồi `SELECT access_tier, unit_number, order_index FROM foundation_units WHERE id=<id>` — đạt khi giữ nguyên PRO/4/giá trị cũ.
7. Kiểm tra lộ PRO: learner `GET /api/v1/vocabularies?lesson_id=<id Lesson 4.1>` — đạt khi không trả nội dung PRO.
8. Quyền xóa: tạo tạm tài khoản MODERATOR trên DB thử (seed không có) → `DELETE /api/v1/toeic/foundation-units/<id>` → 403; admin → 200; kiểm tra Lesson/từ vựng con.
9. E2E: `cd e2e && npm run test:curriculum` (spec `02-curriculum-learning-loop`) và `npm run test:admin` (spec `08-admin-crm-and-cms`).
10. Build/lint: `cd memofit-web && npm run build && npm run lint`; `cd memofit-admin && npm run build && npm run lint`.
11. Thủ công web (DevTools Network): mở tab Nền tảng rồi chọn Unit khác — đạt khi không phát sinh thêm request `GET /toeic/foundation`.
12. Thủ công admin: tạo Unit → thêm Lesson → thêm từ có `image_url` → kiểm tra hiển thị trên web; sửa Lesson → `order_index` giữ nguyên; xóa từ khỏi Lesson → từ vẫn còn trong collection gốc.
13. Rule gate cho file đã sửa: `python3 .agents/scripts/lint_rules.py --files <changed_files>`.

## 4. Rủi Ro & Điểm Cần Xác Minh

| # | Mức (Cao/TB/Thấp) | Mô tả | Bằng chứng (file:line) |
|---|---|---|---|
| 1 | Cao | Schema cập nhật Unit/Lesson là `.partial()` của schema có `.default()`; Zod 4.4.3 vẫn áp default nên trường không gửi bị ghi đè (Unit: `unit_number=1`, `cefr_level='A2'`, `access_tier='FREE'`, `order_index=0`; Lesson: `lesson_number=1`, `order_index=0`, `access_tier='FREE'`). Gửi `{ title }` sẽ mở khóa Unit PRO. Admin không gửi `order_index` khi sửa nên mỗi lần lưu Unit/Lesson đều reset về 0. Đã xác nhận bằng `safeParse`. | `memofit-api/src/validators/toeic.validators.js:24-30,33,37-45`; `memofit-api/src/services/toeic.service.js:377-383,421-427`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:298-306,392-398` |
| 2 | Cao | Khóa PRO chỉ có ở `/toeic/foundation*`. Endpoint dùng chung không kiểm tra tier: `GET /vocabularies?lesson_id=` (mọi user đăng nhập) trả đủ từ vựng Lesson PRO (id Lesson lộ sẵn trong `GET /toeic/foundation`); `GET /collections/:id` trả `grammar_notes` của collection PRO; `POST /vocabularies/saved` nhận mọi id rồi trả kèm `vocabulary`. | `memofit-api/src/routes/vocabularies.route.js:67`; `memofit-api/src/controllers/vocabularies.controller.js:21-23,553-591`; `memofit-api/src/routes/collections.route.js:26`; `memofit-api/src/controllers/collections.controller.js:61-72` |
| 3 | TB | `exercises` trả cho học viên giữ nguyên `metadata` chứa đáp án (`pairs` đúng của COLLOCATION_MATCHING, `errorTarget`/`correction` của ERROR_CORRECTION). | `memofit-api/src/services/toeic.service.js:115-119,258-259`; `memofit-api/prisma/seed_toeic_4skills.js:298-305,341-345` |
| 4 | TB | Xóa Unit/Lesson chỉ xóa mềm bản ghi cha; Lesson/từ vựng con giữ nguyên. Hộp thoại admin ghi "xóa Unit này cùng các Lesson bên trong" là không đúng. | `memofit-api/src/services/toeic.service.js:388-393,432-437`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:345` |
| 5 | TB | Nút "Xoá từ" trong Lesson gọi `DELETE /vocabularies/:id` → xóa mềm từ trên toàn hệ thống (kể cả collection gốc dùng chung), không phải gỡ khỏi Lesson. | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:476-487`; `memofit-admin/src/app/services/toeic-admin.service.ts:228-230`; `memofit-api/src/controllers/vocabularies.controller.js:260-278` |
| 6 | TB | Cột `collections.skill_category` DEFAULT `'FOUNDATION'` áp cho mọi dòng cũ và `createCollection` cũng mặc định `'FOUNDATION'` → mọi collection công khai thành "topic Nền tảng": `GET /toeic/foundation` trả toàn bộ kèm toàn bộ từ vựng (web không dùng `topics`), dropdown admin liệt kê mọi collection, Daily Mix của Adaptive lấy collection FOUNDATION đầu tiên. | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql:28`; `memofit-api/src/controllers/collections.controller.js:82`; `memofit-api/src/services/toeic.service.js:158-180,267-288`; `memofit-api/src/services/errorAdaptive.service.js:107-111` |
| 7 | TB | Web: `loadFoundation` có dependency `[selectedUnitId]` và được gọi trong `useEffect([loadFoundation])` → mỗi lần chọn Unit gọi lại `GET /toeic/foundation` và hiện skeleton toàn trang; lần mount đầu gọi 2 lần. | `memofit-web/src/features/foundation/FoundationView.tsx:77-97,110-115,208-219` |
| 8 | TB | Nút "Viết với N từ chủ đề" truyền `collectionId: activeUnit.collection_id ?? activeUnit.id` → Unit không gắn collection thì id Unit bị dùng làm id collection để Writing tải từ vựng. | `memofit-web/src/features/foundation/FoundationView.tsx:243-251`; `memofit-web/src/features/writing/WritingView.tsx:113-145` |
| 9 | TB | Admin lưu Unit gọi tiếp `PUT /toeic/foundation/:collectionId` ghi đè `access_tier`, `cefr_level` của collection (có thể dùng chung) bằng giá trị Unit; lỗi bước này bị nuốt (không toast, vẫn tải lại dữ liệu); khi tạo Unit mới, request không gửi `grammar_notes` và không gọi bước cập nhật chủ đề. | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:268-293,309-330`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.html:352` |
| 10 | TB | Seed gán Lesson bằng `updateMany({ where: { word, is_delete: '0' } })` không lọc collection → mọi bản ghi trùng chữ (kể cả collection cá nhân không công khai) bị gắn vào Lesson công khai; từ trong Lesson đến từ nhiều collection khác collection của Unit. | `memofit-api/prisma/seed_foundation_units.js:260-269` |
| 11 | TB | Ảnh Unit/Lesson/từ vựng là SVG placeholder tự sinh (motif chung cho cả Lesson, in chữ in hoa của từ), không phải ảnh minh họa theo nghĩa; admin chỉ nhập đường dẫn dạng text, không có upload. | `memofit-api/prisma/seed_foundation_units.js:19-28,262`; `memofit-admin/src/app/components/vocabulary/vocabulary.html:302-303`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.html:143,205,292` |
| 12 | Thấp | Web không thể hiện khóa cấp Lesson: Lesson PRO trong Unit FREE mở ra chỉ thấy 2 từ preview như danh sách đầy đủ, không có thông báo nâng cấp. Dữ liệu seed hiện không có trường hợp này. | `memofit-web/src/features/foundation/FoundationView.tsx:117-124,403-461,488` |
| 13 | Thấp | "Flashcard" chỉ lật thẻ cục bộ (`flippedMap`): mặt trước hiện sẵn nghĩa, mặt sau là câu ví dụ; không ghi SM-2/tiến độ. Phát âm dùng `speechSynthesis`, không dùng `audio_url`. Lệch tài liệu kiến trúc (ghi "audio", "Flashcard ngữ cảnh"). | `memofit-web/src/features/foundation/FoundationView.tsx:577,621-691`; `memofit-web/src/hooks/useSpeech.ts:45-62`; `docs/architecture/project-tabs-and-features-map.md:19`; `docs/architecture/toeic-4skills-system-architecture.md:42` |
| 14 | Thấp | Lệch tài liệu kiến trúc về quyền: DELETE Unit/Lesson yêu cầu `STAFF_ADMIN` (tài liệu ghi `STAFF_CONTENT`); MODERATOR vẫn thấy nút xóa → 403. Toast lỗi admin đọc `err.error.message` trong khi envelope là `error.error.message` → luôn hiện thông báo chung. | `memofit-api/src/routes/toeic.route.js:41-46,59-64`; `docs/architecture/project-tabs-and-features-map.md:71`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.html:107-111`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:290,339,353` |
| 15 | Thấp | Tài liệu kiến trúc mô tả USER bị chặn 403 với nội dung PRO; thực tế `GET /toeic/foundation` trả 200 kèm dữ liệu preview, chỉ chi tiết Lesson trả 403. | `docs/architecture/toeic-4skills-system-architecture.md:96`; `memofit-api/src/services/toeic.service.js:212-236,319-323` |
| 16 | Thấp | Code chết: kế thừa `access_tier` từ Unit khi tạo Lesson và fallback `order_index` theo `unit_number`/`lesson_number` không bao giờ chạy vì validator đã gán default. | `memofit-api/src/services/toeic.service.js:361,407-408`; `memofit-api/src/validators/toeic.validators.js:28-30,41-42` |
| 17 | Thấp | `PUT /collections/:id` cho phép `access_tier: null` trong khi cột NOT NULL → lỗi validation của Prisma không có `code` → 500 (cần xác minh). | `memofit-api/src/validators/content.validators.js:48`; `memofit-api/src/controllers/collections.controller.js:104-107`; `memofit-api/src/middleware/errorHandler.js:51-57` |
| 18 | Thấp | Type web `FoundationLesson.order_index: number` bắt buộc nhưng `GET /toeic/foundation/lessons/:id` không trả `order_index` (và trả thêm `unit` không có trong type). | `memofit-web/src/services/toeicService.ts:43-56`; `memofit-api/src/services/toeic.service.js:329-348` |
| 19 | Thấp | `updateFoundationTopic` cập nhật mọi collection (không kiểm tra `skill_category`); `updateFoundationLesson` đổi `unit_id` không kiểm tra Unit còn sống; include `unit.collection` không lọc `is_delete`. | `memofit-api/src/services/toeic.service.js:183-195,421,439-457` |
| 20 | Thấp | `GET /toeic/foundation` là GET nhưng có thể ghi DB (reset credit ngày) qua `getUserAccessContext`. | `memofit-api/src/services/subscriptionGuard.service.js:71-81`; `memofit-api/src/services/toeic.service.js:147` |
| 21 | Thấp | `collection_id` của schema từ vựng chuyển sang optional → `POST /vocabularies` cho phép tạo từ không thuộc collection lẫn Lesson (bản ghi mồ côi, ràng buộc `(word, pos, collection_id)` không chặn trùng khi `collection_id` NULL). | `memofit-api/src/validators/content.validators.js:54-56`; `memofit-api/src/controllers/vocabularies.controller.js:149-188`; `memofit-api/prisma/schema.prisma:364` |
| 22 | TB | Cần xác minh trạng thái DB: chưa biết migration đã áp dụng hay chưa. `uploads/vocab/` có đúng 82 SVG và Prisma client trong `node_modules` đã có `foundation_units` → dấu hiệu seed/`prisma generate` từng chạy, không chứng minh DB đúng. Chưa rõ luồng nào cập nhật tiến độ `mastered` cho từ trong Lesson (nút "Lưu từ" không tạo `user_vocabulary_progress`). | `memofit-api/uploads/vocab/`; `memofit-api/src/controllers/vocabularies.controller.js:553-591` |
| 23 | TB | Flashcard chưa đủ trường của BR-FND-01: chế độ Flashcard không hiển thị collocation; nút nghe dùng TTS trình duyệt, không dùng `audio_url` và không ghi rõ là giọng máy; seed không có `audio_url` nào; 40/64 từ gắn Lesson lấy từ `seed_master.js` không có collocation; `example_sentence` là tùy chọn trong validator. Form thêm từ của Studio và Kho từ vựng không có ô audio, collocation. | `memofit-web/src/features/foundation/FoundationView.tsx:577,621-691`; `memofit-web/src/hooks/useSpeech.ts:45-62`; `memofit-api/src/validators/content.validators.js:62-65`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:448-457` |
| 24 | TB | Nộp sai bài "Vận dụng" ở Nền tảng ghi sổ lỗi với `error_category='GRAMMAR'`, `source_type='QUIZ'` cho mọi dạng (kể cả COLLOCATION_MATCHING là lỗi từ vựng) → nhãn lỗi không khớp 3 nhãn "Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu" của BR-ADP-01. | `memofit-api/src/services/toeic.service.js:577-600` |

## 5. Đối Chiếu Đặc Tả Nghiệp Vụ

Nguồn: `docs/architecture/memofit-business-spec.md` (2026-11-27). Đặc tả là nguồn sự thật về nghiệp vụ; cột hiện trạng dựa trên code chưa commit, chưa chạy.

| Mã BR | Yêu cầu (tóm tắt) | Hiện trạng code (Đáp ứng / Một phần / Chưa có / Mâu thuẫn) | Bằng chứng file:line | Việc cần làm để đạt đặc tả |
|---|---|---|---|---|
| BR-FND-01 | Flashcard đủ: từ, từ loại, phiên âm, âm thanh, nghĩa, collocation, ≥ 1 ví dụ công sở | Một phần — DB có đủ cột; chế độ danh sách hiện đủ trừ audio thật; chế độ Flashcard thiếu collocation; âm thanh là TTS trình duyệt; 40/64 từ Lesson thiếu collocation, không từ nào có `audio_url`; ví dụ không bắt buộc và nhiều câu không ở bối cảnh công sở | `memofit-api/prisma/schema.prisma:340-366`; `memofit-web/src/features/foundation/FoundationView.tsx:540-616,621-691`; `memofit-web/src/hooks/useSpeech.ts:45-62`; `memofit-api/src/validators/content.validators.js:62-65` | Bắt buộc collocation và ví dụ cho từ thuộc Lesson; quản lý `audio_url`; Flashcard hiện collocation và phát `audio_url`, chỉ dùng TTS khi thiếu audio và ghi rõ giọng máy (OQ-14); bổ sung dữ liệu 40 từ |
| BR-FND-02 | Tự đánh giá Quên / Khó nhớ / Đã thuộc, lịch 3 → 7 → 14 ngày | Chưa có — Flashcard chỉ lật thẻ cục bộ; `masteredCount` đọc `user_vocabulary_progress.status` do luồng SM-2 khác ghi | `memofit-web/src/features/foundation/FoundationView.tsx:621-691`; `memofit-api/src/services/toeic.service.js:218-220`; `memofit-api/src/controllers/user_vocabulary_progress.controller.js:102-107` | Do FEAT-TOEIC-014 phụ trách (OQ-02); 004 không lập kế hoạch trùng |
| BR-FND-03 | Chủ điểm ngữ pháp cốt lõi hay bị bẫy | Một phần — `grammar_notes` JSON gắn theo collection, mỗi chủ đề seed 2 công thức; không có kho chủ điểm riêng | `memofit-api/prisma/schema.prisma:292`; `memofit-web/src/features/foundation/FoundationView.tsx:697-734` | Do FEAT-TOEIC-013 phụ trách |
| BR-FND-04 | Công thức, ví dụ đúng/sai, bài kiểm tra nhanh 3–5 câu cho mỗi chủ điểm | Một phần — có công thức và `examples: string[]` (không phân đúng/sai); không có bài kiểm tra theo chủ điểm; tab "Vận dụng" lấy câu theo collection (chủ đề Office có 3 câu) | `memofit-api/src/validators/toeic.validators.js:47-58`; `memofit-api/src/services/toeic.service.js:258-259` | Do FEAT-TOEIC-013 phụ trách |
| BR-FND-05 | Ghi nhận từ/cấu trúc đã học ở Nền tảng để ưu tiên vào bài 4 kỹ năng | Một phần — không có bản ghi "đã học xong" ở Nền tảng; `/toeic/practice` chỉ lọc theo skill/part/collection, không ưu tiên; Adaptive dùng từ yếu theo tiến độ SRS; liên kết duy nhất là nút "Viết với N từ chủ đề" do học viên bấm | `memofit-api/src/services/toeic.service.js:459-486,979-982`; `memofit-api/src/services/errorAdaptive.service.js:198-206`; `memofit-web/src/features/foundation/FoundationView.tsx:197-205,243-251` | Lưu danh sách từ/cấu trúc đã học (nguồn: mức "Đã thuộc" của 014, bài kiểm tra đạt của 013); `/toeic/practice`, Daily Mix, Adaptive xếp ưu tiên câu có `vocabulary_id`/`vocabulary_tags`/`grammar_point` thuộc danh sách đó |
| BR-ADM-01 | Chủ đề: thêm, sửa, ẩn/hiện, sắp xếp thứ tự | Một phần — có thêm/sửa Unit, Lesson; không có cột ẩn/hiện (chỉ xóa mềm); thứ tự theo `unit_number` rồi `order_index`, nhưng sửa từ admin luôn đặt lại `order_index=0`; không có thao tác sắp xếp | `memofit-api/src/routes/toeic.route.js:29-58`; `memofit-api/prisma/schema.prisma:305-338`; `memofit-api/src/services/toeic.service.js:198,208`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:298-306,392-398` | Thêm cờ ẩn/hiện cho Unit/Lesson, API học viên lọc theo cờ; sửa lỗi default (rủi ro 1); thao tác sắp xếp ở admin |
| BR-ADM-02 | Kho từ vựng: nhập tay, nhập hàng loạt từ file, audio, phiên âm, ví dụ; kho cấu trúc ngữ pháp | Một phần — nhập tay có; nhập file có nhưng mẫu chỉ gồm từ, loại từ, IPA, nghĩa, ví dụ (không `lesson_id`, ảnh, audio, collocation); không có ô audio ở admin, API upload chỉ nhận ảnh; ngữ pháp chỉ sửa trong Studio khi Unit có collection | `memofit-api/src/routes/vocabularies.route.js:60-62`; `memofit-api/src/controllers/vocabularies.controller.js:382-388`; `memofit-api/src/middleware/upload.middleware.js:21-26`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.html:352` | Mở rộng mẫu nhập file; upload và quản lý audio; ô audio/collocation ở admin; kho ngữ pháp riêng phối hợp FEAT-TOEIC-013 |
| BR-PAY-01 | Kiểm soát Free/Pro thống nhất tại API | Mâu thuẫn — `/toeic/foundation*` có khóa ở API nhưng `/vocabularies` (`?lesson_id`, `/:id`, `/collection/:id`, `/detail/collection/:id`) và `GET /collections/:id` trả nội dung PRO cho mọi tài khoản đăng nhập; validator cập nhật có thể hạ Unit PRO về FREE | `memofit-api/src/services/toeic.service.js:213-235,319-323`; `memofit-api/src/routes/vocabularies.route.js:56,64,67,71`; `memofit-api/src/controllers/collections.controller.js:61-72`; `memofit-api/src/validators/toeic.validators.js:33,45` | Áp `assertTierAccess`/che dữ liệu theo tier của Lesson/Unit/collection ở mọi endpoint đọc từ vựng và collection; sửa schema cập nhật |
| BR-PAY-02 | Free: chủ đề nhập môn 0–450; Pro: toàn bộ tới 800+ | Một phần — có cờ `access_tier` ở Unit/Lesson/collection và được áp ở API Nền tảng; seed Unit 1–3 FREE (A2, A2, A1), Unit 4–5 PRO (B1, B2); không có nhãn dải điểm TOEIC, không có quy tắc gắn FREE với 0–450 | `memofit-api/prisma/seed_foundation_units.js:32-189`; `memofit-api/prisma/schema.prisma:305-321` | Gắn nhãn dải điểm cho Unit (theo quyết định OQ-05); quy ước và kiểm tra FREE chỉ cho dải nhập môn |
| BR-ADP-01 | Đánh "Quên" ở Nền tảng phải vào sổ lỗi, gắn nhãn Từ vựng yếu / Ngữ pháp yếu / Part yếu | Chưa có — Nền tảng không có nút "Quên"; chỉ bài "Vận dụng" làm sai mới ghi `user_error_logs`, nhãn luôn là `GRAMMAR` | `memofit-api/src/services/toeic.service.js:577-600`; `memofit-api/src/services/errorAdaptive.service.js:4-60` | Khi FEAT-TOEIC-014 thêm mức "Quên", gọi `errorAdaptive.logUserError` với `vocabulary_id` và nhãn Từ vựng yếu; chuẩn hóa `error_category` theo 3 nhãn |

Tổng hợp: Đáp ứng 0 · Một phần 7 · Chưa có 2 · Mâu thuẫn 1 (10 BR).

### Việc cần làm theo đặc tả
1. **API** — Chặn rò rỉ PRO ở `/vocabularies` (`?lesson_id`, `/:id`, `/collection/:id`, `/detail/collection/:id`, `/saved`) và `GET /collections/:id` (BR-PAY-01).
2. **API** — Tách schema cập nhật Unit/Lesson không có default để không hạ PRO về FREE và không đặt lại thứ tự (BR-PAY-01, BR-PAY-02, BR-ADM-01).
3. **DB / API / Admin** — Cờ ẩn/hiện và thao tác sắp xếp cho Unit/Lesson; API học viên chỉ trả mục đang hiện (BR-ADM-01).
4. **DB / Admin / Web** — Đủ trường flashcard: quản lý `audio_url` (upload audio), bắt buộc collocation và ≥ 1 ví dụ công sở cho từ thuộc Lesson; Flashcard hiện collocation, phát `audio_url`, TTS chỉ làm dự phòng và ghi rõ giọng máy (BR-FND-01, OQ-14); bổ sung dữ liệu cho 40 từ thiếu collocation.
5. **API / Admin** — Mẫu nhập file có `lesson_id`, ảnh, audio, collocation; kho ngữ pháp riêng dùng chung với FEAT-TOEIC-013 (BR-ADM-02).
6. **DB / Admin** — Nhãn dải điểm TOEIC cho Unit và quy ước FREE = dải nhập môn 0–450 sau khi chốt OQ-05 (BR-PAY-02).
7. **API** — Ghi nhận từ/cấu trúc đã học và ưu tiên trong `/toeic/practice`, Daily Mix, Adaptive; phụ thuộc kết quả của 013/014 (BR-FND-05).
8. **API** — Sự kiện "Quên" ghi sổ lỗi nhãn Từ vựng yếu (phối hợp FEAT-TOEIC-014); sửa `error_category` của bài "Vận dụng" theo dạng câu (BR-ADP-01).
9. **Không lập kế hoạch ở đây** — BR-FND-02 do FEAT-TOEIC-014 phụ trách; BR-FND-03, BR-FND-04 do FEAT-TOEIC-013 phụ trách.

## 6. Ràng Buộc Kỹ Thuật
- Zero-Comment Policy trong code; camelCase / PascalCase / kebab-case cho API.
- Không tự thêm layout, component, modal, helperText ngoài yêu cầu.
- Triển khai/sửa qua `/execute FEAT-TOEIC-004` hoặc `/fix-bug`.

---
id: features-toeic-feat-toeic-010-template-bank-3-lop-va-sinh-de-dong-dang-toeic-studio-admin-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-010", "toeic", "template", "bank", "lop", "sinh", "dong", "dang", "toeic", "studio", "admin"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-010 - Template Bank 3 lớp và sinh đề đồng dạng (TOEIC Studio Admin)

- **Mã tính năng**: FEAT-TOEIC-010
- **Mục tiêu tính năng**: Quy trình 3 lớp kiểm soát chất lượng câu hỏi TOEIC: Lớp 1 — admin tạo câu hỏi mẫu chuẩn (`questions.is_reference=true`) tại TOEIC Studio hoặc gắn cờ ở Ngân hàng câu hỏi; Lớp 2 — Gemini sinh bản nháp đồng dạng (`template_id`, `is_ai_generated=true`, `is_approved=false`) tại AI Question Generator; Lớp 3 — admin duyệt ở Ngân hàng câu hỏi trước khi học viên nhận câu qua `/toeic/practice`. Admin nhân bản đề nhanh mà vẫn giữ khâu kiểm duyệt; học viên chỉ thấy câu đã duyệt. Tài liệu kèm tổng quan component TOEIC Studio (4 tab) và thay đổi điều hướng admin.
- **Trạng thái**: Unverified (code đã viết, chưa commit, chưa chạy kiểm chứng)
- **Phạm vi phụ trách**: Full-stack — `memofit-api` (enum `question_mode`, cột mới của `questions`, API `/toeic/templates*`, mở rộng `/questions`, `ai.service.generateIsomorphicQuestions`, seed) và `memofit-admin` (TOEIC Studio, AI Question Generator, Ngân hàng câu hỏi, route/sidebar/guard)
- **Kế hoạch tổng**: FEAT-TOEIC-001 (xác minh và chốt bản tái cấu trúc)
- **Thay thế tài liệu cũ**: Không

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-03, BR-ADM-04, BR-ADM-05, BR-ADM-06, BR-ADM-07, BR-ADM-08, BR-ADM-09, BR-LIM-02, BR-PAY-01
> - Chênh lệch với đặc tả: (1) nhãn câu gốc thiếu Độ khó theo dải 450 / 650 / 800+ (đang dùng CEFR) và thiếu Dạng bẫy; bước 1 chỉ chọn được 1 câu gốc, không chọn Part/độ khó/danh sách từ cụ thể (BR-ADM-04, BR-ADM-06); (2) không có màn duyệt cạnh đề gốc, không kiểm tra đáp án đúng duy nhất, không có thao tác Từ chối kèm lý do — nút hiện có chỉ "Hoãn" đưa câu về chờ duyệt (BR-ADM-08, BR-ADM-09); (3) chế độ "Sinh theo Bộ từ vựng" sinh câu không dùng đề gốc làm khuôn, trái BR-LIM-02; cột `questions.is_approved` mặc định `true`, trái nguyên tắc "câu AI sinh luôn là Draft" ở mức DB (BR-ADM-07).
> - Sai lệch với code: rủi ro Cao số 1 — bản nháp không mang `metadata`/`transcript`/ảnh/audio của câu gốc nên các dạng ghép cặp, sắp xếp câu, nghe không hiển thị/chấm đúng (`memofit-api/src/services/toeic.service.js:938-962`, `memofit-api/src/services/ai.service.js:164-193`).
> - Điểm chờ chốt: OQ-05, OQ-18; đề xuất bổ sung: đơn vị sinh/duyệt cho Part 3/4/6/7 (nhóm câu dùng chung đoạn/audio hay từng câu); "chọn độ khó" có được khác độ khó câu gốc không; danh mục "dạng bẫy đáp án"; "Từ chối" giữ bản ghi kèm lý do hay xóa; cách dùng "nhiều câu gốc" (trộn hay sinh theo từng câu).

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: [ Model: Gemini Pro ] | [ Thinking: Medium ]
- **Lý do**: 24 mục trong bảng file (API + admin); có gọi Gemini nên kết quả phụ thuộc định dạng đầu ra; migration thêm 14 giá trị enum; không đụng thanh toán, quyền API đã có `requireRole`; rủi ro chính là toàn vẹn dữ liệu bản nháp (thiếu `metadata`/`transcript`, sai `passage_id`) và lưu từng phần.
- **Hành động đề xuất cho bạn**: chuyển sang Gemini Pro + Thinking Medium trước khi gõ `/execute FEAT-TOEIC-010`.

---

## 1. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · Schema | `memofit-api/prisma/schema.prisma` | Modified | Enum `question_mode` thêm 14 giá trị (dòng 10-31); `questions` thêm `collection_id`, `skill`, `toeic_part`, `cefr_level`, `grammar_point`, `vocabulary_tags`, `audio_url`, `image_url`, `transcript`, `metadata`, `is_reference`, `template_id`, `access_tier`; quan hệ tự tham chiếu `QuestionTemplates` (`template` / `variants`); 2 index (dòng 391-432) |
| API · Migration | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql` | Created | `ALTER TYPE question_mode ADD VALUE` ×14 (dòng 9-22); cột mới của `questions` (dòng 40-52); index (dòng 140-143); FK `questions_template_id_fkey` ON DELETE SET NULL (dòng 149). Phần còn lại của file thuộc tính năng khác |
| API · Route | `memofit-api/src/routes/toeic.route.js` | Created | `GET /templates`, `POST /templates/:id/generate-isomorphic`, cả hai `requireRole(STAFF_CONTENT)` (dòng 120-126) |
| API · Controller | `memofit-api/src/controllers/toeic.controller.js` | Created | `listReferenceTemplates`, `generateIsomorphicDrafts` (dòng 217-236) |
| API · Service | `memofit-api/src/services/toeic.service.js` | Created | `listReferenceTemplates` (dòng 879-895), `generateIsomorphicDrafts` (dòng 897-967); bộ lọc `is_approved=true` cho học viên ở `listPracticeExercises` (dòng 461-464) và `submitPracticeExercise` (dòng 497-503) |
| API · Validator | `memofit-api/src/validators/toeic.validators.js` | Created | `generateIsomorphicSchema` (dòng 92-97), `idParamSchema`, `listPracticeQuerySchema` (`includeUnapproved`, `onlyReference`) |
| API · AI | `memofit-api/src/services/ai.service.js` | Modified | `generateIsomorphicQuestions` (dòng 151-220): prompt few-shot, chuẩn hóa output, lỗi → `503 AI_UNAVAILABLE`; model mặc định `gemini-2.5-flash` (dòng 5) |
| API · Questions | `memofit-api/src/controllers/questions.controller.js` | Modified | `getQuestions` lọc `skill`, `toeic_part`, `is_reference`, `access_tier`, `cefr_level` + include `collection`; `createQuestion`/`updateQuestion` nhận trường TOEIC; `is_reference`, `is_approved` chỉ nhận từ staff |
| API · Validator | `memofit-api/src/validators/content.validators.js` | Modified | `QUESTION_MODES` 20 giá trị (dòng 119-141); `createQuestionSchema` (dòng 142-183), `updateQuestionSchema` (dòng 186-212) thêm trường TOEIC |
| API · Seed | `memofit-api/prisma/seed_toeic_4skills.js` | Created | 11 câu mẫu chuẩn (`is_reference`, `is_approved`), 1 bản nháp AI (`is_approved=false`, không `template_id`), 2 passage Part 6/7 (dòng 265-535) |
| API · Seed | `memofit-api/prisma/seed_master.js` | Modified | Gọi `seedToeicFourSkills` ở cuối `main()` |
| API · Asset | `memofit-api/uploads/toeic/` | Created | 3 SVG; `office-meeting.svg` là ảnh của template Listening Part 1 (seed dòng 358), 2 file còn lại dùng cho đề Writing/Speaking hoặc chưa được tham chiếu |
| API · Swagger | `memofit-api/src/docs/toeic.js` | Created | Mô tả `/toeic/templates` và `/toeic/templates/{id}/generate-isomorphic` (dòng 281-318) |
| Admin · Studio | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts` | Created | Component 4 tab (`FOUNDATION`, `TEMPLATES`, `SPEAKING`, `WRITING`); tab `TEMPLATES`: `createReferenceTemplate` (dòng 489-543) |
| Admin · Studio | `memofit-admin/src/app/components/toeic-studio/toeic-studio.html` | Created | Header, 4 thẻ thống kê, thanh tab, form "Tạo Template chuẩn Lớp 1" và bảng template (dòng 401-536) |
| Admin · Service | `memofit-admin/src/app/services/toeic-admin.service.ts` | Created | `getReferenceTemplates`, `generateIsomorphicDrafts` (dòng 232-252) |
| Admin · Service | `memofit-admin/src/app/services/ai.service.ts` | Modified | `QuestionItem` thêm trường TOEIC, `collection`, `_count.variants` (dòng 22-62); `createQuestion`, `updateQuestion` (dòng 97-103) |
| Admin · AI Studio | `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts` | Modified | Chế độ `ISOMORPHIC` (Lớp 1 → 2) và `VOCABULARY`; lưu bản nháp bằng `POST /questions` (dòng 252-294) |
| Admin · AI Studio | `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.html` | Modified | Tab chế độ, form chọn template/collection/số lượng, danh sách bản nháp xem trước |
| Admin · Question bank | `memofit-admin/src/app/components/question-bank/question-bank.ts` | Modified | Tab `REFERENCE`, lọc skill/gói/CEFR, gắn/gỡ `is_reference`, đổi gói, duyệt (dòng 58-178) |
| Admin · Question bank | `memofit-admin/src/app/components/question-bank/question-bank.html` | Modified | Tab "Template Chuẩn", hàng lọc, cột "Lớp & Gói", nút bookmark |
| Admin · Routing | `memofit-admin/src/app/app.routes.ts` | Modified | Route `dashboard/toeic-studio` (dòng 45) |
| Admin · Sidebar | `memofit-admin/src/app/components/sidebar/sidebar.ts` | Modified | Mục "TOEIC 4 Kỹ Năng" (dòng 120); nhóm "NỘI DUNG HỌC" đổi tên thành "NỘI DUNG TOEIC & CEFR" (dòng 118); 2 mục cũ đổi tên "(Legacy)" và chuyển xuống cuối nhóm (dòng 124-125) |
| Admin · Guard | `memofit-admin/src/app/guards/role-routes.ts` | Modified | Thêm `/dashboard/toeic-studio` cho ADMIN, SUPER_ADMIN, MODERATOR (dòng 7, 23, 39) |

Ghi chú phạm vi:
- `memofit-api/src/routes/questions.route.js` và `memofit-api/src/services/question.service.js` không có thay đổi trong working tree; `requireRole(STAFF_CONTENT)` cho các route quản trị và `PUT /:id/moderate` đã có từ commit `2adc63c`.
- Tab `FOUNDATION` của TOEIC Studio được mô tả chi tiết ở FEAT-TOEIC-004; tab `SPEAKING` thuộc FEAT-TOEIC-007; tab `WRITING` thuộc FEAT-TOEIC-008.
- `sidebar.css` và phần logo/footer trong diff của `sidebar.ts` thuộc đợt đổi giao diện admin, không thuộc tính năng này nên không đưa vào bảng.

## 2. Chi Tiết API

Mount ở `/api/v1` và `/api`; router `toeic` và `questions` gắn `auth` toàn cục. Envelope như các tài liệu TOEIC khác (`{ success, data, message?, meta?, timestamp }` / `{ success: false, error: { code, message, details? }, timestamp }`). Không endpoint nào ở đây trừ AI credit.

### 2.1. `GET /toeic/templates`
- **Quyền**: `requireRole(STAFF_CONTENT)` (SUPER_ADMIN, ADMIN, MODERATOR); học viên → 403 `FORBIDDEN`.
- **Request**: query `skill?`, `part?` (không có validator, chuỗi tự do).
- **Response 200**: `data` = mảng bản ghi `questions` đầy đủ cột (kể cả `correct_answer`) + `collection: { id, title }` + `_count: { variants }`; lọc `is_delete='0'`, `is_reference=true` (không lọc `is_approved`); sắp `skill, toeic_part, id`; không phân trang, không `message`.

### 2.2. `POST /toeic/templates/:id/generate-isomorphic`
- **Quyền**: `STAFF_CONTENT`.
- **Request**: `params.id` nguyên dương; body (`generateIsomorphicSchema`): `count` 1..10 (mặc định 3), `collectionId?` nguyên dương, `vocabularyIds?` mảng số nguyên dương, `autoSaveDraft` boolean (mặc định `true`). Body phải là object JSON — gửi request không body sẽ bị 400 vì Express 5/body-parser 2 để `req.body` là `undefined` (cần xác minh); Swagger lại ghi `requestBody.required: false`.
- **Xử lý**: tìm câu hỏi theo id chỉ với `is_delete='0'` (không kiểm tra `is_reference`/`is_approved`) → 404 nếu không có; lấy từ vựng theo `vocabularyIds`, hoặc tối đa 8 từ của `collectionId`/`template.collection_id`; gọi `aiService.generateIsomorphicQuestions`.
- **Response**:
  - 201 `message = 'Đã sinh N câu hỏi đồng dạng chờ Admin kiểm duyệt'`.
  - `autoSaveDraft=true`: `data` = N bản ghi `questions` vừa tạo.
  - `autoSaveDraft=false`: `data` = N item chưa lưu `{ question_text, options, correct_answer, wrong_answers, explanation, grammar_point, vocabulary_tags }` (không có `id`), vẫn trả 201 và cùng message.
- **Lỗi**: 400 `VALIDATION_ERROR` (validation, hoặc `'AI không sinh được câu hỏi đồng dạng hợp lệ'` khi không còn item hợp lệ); 404 `NOT_FOUND`; 503 `AI_UNAVAILABLE` khi thiếu `GEMINI_API_KEY`, Gemini lỗi hoặc JSON trả về không parse được — không có dữ liệu giả thay thế.
- **Tác dụng phụ** (chỉ khi `autoSaveDraft=true`): INSERT N dòng `questions` bằng `Promise.all` (không transaction) với `is_reference=false`, `template_id=<id>`, `is_ai_generated=true`, `is_approved=false`; sao chép `passage_id`, `skill`, `toeic_part`, `cefr_level`, `access_tier`, `question_type` từ câu nguồn; `collection_id` = `collectionId` hoặc của câu nguồn; không sao chép `metadata`, `transcript`, `audio_url`, `image_url`.

### 2.3. API dùng lại (đã sửa trong đợt này)
- `POST /questions` (`STAFF_CONTENT`): Lớp 1 từ TOEIC Studio (`is_reference=true`, `is_approved=true`) và lưu bản nháp Lớp 2 từ AI Question Generator (`template_id`, `is_ai_generated=true`, `is_approved=false`). Controller chỉ nhận `is_reference`, `is_approved` khi user là staff. `superRefine`: `MULTIPLE_CHOICE` cần 2-6 `options` chứa `correct_answer`. Response 201 bản ghi vừa tạo.
- `GET /questions` (`STAFF_CONTENT`): query `is_approved`, `is_ai_generated`, `is_reference`, `stage_id`, `skill`, `toeic_part`, `access_tier`, `cefr_level`, `page`, `limit` (≤ 100); response có `meta` phân trang, include `vocabularies`, `stage`, `collection { id, title }`.
- `PUT /questions/:id` (`STAFF_CONTENT`): gắn/gỡ `is_reference`, đổi `access_tier` (Ngân hàng câu hỏi); kiểm tra trắc nghiệm trên giá trị gộp; validator nhận `template_id` nhưng controller bỏ qua.
- `PUT /questions/:id/moderate` (`STAFF_CONTENT`): Lớp 3 — body `is_approved?`, `question_text?`, `correct_answer?`, `wrong_answers?`; không sửa được `options`.
- `GET /toeic/practice` (`auth`): nơi học viên nhận câu đã duyệt — luôn lọc `is_approved=true`, `includeUnapproved=true` chỉ có hiệu lực với staff; `onlyReference=true` lọc câu mẫu.

## 3. Phương Án & Từng Bước Thực Hiện

### 3.1. Tầng Dữ Liệu (as-built + việc còn lại)
**As-built**
- Enum `question_mode` 20 giá trị (6 cũ + 14 mới: `COLLOCATION_MATCHING`, `SENTENCE_INSERTION`, `PARAPHRASE`, `SENTENCE_BUILDING`, `ERROR_CORRECTION`, `LISTEN_SELECT`, `DICTATION`, `GAP_FILL_AUDIO`, `SPEAK_READ_ALOUD`, `SPEAK_DESCRIBE_PICTURE`, `SPEAK_RESPOND_PROMPT`, `WRITE_PICTURE_SENTENCE`, `WRITE_EMAIL_RESPONSE`, `WRITE_OPINION_ESSAY`).
- `questions.is_reference` (NOT NULL DEFAULT false), `template_id` (FK tự tham chiếu ON DELETE SET NULL), `access_tier` (NOT NULL DEFAULT 'FREE'), index `(skill, toeic_part, is_approved, is_delete)` và `(is_reference, is_delete)`. Cột `is_approved` (có từ trước) vẫn DEFAULT `true`.
- Seed: 11 câu mẫu chuẩn phủ Foundation (3), Listening Part 1-4 (4), Reading Part 5-7 (4), trong đó 2 câu PRO; 1 bản nháp AI Part 5 không gắn `template_id`.

**Việc còn lại**
1. Áp dụng migration trên DB thử; xác nhận phiên bản PostgreSQL chạy được 14 lệnh `ADD VALUE` trong một migration.
2. Quyết định cách lưu `metadata`/`transcript`/`audio_url`/`image_url` cho bản nháp của các dạng cần dữ liệu này.
3. Cân nhắc đổi DEFAULT `questions.is_approved` sang `false` (an toàn mặc định cho nội dung AI).
4. Gắn `template_id` cho bản nháp seed để dữ liệu mẫu thể hiện đúng quan hệ Lớp 1 → Lớp 2.

### 3.2. Tầng Logic Nghiệp Vụ (as-built + việc còn lại)
**As-built**
- `listReferenceTemplates`: lọc `is_reference=true`, include `collection`, `_count.variants`.
- `generateIsomorphicDrafts`: chọn từ vựng, gọi Gemini, lưu nháp tùy `autoSaveDraft`.
- `generateIsomorphicQuestions`: prompt gồm skill, part, question_type, grammar_point, câu/lựa chọn/đáp án/giải thích mẫu và danh sách từ; chuẩn hóa `options`, `wrong_answers = options − correct_answer`; loại item thiếu `question_text` hoặc `correct_answer`; mọi lỗi → 503.
- Học viên chỉ nhận câu `is_approved=true` ở `/toeic/practice`, `/toeic/foundation`, submit và Adaptive.

**Việc còn lại**
1. Kiểm tra câu nguồn có `is_reference=true` (và đã duyệt) trước khi sinh.
2. Với dạng cần `metadata`/`transcript`/passage: đưa dữ liệu vào prompt và yêu cầu Gemini sinh tương ứng, hoặc chặn sinh cho các dạng đó.
3. Part 6/7: gửi nội dung passage vào prompt hoặc không gắn `passage_id` của câu nguồn.
4. `autoSaveDraft=false`: trả status/message phản ánh "chưa lưu".
5. Bọc INSERT bản nháp trong transaction; thống nhất một đường lưu bản nháp (server hoặc client).
6. `POST /questions/multiple` hiện bỏ các trường TOEIC — bổ sung nếu còn dùng.

### 3.3. Tầng Giao Diện (as-built + việc còn lại)
**As-built**
- TOEIC Studio (`/dashboard/toeic-studio`): header "Quản Trị TOEIC 4 Kỹ Năng & Nền Tảng" + nút "Làm mới dữ liệu"; 4 thẻ thống kê; 4 tab. Tab `TEMPLATES`: form Lớp 1 (kỹ năng, Part, dạng bài, CEFR, gói, collection, điểm ngữ pháp, câu hỏi, lựa chọn mỗi dòng một phương án, đáp án, giải thích) + bảng template (id, câu, skill/part/gói, đáp án, số biến thể AI). Tab `SPEAKING`/`WRITING`: CRUD đề nói/viết (xem FEAT-TOEIC-007/008).
- AI Question Generator: mặc định chế độ "Sinh đồng dạng từ Template Chuẩn"; chọn template, collection ghép ngữ cảnh, số biến thể 1-10 → xem trước, bỏ bớt → "Lưu tất cả vào Ngân hàng chờ duyệt".
- Ngân hàng câu hỏi: 5 tab (Chờ phê duyệt, Đã phê duyệt, Tạo bởi AI, Template Chuẩn, Tất cả), lọc skill/gói/CEFR, badge "Template Chuẩn" hoặc "AI · từ #id", nút đổi gói, nút bookmark gắn/gỡ template, duyệt/bỏ duyệt, "Duyệt tất cả câu chờ".
- Điều hướng: route mới, mục sidebar "TOEIC 4 Kỹ Năng", 2 mục cũ đổi tên "Khung CEFR (Legacy)", "Ải & Bài Đọc (Legacy)"; `role-routes.ts` cho phép cả 3 vai trò staff.

**Việc còn lại** (mọi thay đổi giao diện cần người dùng duyệt trước)
1. Form Template Lớp 1 không có ô `transcript`, `image_url`, `metadata` dù TS có signal và gửi lên → cần quyết định bổ sung hay giới hạn dạng bài.
2. `selectedTemplate` (computed) không cập nhật khi đổi template.
3. Lưu bản nháp: tránh lưu từng phần và bấm lặp tạo trùng.
4. Đọc thông báo lỗi theo `err.error.error.message` ở TOEIC Studio và `saveIsomorphicDrafts`.
5. "Duyệt tất cả câu chờ" nên có xác nhận/giới hạn.

### 3.4. Các bước xác minh để chuyển trạng thái sang Verified
1. `cd memofit-api && npx prisma validate` (đã chạy ngày 2026-11-27: hợp lệ) → `npx prisma migrate status`; trên DB thử `npx prisma migrate deploy`, rồi `SELECT unnest(enum_range(NULL::question_mode));` → 20 giá trị.
2. Seed trên DB thử: `MEMOFIT_ALLOW_RESEED=1 ./memofit seed`; kiểm tra `SELECT count(*) FROM questions WHERE is_reference AND is_delete='0'` = 11 và `SELECT count(*) FROM questions WHERE is_ai_generated AND is_approved = false AND is_delete='0'` ≥ 1.
3. `./memofit run`; lấy token học viên `learner@memofit.vn` / `Learner@123456` và admin `admin@memofit.vn` / `Admin@123456` qua `POST /api/v1/auth/login` (`data.accessToken`).
4. Học viên: `GET /api/v1/toeic/templates` và `POST /api/v1/toeic/templates/1/generate-isomorphic` → 403 `FORBIDDEN`.
5. Admin: `GET /api/v1/toeic/templates` → 200, 11 item có `_count.variants`; `GET /api/v1/toeic/templates?skill=READING&part=PART_5` → chỉ câu READING Part 5.
6. Tắt `GEMINI_API_KEY`, gọi `POST /api/v1/toeic/templates/<id>/generate-isomorphic` body `{"count":2}` → 503 `AI_UNAVAILABLE`, số dòng `questions` không đổi.
7. Bật `GEMINI_API_KEY`: body `{"count":2,"autoSaveDraft":true}` → 201; SQL `SELECT id, is_approved, is_ai_generated, is_reference, template_id FROM questions WHERE template_id=<id>` → `false, true, false, <id>`. Body `{"count":2,"autoSaveDraft":false}` → 201, `data` không có `id`, DB không thêm dòng.
8. Học viên: `GET /api/v1/toeic/practice?skill=READING&part=PART_5` và thêm `&includeUnapproved=true` → không chứa id bản nháp; `POST /api/v1/toeic/practice/<draftId>/submit` body `{"answer":"x"}` → 404.
9. Admin UI: AI Question Gen → chọn template Part 5 → sinh → lưu → Ngân hàng câu hỏi tab "Chờ phê duyệt" thấy badge "AI · từ #id" → Duyệt → học viên thấy câu ở `GET /toeic/practice`.
10. Thử template dạng đặc biệt (COLLOCATION_MATCHING, LISTEN_SELECT Part 1, SENTENCE_INSERTION Part 6) → kiểm tra bản nháp có `metadata`/`transcript`/passage phù hợp (theo code hiện tại sẽ thiếu).
11. Tạo tạm tài khoản MODERATOR trên DB thử (seed không có) → vào `/dashboard/toeic-studio`, `/dashboard/question-bank`, `/dashboard/ai-studio/question-generator`; gọi `GET /api/v1/toeic/templates` → 200.
12. E2E: `cd e2e && npm run test:admin` (spec `08-admin-crm-and-cms`: TOEIC Studio, tab Template Chuẩn Lớp 1, AI Question Gen, tab "Template Chuẩn" của Ngân hàng). Build/lint: `cd memofit-admin && npm run build && npm run lint`.
13. Rule gate cho file đã sửa: `python3 .agents/scripts/lint_rules.py --files <changed_files>`.

## 4. Rủi Ro & Điểm Cần Xác Minh

| # | Mức (Cao/TB/Thấp) | Mô tả | Bằng chứng (file:line) |
|---|---|---|---|
| 1 | Cao | Bản nháp Lớp 2 chỉ có `question_text`, `options`, `correct_answer`, `explanation`: prompt không gửi `metadata`/`transcript`/passage của câu nguồn và cả 2 đường lưu đều không sao chép `metadata`, `transcript`, `audio_url`, `image_url`. Template COLLOCATION_MATCHING, SENTENCE_BUILDING, GAP_FILL_AUDIO, DICTATION, LISTEN_SELECT Part 1 sinh ra câu thiếu dữ liệu hiển thị/chấm (VD COLLOCATION_MATCHING không có `metadata.pairs` → nộp bài luôn sai). Ngân hàng câu hỏi không hiển thị `metadata` nên người duyệt khó phát hiện. | `memofit-api/src/services/ai.service.js:151-213`; `memofit-api/src/services/toeic.service.js:938-962,521-533`; `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts:259-279` |
| 2 | TB | Part 6/7: bản nháp được gắn `passage_id` của câu nguồn trong khi prompt yêu cầu "completely new workplace scenarios" và không chứa nội dung passage → câu hỏi không khớp đoạn văn. | `memofit-api/src/services/toeic.service.js:943`; `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts:262`; `memofit-api/src/services/ai.service.js:164-193` |
| 3 | TB | `generate-isomorphic` không kiểm tra câu nguồn có `is_reference=true`/đã duyệt: mọi câu hỏi chưa xóa (kể cả bản nháp) đều dùng làm "mẫu" được. | `memofit-api/src/services/toeic.service.js:899-904` |
| 4 | TB | Admin lưu bản nháp bằng `forkJoin` N lệnh `POST /questions` song song: một request lỗi (VD trắc nghiệm có `correct_answer` không nằm trong `options` → 400 bởi `superRefine`) làm cả cụm báo lỗi trong khi request khác có thể đã ghi; danh sách xem trước không bị xóa nên bấm lại tạo trùng. | `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts:252-293`; `memofit-api/src/validators/content.validators.js:168-183` |
| 5 | TB | Hai đường lưu bản nháp song song: server (`autoSaveDraft` mặc định `true`) và admin (`autoSaveDraft:false` rồi `POST /questions`). Với `autoSaveDraft=false` API vẫn trả 201 + "Đã sinh N câu hỏi đồng dạng chờ Admin kiểm duyệt" dù không ghi gì; INSERT phía server dùng `Promise.all` không transaction. | `memofit-api/src/validators/toeic.validators.js:96`; `memofit-api/src/services/toeic.service.js:934-964`; `memofit-api/src/controllers/toeic.controller.js:229-232`; `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts:166` |
| 6 | TB | Form "Tạo Template chuẩn Lớp 1" không có ô `transcript`, `image_url`, `metadata` (TS có signal `tplTranscript`, `tplImageUrl` và gửi lên nhưng HTML không bind); danh sách dạng bài không có `SPEAK_*`/`WRITE_*` dù chọn được skill SPEAKING/WRITING → template Listening/Collocation/Sentence building tạo từ Studio thiếu dữ liệu. | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:79-80,113-124,518-519`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.html:402-488` |
| 7 | TB | `questions.is_approved` DEFAULT `true` (có từ trước): an toàn hiện tại phụ thuộc việc mọi đường tạo câu hỏi gán `false` tường minh (đang đúng ở `createQuestion`, `createMultipleQuestions`, `ai.controller.generateQuestions`, `generateIsomorphicDrafts`); đường tạo mới quên gán sẽ xuất bản ngay. | `memofit-api/prisma/schema.prisma:417`; `memofit-api/src/controllers/questions.controller.js:109,164,190`; `memofit-api/src/services/toeic.service.js:959` |
| 8 | Thấp | "Duyệt tất cả câu chờ" duyệt mọi câu chưa duyệt đang tải trong tab hiện tại (tối đa 100, kể cả câu không do AI) bằng các request song song, không có xác nhận. | `memofit-admin/src/app/components/question-bank/question-bank.ts:61,172-178` |
| 9 | Thấp | `selectedTemplate` là `computed` đọc giá trị FormControl (không phải signal) → thẻ xem trước không cập nhật khi đổi template. | `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts:70-73` |
| 10 | Thấp | Toast lỗi ở TOEIC Studio, `loadTemplates` và `saveIsomorphicDrafts` đọc `err.error.message` trong khi envelope lỗi là `{ success: false, error: { code, message } }` và admin không có interceptor chuẩn hóa lỗi → luôn hiện thông báo chung (các handler khác trong cùng file đọc đúng `err.error.error.message`). | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:540`; `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts:102,291`; `memofit-api/src/utils/apiResponse.js:27-40` |
| 11 | Thấp | Guard admin: `authGuard` gắn `canActivate` ở route cha `dashboard`, không có `canActivateChild` → kiểm tra prefix theo vai trò có thể chỉ chạy khi vào `/dashboard` lần đầu (cần xác minh). Với TOEIC Studio cả 3 vai trò staff đều được phép; lớp bảo vệ thật là `requireRole` ở API. | `memofit-admin/src/app/app.routes.ts:38-45`; `memofit-admin/src/app/guards/auth.guard.ts:6-33`; `memofit-admin/src/app/guards/role-routes.ts:4-48` |
| 12 | Thấp | `GET /toeic/templates` không validate query, không phân trang; `_count.variants` đếm cả biến thể đã xóa mềm. Bản nháp seed không có `template_id` nên mọi template seed có 0 biến thể. | `memofit-api/src/routes/toeic.route.js:120`; `memofit-api/src/services/toeic.service.js:879-895`; `memofit-api/prisma/seed_toeic_4skills.js:507-523` |
| 13 | Thấp | `PUT /questions/:id`: validator nhận `template_id` nhưng controller bỏ qua; `POST /questions/multiple` bỏ các trường TOEIC (`skill`, `toeic_part`, `collection_id`, `template_id`, …). | `memofit-api/src/validators/content.validators.js:202`; `memofit-api/src/controllers/questions.controller.js:174-191,214-239` |
| 14 | Thấp | Migration thêm 14 giá trị enum trong một file; Prisma tự cảnh báo không chạy được trên PostgreSQL ≤ 11 (cần xác minh phiên bản PG). | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql:1-22` |
| 15 | Thấp | `GET /exams/:id` (mọi user đăng nhập) include câu hỏi của đề thi không lọc `is_approved` (học viên chỉ bị bỏ `correct_answer`, `wrong_answers`, `explanation`) → nếu staff gắn bản nháp vào đề thi, học viên sẽ thấy nội dung câu chưa duyệt (cần xác minh UI đề thi có cho chọn câu chưa duyệt không). | `memofit-api/src/routes/exams.route.js:29-30`; `memofit-api/src/controllers/exams.controller.js:36-72` |
| 16 | Thấp | Chế độ "Sinh theo Bộ từ vựng" (hành vi có từ trước, file đã sửa): nút lưu gọi lại Gemini với `autoSave=true` nên câu được lưu khác câu đã xem trước. | `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts:227-249`; `memofit-api/src/controllers/ai.controller.js:53-77` |
| 17 | Thấp | Lệch tài liệu kiến trúc: mục 3 đặt tên "Luồng 2 Lớp" nhưng mô tả 3 bước; sơ đồ chỉ có đường lưu qua CMS, không nhắc `autoSaveDraft` phía server; Swagger ghi body không bắt buộc. | `docs/architecture/toeic-4skills-system-architecture.md:63-84`; `memofit-api/src/docs/toeic.js:293-300` |
| 18 | TB | Chế độ "Sinh theo Bộ từ vựng" vẫn có trong AI Question Generator: sinh câu chỉ từ danh sách từ, không có đề gốc đã kiểm chứng làm khuôn (BR-LIM-02), dù vẫn lưu `is_approved=false`. | `memofit-api/src/controllers/ai.controller.js:39-77`; `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts:17,227-249` |
| 19 | TB | Không có thao tác "Từ chối": nút "Hoãn" (`rejectQuestion`) chỉ đặt lại `is_approved=false`, câu bị loại vẫn nằm trong tab "Chờ phê duyệt"; xóa là xóa mềm không lưu lý do; không có trạng thái/ lý do từ chối trong schema (BR-ADM-09). | `memofit-admin/src/app/components/question-bank/question-bank.ts:112-124,161-170`; `memofit-admin/src/app/components/question-bank/question-bank.html:182`; `memofit-api/prisma/schema.prisma:391-432` |
| 20 | Thấp | `validateMultipleChoice` chỉ kiểm tra `correct_answer` nằm trong `options`, không chặn phương án trùng nhau → không bảo đảm đáp án đúng duy nhất (BR-ADM-08). | `memofit-api/src/controllers/questions.controller.js:16-32` |
| 21 | Thấp | Ngoài phạm vi 010, phát hiện khi đối chiếu BR-LIM-02: `POST /toeic/adaptive/generate-drill` mở cho mọi tài khoản đăng nhập (chỉ trừ AI credit), web không có nhãn "Bài tập luyện nhanh tạo bởi AI" và nút báo lỗi. Cần chuyển cho tính năng Adaptive. | `memofit-api/src/routes/toeic.route.js:109-113`; `memofit-api/src/services/toeic.service.js:969-996` |

Kết luận các điểm được yêu cầu soi kỹ:
- **Bản nháp có thật sự `is_approved=false`?** Có, ở cả hai đường: server gán `is_approved: false` (`toeic.service.js:959`); admin gửi `is_approved: false` và controller tính `isStaff && req.body.is_approved === true` → `false` (`questions.controller.js:109,164`).
- **Có lộ cho học viên trước khi duyệt?** Các đường TOEIC của học viên đều lọc `is_approved=true`: `/toeic/practice` (`toeic.service.js:461-464`), submit (`toeic.service.js:497-503`), `/toeic/foundation` (`toeic.service.js:170-176,186-192`), Adaptive (`errorAdaptive.service.js:112-121,201-205`); route `/questions` đều `STAFF_CONTENT`. Ngoại lệ cần xác minh: `GET /exams/:id` (rủi ro 15) và `curriculum.getStageById` không lọc `is_approved` nhưng bản nháp không có `stage_id` trừ khi staff gán.
- **Gemini lỗi trả gì?** `503 AI_UNAVAILABLE` (thiếu key, lỗi gọi, JSON hỏng); không có item hợp lệ → `400 VALIDATION_ERROR`; không có fallback giả (`ai.service.js:214-219`, `toeic.service.js:930-932`).
- **Route admin có guard theo vai trò?** API: `requireRole(STAFF_CONTENT)` cho cả `/toeic/templates*` và `/questions*`. Admin UI: `role-routes.ts` cho phép `/dashboard/toeic-studio`, `/dashboard/ai-studio`, `/dashboard/question-bank` với ADMIN, SUPER_ADMIN, MODERATOR; sidebar ẩn mục theo vai trò; guard client đọc role từ localStorage nên chỉ là lớp UI.

## 5. Đối Chiếu Đặc Tả Nghiệp Vụ

Nguồn: `docs/architecture/memofit-business-spec.md` (2026-11-27). Đặc tả là nguồn sự thật về nghiệp vụ; cột hiện trạng dựa trên code chưa commit, chưa chạy.

| Mã BR | Yêu cầu (tóm tắt) | Hiện trạng code (Đáp ứng / Một phần / Chưa có / Mâu thuẫn) | Bằng chứng file:line | Việc cần làm để đạt đặc tả |
|---|---|---|---|---|
| BR-ADM-03 | Nhập và lưu câu TOEIC đã kiểm chứng làm Dữ liệu gốc | Một phần — tạo câu gốc từng câu ở Studio, gắn/gỡ cờ ở Ngân hàng, seed 11 câu gốc; form không nhập được `transcript`/ảnh/audio/`metadata`; `POST /questions/multiple` bỏ các trường TOEIC; không có nhập từ file | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:489-543`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.html:402-488`; `memofit-admin/src/app/components/question-bank/question-bank.ts:126-143`; `memofit-api/src/controllers/questions.controller.js:174-202` | Form đủ trường theo dạng bài; nhập hàng loạt giữ trường TOEIC |
| BR-ADM-04 | Nhãn bắt buộc: Kỹ năng, Part, Độ khó 450/650/800+, Chủ điểm ngữ pháp, Dạng bẫy | Một phần — có `skill` (mặc định READING), `toeic_part` và `grammar_point` là chuỗi tự do, không bắt buộc; độ khó là `cefr_level` A1–C2 (mặc định B1); không có cột dạng bẫy | `memofit-api/src/validators/content.validators.js:148-151`; `memofit-api/prisma/schema.prisma:399-401` | Thêm cột độ khó theo dải điểm (sau OQ-05) và dạng bẫy; Part dạng danh mục; bắt buộc đủ nhãn khi `is_reference=true` |
| BR-ADM-05 | Quản lý ảnh (L Part 1, S Part 2, W Part 1) và âm thanh Listening | Một phần — có cột `image_url`, `audio_url`, `transcript`; form Template không có ô ảnh/audio (signal `tplImageUrl` không gắn vào giao diện); API upload chỉ nhận ảnh và Studio không dùng; đề Speaking/Writing nhập ảnh bằng đường dẫn | `memofit-api/prisma/schema.prisma:403-405`; `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:79-80,592,683`; `memofit-api/src/routes/media.route.js:16`; `memofit-api/src/middleware/upload.middleware.js:21-26` | Upload ảnh và audio (thêm định dạng âm thanh), gắn vào form Template; sao chép tài nguyên sang bản nháp khi phù hợp |
| BR-ADM-06 | Bước 1: chọn 1 hoặc nhiều câu gốc, Part mục tiêu, độ khó, danh sách từ Nền tảng | Một phần — chỉ 1 câu gốc (`:id`); Part và độ khó lấy theo câu gốc, không chọn được; API nhận `vocabularyIds` nhưng UI chỉ chọn collection, server lấy 8 từ bất kỳ | `memofit-api/src/routes/toeic.route.js:121-126`; `memofit-api/src/validators/toeic.validators.js:92-97`; `memofit-api/src/services/toeic.service.js:906-919`; `memofit-admin/src/app/components/ai-studio/question-generator/question-generator.ts:53-57` | Nhận nhiều câu gốc, Part, độ khó; UI chọn từng từ Nền tảng và gửi `vocabularyIds` |
| BR-ADM-07 | Bước 2: AI sinh câu mới, giữ cấu trúc đề, độ dài, cấu trúc phương án nhiễu; luôn là Draft | Một phần — prompt yêu cầu giữ kiểu bẫy và độ hợp lý phương án, bối cảnh mới; không yêu cầu độ dài, không gửi `metadata`/`transcript`/đoạn văn, không kiểm tra số phương án sau khi sinh; bản nháp được gán `is_approved=false` ở cả hai đường lưu nhưng cột `is_approved` mặc định `true` | `memofit-api/src/services/ai.service.js:164-213`; `memofit-api/src/services/toeic.service.js:938-962`; `memofit-api/prisma/schema.prisma:417` | Đổi mặc định `is_approved` về `false` hoặc thêm trạng thái Draft; truyền đủ dữ liệu cấu trúc; kiểm tra số phương án/độ dài so với câu gốc trước khi lưu |
| BR-ADM-08 | Bước 3: duyệt cạnh đề gốc, sửa câu chữ, kiểm tra đáp án đúng duy nhất và giải thích | Một phần — Ngân hàng chỉ hiện nhãn "AI · từ #id", không hiện đề gốc; không có giao diện sửa; API `moderate` sửa được câu hỏi/đáp án/phương án sai nhưng không sửa `options`, `explanation`; không chặn phương án trùng | `memofit-admin/src/app/components/question-bank/question-bank.html:140-143`; `memofit-api/src/validators/content.validators.js:216-221`; `memofit-api/src/controllers/questions.controller.js:16-32` | Màn duyệt hai cột (đề gốc / bản nháp) có sửa đủ trường; kiểm tra phương án không trùng và đáp án đúng duy nhất |
| BR-ADM-09 | Bước 4: Xuất bản kèm cờ Free/Pro hoặc Từ chối; chỉ câu Xuất bản hiện trên Web | Một phần — Duyệt = `is_approved=true`, học viên chỉ nhận câu đã duyệt; gói lấy theo câu gốc, đổi riêng bằng nút FREE/PRO, không bắt chọn khi xuất bản; không có Từ chối (chỉ "Hoãn" và xóa mềm, không lý do) | `memofit-admin/src/app/components/question-bank/question-bank.ts:98-124,145-160`; `memofit-api/src/services/toeic.service.js:461-464,497-503` | Trạng thái Draft / Published / Rejected kèm lý do; thao tác Xuất bản bắt buộc chọn Free/Pro |
| BR-LIM-02 | AI không tự xuất bản; bắt buộc dùng đề gốc làm khuôn + Admin duyệt; bài AI cá nhân hóa cho Pro có nhãn và nút báo lỗi | Mâu thuẫn — luồng sinh đồng dạng không tự xuất bản, nhưng chế độ "Sinh theo Bộ từ vựng" sinh câu không có đề gốc; `generate-isomorphic` không kiểm tra câu nguồn là câu gốc; bài AI cá nhân hóa (ngoài phạm vi 010) không giới hạn Pro, không nhãn, không nút báo lỗi | `memofit-api/src/controllers/ai.controller.js:39-77`; `memofit-api/src/services/toeic.service.js:899-904,969-996`; `memofit-api/src/routes/toeic.route.js:109-113` | Gỡ hoặc khóa chế độ sinh không có khuôn; kiểm tra `is_reference=true` khi sinh; chuyển phần bài AI cá nhân hóa cho tính năng Adaptive |
| BR-PAY-01 | Kiểm soát Free/Pro thống nhất tại API | Một phần — route Kho đề/Xưởng AI chặn bằng `requireRole` ở API; `/toeic/practice` che câu PRO, submit gọi `assertTierAccess`; riêng `GET /exams/:id` trả câu của đề thi không xét duyệt/gói (cần xác minh) | `memofit-api/src/routes/toeic.route.js:120-126`; `memofit-api/src/routes/questions.route.js:29-44`; `memofit-api/src/services/toeic.service.js:490,509`; `memofit-api/src/controllers/exams.controller.js:36-72` | Rà `GET /exams/:id` lọc câu chưa xuất bản và áp gói (phối hợp tính năng Exam) |

Tổng hợp: Đáp ứng 0 · Một phần 8 · Chưa có 0 · Mâu thuẫn 1 (9 BR).

Ghi chú OQ-18: code hiện coi MODERATOR (gần với "biên tập viên") có đủ quyền Kho đề, Xưởng AI, duyệt (`STAFF_CONTENT`), khớp đề xuất mặc định của OQ-18; khác biệt duy nhất ở Nền tảng là xóa Unit/Lesson cần `STAFF_ADMIN`.

### Việc cần làm theo đặc tả
1. **DB / API** — Đổi `questions.is_approved` mặc định về `false` hoặc thêm trạng thái Draft / Published / Rejected kèm lý do từ chối (BR-ADM-07, BR-ADM-09).
2. **API / Admin** — Thao tác Từ chối có lý do; Xuất bản bắt buộc chọn Free/Pro (BR-ADM-09).
3. **API** — Bản nháp giữ cấu trúc: truyền `metadata`/`transcript`/đoạn văn vào prompt, kiểm tra số phương án và độ dài so với câu gốc, sao chép hoặc yêu cầu tài nguyên; chặn dạng chưa hỗ trợ (BR-ADM-07).
4. **Admin / API** — Màn duyệt hai cột cạnh đề gốc, sửa đủ trường (kể cả `options`, `explanation`), chặn phương án trùng (BR-ADM-08).
5. **API** — Kiểm tra câu nguồn `is_reference=true`; gỡ hoặc khóa chế độ "Sinh theo Bộ từ vựng" (BR-LIM-02).
6. **DB / API / Admin** — Nhãn bắt buộc Độ khó theo dải điểm (sau OQ-05) và Dạng bẫy; Part dạng danh mục (BR-ADM-04).
7. **API / Admin** — Bước 1 nhận nhiều câu gốc, Part, độ khó, danh sách từ cụ thể (BR-ADM-06).
8. **API / Admin** — Upload ảnh và âm thanh, gắn vào form Template; form đủ trường theo dạng bài; nhập hàng loạt giữ trường TOEIC (BR-ADM-05, BR-ADM-03).
9. **API** — Rà `GET /exams/:id` (phối hợp tính năng Exam) và chuyển phần bài AI cá nhân hóa Pro sang tính năng Adaptive (BR-PAY-01, BR-LIM-02).

## 6. Ràng Buộc Kỹ Thuật
- Zero-Comment Policy trong code; camelCase / PascalCase / kebab-case cho API.
- Không tự thêm layout, component, modal, helperText ngoài yêu cầu.
- Triển khai/sửa qua `/execute FEAT-TOEIC-010` hoặc `/fix-bug`.

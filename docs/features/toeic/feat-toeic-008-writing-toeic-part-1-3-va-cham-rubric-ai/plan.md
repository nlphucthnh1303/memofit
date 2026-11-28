---
id: features-toeic-feat-toeic-008-writing-toeic-part-1-3-va-cham-rubric-ai-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-008", "toeic", "writing", "toeic", "part", "cham", "rubric"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-008 - Writing TOEIC Part 1–3 và chấm Rubric AI

- **Mã tính năng**: FEAT-TOEIC-008
- **Mục tiêu tính năng**: Học viên luyện 3 dạng Writing TOEIC (Part 1 câu theo tranh, Part 2 email phản hồi, Part 3 essay quan điểm) hoặc chủ đề tự do với từ khóa bắt buộc lấy từ Nền tảng/Sổ tay từ vựng; lưu nháp miễn phí, gửi Gemini AI chấm 4 điểm 0–100 (tổng, ngữ pháp, từ vựng, mạch lạc) kèm danh sách sửa lỗi, bài viết lại và từ vựng gợi ý có thể lưu vào SM-2. Admin/Moderator quản lý ngân hàng đề Writing trong TOEIC Studio (Admin xóa mềm). Thay thế hoàn toàn màn hình sắp xếp câu cứng của bản cũ.
- **Trạng thái**: Unverified (code đã viết, chưa commit, chưa chạy kiểm chứng)
- **Phạm vi phụ trách**: Full-stack — `memofit-api` (Express 5 + Prisma 5 + Zod 4), `memofit-web` (React + Vite), `memofit-admin` (Angular 21)
- **Kế hoạch tổng**: FEAT-TOEIC-001 (xác minh và chốt bản tái cấu trúc)
- **Thay thế tài liệu cũ**: FEAT-WRITING-001

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-WRT-01, BR-WRT-02, BR-WRT-03, BR-WRT-04, BR-WRT-05, BR-GRD-02, BR-PAY-04, BR-PAY-05, BR-ADP-01, BR-FND-05, BR-ADM-05, BR-LIM-03
> - Chênh lệch với đặc tả: (1) phản hồi AI thiếu tiêu chí "mức độ hoàn thành yêu cầu đề" (không có trong prompt, không có cột) và trích lỗi vào Sổ lỗi theo 2 mục đầu chứ không theo mức nghiêm trọng (BR-WRT-05); (2) không có đồng hồ đếm ngược 10 phút Part 2, không có mốc 30 phút / 300 từ Part 3, Part 1 không ép đúng 2 từ / 1 câu (BR-WRT-01..03, Phụ lục A2); (3) hạn mức chấm là quỹ chung 5 lượt, Pro không giới hạn, và đường chấm bản nháp không trừ lượt (BR-PAY-05).
> - Sai lệch với code: rủi ro Cao #1 đường `/:id/evaluate` chấm không trừ lượt, không kiểm gói (`api/services/writing.service.js:457-493`); #2 PUT một phần đổi đề PRO thành FREE (`api/validators/writing.validators.js:34`, `api/services/writing.service.js:233-236`); #3 ảnh Part 1 không tải (`web/features/writing/WritingView.tsx:32-38`); #23 thiếu tiêu chí hoàn thành yêu cầu đề (`api/services/ai.service.js:325-330`, `memofit-api/prisma/schema.prisma:490-493`).
> - Điểm chờ chốt: OQ-06, OQ-08, OQ-10, OQ-13; đề xuất mới OQ-WRT-A..D (mục 5.3)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: [ Model: Gemini Pro ] | [ Thinking: High ]
- **Lý do**: Khoảng 28 file trên 3 repo, 10 endpoint, 2 migration. Có lỗ hổng tiền tệ hóa thật: `POST /writing-submissions/:id/evaluate` gọi AI mà không trừ credit và chính UI dẫn học viên FREE vào đường này khi hết lượt; PUT đề một phần đặt lại `access_tier = FREE` (lộ nội dung PRO); ảnh đề Part 1 không tải với cấu hình mặc định. Sửa đụng logic credit dùng chung (FEAT-TOEIC-003) và vòng lặp lỗi sai (FEAT-TOEIC-009).
- **Hành động đề xuất cho bạn**: Chuyển sang Gemini Pro + Thinking High trước khi gõ `/execute FEAT-TOEIC-008`; ưu tiên đóng rủi ro #1 và #2 trước mọi việc khác.

---

## 1. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · Migration | `memofit-api/prisma/migrations/20261125150017_add_writing_studio/migration.sql` | Created | Thêm `collection_id, is_delete, level, max_words, min_words, outline_hints, title` cho `writing_prompts` (1–7); tạo `writing_submissions` (9–30), index (32, 34), FK (36, 38, 40) |
| API · Migration (dùng chung) | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql` | Created | Thêm `access_tier, image_url, is_reference, toeic_part` cho `writing_prompts` (59–62) |
| API · Schema | `memofit-api/prisma/schema.prisma` | Modified | Model `writing_prompts` (458–479), `writing_submissions` (481–505), quan hệ `users` (127), `collections` (300), `path_stages` (267) |
| API · Seed | `memofit-api/prisma/seed_toeic_4skills.js` | Created | 3 đề TOEIC Writing (537–604): Part 1 FREE có ảnh `office-meeting.svg`, Part 2–3 PRO |
| API · Seed | `memofit-api/prisma/seed_master.js` | Modified | 8 đề viết theo band CEFR A1–C1 gắn collection/stage (1023–1191), không đặt `toeic_part`/`access_tier` |
| API · Route | `memofit-api/src/routes/writing-prompts.route.js` | Created | 5 route đề (14–20) |
| API · Route | `memofit-api/src/routes/writing-submissions.route.js` | Created | 5 route bài viết (13–29) |
| API · Controller | `memofit-api/src/controllers/writing.controller.js` | Created | 10 handler (8–119) |
| API · Service | `memofit-api/src/services/writing.service.js` | Created | `analyzeTextMetrics` (23–44), CRUD đề (48–247), `listSubmissions` (249–287), `getSubmissionById` (289–321), `createSubmission` (323–455), `evaluateSubmission` (457–540), `deleteSubmission` (542–564) |
| API · Validator | `memofit-api/src/validators/writing.validators.js` | Created | 7 schema (6–65) |
| API · AI | `memofit-api/src/services/ai.service.js` | Modified | `clampScore` (29–33), `evaluateParagraph` (298–396) |
| API · Guard (FEAT-TOEIC-003) | `memofit-api/src/services/subscriptionGuard.service.js` | Created | `assertTierAccess`, `consumeAiCredit`, `getUserAccessContext` |
| API · Adaptive (FEAT-TOEIC-009) | `memofit-api/src/services/errorAdaptive.service.js` | Created | `logUserError` ghi lỗi Writing; `getAdaptiveOverview` lấy 1 đề viết cho daily mix (122–126, 163–170) |
| API · App | `memofit-api/src/app.js` | Modified | Mount `/writing-prompts`, `/writing-submissions` dưới `/api/v1` và `/api` (60–61, 85–86, 90–91) |
| API · Swagger | `memofit-api/src/docs/writing.js` | Created | 4 path Writing (3–156) |
| API · Swagger | `memofit-api/src/docs/index.js` | Modified | Đăng ký `writingPaths`, tag `writing` |
| Web · View | `memofit-web/src/features/writing/WritingView.tsx` | Modified | Viết lại toàn bộ: bản HEAD là bài sắp xếp từ cứng 152 dòng, bản mới là studio 533 dòng |
| Web · Editor | `memofit-web/src/features/writing/WritingEditorPane.tsx` | Created | Soạn thảo, nhận diện từ khóa realtime, đếm từ/câu, nút Lưu nháp/Chấm |
| Web · Feedback | `memofit-web/src/features/writing/WritingFeedbackPane.tsx` | Created | Dàn ý, từ điển nhanh, bài mẫu; sau chấm: điểm, sửa lỗi, bài viết lại, lưu từ vào SM-2; lỗi + fallback lưu nháp |
| Web · History | `memofit-web/src/features/writing/WritingHistoryList.tsx` | Created | Lịch sử, lọc trạng thái phía client, mở/xóa |
| Web · Service | `memofit-web/src/services/writingService.ts` | Created | 7 hàm gọi API + interface (4–106) |
| Web · Store | `memofit-web/src/stores/gameStore.ts` | Modified | `WritingLaunchContext` (16–24), `writingContext`, `openWritingStudio` (72–76), `clearWritingContext` (78) |
| Web · Shell/Nav | `memofit-web/src/App.tsx`, `memofit-web/src/components/layout/navItems.ts` | Modified | Render `WritingView` ở tab `writing` (`App.tsx:123`), mục "Writing (P1–3)" (`navItems.ts:28`) |
| Web · Service (dùng chung) | `memofit-web/src/services/vocabularyService.ts` | Modified | `getCollectionVocabulariesDetail` (63–68) cho chủ đề tự do, `personalSaveVocabulary` (83–86) cho nút "Lưu SM-2" |
| Web · Lối vào | `memofit-web/src/features/foundation/FoundationView.tsx` (Created), `memofit-web/src/features/notebook/VocabularyNotebookModal.tsx` (Modified) | Created / Modified | Gọi `openWritingStudio` với từ khóa (`FoundationView.tsx:244-250`, `VocabularyNotebookModal.tsx:96-99`) |
| Admin · Component | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts` | Created | Tab `WRITING`: signal form (97–110), `editWritingPrompt` (637–651), `resetWritingForm` (653–667), `saveWritingPrompt` (669–717), `deleteWritingPrompt` (719–730) |
| Admin · Template | `memofit-admin/src/app/components/toeic-studio/toeic-studio.html` | Created | Form + bảng đề Writing (668–799) |
| Admin · Service | `memofit-admin/src/app/services/toeic-admin.service.ts` | Created | `WritingPromptItem` (106–122), `get/create/update/deleteWritingPrompt` (282–299) |
| E2E | `e2e/specs/10-writing-and-vocab-studio.spec.ts` | Created | Kiểm 401, 403 đề PRO, BVA nội dung, cách ly chủ sở hữu (GET/DELETE), lưu nháp qua UI |

## 2. Chi Tiết API

Base path: `/api/v1` (mount trùng ở `/api`, `app.js:90–91`). Envelope thành công `{ success: true, data, meta?, message?, timestamp }`; lỗi `{ success: false, error: { code, message, details? }, timestamp }` (`utils/apiResponse.js:11–40`). `validate` chỉ thay `req.body` (`middleware/validate.js:30`); query/params controller đọc giá trị gốc.

### 2.1. `GET /api/v1/writing-prompts`
- **Quyền**: `auth`, mọi tài khoản đăng nhập (`writing-prompts.route.js:14, 16`); staff `SUPER_ADMIN/ADMIN/MODERATOR` không bị che (`writing.controller.js:6`).
- **Request**: query `level?` (`A1`–`C2`), `toeicPart?` (`WRITING_PART_1..3`), `collectionId?`, `stageId?` (số nguyên dương) — `writing.validators.js:10–15`.
- **Response 200**: `data` là **mảng** (khác Speaking trả object). Mỗi phần tử: `id, stage_id, collection_id, title, level, toeic_part (mặc định WRITING_PART_3), image_url, access_tier, is_reference, isLocked, prompt_text, target_keywords[], outline_hints[], model_answer, min_words, max_words, created_at, collection {id, title, description} | null, stage {id, title} | null, submission_count, best_score` (`writing.service.js:108–130`). Khi `isLocked`: `prompt_text = "Đề luyện viết nâng cao thuộc gói PRO"`, `image_url = null`, `target_keywords = []`, `outline_hints = []`, `model_answer = null`. `best_score` chỉ tính bài `EVALUATED`. Sắp xếp `toeic_part, level, id`.
- **Tác dụng phụ**: `getUserAccessContext` có thể reset lượt AI ngày. Không trừ credit.

### 2.2. `GET /api/v1/writing-prompts/:id`
- **Quyền**: `auth`; không phải staff → `assertTierAccess` → `403 PRO_REQUIRED` với đề PRO (`writing.service.js:172–174`).
- **Response 200**: như 2.1 (không có `isLocked`, `submission_count`, `best_score`) + `vocabularies[]` của collection gắn đề (`id, word, pos, ipa, meaning, example_sentence, example_meaning`) (`writing.service.js:176–202`). `404 NOT_FOUND` nếu không có.

### 2.3. `POST /api/v1/writing-prompts`
- **Quyền**: `auth` + `requireRole(STAFF_CONTENT)` (`writing-prompts.route.js:18`).
- **Request body** (`createWritingPromptSchema`, `writing.validators.js:17–32`): `title` (1–255, bắt buộc), `prompt_text` (≥ 5, bắt buộc), `level` (mặc định `B1`), `toeic_part` (mặc định `WRITING_PART_3`), `image_url?` (≤ 500), `access_tier` (mặc định **`FREE`**), `is_reference` (mặc định `false`), `target_keywords?`, `outline_hints?` (string[]), `model_answer?`, `min_words` 5–500 (mặc định 60), `max_words` 10–1000 (mặc định 150), `collection_id?`, `stage_id?`. Không kiểm `min_words ≤ max_words`.
- **Response 201**: bản ghi thô vừa tạo.

### 2.4. `PUT /api/v1/writing-prompts/:id`
- **Quyền**: `STAFF_CONTENT` (`writing-prompts.route.js:19`).
- **Request body**: `createWritingPromptSchema.partial()` (`writing.validators.js:34`). Zod 4.4.3 vẫn điền default: `{ "title": "X" }` thành `{ title, level: "B1", toeic_part: "WRITING_PART_3", access_tier: "FREE", is_reference: false, min_words: 60, max_words: 150 }` (đã kiểm `safeParse` ngày 2026-11-27).
- **Response 200**: bản ghi sau cập nhật; `404` nếu không có.
- **Tác dụng phụ**: `update({ data: payload })` nguyên khối (`writing.service.js:233–236`) → PUT thiếu trường sẽ hạ đề PRO thành FREE và reset Part/CEFR/số từ. Form admin gửi đủ các trường đó (`toeic-studio.ts:675–694`).

### 2.5. `DELETE /api/v1/writing-prompts/:id`
- **Quyền**: `requireRole(STAFF_ADMIN)` = `SUPER_ADMIN, ADMIN` (`writing-prompts.route.js:20`); MODERATOR nhận 403.
- **Response 200**: `{ id, deleted: true }`; xóa mềm `is_delete = '1'` (`writing.service.js:239–247`).

### 2.6. `GET /api/v1/writing-submissions`
- **Quyền**: `auth` (`writing-submissions.route.js:13, 17`).
- **Request**: query `page?` (≥ 1), `limit?` (1–50), `status?` (`DRAFT|EVALUATED`) — `writing.validators.js:36–40`. Không truyền `limit` → mặc định 100 (`utils/pagination.js:5`).
- **Response 200**: `data` = mảng bài của chính người gọi (`user_id`, `is_delete = '0'`), sắp theo `updated_at desc`, kèm `prompt {id, title, level, prompt_text, min_words, max_words}`; `meta = { page, limit, total, totalPages }` (`writing.service.js:249–287`).

### 2.7. `POST /api/v1/writing-submissions`
- **Quyền**: `auth` (`writing-submissions.route.js:18`).
- **Request body** (`createWritingSubmissionSchema`, `writing.validators.js:42–53`): `promptId?` (số nguyên dương | null), `title?` (≤ 255 | null), `content` (trim, 1–5000, bắt buộc), `targetKeywords?` (≤ 20 phần tử, mỗi phần tử 1–100), `mode` `DRAFT|EVALUATE` (mặc định **`EVALUATE`**), `studyTimeSeconds` 0–7200 (mặc định 0).
- **Chung cho 2 mode**: có `promptId` → tìm đề (404) và `assertTierAccess` (403 `PRO_REQUIRED`) (327–335); keyword = `targetKeywords` client nếu có phần tử, ngược lại keyword của đề (337–340); `title` = title client → title đề → "Bài viết tự do" (343–346).
- **mode = DRAFT** → 201, message "Lưu bản nháp thành công", `data` = bản ghi `status = 'DRAFT'` + `prompt {id, title, level, toeic_part, prompt_text}`. **Không trừ credit, không gọi AI, không ghi hoạt động học** (348–372).
- **mode = EVALUATE** → `consumeAiCredit` (374, **trước** AI) → `evaluateParagraph` với `toeicPart`, `min/max_words` của đề hoặc 60/150 (376–385) → transaction: INSERT `status = 'EVALUATED'` (388–421), `logUserError` cho tối đa 2 `corrections` đầu (`skill = WRITING`, category `VOCABULARY` nếu `type = vocabulary` còn lại `GRAMMAR`, `error_pattern = corr.reason`) (423–437), `recordDailyActivity` (439–446) → 201, message "Chấm bài viết thành công", `data` = bản ghi + `prompt` + `aiCreditsRemaining` (451–454).
- **Lỗi**: 400 `VALIDATION_ERROR`, 404, 403 `PRO_REQUIRED`, 403 `AI_CREDITS_EXHAUSTED`, 503 `AI_UNAVAILABLE` (lượt đã trừ không hoàn).

### 2.8. `GET /api/v1/writing-submissions/:id`
- **Quyền**: `auth`; lọc `id + user_id + is_delete = '0'` → bài người khác trả `404 NOT_FOUND` (`writing.service.js:293–318`).
- **Response 200**: bản ghi + `prompt {id, title, level, prompt_text, target_keywords, outline_hints, model_answer, min_words, max_words}` (không có `toeic_part`, `image_url`).

### 2.9. `POST /api/v1/writing-submissions/:id/evaluate`
- **Quyền**: `auth`; lọc chủ sở hữu như 2.8 (461–474). **Không gọi `assertTierAccess`, không gọi `consumeAiCredit`.**
- **Request body** (`evaluateExistingSubmissionSchema`, `writing.validators.js:55–65`): `title?`, `content?` (1–5000), `targetKeywords?` (≤ 20), `studyTimeSeconds` (mặc định 0). Không kiểm trạng thái hiện tại: bài `EVALUATED` cũng chấm lại được.
- **Response 200**: bản ghi sau cập nhật `status = 'EVALUATED'` + `prompt {id, title, level, prompt_text}`; không có `aiCreditsRemaining`.
- **Tác dụng phụ**: gọi Gemini **không truyền `toeicPart`** (mặc định `WRITING_PART_3`, `ai.service.js:301`) (485–493); UPDATE nội dung, điểm, `ai_feedback`, `model_rewrite`; `recordDailyActivity`; **không** ghi `user_error_logs` (495–539).

### 2.10. `DELETE /api/v1/writing-submissions/:id`
- **Quyền**: `auth`; lọc chủ sở hữu (546–556).
- **Response 200**: `{ id, deleted: true }`. Xóa mềm `is_delete = '1'` (558–561); `user_error_logs` sinh từ bài này giữ nguyên (`source_id` không có FK).

## 3. Phương Án & Từng Bước Thực Hiện

### 3.1. Tầng Dữ Liệu (as-built + việc còn lại)
**As-built**
- `writing_prompts` có từ baseline (`id, stage_id, prompt_text, target_keywords, model_answer, created_at`), được bổ sung 7 cột ở migration 20261125150017 và 4 cột ở 20261126140834; `title` vẫn nullable.
- `writing_submissions` 18 cột, `status` mặc định `DRAFT`, `updated_at` do Prisma `@updatedAt` ghi; index `(user_id, created_at)` và `(prompt_id)`; FK `user_id` CASCADE, `prompt_id` SET NULL.
- Seed: 3 đề TOEIC (P1 FREE + ảnh, P2–P3 PRO) và 8 đề band CEFR không đặt Part/tier → nhận mặc định DB `WRITING_PART_3`/`FREE`.

**Việc còn lại**
1. Kiểm migration khớp schema bằng `prisma migrate diff` rồi áp trên DB dev (3.4).
2. Quyết định gán `toeic_part` thật cho 8 đề band CEFR trong `seed_master.js` (hiện đều hiển thị là Part 3 essay).
3. Nếu giữ chức năng lưu nháp nhiều lần, cân nhắc cập nhật bản nháp thay vì tạo dòng mới (cần endpoint, cần duyệt).

### 3.2. Tầng Logic Nghiệp Vụ (as-built + việc còn lại)
**As-built**
- Khóa PRO theo đề ở danh sách, chi tiết, tạo bài (cả nháp).
- Lưu nháp không tốn lượt; chấm trực tiếp trừ 1 lượt với tài khoản không PRO trước khi gọi AI.
- Chấm AI rubric 0–100 (tổng, ngữ pháp, từ vựng, mạch lạc), `corrections`, `suggestedWords`, `modelRewrite`.
- Chủ sở hữu được kiểm ở GET chi tiết, chấm lại, xóa (trả 404 khi không phải của mình); xóa là xóa mềm.

**Việc còn lại**
1. `evaluateSubmission`: thêm `assertTierAccess` theo đề và `consumeAiCredit`, trả `aiCreditsRemaining` (rủi ro #1).
2. PUT đề: schema cập nhật không có default hoặc chỉ ghi key có trong body gốc (rủi ro #2).
3. Trừ credit nguyên tử và hoàn lượt khi AI/transaction lỗi — phối hợp FEAT-TOEIC-003 (rủi ro #4, #5).
4. `evaluateSubmission` truyền `toeicPart` của đề và ghi `user_error_logs` như đường chấm trực tiếp (rủi ro #6).
5. Thêm refine `min_words ≤ max_words` (rủi ro #15).
6. Chờ quyết định Product về rubric ETS và chấm Part 1 có ảnh (rủi ro #7, #8).

### 3.3. Tầng Giao Diện (as-built + việc còn lại)
**As-built**
- Web: banner + 2 sub-tab (Soạn thảo & Chấm AI, Lịch sử), lọc Part phía client, nút "Chủ đề tự do", lưới đề có badge tier/Part/best score, thẻ khóa PRO; Editor + Feedback 2 cột; lịch sử 30 bài gần nhất.
- Lối vào từ Foundation ("Viết với N từ chủ đề") và Sổ tay từ vựng ("Viết đoạn văn với từ đã lưu") qua `openWritingStudio`.
- Admin tab `WRITING`: form (Part, CEFR, tier, tiêu đề, số từ min/max, đề, từ khóa, dàn ý, ảnh Part 1, bài mẫu), bảng đề, xóa có `confirm()`.

**Việc còn lại** (chỉ sửa lỗi; thành phần/bố cục mới phải có yêu cầu trực tiếp)
1. Sửa `resolveAssetUrl` cắt cả `/api` lẫn `/api/v1` như `FoundationView.tsx:48` (rủi ro #3).
2. Mở bài từ lịch sử phải khôi phục `toeic_part`, ảnh, trạng thái khóa (rủi ro #12).
3. Đồng bộ khoảng số từ chế độ tự do giữa UI và AI (rủi ro #13).
4. Không để `studyTimeSeconds` vượt 7200 làm hỏng request (rủi ro #10).
5. Admin đọc đúng `err.error.error.message` (rủi ro #18).

### 3.4. Các bước xác minh để chuyển trạng thái sang Verified
1. Smoke load API: `cd memofit-api && NODE_ENV=test node -e "require('./src/app'); console.log('ok')"`.
2. Kiểm migration (DB shadow riêng): `npx prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma --shadow-database-url "$SHADOW_DATABASE_URL" --exit-code` → exit 0.
3. Trên DB dev: `npx prisma migrate deploy`, `MEMOFIT_ALLOW_RESEED=1 ./memofit seed` (xóa bảng nội dung) → `SELECT id, title, toeic_part, access_tier FROM writing_prompts WHERE is_delete='0' ORDER BY toeic_part, id;` trả 11 dòng (3 TOEIC + 8 band CEFR).
4. `./memofit run`; lấy token learner (`learner@memofit.vn` / `Learner@123456`), prolearner (`prolearner@memofit.vn` / `Learner@123456`), admin (`admin@memofit.vn` / `Admin@123456`) qua `POST /api/v1/auth/login` → `data.accessToken`.
5. Chạy TC-FEAT-TOEIC-008-01 → 10 (technical-spec mục 6) bằng `curl`; sau mỗi bước liên quan AI đối chiếu `GET /api/v1/toeic/access-context` và `SELECT ai_credits_remaining FROM users WHERE email='learner@memofit.vn';`.
6. Bắt buộc chạy TC-05 (vượt hạn mức qua `/:id/evaluate`) và TC-09 (PUT một phần) để xác nhận/đóng rủi ro #1, #2.
7. E2E hiện có: `cd e2e && E2E_WEB_URL=http://localhost:5173 E2E_ADMIN_URL=http://localhost:4200 E2E_API_URL=http://localhost:3000/api E2E_DATABASE_URL="postgresql://postgres@localhost/memofit_db?host=/tmp" npx playwright test specs/10-writing-and-vocab-studio.spec.ts specs/08-admin-crm-and-cms.spec.ts`.
8. Thủ công TC-11, TC-12 trên web (ảnh Part 1, chấm AI, lưu từ SM-2, mở lại từ lịch sử).
9. Kiểm dữ liệu phụ: `SELECT error_category, left(error_pattern, 80), source_id FROM user_error_logs WHERE source_type='WRITING' ORDER BY id DESC LIMIT 10;`.
10. Type check: `cd memofit-web && npx tsc -p tsconfig.app.json --noEmit` (2026-11-27: 0 lỗi; lưu ý `writingService.ts` dùng `any` nên tsc không bắt lệch field); `cd memofit-admin && npx ng build` để kiểm template.
11. Sửa rủi ro Cao/TB qua `/fix-bug`, chạy `python3 .agents/scripts/lint_rules.py --files <các file đã sửa>`, lặp lại bước 5–9.
12. Chỉ chuyển `Verified` khi 12/12 kịch bản đạt và rủi ro #1–#3 đã đóng.

## 4. Rủi Ro & Điểm Cần Xác Minh

Viết tắt đường dẫn: `api/` = `memofit-api/src/`, `web/` = `memofit-web/src/`, `admin/` = `memofit-admin/src/app/`.

| # | Mức | Mô tả | Bằng chứng (file:line) |
|---|---|---|---|
| 1 | Cao | Vượt hạn mức AI credit: `POST /writing-submissions/:id/evaluate` gọi Gemini mà không `consumeAiCredit` và không kiểm lại gói PRO, chấm lại không giới hạn. UI dùng đường này mỗi khi bài đang là nháp; khi FREE hết lượt, ErrorAlert kèm nút "Lưu bản nháp" rồi "Thử lại" dẫn thẳng vào đường miễn phí. Tài liệu map ghi đường này có trừ credit. | `api/services/writing.service.js:457-493`; `web/features/writing/WritingView.tsx:255-261`; `web/features/writing/WritingFeedbackPane.tsx:111-122`; `docs/architecture/project-tabs-and-features-map.md:87` |
| 2 | Cao | `PUT /writing-prompts/:id` gửi thiếu trường bị Zod 4 điền default rồi ghi nguyên khối: đề PRO thành `access_tier = FREE` (lộ nội dung trả phí), Part/CEFR/số từ bị reset. Form admin gửi đủ nên chưa lộ qua UI. | `api/validators/writing.validators.js:19-29, 34`; `api/services/writing.service.js:233-236`; `admin/components/toeic-studio/toeic-studio.ts:675-694` |
| 3 | Cao | Ảnh đề Part 1 (câu theo tranh) không tải với cấu hình mẫu: `resolveAssetUrl` chỉ cắt `/api/v1`, `VITE_API_URL` mẫu là `http://localhost:3000/api` → `/api/uploads/...` 404, static ở `/uploads`. | `web/features/writing/WritingView.tsx:32-38`; `memofit-web/.env.example:1`; `api/app.js:93`; so sánh `web/features/foundation/FoundationView.tsx:48` |
| 4 | TB | Chấm trực tiếp trừ credit trước khi gọi AI, không hoàn khi Gemini lỗi (`503`) hoặc transaction lỗi. | `api/services/writing.service.js:374-387`; `api/services/ai.service.js:390-395` |
| 5 | TB | Race condition trừ credit (đọc rồi `decrement` không điều kiện) → request song song vượt hạn mức, số dư âm. | `api/services/subscriptionGuard.service.js:106-128` |
| 6 | TB | Đường nháp → chấm không truyền `toeicPart` (Part 1/2 bị chấm theo khung Part 3), không ghi `user_error_logs` → vòng lặp lỗi sai bỏ sót các bài đi qua nháp. | `api/services/writing.service.js:485-493, 495-539`; so sánh `376-385, 423-437`; `api/services/ai.service.js:301` |
| 7 | TB | Part 1 "câu theo tranh": AI không nhận ảnh hay mô tả ảnh nên không thể chấm mức liên quan đến tranh (tiêu chí cốt lõi của Part 1). | `api/services/ai.service.js:298-352`; `api/services/writing.service.js:376-385` |
| 8 | TB | Rubric là thang chung 0–100 cho 4 tiêu chí do prompt tự đặt ("theo Rubric TOEIC Writing" chỉ là lời dặn), không theo thang ETS từng câu (thang ETS từng câu chưa được xác minh theo đặc tả Phụ lục A nên không dùng làm căn cứ; OQ-10 đề xuất thang nội bộ 0–100 cho mỗi tiêu chí theo từng Part). UI gọi là "AI Rubric". | `api/services/ai.service.js:323-331`; `web/features/writing/WritingView.tsx:338-341` |
| 9 | TB | "Diff từng câu" thực chất là mảng `corrections` do AI tự liệt kê (`original → corrected`), không có thuật toán diff, không kiểm `original` có nằm trong bài, không phủ hết các câu. | `api/services/ai.service.js:367-376`; `web/features/writing/WritingFeedbackPane.tsx:177-205`; `web/features/writing/WritingView.tsx:341` |
| 10 | TB | `studyTimeSeconds` là đồng hồ chạy từ lúc chọn đề kể cả khi rảnh; ở trang quá 2 giờ thì lưu/chấm bị `400`; mỗi lần chấm lại cộng dồn toàn bộ thời gian vào thống kê. | `web/features/writing/WritingView.tsx:76-81, 237, 260, 269`; `api/validators/writing.validators.js:52, 64`; `api/services/writing.service.js:439-446, 529-536` |
| 11 | TB | Mỗi lần bấm "Lưu nháp" tạo bản ghi mới (không có API cập nhật nháp) → lịch sử nhân bản. | `web/features/writing/WritingView.tsx:227-247`; `api/services/writing.service.js:348-372`; `api/routes/writing-submissions.route.js:15-29` |
| 12 | Thấp | Mở bài từ lịch sử không khôi phục `toeic_part`, ảnh, trạng thái khóa (giữ của đề chọn trước); API chi tiết cũng không trả `toeic_part`/`image_url`. | `web/features/writing/WritingView.tsx:286-310`; `api/services/writing.service.js:300-311` |
| 13 | Thấp | Chủ đề tự do: UI báo mục tiêu 40–180 từ nhưng AI dùng 60–150; nội dung đề tự do không gửi lên, AI nhận `title` làm đề bài. | `web/features/writing/WritingView.tsx:118-123`; `api/services/writing.service.js:377, 383-384` |
| 14 | Thấp | Lối vào từ Foundation dùng `collection_id ?? unit.id` → unit không gắn collection sẽ nạp từ vựng của collection trùng số ID. | `web/features/foundation/FoundationView.tsx:245`; `web/features/writing/WritingView.tsx:131-139` |
| 15 | Thấp | Validator cho phép `min_words > max_words`; Swagger ghi `limit` mặc định 20 nhưng thực tế 100, thiếu mô tả body PUT và các lỗi 403/503. | `api/validators/writing.validators.js:28-29`; `api/docs/writing.js:52-60, 78`; `api/utils/pagination.js:5` |
| 16 | Thấp | `error_pattern` ghi bằng `corr.reason` (câu giải thích tự do) → gần như không bao giờ gộp `occurrence_count`. | `api/services/writing.service.js:430`; `api/services/errorAdaptive.service.js:25-32` |
| 17 | Thấp | Xóa bài viết một chạm, không xác nhận (ghi nhận, không tự thêm modal); lịch sử chỉ tải 30 bài, không phân trang; log lỗi gắn bài đã xóa vẫn còn. | `web/features/writing/WritingHistoryList.tsx:119-126`; `web/features/writing/WritingView.tsx:207` |
| 18 | Thấp | Admin: toast đọc `err?.error?.message` nên mất thông báo lỗi thật; MODERATOR thấy nút xóa nhưng API chỉ cho ADMIN/SUPER_ADMIN; form không chọn được `collection_id`/`stage_id`/`is_reference` (đề tạo mới không có từ điển nhanh); đề cũ có `title` NULL sẽ làm `wrTitle().trim()` ném lỗi (cần xác minh dữ liệu thật). | `admin/components/toeic-studio/toeic-studio.ts:110, 640, 670, 714, 727`; `api/routes/writing-prompts.route.js:20`; `memofit-api/prisma/schema.prisma:462` |
| 19 | Thấp | 8 đề band CEFR trong `seed_master` nhận mặc định `WRITING_PART_3`/`FREE` nên hiển thị như essay Part 3 dù là đoạn văn A1–C1. | `memofit-api/prisma/seed_master.js:1169-1181`; migration `20261126140834/migration.sql:59-62` |
| 20 | Thấp | Nội dung bài chèn thẳng vào prompt Gemini → prompt injection tự nâng điểm; JSON sai tên khóa → điểm 0 được lưu như kết quả thật. | `api/services/ai.service.js:318-321, 358-362` |
| 21 | Thấp | `writingService.ts` ép `res: any` nên type check không bắt lệch field; response danh sách đề Writing là mảng còn Speaking là object — không thống nhất giữa các trụ cột. | `web/services/writingService.ts:110-139`; `api/services/writing.service.js:102`; `api/services/toeic.service.js:680-682` |
| 22 | Thấp | Lệch tài liệu kiến trúc: enum `WRITE_*` (mục 2.1) không được trụ cột Writing dùng; tài liệu nói lỗi RFC 7807 nhưng API trả envelope `{ success:false, error }`; map ghi `/:id/evaluate` trừ credit (sai, xem #1). | `docs/architecture/toeic-4skills-system-architecture.md:46`; `docs/architecture/project-tabs-and-features-map.md:87`; `api/middleware/errorHandler.js:51-53` |
| 23 | Cao | (Đối chiếu đặc tả) Thiếu tiêu chí "mức độ hoàn thành yêu cầu đề" của BR-WRT-05: prompt AI chỉ yêu cầu `overallScore`, `grammarScore`, `vocabularyScore`, `coherenceScore`; bảng chỉ có 4 cột điểm; web chỉ hiện 3 ô thành phần. Bổ sung tiêu chí đổi hợp đồng AI, schema và giao diện cùng lúc. | `api/services/ai.service.js:325-330`; `memofit-api/prisma/schema.prisma:490-493`; `web/features/writing/WritingFeedbackPane.tsx:124-175` |
| 24 | TB | (Đối chiếu đặc tả) Không có đồng hồ đếm ngược: đồng hồ duy nhất đếm lên từ lúc mở đề (`mm:ss`), không có mốc 10 phút Part 2 hay 30 phút Part 3. Seed Part 3 đặt 120–260 từ nên bài 300 từ (mốc A2) bị báo "Vượt 40 từ". | `web/features/writing/WritingView.tsx:76-81`; `web/features/writing/WritingEditorPane.tsx:101-108, 128-129`; `memofit-api/prisma/seed_toeic_4skills.js:582-583` |
| 25 | TB | (Đối chiếu đặc tả) Part 1 không ép đúng đặc tả: seed yêu cầu "1–2 câu", 8–45 từ; không kiểm có đủ 2 từ bắt buộc hay chỉ 1 câu trước khi chấm; Part 1 dùng chung cơ chế "từ mục tiêu" với Part 2–3 (chồng lấn OQ-13). | `memofit-api/prisma/seed_toeic_4skills.js:540-549`; `api/services/writing.service.js:337-343` |
| 26 | TB | (Đối chiếu đặc tả) BR-FND-05 chỉ đạt một phần: lối vào từ Foundation lấy 5 từ đầu của Lesson/Unit đang mở, không xét học viên đã học xong hay chưa; Sổ tay gửi tới 6 từ (vượt 3–5); đề trong ngân hàng dùng từ khóa cố định, không ưu tiên từ đã học. | `web/features/foundation/FoundationView.tsx:197-206, 244-251`; `web/features/notebook/VocabularyNotebookModal.tsx:96-99`; `api/services/writing.service.js:337-340` |
| 27 | TB | (Đối chiếu đặc tả) Bài viết không gắn đề (chủ đề tự do, `promptId` rỗng) bỏ qua kiểm tra gói → giới hạn học thử BR-PAY-04 chỉ áp lên đề ngân hàng; Free luyện essay tự do tùy ý trong phạm vi lượt AI. | `api/services/writing.service.js:327-335`; `web/features/writing/WritingView.tsx:113-146` |
| 28 | Thấp | (Đối chiếu đặc tả) Trích lỗi vào Sổ lỗi lấy 2 `corrections` đầu tiên (có thể là `style`/`vocabulary`), không phải "1–2 nhóm lỗi ngữ pháp nghiêm trọng nhất"; AI không trả mức nghiêm trọng hay nhóm lỗi. | `api/services/writing.service.js:423-437`; `api/services/ai.service.js:332-339` |

## 5. Đối Chiếu Đặc Tả Nghiệp Vụ

Nguồn: `docs/architecture/memofit-business-spec.md` (2026-11-27). Đặc tả là nguồn sự thật nghiệp vụ, code là nguồn sự thật hiện trạng. Mọi đánh giá dưới đây dựa trên đọc code chưa commit, chưa chạy (trạng thái `Unverified`). Viết tắt đường dẫn như mục 4.

### 5.1. Bảng đối chiếu

| Mã BR | Yêu cầu (tóm tắt) | Hiện trạng code | Bằng chứng file:line | Việc cần làm để đạt đặc tả |
|---|---|---|---|---|
| BR-WRT-01 | Part 1: 1 ảnh + đúng 2 từ khóa bắt buộc (có thể lấy từ Nền tảng); viết 1 câu đúng ngữ pháp, khớp tranh | Một phần | Seed Part 1 có ảnh + 2 từ `colleague`, `agenda` nhưng đề ghi "1–2 câu", 8–45 từ (`memofit-api/prisma/seed_toeic_4skills.js:540-549`); không kiểm số câu/đủ 2 từ (`api/services/writing.service.js:337-343`); AI không thấy ảnh (`api/services/ai.service.js:312-321`); ảnh không tải (`web/features/writing/WritingView.tsx:32-38`) | API: kiểm 1 câu và đủ 2 từ (được đổi dạng); gửi mô tả/ảnh cho AI để chấm mức liên quan tranh; Seed: sửa đề "1 câu"; Web: sửa `resolveAssetUrl` |
| BR-WRT-02 | Part 2: email tình huống kèm yêu cầu cụ thể + đồng hồ đếm ngược 10 phút | Một phần | Seed email Part 2 có (`seed_toeic_4skills.js:558-565`); đồng hồ đếm lên từ lúc mở đề (`web/features/writing/WritingView.tsx:76-81`, `web/features/writing/WritingEditorPane.tsx:128-129`) | Web: đếm ngược 10 phút cho Part 2, xử lý khi hết giờ (chờ chốt OQ-WRT-B); DB: thời lượng theo Part (cột hoặc hằng cấu hình) |
| BR-WRT-03 | Part 3: luận quan điểm, bộ đếm số từ thời gian thực (A2: 30 phút, khoảng 300 từ) | Một phần | Bộ đếm từ/câu thời gian thực có (`web/features/writing/WritingEditorPane.tsx:73-78, 101-108`); không có mốc 30 phút; seed 120–260 từ nên 300 từ bị báo "Vượt" (`seed_toeic_4skills.js:582-583`) | Web: đồng hồ 30 phút và mốc 300 từ cho Part 3; Seed/Admin: `min_words` 300, bỏ trần thấp hơn 300 |
| BR-WRT-04 | Luyện tập thường: hiện 3–5 từ mục tiêu theo chủ đề, gõ đúng từ nào tích xanh ngay | Một phần | Chip xanh theo regex thời gian thực, khớp server (`web/features/writing/WritingEditorPane.tsx:32-40`); không ràng 3–5 từ (validator đề không giới hạn, bài tối đa 20: `api/validators/writing.validators.js:50`; Sổ tay gửi 6: `web/features/notebook/VocabularyNotebookModal.tsx:96-99`); Part 1 cũng dùng cơ chế này (OQ-13) | API + Admin: ràng 3–5 từ cho Part 2–3, đúng 2 từ cho Part 1; Web: cắt danh sách truyền vào tối đa 5 |
| BR-WRT-05 | Phản hồi 4 phần: (1) điểm 4 tiêu chí gồm hoàn thành yêu cầu đề; (2) sửa lỗi từng câu; (3) bản viết lại giữ ý người học; (4) trích 1–2 nhóm lỗi ngữ pháp nghiêm trọng nhất vào Sổ lỗi | Một phần | (1) thiếu tiêu chí hoàn thành yêu cầu đề (`api/services/ai.service.js:325-330`, `memofit-api/prisma/schema.prisma:490-493`); (2) `corrections` do AI tự liệt kê, không phủ mọi câu (`web/features/writing/WritingFeedbackPane.tsx:177-205`); (3) `modelRewrite` "giữ nguyên ý chính" có (`api/services/ai.service.js:349`); (4) lấy 2 `corrections` đầu, chỉ ở đường chấm trực tiếp (`api/services/writing.service.js:423-437`) | DB: thêm cột điểm hoàn thành yêu cầu đề; API: thêm tiêu chí vào prompt, AI trả nhóm lỗi + mức nghiêm trọng, chọn 1–2 nhóm ngữ pháp nặng nhất, ghi ở mọi đường chấm; Web: hiện đủ 4 tiêu chí |
| BR-GRD-02 | AI chấm Writing Part 1–3 với khung tiêu chí cố định theo chuẩn TOEIC để điểm ổn định | Một phần | Có chấm AI cả 3 Part; rubric là 4 điểm 0–100 chung, không theo từng Part, không định nghĩa mức điểm, không đặt `temperature` (`api/services/ai.service.js:14-18, 312-330`); đường bản nháp không truyền `toeicPart` nên Part 1/2 bị chấm như Part 3 (`api/services/writing.service.js:485-493`) | API: rubric từng Part bám tiêu chí ETS (Part 1: ngữ pháp + liên quan tranh) theo OQ-10, thang nội bộ 0–100, không quy đổi 0–200; truyền `toeicPart` ở mọi đường; cố định tham số sinh |
| BR-PAY-04 | Free học thử giới hạn (OQ-08: 1 đề đầu tiên mỗi Part); Pro mở 3 Part Writing | Một phần | Khóa theo cờ từng đề ở API (`api/services/writing.service.js:106, 172-174, 327-335`); seed Part 1 FREE, Part 2–3 PRO → Free không có đề Part 2–3; bài tự do không qua kiểm tra gói (rủi ro #27) | Seed/Admin: 1 đề FREE đầu tiên mỗi Part; chốt quyền của chủ đề tự do (OQ-WRT-C) |
| BR-PAY-05 | Free khoảng 2 lượt chấm/ngày; Pro khoảng 30–50 lượt/ngày | Mâu thuẫn | Quỹ chung `FREE_DAILY_AI_CREDITS` mặc định 5 (`api/services/subscriptionGuard.service.js:4, 15-18`); Pro không trừ (`api/services/subscriptionGuard.service.js:110-112`); đường `/:id/evaluate` không trừ lượt (`api/services/writing.service.js:457-493`) | API: mọi đường chấm đều trừ lượt; tách hạn mức chấm bài Free 2 / Pro có trần (OQ-06; phối hợp FEAT-TOEIC-003) |
| BR-ADP-01 | Ghi Sổ lỗi khi AI phát hiện lỗi ngữ pháp lặp lại; nhãn Từ vựng yếu / Ngữ pháp yếu / Part yếu | Một phần | Ghi 2 `corrections` đầu mỗi lần chấm trực tiếp, nhãn `GRAMMAR`/`VOCABULARY` + `toeic_part` (`api/services/writing.service.js:423-437`); không lọc "lặp lại"; `error_pattern` là câu giải thích tự do nên khó gộp (`api/services/errorAdaptive.service.js:25-32`); đường bản nháp không ghi | API: AI trả mã nhóm lỗi chuẩn hóa để gộp `occurrence_count`; ghi ở mọi đường chấm; quy tắc "lặp lại" theo OQ-WRT-D |
| BR-FND-05 | Từ vựng đã học xong ở Nền tảng được ưu tiên đưa vào bài luyện Writing | Một phần | Foundation mở Writing với 5 từ đầu của Lesson/Unit đang mở, không xét trạng thái đã học (`web/features/foundation/FoundationView.tsx:197-206, 244-251`); đề ngân hàng dùng từ khóa cố định (`api/services/writing.service.js:337-340`) | API: endpoint/logic chọn từ mục tiêu từ danh sách đã học (bảng tiến độ từ vựng), ưu tiên khi mở đề Part 2–3; Web: dùng danh sách đó |
| BR-ADM-05 | Admin quản lý ảnh đính kèm Writing Part 1 | Một phần | Form chỉ có ô gõ đường dẫn tranh (`admin/components/toeic-studio/toeic-studio.html:736-737`); API `POST /media/upload` có sẵn (`api/routes/media.route.js:16`) nhưng tab không dùng | Admin: nút tải ảnh dùng `upload.service.ts`; Web: sửa `resolveAssetUrl` |
| BR-LIM-03 | Trạng thái chờ rõ theo bước, chống bấm nộp lặp để không trừ oan lượt | Một phần | Nút chấm vô hiệu khi đang xử lý, chữ "Đang chấm bài...", Skeleton (`web/features/writing/WritingEditorPane.tsx:284-299`); không chia bước; API không có khóa chống trùng; lượt mất khi AI lỗi (`api/services/writing.service.js:374-387`) | API: trừ lượt sau khi AI thành công hoặc hoàn lượt, khóa chống trùng theo bài; Web: trạng thái chờ theo bước |

Tổng hợp: **Đáp ứng 0 · Một phần 11 · Chưa có 0 · Mâu thuẫn 1** (12 BR).

### 5.2. Việc cần làm theo đặc tả (xếp theo ưu tiên)
1. **[API]** Bịt đường chấm miễn phí: `POST /writing-submissions/:id/evaluate` phải kiểm gói, trừ lượt, truyền `toeicPart`, ghi Sổ lỗi như đường chấm trực tiếp (BR-PAY-05, BR-GRD-02, BR-ADP-01; rủi ro #1, #6).
2. **[DB + API + Web]** Phản hồi đủ 4 phần BR-WRT-05: thêm tiêu chí và cột "mức độ hoàn thành yêu cầu đề"; AI trả nhóm lỗi + mức nghiêm trọng; trích 1–2 nhóm lỗi ngữ pháp nặng nhất vào Sổ lỗi; web hiện đủ 4 tiêu chí (BR-WRT-05, BR-ADP-01, OQ-10).
3. **[API + DB]** Hạn mức chấm theo đặc tả: Free khoảng 2/ngày, Pro có trần, tách quỹ theo tính năng; trừ nguyên tử sau khi AI thành công hoặc hoàn lượt; khóa chống nộp trùng (BR-PAY-05, BR-LIM-03, OQ-06; phối hợp FEAT-TOEIC-003).
4. **[API]** Rubric cố định theo từng Part (Part 1 theo 2 tiêu chí ETS: ngữ pháp, liên quan tranh; Part 2–3 theo 4 tiêu chí), thang nội bộ 0–100, không quy đổi 0–200; AI nhận mô tả tranh Part 1 (BR-GRD-02, BR-WRT-01, OQ-10).
5. **[Web + DB]** Đồng hồ đếm ngược 10 phút Part 2; đồng hồ 30 phút + mốc 300 từ Part 3; seed/đề Part 3 `min_words` 300 (BR-WRT-02, BR-WRT-03, Phụ lục A2).
6. **[API + Seed + Admin]** Part 1 đúng 2 từ bắt buộc và 1 câu; danh sách 3–5 từ mục tiêu chỉ cho Part 2–3; validator ràng số từ khóa theo Part (BR-WRT-01, BR-WRT-04, OQ-13).
7. **[API + Web]** Chọn từ mục tiêu từ từ đã học ở Nền tảng (ưu tiên), tối đa 5 (BR-FND-05, BR-WRT-04).
8. **[API]** Sửa PUT đề để không đổi `access_tier` khi gửi thiếu trường (rủi ro #2; ảnh hưởng trực tiếp BR-PAY-04).
9. **[Seed + Admin + API]** Mỗi Part 1 đề FREE đầu tiên (OQ-08); chốt quyền của chủ đề tự do (BR-PAY-04, OQ-WRT-C).
10. **[Admin + Web]** Tải ảnh Part 1 qua `/media/upload`; sửa `resolveAssetUrl` (BR-ADM-05, BR-WRT-01).
11. **[Web]** Trạng thái chờ chấm theo bước (BR-LIM-03).

Các việc 2, 5, 7, 10, 11 thay đổi giao diện: chỉ thực hiện khi chủ dự án duyệt đặc tả thành yêu cầu triển khai (Strict UI Guardrails).

### 5.3. Điểm chờ chốt mới phát hiện khi đối chiếu
- **OQ-WRT-A**: ETS Part 1 gồm 5 câu trong 8 phút (Phụ lục A2); đặc tả BR-WRT-01 chỉ nói 1 ảnh, 1 câu, không có thời gian. Luyện Part 1 theo từng câu rời hay bộ 5 câu có giờ?
- **OQ-WRT-B**: Hết 10 phút Part 2 / 30 phút Part 3 thì làm gì: khóa ô viết và tự nộp chấm (tốn lượt), tự lưu nháp, hay chỉ cảnh báo?
- **OQ-WRT-C**: Chủ đề tự do (không gắn đề) có được Free dùng không và có tính vào giới hạn học thử BR-PAY-04 không?
- **OQ-WRT-D**: "Lỗi ngữ pháp lặp lại" (BR-ADP-01) và "1–2 nhóm lỗi nghiêm trọng nhất" (BR-WRT-05) cần định nghĩa chung: ghi ngay 1–2 nhóm mỗi bài hay chỉ khi nhóm đó lặp lại qua nhiều bài?

## 6. Ràng Buộc Kỹ Thuật
- Zero-Comment Policy trong code; camelCase / PascalCase / kebab-case cho API.
- Không tự thêm layout, component, modal, helperText ngoài yêu cầu (áp dụng cho xác nhận xóa, phân trang lịch sử, highlight lỗi trong editor).
- Triển khai/sửa qua `/execute FEAT-TOEIC-008` hoặc `/fix-bug`.
- Sửa `consumeAiCredit`/`assertTierAccess` là sửa code dùng chung của FEAT-TOEIC-003 (Speaking FEAT-TOEIC-007 cũng dùng); sửa `logUserError` ảnh hưởng FEAT-TOEIC-009.

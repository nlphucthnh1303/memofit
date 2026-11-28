---
id: features-toeic-feat-toeic-006-reading-toeic-part-5-7-va-gia-su-ai-socratic-khoa-ngu-canh-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-006", "toeic", "reading", "toeic", "part", "gia", "socratic", "khoa", "ngu", "canh"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-006 - Reading TOEIC Part 5–7 và gia sư AI Socratic khóa ngữ cảnh

- **Mã tính năng**: FEAT-TOEIC-006
- **Mục tiêu tính năng**: Trụ cột Reading cho học viên: luyện TOEIC Part 5 (điền câu), Part 6 (điền đoạn) và Part 7 (đọc hiểu đa đoạn) qua API luyện tập dùng chung, đoạn văn hiển thị cạnh câu hỏi. Khi trả lời sai, học viên mở Gia sư AI (Gemini) ở chế độ `SOCRATIC` (gợi mở manh mối, không nói đáp án) hoặc `EXPLAIN` (giải thích đầy đủ); prompt được kèm nội dung đoạn văn (`passageContent`) để AI bám ngữ cảnh bài đọc, và loại lỗi do AI phân tích được ghi vào `user_error_logs`.
- **Trạng thái**: Unverified (code đã viết, chưa commit, chưa chạy kiểm chứng)
- **Phạm vi phụ trách**: Full-stack — `memofit-api` (`POST /ai/analyze-error`: `ai.route.js`, `ai.controller.js`, `ai.service.js`, `analyzeErrorSchema`; dùng chung `/toeic/practice` với FEAT-TOEIC-005) và `memofit-web` (`ReadingView`, `AiTutorDrawer`, `learningService`, `toeicService`).
- **Kế hoạch tổng**: FEAT-TOEIC-001 (xác minh và chốt bản tái cấu trúc)
- **Thay thế tài liệu cũ**: FEAT-AI-005, FEAT-UIWEB-013, FEAT-LEARNING-004, FEAT-UIWEB-010

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-RDG-01, BR-RDG-02, BR-RDG-03, BR-RDG-04, BR-RDG-05, BR-RDG-06, BR-TUT-01, BR-TUT-02, BR-TUT-03, BR-TUT-04, BR-PAY-06, BR-GRD-01, BR-ADP-01, BR-LIM-03
> - Chênh lệch với đặc tả: (1) Trợ lý chỉ mở sau khi đã nộp sai và đáp án đã hiện; không có nấc 2 "chỉ dòng chứa thông tin", không có ví dụ tương tự, không có chỉ dẫn từ chối lạc đề (BR-TUT-02..04). (2) Free dùng trợ lý không giới hạn thay vì khoảng 5 câu/ngày (BR-PAY-06). (3) Chưa có đánh dấu dẫn chứng, giải thích phương án nhiễu, tra/lưu từ trên bài đọc; Part 6 thiếu 4 chỗ trống, Part 7 chưa cố định cột văn bản và chưa đa đoạn (BR-RDG-02..06).
> - Sai lệch với code: Rủi ro #1 (Cao) — `analyze-error` không trừ hạn mức AI (`memofit-api/src/controllers/ai.controller.js:128-184`); Rủi ro #2 (Cao) — server tin `questionText`/`correctAnswer`/`passageContent` do client gửi, không giới hạn độ dài (`ai.controller.js:130-162`, `memofit-api/src/validators/admin.validators.js:243-251`).
> - Điểm chờ chốt: OQ-16, OQ-06; đề xuất bổ sung về nguồn dữ liệu dẫn chứng/phương án nhiễu, điểm mở trợ lý khi chưa nộp, nguồn tra nghĩa từ (xem mục 5.3).

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: [ Model: Gemini Pro ] | [ Thinking: High ]
- **Lý do**: `POST /ai/analyze-error` không trừ AI credit, không kiểm tra tier và tin hoàn toàn `correctAnswer`/`passageContent` do client gửi (chi phí Gemini không giới hạn, prompt injection, lộ nội dung PRO); "khóa ngữ cảnh" và "không lộ đáp án" chỉ nằm trong prompt; UI hiện đáp án trước khi gợi ý Socratic. Việc sửa chạm đồng thời hợp đồng API (server tự lấy đáp án theo `questionId`), quyền/credit và UI, khoảng 6–7 file ở 2 repo.
- **Hành động đề xuất cho bạn**: Chuyển sang Gemini Pro + Thinking High trước khi gõ `/execute FEAT-TOEIC-006`; chốt trước với FEAT-TOEIC-003 thứ tự gọi `consumeAiCredit` so với lời gọi AI.

---

## 1. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · Route AI | `memofit-api/src/routes/ai.route.js` | Không đổi (git sạch) | `POST /analyze-error` chỉ có `auth` + `validate({ body: analyzeErrorSchema })`, không `requireRole` |
| API · Validator | `memofit-api/src/validators/admin.validators.js` | Modified | `analyzeErrorSchema` thêm `passageContent`, `mode`, `hintLevel`, `questionId` |
| API · Controller | `memofit-api/src/controllers/ai.controller.js` | Modified | `analyzeError`: tra `questions` theo `questionId`, chọn passage, gọi AI, ghi `user_error_logs` |
| API · Service | `memofit-api/src/services/ai.service.js` | Modified | `analyzeGrammarError(questionText, userAnswer, correctAnswer, { passageContent, mode, hintLevel })`: 2 prompt SOCRATIC/EXPLAIN, trả `evidence_clue`, `revealAnswer` |
| API · Swagger | `memofit-api/src/docs/ai.js` | Không đổi | Mô tả `/ai/analyze-error` vẫn chỉ có 3 field cũ |
| API · Practice | `memofit-api/src/routes/toeic.route.js`, `src/controllers/toeic.controller.js`, `src/services/toeic.service.js`, `src/validators/toeic.validators.js` | Created | Dùng chung FEAT-TOEIC-005: `GET /toeic/practice?skill=READING`, `POST /toeic/practice/:id/submit` (nhánh `COLLOCATION_MATCHING`, `SENTENCE_BUILDING`, nhánh mặc định cho `MULTIPLE_CHOICE`/`SENTENCE_INSERTION`/`PARAPHRASE`/`ERROR_CORRECTION`) |
| API · Phụ thuộc | `memofit-api/src/services/errorAdaptive.service.js` | Created | `logUserError` được gọi từ cả submit và analyze-error (chi tiết thuộc FEAT-TOEIC-009) |
| API · Phụ thuộc | `memofit-api/src/services/subscriptionGuard.service.js` | Created | `assertTierAccess` (submit); `consumeAiCredit` có sẵn nhưng analyze-error không gọi (FEAT-TOEIC-003) |
| DB · Schema | `memofit-api/prisma/schema.prisma` | Modified | Enum `question_mode` thêm `COLLOCATION_MATCHING`, `SENTENCE_INSERTION`, `PARAPHRASE`, `SENTENCE_BUILDING`, `ERROR_CORRECTION`; cột mới của `questions`; `reading_passages` không đổi |
| DB · Migration | `memofit-api/prisma/migrations/20261126140834_add_toeic_4skills_and_adaptive/migration.sql` | Created | SQL enum, cột `questions`, `user_error_logs` |
| DB · Seed | `memofit-api/prisma/seed_toeic_4skills.js` | Created | 2 `reading_passages` (Part 6 memo, Part 7 notice + reply) và 5 câu `READING` |
| Web · View | `memofit-web/src/features/reading/ReadingView.tsx` | Created | Tab Reading: lọc Part, passage 2 cột, chọn đáp án, mở gia sư AI khi sai |
| Web · Component | `memofit-web/src/features/lesson/AiTutorDrawer.tsx` | Modified | Drawer gia sư: `revealAnswer`, `evidence_clue`, nút "Xem đáp án & giải thích đầy đủ"; đổi import sang `ui/button`, `ui/badge` |
| Web · Service | `memofit-web/src/services/learningService.ts` | Modified | `analyzeError` nhận payload mới, type `AnalyzeErrorPayload`/`AnalyzeErrorFeedback`; `startStageSession`/`completeStageSession` còn nhưng không còn nơi gọi |
| Web · Service | `memofit-web/src/services/toeicService.ts` | Created | `getPractice`, `submitPractice` và các type luyện tập |
| Web · App | `memofit-web/src/App.tsx` | Modified | Render `ReadingView` khi `activeTab === 'reading'` (dòng 121) |
| Web · Đã xóa | `memofit-web/src/features/lesson/LessonModal.tsx` | Deleted | Nơi gọi cũ của `AiTutorDrawer`, `startStageSession`, `completeStageSession`, `analyzeError` dạng 3 tham số |
| E2E | `e2e/specs/02-curriculum-learning-loop.spec.ts` | Modified | Một phần: chọn đúng đáp án Part 5 (dòng 92–96); chưa có bước gọi gia sư AI |

## 2. Chi Tiết API

Các endpoint đều truy cập được qua cả `/api/v1/...` và `/api/...` (web dùng `/api`).

### 2.1. `GET /api/v1/toeic/practice` (skill `READING`)
- Hợp đồng đầy đủ (quyền, query, envelope, khóa PRO, tác dụng phụ reset credit) giống FEAT-TOEIC-005 mục 2.1.
- Web Reading gửi `skill=READING` và `part=PART_5|PART_6|PART_7` (bỏ `part` khi chọn "Tất cả").
- Câu không khóa có `passage { id, title, content, level, audio_url }` khi có `passage_id` (Part 6/7); câu PRO bị khóa trả bản rút gọn, không kèm `passage`. Câu `is_approved = false` không trả cho người học.
- Response vẫn chứa `metadata`: với `ERROR_CORRECTION` lộ `errorTarget`/`correction`, với `COLLOCATION_MATCHING` lộ `pairs` đúng (seed hiện gắn hai dạng này với skill `FOUNDATION`, không phải `READING`).

### 2.2. `POST /api/v1/toeic/practice/:id/submit` (câu Reading)
- Quyền, body, envelope, lỗi và tác dụng phụ giống FEAT-TOEIC-005 mục 2.2 (`assertTierAccess` → 403 `PRO_REQUIRED`; sai → `logUserError` với `errorCategory: 'GRAMMAR'`, `sourceType: 'QUIZ'`, `errorPattern` = `grammar_point` hoặc `"Sai dạng bài <toeic_part>"`; luôn `recordDailyActivity`).
- Chấm theo `question_type` (`toeic.service.js:521-561`):
  - `MULTIPLE_CHOICE`, `SENTENCE_INSERTION`, `PARAPHRASE`, `ERROR_CORRECTION` (và mọi dạng không có nhánh riêng): `normalizeSentence(answer) === normalizeSentence(correct_answer)`.
  - `COLLOCATION_MATCHING`: `answer` là mảng `{ left, right }` cùng số lượng với `metadata.pairs`, mọi cặp chuẩn đều xuất hiện trong bài nộp (không phân biệt thứ tự, so `normalizeToken`).
  - `SENTENCE_BUILDING`: `answer` là mảng token (nối bằng khoảng trắng) hoặc chuỗi; so `normalizeSentence` với `correct_answer`.
- Response dùng cho Reading: `isCorrect`, `correctAnswer`, `explanation`, `passageContent` (nội dung passage của câu hoặc `null`).

### 2.3. `POST /api/v1/ai/analyze-error`
- **Quyền**: `auth` (mọi role đăng nhập, `ai.route.js:11`). Không `requireRole`, không kiểm tra `access_tier`, **không trừ AI credit**.
- **Request (body, `analyzeErrorSchema` — `admin.validators.js:243-251`)**:
  - `questionText`: chuỗi trim, tối thiểu 1 ký tự (bắt buộc).
  - `userAnswer`: chuỗi trim, tối thiểu 1 ký tự (bắt buộc).
  - `correctAnswer`: chuỗi trim, tối thiểu 1 ký tự (bắt buộc).
  - `passageContent`: chuỗi hoặc `null`, tùy chọn, không giới hạn độ dài (chỉ bị chặn bởi `express.json({ limit: '1mb' })`).
  - `mode`: `'SOCRATIC' | 'EXPLAIN'`, mặc định `'SOCRATIC'`.
  - `hintLevel`: số nguyên 1–3, mặc định 1.
  - `questionId`: số nguyên dương hoặc `null`, tùy chọn.
- **Xử lý** (`ai.controller.js:128-184`): có `questionId` → `prisma.questions.findFirst({ where: { id, is_delete: '0' }, include: { passage: { select: { content: true } } } })` (không lọc `is_approved`, không xét `access_tier`); passage đưa vào prompt = `passageContent` của client nếu khác rỗng, ngược lại lấy passage của câu trong DB; `questionText`, `userAnswer`, `correctAnswer` luôn lấy từ body, không đối chiếu với DB.
- **Response 200**: `{ success: true, data: { explanation, error_pattern, suggestion, evidence_clue, revealAnswer }, timestamp }` (không có `message`). `revealAnswer = false` chỉ khi `mode = 'SOCRATIC'` và `hintLevel < 2`.
- **Lỗi**: 400 `VALIDATION_ERROR`; 401; 503 `AI_UNAVAILABLE` "Dịch vụ AI hiện không khả dụng" cho mọi lỗi phía AI (thiếu `GEMINI_API_KEY`, lỗi gọi Gemini, JSON không parse được). Server không có nội dung dự phòng giả.
- **Tác dụng phụ**: một lời gọi Gemini (`GEMINI_MODEL_NAME`, mặc định `gemini-2.5-flash`, `responseMimeType: 'application/json'`); nếu AI trả `error_pattern` khác rỗng → `logUserError` (ngoài transaction) với `skill` = skill của câu hoặc `'READING'`, `toeic_part` của câu, `errorCategory: 'GRAMMAR'`, `sourceType: 'QUIZ'`, `detail: { userAnswer, correctAnswer }`. Không ghi `users.ai_credits_remaining`.

## 3. Phương Án & Từng Bước Thực Hiện

### 3.1. Tầng Dữ Liệu (as-built + việc còn lại)
**As-built**
- `reading_passages` (có từ trước, không đổi): `id`, `title`, `content` (TEXT), `level`, `audio_url`, `is_delete`; `questions.passage_id` FK ON DELETE SET NULL.
- Migration `20261126140834` thêm 5 giá trị enum cho Reading/Foundation và các cột `skill`, `toeic_part`, `metadata`, `access_tier`, `grammar_point`, `cefr_level`... cho `questions`.
- Seed (`seed_toeic_4skills.js:273-285, 431-523`): passage Part 6 "Internal Office Software Rollout Memo" (B1, 3 chỗ trống [1]..[3]) và passage Part 7 "Harbor Logistics Vendor Notice & Reply" (B2); 5 câu `READING`: PART_5 `MULTIPLE_CHOICE` "efficiently" (FREE), PART_5 `MULTIPLE_CHOICE` "comply with" (FREE, thuộc collection PRO), PART_6 `SENTENCE_INSERTION` cho vị trí [3] (FREE), PART_7 `PARAPHRASE` (PRO), PART_5 "Should" (`is_ai_generated`, `is_approved = false`).

**Việc còn lại**
1. Xác minh migration/seed trên DB dev (dùng chung bước với FEAT-TOEIC-005).
2. Passage Part 6 có 3 chỗ trống nhưng chỉ có câu hỏi cho [3]: bổ sung câu cho [1], [2] hoặc sửa nội dung.
3. Thống nhất tier giữa collection và câu (Rủi ro #7).

### 3.2. Tầng Logic Nghiệp Vụ (as-built + việc còn lại)
**As-built**
- Chấm Reading qua `submitPracticeExercise` (nhánh mặc định so `normalizeSentence`).
- `analyzeGrammarError` (`ai.service.js:222-296`): `isSocratic = mode === 'SOCRATIC' && hintLevel < 2`; passage được bọc trong khối `"""` và chèn vào prompt; prompt SOCRATIC chứa đáp án đúng kèm lời dặn "TUYỆT ĐỐI KHÔNG tiết lộ"; parse JSON, `trim` 4 field và thêm `revealAnswer = !isSocratic`; mọi lỗi → 503 `AI_UNAVAILABLE`.
- `analyzeError` controller ghi `user_error_logs` theo `error_pattern` của AI.

**Việc còn lại**
1. Gọi `subscriptionGuard.consumeAiCredit` như các endpoint AI khác (`writing.service.js:374`, `toeic.service.js:787`) và trả `aiCreditsRemaining`; chốt thứ tự trừ credit so với lời gọi AI cùng FEAT-TOEIC-003.
2. Khi có `questionId`: lấy `question_text`, `correct_answer`, `passage.content` từ DB (bỏ giá trị client), chỉ nhận câu đã duyệt, gọi `assertTierAccess(access_tier)`; cân nhắc bắt buộc `questionId` với người học.
3. Giới hạn độ dài `questionText`, `userAnswer`, `correctAnswer`, `passageContent`.
4. Thêm kiểm tra phía server cho SOCRATIC: output chứa nguyên văn `correctAnswer` thì gọi lại hoặc che (hiện chỉ dựa vào prompt).
5. Tránh ghi lỗi trùng cho một lần sai (submit đã ghi theo `grammar_point`, mỗi lần gọi AI lại ghi theo `error_pattern` tự do) — phối hợp FEAT-TOEIC-009.
6. Chặn phần tử `null` trong `answer` của `COLLOCATION_MATCHING` để tránh 500.
7. Cập nhật Swagger `src/docs/ai.js` cho 4 field mới.

### 3.3. Tầng Giao Diện (as-built + việc còn lại)
**As-built**
- `ReadingView.tsx`: tab lọc `ALL/PART_5/PART_6/PART_7`; câu có `passage` chia lưới 12 cột (passage 6 cột, câu hỏi 6 cột từ màn hình `lg`); option là nút, bấm là nộp; kết quả đúng/sai kèm giải thích; khi sai có nút "Hỏi Gia sư AI (Socratic)"; câu khóa hiển thị thẻ PRO + "Mở khóa PRO".
- `AiTutorDrawer.tsx`: drawer trượt từ dưới, hiển thị đáp án đã chọn, đáp án đúng hoặc "Đang ẩn", manh mối/giải thích, `evidence_clue`, `suggestion`, nút "Xem đáp án & giải thích đầy đủ" (gọi lại ở chế độ `EXPLAIN`) và "Tiếp tục luyện tập".

**Việc còn lại** (không thêm component/layout mới)
1. Quyết định nghiệp vụ: khung kết quả hiện "Chưa đúng (Đáp án: …)" ngay khi sai, mâu thuẫn với mô tả "gợi mở manh mối trước" trên chính màn hình (Rủi ro #5).
2. `AiTutorDrawer`: chỉ hiện đáp án khi `revealAnswer === true`; `ReadingView` reset `tutorFeedback` về `null` khi mở lượt mới.
3. Lỗi AI (và `AI_CREDITS_EXHAUSTED` sau khi có trừ credit) báo bằng toast sẵn có thay vì đưa thông báo lỗi vào ô manh mối; cập nhật số credit hiển thị qua `useGameStore().setAiCreditsRemaining` như `AdaptiveView`.
4. Áp chính sách nộp lại; đo `studyTimeSeconds` thật thay hằng số 40.
5. Dọn `startStageSession`, `completeStageSession`, `StageSessionData` và overload 3 tham số của `analyzeError` sau khi xác nhận không còn dùng.

### 3.4. Các bước xác minh để chuyển trạng thái sang Verified
1. Migration + seed như FEAT-TOEIC-005 (bước 1–2), rồi `SELECT id, toeic_part, question_type, access_tier, passage_id, is_approved FROM questions WHERE skill = 'READING' AND is_delete = '0' ORDER BY toeic_part, id;` → 5 dòng, 1 dòng `is_approved = false`.
2. Đăng nhập `learner@memofit.vn` / `Learner@123456`, `GET /api/v1/toeic/practice?skill=READING` → 4 item; PART_7 `isLocked: true`, không có `passage`; PART_6 có `passage.content`.
3. Nộp PART_5 với `"efficient"` → `isCorrect: false`, `correctAnswer: "efficiently"`, 1 dòng `user_error_logs` `error_pattern = 'Word Family (-tion / -ive / -ly)'`.
4. Ghi lại `SELECT ai_credits_remaining FROM users WHERE email = 'learner@memofit.vn';`, gọi `POST /api/v1/ai/analyze-error` (môi trường có `GEMINI_API_KEY`) với `mode: 'SOCRATIC'`, `hintLevel: 1`, `questionId` câu PART_5 → 200, `revealAnswer: false`; kiểm tra `explanation`/`suggestion`/`evidence_clue` không chứa "efficiently"; đọc lại `ai_credits_remaining` (hiện dự kiến không đổi — Rủi ro #1).
5. Gọi 6 lần liên tiếp bằng learner FREE (`dailyLimit` 5) → kỳ vọng lần 6 trả 403 `AI_CREDITS_EXHAUSTED` (hiện dự kiến vẫn 200).
6. Learner FREE gọi với `questionId` câu PART_7 (PRO) → kỳ vọng 403 `PRO_REQUIRED` (hiện dự kiến 200, prompt chứa passage PRO).
7. Gửi `questionId` hợp lệ kèm `passageContent`/`correctAnswer` tùy ý → quan sát server dùng dữ liệu client (Rủi ro #2).
8. Bỏ `GEMINI_API_KEY` ở môi trường thử → 503 `AI_UNAVAILABLE`; drawer hiển thị thông báo lỗi, không có nội dung gia sư giả; không phát sinh `user_error_logs` từ analyze-error.
9. Validation: thiếu `correctAnswer` → 400; `mode: 'X'` → 400; `hintLevel: 4` → 400; không có token → 401.
10. Web (`./memofit run`), tab Reading: Part 6/7 hiển thị 2 cột ở màn hình lớn; chọn sai → nút "Hỏi Gia sư AI (Socratic)" → drawer "Gợi ý Socratic — Tự kiểm tra lại"; bấm "Xem đáp án & giải thích đầy đủ" → "Phân tích chi tiết" có đáp án; "Tiếp tục luyện tập" đóng drawer.
11. Chạy `e2e/specs/02-curriculum-learning-loop.spec.ts` (bước Reading) và bổ sung kịch bản gia sư AI.
12. `cd memofit-web && node_modules/.bin/tsc -p tsconfig.app.json --noEmit` (đã chạy ngày 2026-11-27: 0 lỗi) và `python3 .agents/scripts/lint_rules.py --files <các file đã sửa>`.

## 4. Rủi Ro & Điểm Cần Xác Minh

| # | Mức | Mô tả | Bằng chứng (file:line) |
|---|---|---|---|
| 1 | Cao | `analyze-error` không trừ AI credit: controller không gọi `consumeAiCredit` (chỉ writing evaluate, speaking submit, adaptive drill có gọi) → tài khoản FREE dùng Gemini không giới hạn. Trái tài liệu kiến trúc ghi "trừ 1 AI credit với Free". | `memofit-api/src/controllers/ai.controller.js:128-184`; `memofit-api/src/routes/ai.route.js:11`; `memofit-api/src/services/writing.service.js:374`; `memofit-api/src/services/toeic.service.js:787,971`; `docs/architecture/project-tabs-and-features-map.md:88` |
| 2 | Cao | Server tin dữ liệu client: `questionText`, `correctAnswer` luôn lấy từ body, `passageContent` của client được ưu tiên hơn passage trong DB, không giới hạn độ dài (tới 1 MB) → endpoint thành proxy Gemini tùy ý cho mọi user đăng nhập, dễ prompt injection; "khóa ngữ cảnh" có thể bị thay bằng nội dung bất kỳ. | `memofit-api/src/controllers/ai.controller.js:130-162`; `memofit-api/src/validators/admin.validators.js:243-251`; `memofit-api/src/app.js:33`; `memofit-api/src/services/ai.service.js:231-242` |
| 3 | TB | "Khóa ngữ cảnh" và "không lộ đáp án" chỉ thực hiện ở prompt: đáp án đúng được chèn 3 lần vào prompt SOCRATIC kèm lời dặn "TUYỆT ĐỐI KHÔNG tiết lộ"; server không kiểm tra output có chứa đáp án hay có bám passage không. | `memofit-api/src/services/ai.service.js:235-257,283-289` |
| 4 | TB | Không kiểm tra tier/duyệt khi tra `questionId`: FREE gửi `questionId` của câu PRO (PART_7) → server nạp passage PRO vào prompt, `evidence_clue` có thể trích nguyên văn; câu chưa duyệt cũng tra được. | `memofit-api/src/controllers/ai.controller.js:143-151`; `memofit-api/prisma/seed_toeic_4skills.js:485-506` |
| 5 | TB | UI lộ đáp án trước gợi ý Socratic: khung kết quả ghi "Chưa đúng (Đáp án: …)" ngay khi sai; drawer coi `feedback` rỗng là hiện đáp án (`revealAnswer !== false`) và `ReadingView` không reset feedback cũ khi mở lượt mới → đáp án hiện trong lúc tải. Mâu thuẫn với mô tả trên chính màn hình. | `memofit-web/src/features/reading/ReadingView.tsx:91-97,136,254`; `memofit-web/src/features/lesson/AiTutorDrawer.tsx:34,83-88` |
| 6 | TB | Ghi lỗi trùng cho một lần sai: submit ghi theo `grammar_point`, mỗi lần gọi AI (SOCRATIC rồi EXPLAIN) ghi thêm theo `error_pattern` tự do do AI đặt; ghi ngoài transaction sau khi AI đã trả lời (lỗi ghi làm hỏng response dù AI thành công). | `memofit-api/src/services/toeic.service.js:583-600`; `memofit-api/src/controllers/ai.controller.js:164-178` |
| 7 | TB | Lệch tier và nộp lại không giới hạn (như FEAT-TOEIC-005): câu PART_5 "comply with" thuộc collection PRO nhưng `access_tier = 'FREE'`; option vẫn bấm lại được sau khi có kết quả, mỗi lần cộng 40 giây học và 1 từ nếu đúng. | `memofit-api/prisma/seed_toeic_4skills.js:133,448,460`; `memofit-web/src/features/reading/ReadingView.tsx:76,233` |
| 8 | Thấp | `COLLOCATION_MATCHING`: phần tử `null` trong mảng `answer` (validator cho phép `z.any()`) → `p.left` ném TypeError → 500. | `memofit-api/src/services/toeic.service.js:522-532`; `memofit-api/src/validators/toeic.validators.js:17` |
| 9 | Thấp | GET lộ đáp án qua `metadata` của `ERROR_CORRECTION` (`errorTarget`, `correction`) và `COLLOCATION_MATCHING` (`pairs`); nhánh mặc định coi `correct_answer = null` và `answer = ""` là đúng. | `memofit-api/src/services/toeic.service.js:115-119,557-561`; `memofit-api/prisma/seed_toeic_4skills.js:298-305,341-345` |
| 10 | Thấp | `ReadingView` chỉ render câu có `options`; câu `READING` dạng `COLLOCATION_MATCHING`/`SENTENCE_BUILDING` sẽ không có cách trả lời (UI hai dạng này chỉ có ở `FoundationView`). Passage Part 6 có 3 chỗ trống nhưng chỉ 1 câu hỏi. | `memofit-web/src/features/reading/ReadingView.tsx:226-240`; `memofit-web/src/features/foundation/FoundationView.tsx:757,809`; `memofit-api/prisma/seed_toeic_4skills.js:277,472` |
| 11 | Thấp | `SOCRATIC` với `hintLevel` ≥ 2 tự chuyển thành `EXPLAIN` (lộ đáp án); `hintLevel` 3 không khác 2. | `memofit-api/src/services/ai.service.js:230` |
| 12 | Thấp | Lỗi AI ở web được hiển thị như nội dung gia sư: `catch` gán thông báo lỗi vào `explanation` trong ô "Manh mối Socratic", không có nút thử lại. Server không có fallback giả nhưng gộp mọi lỗi AI thành 503 và không log lỗi gốc. | `memofit-web/src/features/reading/ReadingView.tsx:109-114`; `memofit-api/src/services/ai.service.js:290-295` |
| 13 | Thấp | Code chết và tài liệu lệch: `startStageSession`/`completeStageSession`/`StageSessionData` và overload 3 tham số của `analyzeError` không còn nơi gọi (nơi gọi cũ `LessonModal.tsx` đã xóa, endpoint curriculum vẫn còn); Swagger `/ai/analyze-error` chỉ có 3 field; bảng kiến trúc ghi Part 6 là `CLOZE_TEST`, seed dùng `SENTENCE_INSERTION`. | `memofit-web/src/services/learningService.ts:59-89`; `memofit-api/src/routes/curriculum.route.js:26-27`; `memofit-api/src/docs/ai.js:65-87`; `docs/architecture/toeic-4skills-system-architecture.md:44`; `memofit-api/prisma/seed_toeic_4skills.js:467,471` |
| 14 | TB | Seed để câu PART_6 `access_tier = 'FREE'` trong khi BR-PAY-03 chỉ cho Free bộ mẫu Part 1, 2, 5. Phát hiện khi đối chiếu. | `memofit-api/prisma/seed_toeic_4skills.js:463-484` |
| 15 | TB | Gọi trợ lý trùng: bấm nền đóng drawer khi đang tải rồi bấm lại "Hỏi Gia sư AI" tạo lời gọi AI thứ hai; nút không khóa theo `tutorLoading`, phản hồi đến muộn ghi đè phản hồi mới. Khi có trừ hạn mức sẽ trừ hai lần (BR-LIM-03). | `memofit-web/src/features/reading/ReadingView.tsx:91-118,257`; `memofit-web/src/features/lesson/AiTutorDrawer.tsx:45` |
| 16 | Thấp | `VocabularyNotebookModal.tsx` không được import ở đâu trong web, nên "sổ từ vựng" mà BR-RDG-06 cần lưu vào chưa có điểm vào trên giao diện (cần xác minh tính năng sở hữu). | `memofit-web/src/features/notebook/VocabularyNotebookModal.tsx` (không có nơi import); `memofit-web/src/services/vocabularyService.ts:70-84` |

## 5. Đối Chiếu Đặc Tả Nghiệp Vụ

Nguồn: `docs/architecture/memofit-business-spec.md` (rà soát 2026-11-27). Cột "Hiện trạng code" phản ánh code chưa commit, chưa chạy kiểm chứng.

### 5.1. Bảng đối chiếu quy tắc

| Mã BR | Yêu cầu (tóm tắt) | Hiện trạng code (Đáp ứng / Một phần / Chưa có / Mâu thuẫn) | Bằng chứng file:line | Việc cần làm để đạt đặc tả |
|---|---|---|---|---|
| BR-RDG-01 | Part 5: câu đơn 1 chỗ trống, kiểm tra ngữ pháp và từ vựng đã học ở Nền tảng | Một phần | Câu PART_5 1 chỗ trống, gắn `collection_id`/`vocabulary_tags` của chủ đề Nền tảng (`seed_toeic_4skills.js:431-462`); API không lọc/ưu tiên theo từ học viên đã học (`toeic.service.js:459-492`) | Ưu tiên câu chứa từ/cấu trúc học viên đã học (dựa `user_vocabulary_progress`), phối hợp FEAT-TOEIC-004 |
| BR-RDG-02 | Part 6: đoạn ngắn 4 chỗ trống, gồm điền từ và điền nguyên câu | Một phần | Có dạng điền câu `SENTENCE_INSERTION` (`seed_toeic_4skills.js:463-484`); passage seed 3 chỗ trống, 1 câu hỏi (`seed_toeic_4skills.js:277,472`); web lặp passage trong từng thẻ câu, không gom nhóm (`ReadingView.tsx:166-219`) | Passage 4 chỗ trống với 4 câu (điền từ + điền câu); API/web gom theo `passage_id`, hiển thị passage một lần |
| BR-RDG-03 | Part 7 đoạn đơn & đa đoạn, chia đôi màn hình (trái văn bản, phải câu hỏi), không cuộn liên tục | Một phần | Lưới 2 cột từ màn hình `lg` (`ReadingView.tsx:210-221`), cột văn bản không cố định/không cuộn riêng; mỗi câu gắn 1 passage (`schema.prisma:394,426`); đa đoạn gộp vào 1 `content` (`seed_toeic_4skills.js:280-285`) | Cột văn bản cố định, cuộn riêng; nhiều câu trên một màn; hỗ trợ nhiều văn bản trong một nhóm |
| BR-RDG-04 | Khi xem kết quả, bôi sáng câu/đoạn chứa thông tin trả lời từng câu | Chưa có | Passage là văn bản thuần (`ReadingView.tsx:211-218`); schema không có trường vị trí dẫn chứng; `evidence_clue` chỉ là chuỗi AI trong drawer khi gọi trợ lý (`AiTutorDrawer.tsx:108-113`) | Thêm dữ liệu dẫn chứng theo câu, API trả sau khi nộp, web bôi sáng; Highlight là quyền Pro (BR-PAY-03, OQ-07) |
| BR-RDG-05 | Giải thích ngắn vì sao từng phương án khác sai | Chưa có | Chỉ có một `explanation` cho đáp án đúng (`schema.prisma:415`; `seed_toeic_4skills.js:442`); chế độ AI `EXPLAIN` chỉ giải thích phương án học viên chọn (`ai.service.js:258-278`) | Thêm giải thích theo từng phương án (biên tập viên nhập), trả sau khi nộp, hiển thị cạnh lựa chọn |
| BR-RDG-06 | Nhấn một từ trên bài đọc để xem nghĩa và lưu về sổ từ vựng Nền tảng | Chưa có | `ReadingView` không có xử lý chọn từ (`ReadingView.tsx:217`); API sổ từ đã có (`vocabularies.route.js:46-50,57`) nhưng chưa được dùng ở Reading | Tách từ trong passage thành phần tử bấm được, tra `GET /vocabularies/search/:keyword/:limit`, lưu `POST /vocabularies/saved` hoặc `/vocabularies/personal-save` |
| BR-TUT-01 | Mở trợ lý → tự nạp đoạn văn, câu hỏi, đáp án đúng, giải thích gốc, phương án vừa chọn sai | Một phần | Web tự gửi câu hỏi, lựa chọn, đáp án, passage, `questionId` (`ReadingView.tsx:99-107`); server lấy câu hỏi/đáp án từ client, chỉ dùng passage DB khi client không gửi (`ai.controller.js:130-151`); prompt không có giải thích gốc (`ai.service.js:235-278`) | Server tự nạp `question_text`, `correct_answer`, `explanation`, passage theo `questionId`; client chỉ gửi `questionId` + lựa chọn |
| BR-TUT-02 | Trước khi nộp: từ chối đưa đáp án, gợi ý nấc 1 (từ khóa/loại kiến thức) → nấc 2 (dòng chứa thông tin) → chỉ giải chi tiết khi đã chọn đáp án hoặc bấm "Xem giải thích đầy đủ" | Mâu thuẫn | Trợ lý chỉ mở sau khi nộp sai (`ReadingView.tsx:256-261`), lúc đó đáp án đã hiện trong khung kết quả (`ReadingView.tsx:254`); drawer hiện đáp án khi chưa có phản hồi (`AiTutorDrawer.tsx:34`); `hintLevel ≥ 2` chuyển thẳng sang giải thích đầy đủ, không có nấc 2 (`ai.service.js:230`) | Thêm điểm mở trợ lý khi chưa nộp, nấc 1/nấc 2 riêng, chỉ giải chi tiết khi bấm "Xem giải thích đầy đủ"; không hiện đáp án trước đó |
| BR-TUT-03 | Sau khi nộp: phân tích vì sao lựa chọn sai rơi vào bẫy + 1 ví dụ tương tự | Một phần | Sau khi nộp mặc định gọi `SOCRATIC` (`ReadingView.tsx:257`); `EXPLAIN` giải thích vì sao sai/đúng, mẹo nhớ, dẫn chứng, không có ví dụ tương tự (`ai.service.js:258-278`) | Prompt sau khi nộp phân tích bẫy, trả thêm 1 ví dụ tương tự (field mới) |
| BR-TUT-04 | Chỉ trả lời quanh bài học hiện tại, lịch sự từ chối yêu cầu lạc đề | Một phần | UI không có khung chat tự do (`AiTutorDrawer.tsx:15-23`); nhưng API nhận nội dung tùy ý, không giới hạn độ dài (`admin.validators.js:243-251`; `ai.controller.js:130-162`); prompt không có chỉ dẫn từ chối lạc đề (`ai.service.js:235-278`) | Nạp ngữ cảnh từ DB, giới hạn độ dài, thêm chỉ dẫn từ chối lạc đề và kiểm tra phía server |
| BR-PAY-06 | Trợ lý: Free khoảng 5 câu hỏi/ngày; Pro hạn mức mở rộng | Mâu thuẫn | `analyzeError` không gọi `consumeAiCredit` (`ai.controller.js:128-184`); hạn mức chỉ áp ở chấm Writing/Speaking và sinh bài Adaptive (`writing.service.js:374`; `toeic.service.js:787,971`); quỹ chung `ai_credits_remaining` mặc định 5 (`subscriptionGuard.service.js:4,106-134`) | Áp hạn mức trợ lý tại API (Free 5/ngày, Pro mở rộng), trả số lượt còn lại; chốt OQ-16, OQ-06 |
| BR-GRD-01 (Reading) | Chấm trắc nghiệm Reading Part 5–7 bằng quy tắc xác định, không AI | Đáp ứng | `submitPracticeExercise` chấm bằng `normalizeSentence`, không gọi AI (`toeic.service.js:557-561`); AI chỉ dùng ở trợ lý riêng | Giữ nguyên |
| BR-ADP-01 (Reading) | Sai câu Reading → tự ghi Sổ lỗi, nhãn Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu | Một phần | Câu sai ghi `user_error_logs` với `error_category = 'GRAMMAR'`, `toeic_part` (`toeic.service.js:578-600`); mỗi lượt gọi trợ lý ghi thêm theo `error_pattern` của AI (`ai.controller.js:164-178`) → một lỗi nhiều bản ghi; không có nhãn Từ vựng yếu | Một lần sai một bản ghi; gắn 3 nhãn theo `vocabulary_tags`, `grammar_point`, `toeic_part` |
| BR-LIM-03 | Trạng thái chờ rõ ràng, chống bấm lặp để không trừ oan hạn mức AI | Một phần | Drawer có spinner, nút "Xem đáp án…" khóa khi đang tải (`AiTutorDrawer.tsx:99-103,124-131`); đóng drawer khi đang tải (`AiTutorDrawer.tsx:45`) rồi bấm lại tạo lời gọi AI thứ hai, phản hồi muộn ghi đè (`ReadingView.tsx:91-118,257`) | Khóa nút khi `tutorLoading`, bỏ qua phản hồi cũ, giữ trạng thái chờ |

Tổng: 14 quy tắc — Đáp ứng 1, Một phần 8, Chưa có 3, Mâu thuẫn 2.

### 5.2. Việc cần làm theo đặc tả (xếp theo ưu tiên)
1. **[API]** Áp hạn mức trợ lý tại API: Free khoảng 5 lượt/ngày, Pro mở rộng, trả số lượt còn lại; đơn vị đếm theo OQ-16, quỹ riêng theo OQ-06 (BR-PAY-06, Rủi ro #1).
2. **[API]** Server tự nạp ngữ cảnh theo `questionId` (chỉ câu đã duyệt): `question_text`, `correct_answer`, `explanation`, passage; bỏ giá trị client; `assertTierAccess`; giới hạn độ dài đầu vào (BR-TUT-01, BR-TUT-04, Rủi ro #2, #4).
3. **[API]** Khóa phạm vi và chống lộ đáp án: prompt có chỉ dẫn từ chối lạc đề; kiểm tra output ở chế độ gợi ý không chứa đáp án (BR-TUT-04, BR-TUT-02, Rủi ro #3).
4. **[Web + API]** Luồng trợ lý đúng đặc tả: điểm mở khi chưa nộp; nấc 1 → nấc 2 → "Xem giải thích đầy đủ"; sau khi nộp phân tích bẫy + 1 ví dụ tương tự; không hiện đáp án trong khung kết quả/drawer trước khi học viên chọn xem (BR-TUT-02, BR-TUT-03, Rủi ro #5).
5. **[DB + Admin + API + Web]** Dữ liệu dẫn chứng và giải thích phương án nhiễu cho từng câu: trường vị trí câu dẫn chứng và giải thích theo phương án; form admin nhập; API trả sau khi nộp; web bôi sáng (Pro) và hiển thị (BR-RDG-04, BR-RDG-05).
6. **[DB + API + Web]** Gom câu theo passage cho Part 6/7: passage hiển thị một lần với nhiều câu; Part 6 đủ 4 chỗ trống (điền từ + điền câu); Part 7 đa đoạn; cột văn bản cố định khi cuộn (BR-RDG-02, BR-RDG-03).
7. **[Web]** Tra và lưu từ trên bài đọc bằng API sổ từ sẵn có (BR-RDG-06).
8. **[API]** Sổ lỗi: một lần sai một bản ghi, 3 nhãn theo đặc tả; lượt gọi trợ lý cập nhật bản ghi đó thay vì tạo mới (BR-ADP-01, Rủi ro #6).
9. **[Web]** Chống gọi trợ lý trùng, bỏ phản hồi cũ, giữ trạng thái chờ (BR-LIM-03, Rủi ro #15).
10. **[API + Web]** Ưu tiên câu Part 5 chứa từ/cấu trúc học viên đã học ở Nền tảng (BR-RDG-01, phối hợp FEAT-TOEIC-004).

### 5.3. Điểm chờ chốt
- **OQ-16** (đơn vị đếm trợ lý): luồng hiện tại tự gọi `SOCRATIC` khi mở drawer và gọi thêm `EXPLAIN` khi bấm xem đầy đủ, tức 2 lời gọi cho một câu; cần chốt đếm theo lượt hỏi hay theo lời gọi.
- **OQ-06** (quỹ chung hay riêng): code dùng chung `users.ai_credits_remaining` cho mọi tính năng AI.
- **Đề xuất bổ sung Phụ lục B (chưa có mã)**:
  - (a) Nguồn dữ liệu dẫn chứng (BR-RDG-04) và giải thích phương án nhiễu (BR-RDG-05): biên tập viên nhập hay AI sinh. Đề xuất: biên tập viên nhập (AI chỉ gợi ý trong Xưởng sinh đề, qua kiểm duyệt), vì BR-GRD-01 yêu cầu chấm trắc nghiệm không tốn AI.
  - (b) Điểm mở trợ lý khi chưa nộp (BR-TUT-02) và có ô hỏi tự do không. Đề xuất: nút "Gợi ý" trên từng câu, chỉ 2 nấc + "Xem giải thích đầy đủ", không có ô chat tự do (giảm rủi ro BR-TUT-04).
  - (c) Nguồn tra nghĩa nhanh (BR-RDG-06): kho từ nội bộ hay từ điển/AI. Đề xuất: tra bảng `vocabularies`; từ chưa có thì học viên tự nhập nghĩa qua `personal-save`, không gọi AI.

## 6. Ràng Buộc Kỹ Thuật
- Zero-Comment Policy trong code; camelCase / PascalCase / kebab-case cho API.
- Không tự thêm layout, component, modal, helperText ngoài yêu cầu.
- Triển khai/sửa qua `/execute FEAT-TOEIC-006` hoặc `/fix-bug`.

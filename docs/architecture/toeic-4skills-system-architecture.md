---
id: architecture-toeic-4skills-system-architecture
layer: 2-spoke
keywords: ["toeic", "4-skills", "architecture", "toeic-4skills-system-architecture", "collections", "foundation_lessons", "foundation_units", "questions", "speaking_prompts", "speaking_submissions", "user_error_logs", "user_subscriptions", "users", "vocabularies", "vocabulary_tags", "writing_prompts"]
related_code: ["memofit-api/prisma/schema.prisma", "memofit-api/src/services/toeic.service.js"]
ai_links:
  - target: "[[architecture/project-tabs-and-features-map]]"
    when: "cần bảng đối chiếu toàn bộ tab Web, Admin và endpoint API"
  - target: "[[architecture/enterprise-crm-billing-database-spec]]"
    when: "thay đổi cột, quan hệ hoặc migration Prisma"
---

# Kiến Trúc Hệ Thống Memofit · TOEIC 4 Kỹ Năng Trên Khung CEFR

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (tài liệu mô tả hiện trạng code; kiến trúc đích nằm ở `toeic-target-architecture.md`)
> - Quy tắc liên quan: BR-PAY-01..08, BR-ONB-02..04, BR-ADP-01..03, BR-TUT-02, BR-LIS-03, BR-LIM-01, BR-LIM-03, BR-ADM-04, BR-ADM-09
> - Chênh lệch với đặc tả: một quỹ AI chung 5 lượt/ngày cho mọi tính năng và PRO không giới hạn (BR-PAY-05/06); trợ giảng không bị trừ lượt; Free sinh được bài khắc phục bằng AI (BR-PAY-07); lỗi chỉ đóng khi học viên bấm tay (BR-ADP-03); không có Dashboard (BR-ONB-02..04); thang CEFR thay dải điểm TOEIC; mục thiết kế "Duolingo-inspired" (OQ-20)
> - Sai lệch với code: `POST /api/v1/ai/analyze-error` không gọi `consumeAiCredit` (`memofit-api/src/controllers/ai.controller.js:128-196`); vai trò `PRO_USER` không tự hết hạn, hạ quyền chỉ chạy khi Admin gọi `POST /api/v1/subscriptions/admin/cron-expire` (`subscription.service.js:334-365`, `subscriptionGuard.service.js:63-66`); lượt AI bị trừ trước khi gọi Gemini, lỗi AI không hoàn lượt (`toeic.service.js:787,971`, `writing.service.js:374`); bảng `writing_submissions` không có trong mục 2.2; toàn bộ 6 bảng TOEIC nằm trong 3 migration chưa commit
> - Điểm chờ chốt: OQ-02, OQ-03, OQ-05, OQ-06, OQ-09, OQ-20

## 1. Tổng Quan Định Hướng & Cấu Trúc 5 Trụ Cột · TOEIC 4-Skills Architecture

Hệ sinh thái **Memofit** chuẩn hóa lộ trình học tiếng Anh theo mô hình **Phương án 1 (Chia theo Kỹ năng & TOEIC Part)** trên nền tảng khung năng lực **CEFR (A1–C2)**, loại bỏ mô hình bản đồ ải học zic-zac (`RoadmapView` / `LessonModal`).

```mermaid
flowchart LR
  U["Học viên (memofit-web)"] -->|5 Trụ cột| F["1. Nền tảng (Từ vựng & Ngữ pháp)"]
  U -->|Nghe P1-P4| L["2. Listening + Dictation Levenshtein"]
  U -->|Đọc P5-P7| R["3. Reading + Socratic AI Tutor"]
  U -->|Nói P1-P5| S["4. Speaking + Web Speech STT"]
  U -->|Viết P1-P3| W["5. Writing + Từ khóa bắt buộc & Rubric"]
  F -->|Ép đầu ra| W
  L & R & S & W -->|Ghi nhận lỗi| E["Error-Driven Adaptive Loop"]
  E -->|Sinh bài sửa lỗi| U
  A["Quản trị viên (memofit-admin)"] -->|Lớp 1: Template chuẩn| T["Template Bank (is_reference=true)"]
  T -->|Lớp 2: Gemini AI| D["Bản nháp đồng dạng (is_approved=false)"]
  D -->|Lớp 3: Admin duyệt| U
```

> ⚠️ Lệch đặc tả BR-ADM-04, BR-PAY-02: đặc tả gắn độ khó theo dải điểm TOEIC (0–450 / 650 / 800+), tài liệu và code dùng nhãn CEFR A1–C2; chờ chốt OQ-05. Đặc tả cũng yêu cầu Bảng điều khiển (BR-ONB-02), Daily Mix 3 nhiệm vụ (BR-ONB-03) và Bản đồ điểm yếu (BR-ONB-04); sơ đồ 5 trụ cột trên không có Dashboard (xem FEAT-TOEIC-011).

## 2. Mở Rộng Schema Cơ Sở Dữ Liệu (Prisma · PostgreSQL) · TOEIC 4-Skills Architecture

### 2.1. Enum question_mode & Phân loại 4 Kỹ năng · TOEIC 4-Skills Architecture

Schema `memofit-api/prisma/schema.prisma` mở rộng enum `question_mode` lên 20 dạng bài tập đầu vào (Input) và sản xuất ngôn ngữ (Active Output):

| Kỹ năng | Mức Input / Nền tảng | Mức Active Output / TOEIC Part |
|---|---|---|
| Foundation | Flashcard ngữ cảnh, Audio, `MULTIPLE_CHOICE`, `CLOZE_TEST` | `COLLOCATION_MATCHING`, `SENTENCE_BUILDING`, `ERROR_CORRECTION` |
| Listening | `LISTEN_SELECT` (Part 1 tranh, Part 2 hỏi-đáp) | `DICTATION` (Part 3 Levenshtein), `GAP_FILL_AUDIO` (Part 4) |
| Reading | `MULTIPLE_CHOICE` (Part 5), `CLOZE_TEST` (Part 6) | `SENTENCE_INSERTION`, `PARAPHRASE` (Part 7) |
| Speaking | `SPEAK_READ_ALOUD` (Part 1), `SPEAK_DESCRIBE_PICTURE` (Part 2) | `SPEAK_RESPOND_PROMPT` (Part 3–5) |
| Writing | `WRITE_PICTURE_SENTENCE` (Part 1) | `WRITE_EMAIL_RESPONSE` (Part 2), `WRITE_OPINION_ESSAY` (Part 3) |

> ⚠️ Lệch đặc tả BR-LIS-03, BR-LIS-05: Part 3–4 phải là hội thoại/bài nói kèm 3 câu trắc nghiệm liên tiếp; Dictation là công cụ luyện từng câu rời, không thay cho một Part. Dữ liệu seed hiện gán `DICTATION` cho `PART_3` và `GAP_FILL_AUDIO` cho `PART_4` (`memofit-api/prisma/seed_toeic_4skills.js:398-419`).

### 2.2. Các bảng & cột bổ sung cho TOEIC 4 Kỹ Năng · TOEIC 4-Skills Architecture

| Bảng (`schema.prisma`) | Trường mở rộng / Bảng mới | Mục đích nghiệp vụ |
|---|---|---|
| `users` | `ai_credits_remaining`, `ai_credits_reset_at` | Theo dõi hạn mức lượt dùng AI hằng ngày cho tài khoản FREE (mặc định 5) |
| `collections` | `access_tier`, `skill_category`, `cefr_level`, `grammar_notes` | Lưu bộ từ vựng chủ đề kèm công thức ngữ pháp JSON và phân tầng FREE/PRO |
| `foundation_units` | `unit_number`, `title`, `description`, `cefr_level`, `access_tier`, `image_url`, `collection_id` | Chia mục Nền tảng thành các Unit theo chủ đề công sở, công tác, đời sống, hợp đồng, tài chính |
| `foundation_lessons` | `unit_id`, `lesson_number`, `title`, `topic_summary`, `image_url`, `access_tier` | Chia từng Unit thành các Lesson cụ thể trước khi bấm mở danh sách từ vựng |
| `vocabularies` | `lesson_id`, `image_url`, `pos`, `ipa`, `meaning`, `collocations` | Lưu chi tiết từ vựng thuộc Lesson kèm hình ảnh minh họa, loại từ, phiên âm và nghĩa |
| `questions` | `skill`, `toeic_part`, `cefr_level`, `grammar_point`, `vocabulary_tags`, `audio_url`, `image_url`, `transcript`, `metadata`, `is_reference`, `template_id`, `access_tier`, `collection_id` | Lưu bài tập theo Part, tài nguyên media và liên kết phả hệ Template Lớp 1 -> Biến thể Lớp 2 |
| `writing_prompts` | `toeic_part`, `image_url`, `access_tier`, `is_reference` | Phân biệt Part 1–3 Writing TOEIC và gói FREE/PRO |
| `speaking_prompts` | `toeic_part`, `prep_seconds`, `speak_seconds`, `target_keywords`, `sample_answer`, `access_tier`, `is_reference` | Ngân hàng đề Speaking Part 1–5 |
| `speaking_submissions` | `prompt_id`, `transcript`, `duration_seconds`, `score`, `ai_feedback`, `used_keywords` | Lịch sử bài nói STT và phản hồi chấm điểm AI |
| `user_error_logs` | `skill`, `toeic_part`, `error_category`, `error_pattern`, `source_type`, `detail`, `resolved`, `occurrence_count` | Nhật ký lỗi sai để vòng lặp Adaptive sinh bài luyện khắc phục |

> ⚠️ Lệch đặc tả BR-PAY-05, BR-PAY-06: đặc tả tách hạn mức theo tính năng (Free khoảng 2 lượt chấm Viết/Nói và 5 câu hỏi trợ lý mỗi ngày; Pro 30–50 lượt chấm), còn `users.ai_credits_remaining` là một quỹ chung mặc định 5 lượt/ngày cho mọi tính năng AI; chờ chốt OQ-06. Bảng `writing_submissions` (migration `20261125150017_add_writing_studio`) cũng thuộc đợt mở rộng này nhưng chưa có dòng trong bảng trên. Sáu bảng `foundation_units`, `foundation_lessons`, `speaking_prompts`, `speaking_submissions`, `user_error_logs`, `writing_submissions` nằm trong 3 migration chưa commit.

## 3. Luồng 2 Lớp: Template Chuẩn → AI Đồng Dạng → Duyệt Xuất Bản · TOEIC 4-Skills Architecture

Quy trình kiểm soát chất lượng nội dung tách bạch 3 bước trong `memofit-api/src/services/toeic.service.js` và `memofit-admin`:

```mermaid
sequenceDiagram
  autonumber
  actor Admin as Giảng viên / Admin
  participant CMS as memofit-admin (TOEIC Studio / Question Gen)
  participant API as toeic.service & ai.service
  participant DB as PostgreSQL (questions)
  Admin->>CMS: Tạo Template chuẩn (is_reference=true, is_approved=true)
  CMS->>API: POST /api/v1/questions
  Admin->>CMS: Chọn Template + Bộ từ vựng Foundation -> Sinh biến thể
  CMS->>API: POST /api/v1/toeic/templates/:id/generate-isomorphic
  API->>DB: Đọc Template gốc & từ vựng mục tiêu
  API->>API: Gọi Gemini AI sinh đề đồng dạng (few-shot)
  CMS->>API: Lưu bản nháp (template_id, is_ai_generated=true, is_approved=false)
  Admin->>CMS: Mở Ngân Hàng Câu Hỏi -> Duyệt (PUT /questions/:id/moderate)
  CMS->>API: is_approved = true -> Mở cho học viên tại GET /toeic/practice
```

> ⚠️ Lệch đặc tả BR-ADM-08, BR-ADM-09: đặc tả yêu cầu 4 bước, duyệt bản nháp cạnh đề gốc và có thao tác **Từ chối**; `PUT /api/v1/questions/:id/moderate` chỉ đổi `is_approved` và sửa nội dung, không có trạng thái từ chối (`memofit-api/src/controllers/questions.controller.js:419-437`). Bản nháp được lưu ngay trong lời gọi `generate-isomorphic` (trừ khi gửi `autoSaveDraft: false`), không qua bước lưu riêng.

## 4. Vòng Lặp Sư Phạm & Kiểm Soát Truy Cập · TOEIC 4-Skills Architecture

### 4.1. Listening Dictation Levenshtein & Error-Driven Adaptive Loop · TOEIC 4-Skills Architecture

- `computeDictationDiff` trong `memofit-api/src/services/toeic.service.js` chuẩn hóa chuỗi và tính khoảng cách chỉnh sửa theo từng từ (`match`, `missing`, `extra`), đạt yêu cầu khi độ chính xác `>= 85%`.
- Khi người học trả lời sai tại Foundation, Listening, Reading, khi AI chấm Speaking/Writing trả về lỗi, hoặc khi gọi trợ giảng `POST /api/v1/ai/analyze-error`, `errorAdaptive.service.js` tự động ghi hoặc tăng `occurrence_count` trong `user_error_logs` và hiển thị tại tab **Mục tiêu & Lỗi sai** (`AdaptiveView.tsx`), kèm tính năng `POST /api/v1/toeic/adaptive/generate-drill` tạo bài luyện tập nhắm đúng lỗi sai tồn đọng.

> ⚠️ Lệch đặc tả BR-ADP-03: lỗi chỉ được đóng khi học viên tự bấm "Đã nắm vững" (`memofit-web/src/features/adaptive/AdaptiveView.tsx:223-224`), API `PATCH /api/v1/toeic/adaptive/errors/:id/resolve` đặt `resolved = true` không kèm điều kiện (`errorAdaptive.service.js:232-245`); đặc tả yêu cầu tự đóng khi trả lời đúng liên tiếp đủ số lần ở các phiên khác nhau, chờ chốt OQ-09.
> ⚠️ Lệch đặc tả BR-ADP-01: nhãn lỗi trong code là `GRAMMAR`, `VOCABULARY`, `DICTATION`, `PRONUNCIATION`, không có nhóm "Part yếu"; đánh giá "Học lại" ở thẻ ôn tập không ghi vào sổ lỗi; Writing/Speaking ghi lỗi ngay lần đầu thay vì lỗi lặp lại.
> ⚠️ Lệch đặc tả BR-PAY-07, BR-LIM-02: tài khoản Free gọi được `generate-drill` (chỉ bị trừ 1 lượt, `toeic.service.js:969-971`), trong khi đặc tả chỉ cho Pro sinh biến thể bằng AI; bài AI sinh chưa có nút báo lỗi.
> ⚠️ Lệch đặc tả BR-ONB-03: Daily Mix trả 4 thẻ cố định (bộ Nền tảng, câu Reading, câu Listening, đề Writing có `id` nhỏ nhất), không dựa trên dữ liệu học viên (`errorAdaptive.service.js:107-171`); chờ chốt OQ-03.

### 4.2. Context-Locked Socratic AI Tutor & Free/Pro Guard · TOEIC 4-Skills Architecture

- `aiService.analyzeGrammarError` hỗ trợ chế độ `SOCRATIC` (gợi ý manh mối từ đoạn văn `passageContent`, không lộ đáp án ở `hintLevel = 1`) và `EXPLAIN` (giải thích chi tiết).
- `subscriptionGuard.service.js` quản lý 2 tầng:
  - `assertTierAccess`: Tài khoản `USER` bị chặn HTTP `403 PRO_REQUIRED` ở các nội dung `access_tier = 'PRO'`; tài khoản `PRO_USER`, `ADMIN`, `SUPER_ADMIN`, `MODERATOR` hoặc có `user_subscriptions` còn hiệu lực được mở khóa toàn bộ.
  - `consumeAiCredit`: Tài khoản `FREE` được cấp lại hằng ngày theo cấu hình `FREE_DAILY_AI_CREDITS` (mặc định `5`), tài khoản `PRO` sử dụng AI không giới hạn. Hàm này được gọi ở chấm Writing, chấm Speaking và sinh bài khắc phục; trợ giảng `POST /api/v1/ai/analyze-error` không gọi hàm này nên không bị trừ lượt.

> ⚠️ Lệch đặc tả BR-PAY-05, BR-PAY-06: đặc tả không có mức "không giới hạn" cho Pro (chấm bài khoảng 30–50 lượt/ngày, trợ giảng "hạn mức mở rộng") và tách hạn mức theo tính năng; code dùng một quỹ chung cho Free và bỏ qua hạn mức với Pro; trợ giảng hoàn toàn không có hạn mức kể cả với Free (BR-PAY-06 yêu cầu khoảng 5 câu hỏi/ngày). Chờ chốt OQ-06, OQ-16.
> ⚠️ Lệch đặc tả BR-PAY-08: `isPro` đúng khi `role = 'PRO_USER'` dù thuê bao đã hết hạn; vai trò chỉ bị hạ khi Admin gọi `POST /api/v1/subscriptions/admin/cron-expire`, không có lịch chạy tự động.
> ⚠️ Lệch đặc tả BR-LIM-03: lượt AI bị trừ trước khi gọi Gemini và không hoàn lại khi AI lỗi (`toeic.service.js:787`, `writing.service.js:374`).
> ⚠️ Lệch đặc tả BR-TUT-02, BR-TUT-03: nút "Hỏi Gia sư AI (Socratic)" chỉ hiện sau khi nộp và trả lời sai, lúc đáp án đúng đã hiển thị trên cùng thẻ (`memofit-web/src/features/reading/ReadingView.tsx:254-260`); chỉ có 2 mức (`hintLevel` 1 gợi ý, từ 2 trở lên giải thích đầy đủ), thiếu Nấc 2 "chỉ dòng chứa thông tin" và "1 ví dụ tương tự". `questionText`, `userAnswer`, `correctAnswer` do trình duyệt gửi lên, chỉ đoạn văn được nạp từ DB (lệch BR-TUT-01).

## 5. Hệ Thống Thiết Kế UI Thống Nhất (Duolingo-Inspired Design System) · TOEIC 4-Skills Architecture

> ⚠️ Lệch đặc tả OQ-20 (ngoài phạm vi BR): đặc tả nghiệp vụ không quy định thẩm mỹ; nhãn "Duolingo-inspired" mâu thuẫn với `DESIGN.md` ở gốc dự án và với hướng tối giản của các commit `31656a6`, `ea4d11c`. Hướng thiết kế được chốt trong FEAT-TOEIC-001 (Q1). Bảng dưới chỉ ghi lại token đang có trong code (`memofit-web/src/styles/tokens.css`, `memofit-admin/src/styles/theme-tokens.css`).

| Thành phần | `memofit-web` (React + Vite) | `memofit-admin` (Angular 21) |
|---|---|---|
| Nền tảng Component | `shadcn/ui` (`base-nova`, `@base-ui/react`, `react-day-picker`) tại `src/components/ui/` | Styles & primitives `.mf-btn`, `.mf-input`, `.mf-select`, `.mf-date`, `.mf-card`, `.mf-badge` tại `src/styles/ui.css` |
| Bảng màu chính | `--primary: #137A75`, `--mf-brand: #17968F`, `--accent: #FFC800`, `--mf-danger: #FF4B4B`, nền `--mf-ground: #F7F8FA` (`src/styles/tokens.css`) | `--mf-primary: #137a75`, `--mf-brand: #17968f`, `--mf-accent: #ffc800`, `--mf-error: #ff4b4b`, nền `#f7f8fa` |
| Typography | `Nunito` (Heading) & `Be Vietnam Pro` (Body) | `Nunito` (`--mf-font-heading`) & `Be Vietnam Pro` (`--mf-font`) |
| Logo Placeholder | Để trống khung viền nét đứt trong `BrandMark.tsx` (`data-testid="brand-logo-slot"`) | Để trống khung `.mf-logo-mark` trong sidebar và toàn bộ màn hình auth |

---

## Smart Links · TOEIC 4-Skills Architecture

- Bản đồ tab & màn hình 3 project: 9 tab `memofit-web`, 22 route con dưới `/dashboard` của `memofit-admin` (19 mục menu), 25 endpoint `/api/v1/toeic/*` ([READ-IF: cần bảng đối chiếu toàn bộ tab Web, Admin và endpoint API] [[architecture/project-tabs-and-features-map|project-tabs-and-features-map]]).
- Thiết kế cũ 28 bảng chia 7 phân hệ; `schema.prisma` hiện có 36 model (30 đã commit + 6 bảng TOEIC chưa commit), nguồn sự thật về cột là chính file `memofit-api/prisma/schema.prisma` ([READ-IF: thay đổi cột, quan hệ hoặc migration Prisma] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi `{ success: false, error: { code, message } }` (RFC 7807 mới là chuẩn mục tiêu, code chưa áp dụng) ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
- Đặc tả nghiệp vụ chuẩn (mã BR, OQ) mà tài liệu hiện trạng này phải khớp, và kiến trúc đích ánh xạ BR → module, bảng, API, màn hình ([READ-IF: sửa quyền Free/Pro, hạn mức AI, trợ giảng, sổ lỗi, Dashboard hoặc bất kỳ chỗ nào có ghi chú ⚠️ Lệch đặc tả] [[architecture/memofit-business-spec|memofit-business-spec]] · [AUTO-SKIP] [[architecture/toeic-target-architecture|toeic-target-architecture]]).

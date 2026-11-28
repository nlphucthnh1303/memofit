---
id: architecture-project-tabs-and-features-map
layer: 2-spoke
keywords: ["3-repo", "tabs", "features", "map", "project-tabs-and-features-map", "foundation_lessons", "foundation_units", "user_error_logs", "users", "vocabularies"]
related_code: ["memofit-web/src/features/foundation/FoundationView.tsx", "memofit-web/src/features/listening/ListeningView.tsx", "memofit-web/src/features/reading/ReadingView.tsx", "memofit-web/src/features/speaking/SpeakingView.tsx", "memofit-web/src/features/writing/WritingView.tsx", "memofit-web/src/features/adaptive/AdaptiveView.tsx", "memofit-web/src/features/srs/SrsReviewView.tsx", "memofit-web/src/features/exam/ExamView.tsx", "memofit-web/src/features/profile/UserProfileView.tsx", "memofit-web/src/components/layout/Header.tsx"]
ai_links: []
---

# Danh Mục Tab, Màn Hình & API Toàn Hệ Sinh Thái Memofit (3 Repository)

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (bản đồ hiện trạng; nhiều mục Admin thuộc Ngoài phạm vi đặc tả OQ-19)
> - Quy tắc liên quan: BR-ONB-01..04, BR-PAY-05..08, BR-ADP-03, BR-LIS-04, BR-LIS-06, BR-FND-02, BR-SPK-06, BR-LIM-01, BR-ADM-10..13
> - Chênh lệch với đặc tả: không có Dashboard/bản đồ điểm yếu và không chọn hệ 2/4 kỹ năng; một quỹ AI chung và PRO "AI Không giới hạn"; lỗi sai đóng bằng nút bấm tay; tốc độ nghe 0.85/1/1.15; ôn tập SM-2 4 mức; Thi thử, Video, CRM 360°, Báo cáo điều hành, Lộ trình CEFR Legacy, PayOS thật ngoài phạm vi (OQ-19)
> - Sai lệch với code: đã sửa trong bài: trợ giảng `analyze-error` không trừ AI credit (`memofit-api/src/controllers/ai.controller.js:128-196`); Swagger có 173 thao tác chứ không phải 166; `DELETE` foundation-units/lessons cần `STAFF_ADMIN` (`memofit-api/src/routes/toeic.route.js:43,61`); nhãn SRS là "Học lại / Khó / Tốt / Dễ" (`SrsFlashcardSession.tsx:27-30`); ngày thi trong `StudyGoalsModal.tsx` không được lưu (`StudyGoalsModal.tsx:39-46`); `GET /toeic/practice` vẫn trả `transcript`, `metadata` trước khi nộp (`memofit-api/src/services/toeic.service.js:115-119`)
> - Điểm chờ chốt: OQ-01, OQ-02, OQ-03, OQ-05, OQ-06, OQ-09, OQ-16, OQ-18, OQ-19

## 1. Web Học Viên (`memofit-web`) · Điều Hướng 5 Trụ Cột & Tiện Ích · 3-Repo Tabs & Features Map

Giao diện học viên (`src/components/layout/navItems.ts`, `Sidebar.tsx`, `BottomNav.tsx`) bỏ hoàn toàn màn hình bản đồ bài học theo ải (`RoadmapView`) và tổ chức thành 9 tab chính:

> ⚠️ Lệch đặc tả BR-ONB-01..04: không có tab hoặc màn **Bảng điều khiển** tổng quan mức hoàn thành Nền tảng và từng kỹ năng (BR-ONB-02) và **Bản đồ điểm yếu** (BR-ONB-04); onboarding (`OnboardingQuestionnaireModal.tsx`) chỉ chọn trình độ CEFR và số phút/ngày, không chọn Hệ 2 kỹ năng / Hệ 4 kỹ năng (BR-ONB-01, OQ-01). Phần việc này thuộc FEAT-TOEIC-011.

### 1.1. Nhóm 5 Trụ cột học tập TOEIC · 3-Repo Tabs & Features Map

| Tab (`ActiveTab`) | Nhãn hiển thị | File triển khai chính | Chức năng cốt lõi |
|---|---|---|---|
| `foundation` | Nền tảng TOEIC | `memofit-web/src/features/foundation/FoundationView.tsx` | Chọn Unit -> xem danh sách Lesson chủ đề cụ thể -> bấm mở Lesson để xem danh sách từ vựng chi tiết (hình ảnh, loại từ, phiên âm, nghĩa, ví dụ, audio) hoặc Flashcard; kèm Ngữ pháp & Vận dụng và nút chuyển từ khóa sang Writing |
| `listening` | Listening (P1–4) | `memofit-web/src/features/listening/ListeningView.tsx` | Lọc theo `PART_1`..`PART_4`, phát audio TTS nhiều tốc độ (`0.85x`, `1x`, `1.15x`), xem tranh Part 1, chép chính tả Dictation chấm Levenshtein tô màu từ đúng/thiếu/thừa, điền từ `GAP_FILL_AUDIO` |
| `reading` | Reading (P5–7) | `memofit-web/src/features/reading/ReadingView.tsx` | Lọc `PART_5`..`PART_7`, chia 2 cột đoạn văn–câu hỏi cho Part 6/7, mở `AiTutorDrawer.tsx` khóa ngữ cảnh Socratic AI |
| `speaking` | Speaking (P1–5) | `memofit-web/src/features/speaking/SpeakingView.tsx` | Lọc `SPEAKING_PART_1`..`5`, đồng hồ chuẩn bị/nói, thu âm Web Speech STT kèm nhập tay dự phòng, nộp AI chấm phát âm/trôi chảy và từ khóa, xem lịch sử |
| `writing` | Writing (P1–3) | `memofit-web/src/features/writing/WritingView.tsx` | Lọc `WRITING_PART_1`..`3` + chủ đề tự do, hiển thị tranh Part 1, đếm từ mục tiêu & nhận diện từ khóa realtime (`WritingEditorPane.tsx`), lưu nháp, chấm Rubric + diff |

> ⚠️ Lệch đặc tả BR-LIS-06: tốc độ phát là 0.8×, 1.0×, 1.2×; code dùng 0.85, 1, 1.15 (`ListeningView.tsx:146`). Âm thanh là giọng đọc trình duyệt dựng từ `transcript` (`ListeningView.tsx:75-81`), nên transcript được gửi xuống trước khi nộp và chỉ bị ẩn ở giao diện (BR-LIS-04).
> ⚠️ Lệch đặc tả BR-LIM-01, BR-SPK-06: Speaking hiển thị điểm "Phát âm" và "Trôi chảy" do AI chấm trên transcript (`SpeakingView.tsx:366-367`), trái cam kết không chấm chi tiết phát âm; không thu file ghi âm nên học viên không nghe lại được bản thu (OQ-15).
> ⚠️ Lệch đặc tả BR-WRT-02: Writing chỉ có đồng hồ đếm lên (`WritingView.tsx:76-80`), chưa có đếm ngược 10 phút cho Part 2.

### 1.2. Nhóm Ôn tập & Đánh giá + Màn hình ngoài Shell · 3-Repo Tabs & Features Map

| Tab / Thành phần | Nhãn hiển thị | File triển khai chính | Chức năng cốt lõi |
|---|---|---|---|
| `adaptive` | Mục tiêu & Lỗi sai | `memofit-web/src/features/adaptive/AdaptiveView.tsx` | Hiển thị **Daily Mix**, danh sách `user_error_logs` chưa khắc phục, từ hay quên SM-2 và gọi AI sinh đề sửa lỗi cá nhân hóa |
| `srs` | Ôn tập SM-2 | `memofit-web/src/features/srs/SrsReviewView.tsx` | Ôn tập thẻ đến hạn bằng thuật toán SM-2 (4 mức đánh giá Học lại / Khó / Tốt / Dễ, `SrsFlashcardSession.tsx`) |
| `exam` | Thi thử TOEIC | `memofit-web/src/features/exam/ExamView.tsx` | Làm bài thi tổng hợp có đồng hồ đếm ngược, điều hướng câu hỏi, chấm tự động server-side |
| `profile` | Hồ sơ học viên | `memofit-web/src/features/profile/UserProfileView.tsx` | Xem mục tiêu CEFR (`target_band`), streak heatmap; `StudyGoalsModal.tsx` có `DatePicker` (`src/components/ui/date-picker.tsx`) chọn ngày thi dự kiến nhưng giá trị này không được gửi lên API |
| Header & Paywall | AI Credits & PRO | `memofit-web/src/components/layout/Header.tsx` | Hiển thị số lượt AI còn lại/ngày cho Free hoặc badge `AI Không giới hạn` cho PRO, mở `PaymentModal.tsx` |

> ⚠️ Lệch đặc tả BR-ADP-03, BR-ONB-03, BR-PAY-07: tab `adaptive` cho học viên tự bấm "Đã nắm vững" để đóng lỗi (`AdaptiveView.tsx:223-224`) thay vì tự đóng sau các lần đúng liên tiếp ở phiên khác nhau (OQ-09); Daily Mix là 4 thẻ chọn cố định, không phải 3 nhiệm vụ từ dữ liệu học viên (OQ-03); nút "AI Sinh bài sửa lỗi sai" mở cho cả Free.
> ⚠️ Lệch đặc tả BR-FND-02: đặc tả dùng 3 mức Quên / Khó nhớ / Đã thuộc với chu kỳ 3 → 7 → 14 ngày; tab `srs` dùng SM-2 4 mức (OQ-02, FEAT-TOEIC-014).
> ⚠️ Lệch đặc tả BR-PAY-05, BR-PAY-06: badge "AI Không giới hạn" phản ánh mô hình một quỹ chung và Pro không giới hạn, đặc tả không có mức không giới hạn và tách hạn mức theo tính năng (OQ-06).
> ⚠️ Ngoài phạm vi đặc tả (OQ-19): tab `exam` (Thi thử / xếp lớp) và streak heatmap ở `profile`. Mục tiêu theo CEFR lệch thang điểm TOEIC của đặc tả (OQ-05).

## 2. Cổng Quản Trị (`memofit-admin`) · Menu & Màn Hình CMS / AI / CRM · 3-Repo Tabs & Features Map

Quản trị viên (`memofit-admin/src/app/components/sidebar/sidebar.ts` và `app.routes.ts`) sử dụng thiết kế đồng bộ với Web, chia làm 5 nhóm menu:

### 2.1. Tổng quan & Nội dung TOEIC / CEFR · 3-Repo Tabs & Features Map

| Nhóm Menu | Route Angular | Thành phần chính | Chức năng quản trị |
|---|---|---|---|
| TỔNG QUAN | `/dashboard/overview` | `overview.ts` | Thống kê học viên, doanh thu PayOS, thuê bao PRO, tài nguyên từ vựng |
| TỔNG QUAN | `/dashboard/executive-analytics` | `executive-analytics.ts` | Báo cáo phân tích điều hành chuyên sâu |
| NỘI DUNG TOEIC & CEFR | `/dashboard/toeic-studio` | `toeic-studio/toeic-studio.ts` | 4 tab quản trị trực tiếp: **Nền tảng Unit & Lesson** (CRUD `foundation_units`, `foundation_lessons`, từ vựng kèm `image_url`, `grammar_notes`), **Template Chuẩn Lớp 1**, **Speaking Prompts** (P1–P5), **Writing Prompts** (P1–P3) |
| NỘI DUNG TOEIC & CEFR | `/dashboard/question-bank` | `question-bank/question-bank.ts` | Tab lọc `Chờ phê duyệt`, `Đã phê duyệt`, `Tạo bởi AI`, `Template Chuẩn`, `Tất cả`; lọc `Skill`, `FREE`/`PRO`, `CEFR`; gắn/gỡ `is_reference`, đổi gói truy cập và duyệt câu hỏi |
| NỘI DUNG TOEIC & CEFR | `/dashboard/vocabulary` | `collection/collection.ts`, `vocabulary/vocabulary.ts` | Quản lý bộ sưu tập từ vựng và nhập liệu từ vựng |
| NỘI DUNG TOEIC & CEFR | `/dashboard/exams/list` | `exams/exam-list`, `exam-detail` | Tạo đề thi, gán câu hỏi từ ngân hàng và xuất bản đề thi |
| NỘI DUNG TOEIC & CEFR | `/dashboard/curriculum/*`, `/dashboard/media/videos` | `paths.ts`, `stages.ts`, `video-list.ts` | Bảo lưu quản trị dữ liệu CEFR Legacy và thư viện video bài giảng |

> ⚠️ Ngoài phạm vi đặc tả (OQ-19): Báo cáo điều hành (`executive-analytics`), Lộ trình CEFR & ải học Legacy, Video bài giảng. Web học viên không còn render `VideoView.tsx` và ải học, nhưng API `POST /api/v1/curriculum/stages/:id/session/start|complete` vẫn còn.
> ⚠️ Lệch đặc tả BR-ADM-13: thống kê vận hành phải có tỷ lệ nâng cấp Pro, số câu hỏi theo Part và tổng lượt gọi AI theo ngày; schema không có bảng ghi lượt gọi AI nên chỉ số cuối chưa thể tính.

### 2.2. AI Studio, Học viên & Hệ thống · 3-Repo Tabs & Features Map

| Nhóm Menu | Route Angular | Thành phần chính | Chức năng quản trị |
|---|---|---|---|
| AI STUDIO | `/dashboard/ai-studio/question-generator` | `ai-studio/question-generator/question-generator.ts` | 2 chế độ: **Sinh đồng dạng từ Template Chuẩn (Lớp 1 -> Lớp 2)** cho 4 kỹ năng TOEIC và **Sinh theo Bộ từ vựng**, rà soát trước khi lưu Ngân hàng |
| AI STUDIO | `/dashboard/ai-studio/reading-studio` | `ai-studio/reading-studio` | Gemini sinh đoạn đọc hiểu theo band và từ khóa |
| AI STUDIO | `/dashboard/ai-studio/prompt-templates` | `ai-studio/prompt-templates` | Tinh chỉnh system prompt & nhiệt độ mô hình Gemini |
| HỌC VIÊN & DOANH THU | `/dashboard/crm/users`, `/dashboard/billing/*` | `users.ts`, `plans.ts`, `subscriptions.ts`, `orders.ts` | CRM học viên 360°, quản lý gói cước PRO, thuê bao đang chạy và đối soát đơn PayOS |
| HỆ THỐNG | `/dashboard/roles`, `/dashboard/global-configs`, `/dashboard/settings` | `roles.ts`, `global-configs.ts`, `settings.ts` | RBAC phân quyền (`ADMIN`, `SUPER_ADMIN`, `MODERATOR`), biến hệ thống (`FREE_DAILY_AI_CREDITS`) |

> ⚠️ Lệch đặc tả BR-ADM-11, BR-ADM-12, BR-LIM-04: gói cước chưa có trường hạn mức AI theo ngày/tháng; không có duyệt đơn nâng cấp, kích hoạt thủ công hay mã kích hoạt (danh sách route `/api/v1/subscriptions/*` không có endpoint này). CRM 360° và cổng PayOS thật thuộc OQ-19. Vai trò biên tập viên / quản trị viên chờ chốt OQ-18.

## 3. Backend API (`memofit-api`) · Danh Mục Endpoint TOEIC & AI Mới / Mở Rộng · 3-Repo Tabs & Features Map

Tất cả endpoint gắn xác thực JWT Bearer (`auth.js`), chuẩn envelope `{ success, data, message, timestamp }` và tài liệu hóa 173 thao tác trên Swagger UI (`/api-docs`), khớp đúng 173 thao tác của router Express dưới `/api/v1` (tính cả bản gắn kép `/rbac` và `/admin`):

### 3.1. Nhóm TOEIC 4 Kỹ Năng, Speaking & Adaptive (`/api/v1/toeic/*`) · 3-Repo Tabs & Features Map

| Method & Endpoint | Quyền | Chức năng |
|---|---|---|
| `GET /api/v1/toeic/access-context` | Learner / Staff | Trả về `{ isPro, aiCreditsRemaining, dailyLimit, role }` |
| `GET /api/v1/toeic/foundation` & `/foundation/lessons/:id` | Learner / Staff | Trả danh sách `units` -> `lessons` -> `vocabularies` kèm hình ảnh/loại từ/nghĩa, cờ `isLocked`, `grammar_notes`, `exercises` |
| `POST/PUT/DELETE /api/v1/toeic/foundation-units` & `/foundation-lessons` | POST/PUT: `STAFF_CONTENT`; DELETE: `STAFF_ADMIN` | Tạo, cập nhật và xóa Unit và Lesson chủ đề trong phần Nền tảng |
| `PUT /api/v1/toeic/foundation/:id` | `STAFF_CONTENT` | Cập nhật tiêu đề, mô tả, `cefr_level`, `access_tier`, `grammar_notes` |
| `GET /api/v1/toeic/practice` | Learner / Staff | Lọc bài tập đã duyệt theo `skill`, `part`, `cefrLevel`, `collectionId`; bỏ `correct_answer`, `wrong_answers`, `explanation` (vẫn trả `transcript` và `metadata`) và khóa nội dung `PRO` cho user Free |
| `POST /api/v1/toeic/practice/:id/submit` | Learner / Staff | Chấm trắc nghiệm, ghép collocation, sắp xếp câu, GAP_FILL_AUDIO hoặc DICTATION (Levenshtein diff), tự động ghi `user_error_logs` và SM-2 |
| `GET/POST/PUT/DELETE /api/v1/toeic/speaking-prompts` | GET: All; Write: Staff | Quản trị và truy vấn ngân hàng đề Speaking Part 1–5 |
| `GET/POST /api/v1/toeic/speaking-submissions` | Learner | Nộp transcript Speaking để Gemini AI chấm phát âm/trôi chảy/từ khóa (trừ 1 AI credit với Free) |
| `GET /api/v1/toeic/adaptive/overview` & `/drills` | Learner | Trả về Daily Mix, `errorLogs` chưa xử lý và các từ SM-2 hay quên |
| `POST /api/v1/toeic/adaptive/generate-drill` | Learner | Gọi Gemini AI tạo câu hỏi sửa lỗi cá nhân hóa từ `user_error_logs` (trừ 1 AI credit với Free) |
| `PATCH /api/v1/toeic/adaptive/errors/:id/resolve` | Learner | Đánh dấu đã khắc phục lỗi sai |
| `GET /api/v1/toeic/templates` & `POST .../generate-isomorphic` | `STAFF_CONTENT` | Lấy danh sách Template Lớp 1 và sinh biến thể đồng dạng Lớp 2 bằng Gemini AI |

> ⚠️ Lệch đặc tả BR-LIS-04: `transcript` và `metadata` (chứa đáp án Dictation, Gap-fill, Collocation) được trả trước khi nộp (`toeic.service.js:115-119`), nên đáp án lộ qua mạng dù giao diện ẩn.
> ⚠️ Lệch đặc tả BR-PAY-07, BR-ADP-03, BR-LIM-03: `generate-drill` mở cho Free; `resolve` đóng lỗi không điều kiện (OQ-09); lượt AI ở `speaking-submissions` và `generate-drill` bị trừ trước khi gọi Gemini, AI lỗi không hoàn lượt (`toeic.service.js:787,971`).

### 3.2. Nhóm Writing, Reading Socratic Tutor & Ngân Hàng Câu Hỏi · 3-Repo Tabs & Features Map

| Method & Endpoint | Quyền | Chức năng |
|---|---|---|
| `GET/POST/PUT/DELETE /api/v1/writing-prompts` | GET: All; Write: Staff | Quản lý đề Writing Part 1–3 (`toeic_part`, `image_url`, `access_tier`, `is_reference`) |
| `POST /api/v1/writing-submissions` & `/:id/evaluate` | Learner | Lưu nháp miễn phí hoặc gọi AI chấm TOEIC Writing Rubric + diff từng câu (trừ 1 AI credit với Free) |
| `POST /api/v1/ai/analyze-error` | Learner | Gia sư AI khóa ngữ cảnh `passageContent` theo chế độ `SOCRATIC` / `EXPLAIN` (không trừ AI credit, không giới hạn lượt) |
| `GET/POST/PUT/DELETE /api/v1/questions` & `/:id/moderate` | `STAFF_CONTENT` | Lọc theo `skill`, `toeic_part`, `is_reference`, `access_tier`, `cefr_level`, `is_approved`, `is_ai_generated` và kiểm duyệt xuất bản |

> ⚠️ Lệch đặc tả BR-PAY-06: trợ giảng phải có hạn mức (Free khoảng 5 câu hỏi/ngày); `analyze-error` không gọi `consumeAiCredit` (`ai.controller.js:128-196`), chờ chốt đơn vị đếm OQ-16. Writing `evaluate` trừ lượt trước khi gọi AI (`writing.service.js:374`, BR-LIM-03).
> ⚠️ Lệch đặc tả BR-ADM-09: `/:id/moderate` chỉ bật/tắt `is_approved`, không có trạng thái Từ chối.

---

## Smart Links · 3-Repo Tabs & Features Map

- Thiết kế cũ 28 bảng chia 7 phân hệ; `schema.prisma` hiện có 36 model (30 đã commit + 6 bảng TOEIC chưa commit) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi `{ success: false, error: { code, message } }` (RFC 7807 mới là chuẩn mục tiêu, code chưa áp dụng) ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
- Đặc tả nghiệp vụ chuẩn (mã BR, OQ) mà bản đồ hiện trạng này phải khớp, và kiến trúc đích ánh xạ BR → module, bảng, API, màn hình ([READ-IF: thêm/sửa tab, màn hình, endpoint hoặc bất kỳ chỗ nào có ghi chú ⚠️ Lệch đặc tả] [[architecture/memofit-business-spec|memofit-business-spec]] · [AUTO-SKIP] [[architecture/toeic-target-architecture|toeic-target-architecture]]).

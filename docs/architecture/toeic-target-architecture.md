---
id: architecture-toeic-target-architecture
layer: 2-spoke
keywords: ["target-architecture", "kien-truc-dich", "toeic", "quota", "hybrid-grading", "human-in-the-loop", "error-notebook", "gap-analysis", "BR-"]
related_code: ["memofit-api", "memofit-web", "memofit-admin"]
ai_links: []
---

# Kiến Trúc Đích · MemoFit TOEIC 4 Kỹ Năng

> **Mục đích**: mô tả hệ thống cần trở thành gì để đáp ứng đặc tả nghiệp vụ (`BR-*` trong `docs/architecture/memofit-business-spec.md`), và khoảng cách so với code hiện tại.
>
> **Hiện trạng** trong tài liệu này đọc từ code ngày 2026-11-27. Phần lớn code TOEIC **chưa commit và chưa chạy kiểm chứng** (xem FEAT-TOEIC-001). Mục nào ghi "cần xác minh" là chưa đọc được kết luận chắc chắn từ code.
>
> **Quan hệ với tài liệu cũ**: `toeic-4skills-system-architecture.md` và `project-tabs-and-features-map.md` mô tả hiện trạng do code đã viết. Tài liệu này là **đích**. Khi hai bên khác nhau, đặc tả và tài liệu này thắng.

---

## 1. Nguyên Tắc Kiến Trúc

| # | Nguyên tắc | Căn cứ | Hiện trạng vi phạm (đã thấy trong code) |
|---|---|---|---|
| P1 | Mọi quyền Free/Pro, hệ kỹ năng và hạn mức AI được quyết **tại API**; giao diện chỉ phản ánh. | BR-PAY-01, BR-SYS-03 | `GET /toeic/adaptive/drills` trả câu PRO và `transcript` cho tài khoản FREE (FEAT-TOEIC-009). |
| P2 | **Đáp án không rời máy chủ trước khi học viên nộp bài.** | BR-LIS-04, BR-GRD-01 | `GET /toeic/practice` trả `transcript` (đáp án Dictation) và `metadata.answers` (FEAT-TOEIC-005); web hiện đáp án ngay khi chọn sai (FEAT-TOEIC-006). |
| P3 | **Chấm lai**: trắc nghiệm, Dictation, kiểm tra ngữ pháp và đọc to Speaking Part 1 chấm bằng quy tắc xác định; AI chỉ chấm Writing 1–3 và Speaking 2–5. | BR-GRD-01/02, OQ-12 | Speaking chấm mọi Part qua AI (cần xác minh Part 1 trong FEAT-TOEIC-007). |
| P4 | **Ngữ cảnh gửi AI do máy chủ dựng từ DB**, không nhận nguyên văn từ client. | BR-TUT-01/04 | `POST /ai/analyze-error` nhận `passageContent`, `correctAnswer` từ client, không giới hạn độ dài (FEAT-TOEIC-006). |
| P5 | **Hạn mức theo tính năng, giữ chỗ rồi chốt**: giữ 1 lượt trước khi gọi AI, chốt khi AI trả kết quả hợp lệ, hoàn khi AI lỗi; mọi yêu cầu tốn lượt có khóa chống lặp (idempotency key). | BR-PAY-05/06/07, BR-LIM-03, OQ-06 | Một quỹ chung `users.ai_credits_remaining`, đọc rồi mới trừ (không nguyên tử), trừ trước khi gọi AI và không hoàn khi lỗi; `/writing-submissions/:id/evaluate` và `/ai/analyze-error` không trừ (FEAT-TOEIC-003). |
| P6 | **AI không bao giờ xuất bản**: mọi câu do AI sinh có vòng đời Draft → In review → Published / Rejected; chỉ Published được phục vụ cho học viên. | BR-ADM-07..09, BR-LIM-02 | `questions.is_approved` mặc định `true` (`memofit-api/prisma/schema.prisma`, model `questions`). |
| P7 | **Không nội dung giả**: AI lỗi thì trả lỗi thật và giao diện hiện trạng thái lỗi trong đúng khối. | Quy tắc dự án (`docs/rules/active-rules.md`) | Đã đúng ở phần lớn luồng AI: 503 `AI_UNAVAILABLE` (FEAT-TOEIC-006). |
| P8 | **Hạ gói không xóa dữ liệu**: hết hạn Pro chỉ đổi quyền và hạn mức. | BR-PAY-08 | Vai trò `PRO_USER` chỉ bị hạ khi admin gọi tay `POST /subscriptions/admin/cron-expire`, chưa có lịch chạy (FEAT-TOEIC-003). |
| P9 | **Không tuyên bố quá khả năng**: không chấm âm vị/ngữ điệu; bài AI sinh cho Pro gắn nhãn và có nút báo lỗi. | BR-LIM-01/02 | Có cột `speaking_submissions.pronunciation_score` và giao diện ghi "điểm Phát âm" (FEAT-TOEIC-007). |

---

## 2. Bản Đồ Phân Hệ

```mermaid
flowchart LR
  subgraph WEB["memofit-web · Học viên"]
    W1["Dashboard: tiến độ, Daily Mix, điểm yếu"]
    W2["Nền tảng: chủ đề, flashcard, ôn tập ngắt quãng, ngữ pháp"]
    W3["Listening · Reading · Writing · Speaking"]
    W4["Trợ lý AI khóa ngữ cảnh"]
    W5["Sổ lỗi & Luyện khắc phục"]
    W6["Hồ sơ, hệ kỹ năng, gói cước"]
  end
  subgraph ADM["memofit-admin · Quản trị & Biên tập"]
    A1["Nền tảng: chủ đề, từ vựng, ngữ pháp"]
    A2["Kho đề chuẩn & tài nguyên"]
    A3["Xưởng AI: nháp, duyệt, xuất bản"]
    A4["Học viên, gói, nâng cấp, mã kích hoạt"]
    A5["Thống kê vận hành & lượt AI"]
  end
  subgraph API["memofit-api · Xử lý lõi"]
    S1["access-policy + quota"]
    S2["grading: xác định | AI rubric"]
    S3["ai-orchestrator: dựng ngữ cảnh, kiểm schema"]
    S4["content: nền tảng, kho đề, vòng đời câu hỏi"]
    S5["learning: luyện tập, ôn tập ngắt quãng, sổ lỗi, dashboard"]
    S6["billing: gói, thuê bao, nâng cấp, voucher, hết hạn"]
  end
  WEB --> API
  ADM --> API
  API --> DB[("PostgreSQL · Prisma")]
  S3 --> GEM["Gemini API"]
  W3 -. "Web Speech STT, TTS trên trình duyệt" .-> W3
```

| Dịch vụ đích | Trách nhiệm | Code hiện có |
|---|---|---|
| access-policy | Quyết định một học viên được xem/làm nội dung nào theo gói (Free/Pro) và hệ kỹ năng (2/4). | `services/subscriptionGuard.service.js` (`getUserAccessContext`, `assertTierAccess`); chưa có hệ kỹ năng. |
| quota | Hạn mức theo tính năng, giữ chỗ/chốt/hoàn, khóa chống lặp, đếm lượt AI theo ngày. | `consumeAiCredit` (một quỹ chung, không nguyên tử). |
| grading | Chấm xác định (MCQ, Dictation, quiz ngữ pháp, đọc to) và chấm AI theo rubric từng Part. | `toeic.service.js` (`submitPracticeExercise`, `computeDictationDiff`), `writing.service.js` (`evaluateSubmission`), `ai.service.js`. |
| ai-orchestrator | Dựng ngữ cảnh từ DB, prompt theo vai trò (chấm, trợ lý, sinh nháp, sinh bài khắc phục), kiểm tra JSON trả về, ghi lượt dùng. | `ai.service.js` (chưa kiểm tra output, nhận ngữ cảnh từ client ở `analyze-error`). |
| content | Chủ đề, từ vựng, ngữ pháp, kho đề gắn nhãn, nhóm câu hỏi, vòng đời câu hỏi. | `toeic.service.js` (foundation, templates), `question.service.js`, `vocabularies.controller.js`. |
| learning | Luyện tập theo Part, ôn tập ngắt quãng, sổ lỗi & tự đóng lỗi, dashboard, Daily Mix, bản đồ điểm yếu. | `toeic.service.js` (practice), `sm2.service.js`, `errorAdaptive.service.js`; chưa có dashboard. |
| billing | Gói, thuê bao, đơn nâng cấp, duyệt tay, voucher, hết hạn tự động. | `subscription.service.js`, `payos.service.js`; chưa có voucher và lịch hết hạn. |

---

## 3. Mô Hình Dữ Liệu Đích

Bảng hiện có lấy từ `memofit-api/prisma/schema.prisma` (2026-11-27). Cột "Thay đổi" là đề xuất kỹ thuật để đạt đặc tả; tên cột cuối cùng chốt khi lập kế hoạch từng tính năng.

| Thực thể | Bảng hiện có | Thay đổi để đạt đặc tả | BR / OQ |
|---|---|---|---|
| Hệ kỹ năng của học viên | `user_study_goals` (`daily_target_minutes`, `daily_words_target`, `target_band` theo CEFR); không có trường hệ kỹ năng | Thêm `user_study_goals.skill_track` (`LR` / `FOUR_SKILLS`, mặc định `FOUR_SKILLS` cho tài khoản cũ), đặt khi onboarding, đổi được trong Hồ sơ (FEAT-TOEIC-011). | BR-ONB-01, OQ-01 |
| Hạn mức AI | `users.ai_credits_remaining`, `users.ai_credits_reset_at` | Bảng mới `ai_usage_events` (user, `feature` = GRADING / TUTOR / DRILL / GENERATION, `idempotency_key` duy nhất, trạng thái RESERVED / COMMITTED / REFUNDED, thời điểm). Hạn mức mỗi tính năng lấy từ gói (Pro) hoặc `system_configurations` (Free). Bỏ quỹ chung sau khi chuyển đổi. | BR-PAY-05..07, BR-ADM-11/13, BR-LIM-03, OQ-06 |
| Gói & thuê bao | `subscription_plans` (`duration_days`, `price`, `features` JSON), `user_subscriptions`, `subscription_orders`, `payment_transactions` | Thêm hạn mức AI theo tính năng vào gói; đơn nâng cấp có trạng thái chờ duyệt / đã duyệt / từ chối và người duyệt; lịch hết hạn tự chạy hằng ngày. | BR-ADM-11/12, BR-PAY-08, OQ-17 |
| Mã kích hoạt | Chưa có | Bảng mới `activation_codes` (mã duy nhất, gói, số ngày, số lượt tối đa, hạn dùng, người tạo) và `activation_redemptions`. | BR-ADM-12, BR-LIM-04 |
| Chủ đề & bài Nền tảng | `foundation_units`, `foundation_lessons`, `collections` (`grammar_notes` JSON, `cefr_level`, `access_tier`) | Thêm cờ ẩn/hiện; thứ tự đã có (`order_index`). Thang độ khó theo OQ-05. | BR-ADM-01, BR-PAY-02 |
| Từ vựng | `vocabularies` (có `ipa`, `audio_url`, `example_sentence`, `example_meaning`, `collocations`, `image_url`, `lesson_id`) | Đủ trường cho flashcard; cần nguồn audio thật hoặc chốt TTS. | BR-FND-01, BR-ADM-02 |
| Ngữ pháp cốt lõi | Chỉ có `collections.grammar_notes` (JSON) | Bảng mới `grammar_points` (công thức, ví dụ đúng/sai, độ khó, gói) và câu kiểm tra nhanh 3–5 câu (dùng `questions` với `skill = GRAMMAR` và khóa tới chủ điểm); tiến độ `user_grammar_progress`. | BR-FND-03/04/05, BR-ADM-02 |
| Ôn tập ngắt quãng | `user_vocabulary_progress` (`repetitions`, `interval_days`, `ease_factor`, `next_review_date`, `status`) theo SM-2 | Thêm bậc ôn (`srs_step`) và lần đánh giá cuối (FORGOT / HARD / KNOWN), lịch theo OQ-02; giữ cột SM-2 tới khi chuyển đổi xong. | BR-FND-02, OQ-02 |
| Kho đề & câu hỏi | `questions` (`skill`, `toeic_part`, `cefr_level`, `access_tier`, `is_reference`, `template_id`, `is_approved` mặc định `true`, `explanation`, `metadata`, `audio_url`, `transcript`, `image_url`, `grammar_point`, `vocabulary_tags`) | Thay `is_approved` bằng `status` (DRAFT / IN_REVIEW / PUBLISHED / REJECTED, mặc định DRAFT), người duyệt, lý do từ chối; thêm `difficulty_band`, `trap_type`, `distractor_explanations` (theo từng phương án), `evidence_spans` (vị trí dẫn chứng trong bài đọc), `group_id`. | BR-ADM-04..09, BR-RDG-04/05, BR-LIM-02, OQ-05 |
| Nhóm câu hỏi (đoạn nghe/đọc) | Chưa có (Part 3/4/6/7 lưu từng câu rời) | Bảng mới `question_groups`: Part, audio, transcript tiếng Anh + bản dịch, mốc thời gian từng câu (Dictation từng câu), ảnh, một hoặc nhiều đoạn văn (Part 7 đa đoạn). | BR-LIS-03/04/05, BR-RDG-02/03 |
| Bài làm | Không có. `submitPracticeExercise` (`toeic.service.js:494-655`) không ghi bài làm, chỉ ghi lỗi khi sai, tiến độ SM-2 khi câu gắn từ vựng và hoạt động ngày; `quiz_sessions` / `quiz_results` thuộc luồng ải học cũ | Bảng mới `practice_attempts` (câu hỏi, kỹ năng, Part, chủ điểm, đúng/sai, ngày học theo giờ Việt Nam) để tính tiến độ, bản đồ điểm yếu và đếm đúng liên tiếp (FEAT-TOEIC-011 tạo, FEAT-TOEIC-009 dùng). | BR-ONB-02/04, BR-ADP-03 |
| Writing | `writing_prompts` (`toeic_part`, `image_url`, `access_tier`, `is_reference`, `min_words`, `max_words`, `outline_hints`), `writing_submissions` (`score`, `grammar_score`, `vocabulary_score`, `coherence_score`, `ai_feedback`, `model_rewrite`, `status`) | Đề: 2 từ bắt buộc (Part 1), danh sách yêu cầu của email (Part 2), thời gian theo ETS (8 phút cho 5 câu, 10 phút mỗi email, 30 phút bài luận), mốc 300 từ. Bài nộp: điểm rubric theo từng Part, sửa từng câu, bản nâng cấp, nhóm lỗi trích ra, khóa chống lặp. | BR-WRT-01..05, OQ-10, OQ-13 |
| Speaking | `speaking_prompts` (`prep_seconds`, `speak_seconds`, `target_keywords`, `sample_answer`, `access_tier`), `speaking_submissions` (`fluency_score`, `pronunciation_score`, `grammar_score`, `vocabulary_score`) | Đề theo 5 dạng ETS hiện hành (bỏ "Propose a solution"), Part 3/4 chứa 3 câu hỏi với thời lượng riêng, Part 4 có bảng thông tin. Bài nộp: kết quả so khớp Part 1, rubric Part 2–5; đổi "phát âm" thành "mức nhận diện được". Không lưu file ghi âm (OQ-15). | BR-SPK-01..09, BR-LIM-01, OQ-11/14/15 |
| Sổ lỗi sai | `user_error_logs` (`skill`, `toeic_part`, `error_category`, `error_pattern`, `occurrence_count`, `resolved`) | Thêm loại nhãn (VOCABULARY / GRAMMAR_POINT / PART) và khóa nhãn chuẩn hóa (id từ vựng, id chủ điểm, mã Part) duy nhất theo học viên khi chưa khắc phục; số lần đúng liên tiếp, ngày học của lần đúng gần nhất, thời điểm và cách đóng lỗi (tự động / thủ công). | BR-ADP-01..03, OQ-09 |
| Trợ lý AI | Không lưu | Bảng mới phiên trợ lý theo câu hỏi: nấc gợi ý hiện tại, đã nộp hay chưa, số lượt đã dùng; máy chủ dựa vào đây để không lộ đáp án trước nấc cho phép. | BR-TUT-02, BR-PAY-06 |
| Bài khắc phục do AI sinh (Pro) | Không lưu (đáp án gửi xuống client, chấm trên trình duyệt) | Lưu bài sinh ra, chấm trên máy chủ, gắn nhãn "Bài tập luyện nhanh tạo bởi AI"; bảng báo lỗi nội dung. | BR-PAY-07, BR-LIM-02 |

---

## 4. Bề Mặt API Đích

Đường dẫn dưới đây là đề xuất; endpoint "hiện có" đã đọc trong `memofit-api/src/routes/` ngày 2026-11-27.

### 4.1. Học viên

| Nhu cầu | Endpoint hiện có | Đích |
|---|---|---|
| Đăng ký, đăng nhập, OTP, làm mới phiên | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/otp/*`, `/auth/reset-password` | Giữ. Đăng ký xong bắt buộc chọn hệ kỹ năng (qua `PUT /users/me/study-goals`). |
| Mục tiêu & hồ sơ | `/users/me`, `/users/me/study-goals` | Thêm hệ kỹ năng vào hồ sơ học tập (BR-ONB-01). |
| Dashboard | Chưa có. `GET /dashboard/overview` là tổng quan cá nhân của luồng ải học cũ (đếm `quiz_results`), web hiện không gọi | `GET /toeic/dashboard`: tiến độ từng mảng, Daily Mix 3 nhiệm vụ, bản đồ điểm yếu (BR-ONB-02..04, FEAT-TOEIC-011). |
| Quyền & hạn mức | `GET /toeic/access-context` | Trả hạn mức còn lại **theo từng tính năng** và hệ kỹ năng. |
| Nền tảng | `GET /toeic/foundation`, `GET /toeic/foundation/lessons/:id`, `/vocabularies/*` | Giữ; thêm ngữ pháp và kiểm tra nhanh (BR-FND-03/04). |
| Ôn tập ngắt quãng | `GET /user-vocabulary-progress/due`, `POST /user-vocabulary-progress/review` (SM-2) | Đổi sang thang Quên / Khó nhớ / Đã thuộc (BR-FND-02). |
| Lưu từ vào sổ | `POST /vocabularies/personal-save` (bảng `user_saved_vocabularies`) | Gọi được từ màn Reading với nguồn là câu hỏi (BR-RDG-06). |
| Luyện tập L&R | `GET /toeic/practice`, `POST /toeic/practice/:id/submit` (từng câu rời) | Luyện theo **nhóm câu** của Part; GET không chứa đáp án hay transcript; sau khi nộp mới mở transcript, dẫn chứng, giải thích phương án nhiễu; Dictation kiểm tra từng câu (BR-LIS-03..05, BR-RDG-02..05). |
| Writing | `/writing-prompts`, `/writing-submissions`, `POST /writing-submissions/:id/evaluate` | Giữ; thêm khóa chống lặp, giữ chỗ hạn mức, rubric theo Part. |
| Speaking | `/toeic/speaking-prompts`, `/toeic/speaking-submissions` | Part 1 chấm xác định không tốn lượt; Part 2–5 chấm AI có hạn mức. |
| Trợ lý | `POST /ai/analyze-error` (ngữ cảnh do client gửi) | Mở phiên theo câu hỏi, máy chủ tự nạp ngữ cảnh; gửi lượt hỏi kèm hành động "gợi ý" / "xem giải thích đầy đủ" (BR-TUT-01..04). |
| Sổ lỗi & khắc phục | `GET /toeic/adaptive/overview`, `GET /toeic/adaptive/drills`, `POST /toeic/adaptive/generate-drill`, `PATCH /toeic/adaptive/errors/:id/resolve` | Lọc bài theo nhãn lỗi (Free: câu cũ đã sai), AI sinh bài chỉ cho Pro, nộp bài khắc phục để máy chủ chấm và tự đóng lỗi (BR-ADP-02/03, BR-PAY-07). |
| Gói & thanh toán | `GET /subscriptions/plans`, `POST /subscriptions/checkout`, `GET /subscriptions/my`, `GET /subscriptions/orders/my`, `POST /subscriptions/webhook` | Thêm đổi mã kích hoạt; thanh toán qua Sandbox hoặc yêu cầu nâng cấp chờ duyệt (BR-ADM-12, BR-LIM-04). |

### 4.2. Quản trị & Biên tập

| Nhu cầu | Endpoint hiện có | Đích |
|---|---|---|
| Chủ đề & bài Nền tảng | `POST/PUT/DELETE /toeic/foundation-units`, `/toeic/foundation-lessons`, `PUT /toeic/foundation/:id` | Thêm ẩn/hiện và sắp xếp (BR-ADM-01). |
| Từ vựng | `/vocabularies/import/template`, `/vocabularies/import/preview`, `/vocabularies/import/confirm`, `/collections/*` | Giữ; thêm quản lý audio phát âm (BR-ADM-02). |
| Ngữ pháp | Chưa có | CRUD chủ điểm ngữ pháp và câu kiểm tra nhanh (BR-ADM-02). |
| Kho đề chuẩn | `POST /questions/multiple`, `POST /questions/generate-static`, `PUT /questions/:id/moderate`, `GET /toeic/templates` | Thêm nhãn độ khó, dạng bẫy, chủ điểm ngữ pháp; quản lý nhóm câu và tài nguyên (BR-ADM-03..05). |
| Xưởng AI | `POST /toeic/templates/:id/generate-isomorphic`, `POST /questions/generate-ai`, `POST /ai/generate-passage`, `POST /ai/generate-questions` | Sinh từ một hoặc nhiều mẫu với tham số Part, độ khó, từ vựng lồng ghép; kết quả luôn DRAFT; hàng chờ duyệt xem cạnh đề gốc; Xuất bản kèm cờ gói, hoặc Từ chối kèm lý do (BR-ADM-06..09). |
| Học viên | Cần xác minh (admin có màn CRM) | Danh sách, khóa/mở khóa, lịch sử gói (BR-ADM-10). |
| Gói | `GET /subscriptions/plans/all`, `POST/PUT/DELETE /subscriptions/plans/:id` | Thêm hạn mức AI theo tính năng, thời hạn tháng/quý/trọn khóa (BR-ADM-11). |
| Nâng cấp & kích hoạt | `GET /subscriptions/admin/orders`, `GET /subscriptions/admin/active`, `POST /subscriptions/admin/cron-expire` | Duyệt/từ chối yêu cầu nâng cấp, kích hoạt thủ công, tạo và thu hồi mã kích hoạt; hết hạn chạy theo lịch (BR-ADM-12, BR-PAY-08). |
| Thống kê vận hành | `GET /dashboard/overview`, `GET /analytics/executive` | Học viên mới, tỷ lệ nâng cấp Pro, số câu theo Part, lượt gọi AI theo ngày và theo tính năng (BR-ADM-13). |

---

## 5. Màn Hình Đích

### 5.1. Web học viên

| Màn | Đặc tả | Hiện trạng (9 tab trong `memofit-web/src/App.tsx`) |
|---|---|---|
| Dashboard (Daily Mix, tiến độ, bản đồ điểm yếu) | BR-ONB-02..04 | Chưa có; một phần nằm ở tab "Mục tiêu & Lỗi sai". |
| Nền tảng: chủ đề → bài → flashcard; ôn tập ngắt quãng; ngữ pháp + kiểm tra nhanh | BR-FND-01..05 | Có chủ đề/bài/từ vựng; ôn tập là tab riêng "Ôn tập SM-2"; chưa có ngữ pháp có cấu trúc và kiểm tra nhanh. |
| Listening, Reading, Writing, Speaking | BR-LIS, BR-RDG, BR-WRT, BR-SPK | Có 4 tab; lệch đặc tả chi tiết trong FEAT-TOEIC-005..008. |
| Sổ lỗi & Luyện khắc phục | BR-ADP-01..03 | Tab "Mục tiêu & Lỗi sai". |
| Hồ sơ, hệ kỹ năng, gói cước | BR-ONB-01, BR-PAY-* | Tab "Hồ sơ học viên"; chưa có hệ kỹ năng. |
| Thi thử TOEIC | Không có trong đặc tả (OQ-19) | Tab "Thi thử TOEIC" đang tồn tại. |

**Điều hướng trên điện thoại** (dưới 1024px): đích là tối đa 5 điểm đến, mọi màn đều tới được: Dashboard, Nền tảng, Kỹ năng (mở bảng chọn 4 kỹ năng), Sổ lỗi, Hồ sơ. Hiện trạng: thanh dưới chỉ có 5 tab kỹ năng, không vào được Mục tiêu & Lỗi sai, Ôn tập, Thi thử (FEAT-TOEIC-002).

### 5.2. Admin

| Màn | Đặc tả | Hiện trạng (`memofit-admin/src/app/app.routes.ts`) |
|---|---|---|
| Nền tảng: chủ đề, từ vựng, ngữ pháp | BR-ADM-01/02 | "TOEIC 4 Kỹ Năng" (tab FOUNDATION), "Kho Từ vựng"; chưa có ngữ pháp. |
| Kho đề chuẩn & tài nguyên | BR-ADM-03..05 | "Ngân Hàng Câu Hỏi", TOEIC Studio tab TEMPLATES. |
| Xưởng AI & hàng chờ duyệt | BR-ADM-06..09 | AI Question Gen (chế độ đồng dạng gọi `generate-isomorphic`; chế độ theo bộ từ vựng không dùng đề gốc), AI Reading Studio (lưu thẳng `reading_passages`, không qua nháp); "Ngân Hàng Câu Hỏi" chỉ có Duyệt / Hoãn / Duyệt tất cả, chưa có xem cạnh đề gốc, sửa và Từ chối. |
| Học viên | BR-ADM-10 | "CRM Học Viên", "Hồ Sơ 360 Độ". |
| Gói, nâng cấp, mã kích hoạt | BR-ADM-11/12 | "Gói Cước PRO", "Thuê Bao Đang Chạy", "Đối Soát PayOS"; chưa có mã kích hoạt. |
| Thống kê vận hành | BR-ADM-13 | "Bảng điều khiển", "Báo Cáo Điều Hành". |
| Ngoài phạm vi đặc tả (OQ-19) | Không có | "Video Bài Giảng", "Quản Lý Đề Thi", "Khung CEFR (Legacy)", "Ải & Bài Đọc (Legacy)". |

---

## 6. Luồng Then Chốt

### 6.1. Chấm AI có hạn mức (Writing, Speaking Part 2–5, trợ lý, bài khắc phục)

```mermaid
sequenceDiagram
  participant W as Web
  participant A as API
  participant Q as quota
  participant G as Gemini
  W->>A: Nộp bài (kèm Idempotency-Key)
  A->>A: Kiểm tra quyền (gói, hệ kỹ năng, nội dung thuộc gói nào)
  A->>Q: Giữ 1 lượt của tính năng (khóa duy nhất)
  alt Hết lượt
    Q-->>A: Từ chối
    A-->>W: 429 kèm lượt còn lại và giờ reset
  else Còn lượt hoặc yêu cầu lặp
    A->>G: Prompt theo rubric của Part, ngữ cảnh dựng từ DB
    alt Gemini lỗi hoặc JSON sai schema
      A->>Q: Hoàn lượt
      A-->>W: 503, khối báo lỗi tại chỗ
    else Hợp lệ
      A->>Q: Chốt lượt
      A->>A: Lưu điểm, sửa câu, bản nâng cấp; ghi 1–2 nhóm lỗi vào sổ lỗi
      A-->>W: Kết quả + lượt còn lại
    end
  end
```

### 6.2. Làm bài L&R, chấm xác định, sổ lỗi tự đóng

```mermaid
sequenceDiagram
  participant W as Web
  participant A as API
  participant E as Sổ lỗi
  W->>A: Lấy nhóm câu (không có đáp án, không transcript)
  W->>A: Nộp đáp án
  A->>A: Chấm xác định, lưu bài làm (session, ngày học)
  alt Sai
    A->>E: Ghi/gộp lỗi theo nhãn (từ vựng / chủ điểm / Part), đặt lại chuỗi đúng
  else Đúng câu có nhãn đang yếu
    A->>E: Tăng chuỗi đúng nếu khác ngày học; đủ N lần thì đóng lỗi (tự động)
  end
  A-->>W: Kết quả + transcript, dẫn chứng, giải thích phương án nhiễu
```

### 6.3. Trợ lý Socratic

Máy chủ giữ trạng thái theo câu hỏi: trước khi nộp, lượt hỏi đầu trả **Nấc 1** (từ khóa, loại kiến thức), lượt sau trả **Nấc 2** (dòng chứa thông tin); giải thích đầy đủ chỉ khi học viên đã chọn đáp án hoặc gửi hành động "Xem giải thích đầy đủ". Sau khi nộp: phân tích bẫy + 1 ví dụ tương tự. Lượt hỏi lạc đề bị từ chối và **không** tính hạn mức (đề xuất). Mỗi lượt hỏi hợp lệ tính 1 (OQ-16).

### 6.4. Human-in-the-Loop

```mermaid
flowchart LR
  T["Chọn 1..n câu gốc + Part, độ khó, từ vựng"] --> G["AI sinh nháp (DRAFT)"]
  G --> R["Duyệt cạnh đề gốc: sửa chữ, kiểm đáp án duy nhất, giải thích"]
  R -->|Xuất bản + cờ Free/Pro| P["PUBLISHED: học viên thấy"]
  R -->|Từ chối + lý do| X["REJECTED"]
```

### 6.5. Hết hạn Pro

Lịch chạy hằng ngày: thuê bao quá `end_date` → hạ quyền về Free, áp lại hạn mức Free, ghi lịch sử; tiến độ, từ đã thuộc, bài đã chấm và sổ lỗi giữ nguyên (BR-PAY-08).

---

## 7. Khoảng Cách & Ánh Xạ Mã Tính Năng

| Hạng mục | BR | Mã phụ trách | Mức |
|---|---|---|---|
| Xác minh và chốt toàn bộ bản tái cấu trúc | Tất cả | FEAT-TOEIC-001 | Cao |
| Khung điều hướng, điều hướng điện thoại, thiết kế thống nhất | BR-SYS-01, OQ-20 | FEAT-TOEIC-002 | Cao |
| Quyền Free/Pro và hạn mức theo tính năng, giữ chỗ/chốt/hoàn, hết hạn tự động | BR-PAY-01..08, BR-LIM-03 | FEAT-TOEIC-003 | Cao |
| Nền tảng: chủ đề, flashcard, ẩn/hiện | BR-FND-01/05, BR-ADM-01/02 | FEAT-TOEIC-004 | TB |
| Listening theo nhóm câu, transcript sau khi nộp, Dictation từng câu, tốc độ 0.8/1.0/1.2 | BR-LIS-01..06 | FEAT-TOEIC-005 | Cao (lộ đáp án) |
| Reading theo nhóm, Part 7 chia đôi, dẫn chứng, phương án nhiễu, lưu từ; trợ lý Socratic do máy chủ dựng ngữ cảnh | BR-RDG-01..06, BR-TUT-01..04 | FEAT-TOEIC-006 | Cao |
| Speaking 5 dạng ETS, Part 1 chấm xác định, không chấm âm vị | BR-SPK-01..09, BR-LIM-01 | FEAT-TOEIC-007 | TB |
| Writing rubric theo Part, thời gian ETS, từ mục tiêu | BR-WRT-01..05 | FEAT-TOEIC-008 | TB |
| Sổ lỗi theo nhãn, khắc phục theo nhãn, tự đóng lỗi | BR-ADP-01..03, BR-PAY-07 | FEAT-TOEIC-009 | TB |
| Kho đề gắn nhãn, vòng đời câu hỏi, duyệt cạnh đề gốc, xuất bản/từ chối | BR-ADM-03..09, BR-LIM-02 | FEAT-TOEIC-010 | Cao |
| Onboarding chọn hệ kỹ năng, Dashboard, Daily Mix, bản đồ điểm yếu | BR-ONB-01..04 | FEAT-TOEIC-011 (mới) | TB |
| Quản trị thương mại: học viên, gói & hạn mức, nâng cấp, mã kích hoạt, thống kê vận hành | BR-ADM-10..13, BR-LIM-04 | FEAT-TOEIC-012 (mới) | TB |
| Ngữ pháp cốt lõi và kiểm tra nhanh 3–5 câu | BR-FND-03/04, BR-ADM-02 | FEAT-TOEIC-013 (mới) | TB |
| Ôn tập ngắt quãng 3 mức thay SM-2 | BR-FND-02 | FEAT-TOEIC-014 (mới) | TB |

**Thứ tự đề xuất**: (1) đóng lỗ hổng quyền và lộ đáp án (003, 005, 006, 009, 010); (2) hạn mức theo tính năng và chống trừ oan (003); (3) vòng đời câu hỏi (010); (4) Dashboard, sổ lỗi tự đóng (011, 009); (5) ngữ pháp, ôn tập 3 mức (013, 014); (6) các Part còn thiếu chức năng (005–008); (7) quản trị thương mại (012). Các mục ngoài phạm vi (OQ-19) chờ quyết định trước khi đầu tư thêm.

---

## Smart Links · Kiến Trúc Đích TOEIC

- Kế hoạch xác minh và chốt bản tái cấu trúc ([AUTO-SKIP] [[features/toeic/feat-toeic-001-ke-hoach-xac-minh-va-chot-ban-tai-cau-truc-toeic-4-ky-nang/plan|FEAT-TOEIC-001 · plan]]).
- Báo cáo rà soát tài liệu theo đặc tả ([READ-IF: cần biết tài liệu nào lệch đặc tả] [[audit/2026-11-27-docs-business-review|docs-business-review]]).

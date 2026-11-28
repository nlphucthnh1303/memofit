---
id: features-system-database-and-feature-matrix
layer: 2-spoke
keywords: ["feature", "matrix", "system-database-and-feature-matrix", "admin_permissions", "admin_roles", "ai_prompt_templates", "collections", "exam_questions", "exams", "interactive_videos", "learning_paths", "password_resets", "path_stages", "path_topics", "payment_transactions", "questions", "quiz_sessions", "reading_passages", "subscription_orders", "subscription_plans"]
related_code: ["memofit-api", "memofit-web", "memofit-admin"]
ai_links:
  - target: "[[architecture/enterprise-crm-billing-database-spec]]"
    when: "cần định nghĩa cột chi tiết của một bảng"
---

# BẢNG MA TRẬN 28 BẢNG DỮ LIỆU & DANH MỤC CHỨC NĂNG HỆ THỐNG MEMOFIT
**Phiên bản:** Chuẩn Doanh Nghiệp & Tối Giản Hiện Đại (Không Game Hóa)  
**Kiến trúc:** 28 Bảng chuẩn hóa 3NF, 100% Cấu hình động qua Metadata.

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (ma trận thời bản đồ ải học; chức năng học viên đã được thay thế bởi FEAT-TOEIC-002..010)
> - Quy tắc liên quan: BR-SYS-01..03, BR-ONB-01..04, BR-ADP-01, BR-PAY-08, BR-ADM-13
> - Chênh lệch với đặc tả: nhóm "Lộ trình & Unit 3 Bước" (WEB-PATH-01, WEB-UNIT-01..06) và API-UNIT-01 không có trong đặc tả; WEB-VID-01, WEB-TEST-01, ADM-USER-02 (CRM 360°), ADM-DASH-01 (doanh thu), ADM-PATH-01/02, ADM-VID-01 Ngoài phạm vi (OQ-19); thiếu chức năng Dashboard, sổ lỗi, 4 kỹ năng theo Part, hạn mức AI, mã kích hoạt
> - Sai lệch với code: `schema.prisma` có **36 model**: ma trận thiếu `quiz_results`, `video_subtitles` (đã có trong migration baseline) và 6 bảng TOEIC chưa commit (`writing_submissions`, `speaking_prompts`, `speaking_submissions`, `user_error_logs`, `foundation_units`, `foundation_lessons`); `questions` không còn dùng `step_number` ở web; `quiz_sessions` không lưu AI feedback; WEB-PATH-01, WEB-UNIT-01..06 đã gỡ khỏi web (RoadmapView/LessonModal); API-RBAC-01 không đọc `admin_permissions`; API-CRON-01 không chạy tự động
> - Điểm chờ chốt: OQ-02, OQ-05, OQ-06, OQ-19

---

## 1. MA TRẬN 28 BẢNG CƠ SỞ DỮ LIỆU (DATABASE MATRIX) · Feature DB Matrix

| STT | Tên Bảng (Prisma Model) | Phân Hệ | Vai Trò & Dữ Liệu Lưu Trữ Chi Tiết |
| :---: | :--- | :--- | :--- |
| **1** | `system_configurations` | Cấu hình & AI | Toàn bộ biến tham số hệ thống động key-value (model AI, cấu hình chung) |
| **2** | `ai_prompt_templates` | Cấu hình & AI | Quản lý mẫu Prompt gửi cho Gemini (sinh bài đọc B1, sinh câu hỏi, sửa lỗi viết) |
| **3** | `admin_roles` | Phân quyền RBAC | Bảng vai trò quản trị linh hoạt (`SUPER_ADMIN`, Giáo viên, CSKH, Kế toán) |
| **4** | `admin_permissions` | Phân quyền RBAC | Ma trận quyền hạn chi tiết (`USERS`, `CURRICULUM`, `ORDERS` $\times$ `CRUD`) |
| **5** | `users` | CRM & Hồ sơ | Tài khoản trung tâm của học viên và quản trị viên, trạng thái (`ACTIVE`, `BANNED`) |
| **6** | `password_resets` | CRM & Hồ sơ | Mã OTP 6 số xác thực đăng ký tài khoản và cấp lại mật khẩu |
| **7** | `user_streak_history` | CRM & Hồ sơ | Lịch sử học từng ngày để vẽ biểu đồ nhiệt (GitHub-style Heatmap) |
| **8** | `user_study_goals` | CRM & Hồ sơ | Mục tiêu học cá nhân của học viên (15 phút/ngày, 10 từ mới/ngày) |
| **9** | `subscription_plans` | Thuê bao & PayOS | Danh mục các gói cước PRO (1 Tháng, 1 Năm) lưu giá tiền VND và ngày dùng |
| **10**| `user_subscriptions` | Thuê bao & PayOS | Vòng đời thuê bao PRO của học viên (ngày bắt đầu, ngày hết hạn, `ACTIVE`/`EXPIRED`) |
| **11**| `subscription_orders` | Thuê bao & PayOS | Đơn hàng mua gói PRO tích hợp cổng thanh toán VietQR PayOS |
| **12**| `payment_transactions` | Thuê bao & PayOS | Bảng đối soát tài chính ngân hàng lưu mã tham chiếu từ PayOS Webhook |
| **13**| `learning_paths` | Lộ trình học | Cây lộ trình tổng thể theo khung chuẩn quốc tế CEFR (Level A1 $\rightarrow$ C2) |
| **14**| `path_topics` | Lộ trình học | Các chủ đề ngữ cảnh giao tiếp trong Level (Ăn uống, Du lịch, Công nghệ...) |
| **15**| `path_stages` | Lộ trình học | Từng bài học Unit trên bản đồ lộ trình (thanh lịch, mở khóa dần) |
| **16**| `reading_passages` | Lộ trình học | Đoạn văn đọc hiểu ngắn B1 của Unit kèm file âm thanh và mảng ID từ vựng |
| **17**| `collections` | Kho từ vựng | Bộ sưu tập từ vựng của hệ thống (TOEIC, IELTS...) hoặc do học viên tự tạo |
| **18**| `vocabularies` | Kho từ vựng | Từ điển từ vựng chi tiết (Từ, loại từ, IPA, nghĩa, audio, ví dụ, collocations) |
| **19**| `user_saved_vocabularies` | Kho từ vựng | Sổ tay từ vựng cá nhân (Bookmark các từ khó để ghi chú và ôn tập riêng) |
| **20**| `vocabulary_tags` | Kho từ vựng | Gắn nhãn từ vựng đa chiều (`#business`, `#travel`) giúp học viên lọc thông minh |
| **21**| `questions` | Đề thi & Bài tập | Ngân hàng câu hỏi đa năng (Flashcard, Cloze, Scramble, Đọc hiểu) có gắn `step_number` |
| **22**| `exams` | Đề thi & Bài tập | Bài thi đánh giá năng lực tổng hợp hoặc bài test phân loại đầu vào (Placement Test) |
| **23**| `exam_questions` | Đề thi & Bài tập | Bảng trung gian liên kết câu hỏi vào đề thi |
| **24**| `writing_prompts` | Đề thi & Bài tập | Đề bài luyện viết câu / dịch câu có gợi ý để học viên rèn luyện phản xạ Output |
| **25**| `user_path_progress` | Tiến trình & SM-2 | Tiến độ hoàn thành từng Unit trên lộ trình của học viên |
| **26**| `user_vocabulary_progress` | Tiến trình & SM-2 | Thuật toán Spaced Repetition (SM-2) tính chu kỳ ôn tập từ vựng khoa học |
| **27**| `quiz_sessions` | Tiến trình & SM-2 | Phiên học (Unit session, SRS review session) lưu chi tiết câu trả lời & AI feedback |
| **28**| `interactive_videos` | Video tương tác | Video bài giảng ngắn có phụ đề song ngữ tương tác tra từ tại chỗ |

---

## 2. MA TRẬN ÁNH XẠ CHỨC NĂNG TOÀN HỆ THỐNG · Feature DB Matrix

### Phân Hệ 1: `memofit-web` (19 Chức Năng - Học Viên) · Feature DB Matrix
* **Xác thực & Cá nhân hóa (5)**: `WEB-AUTH-01` (Đăng ký OTP), `WEB-AUTH-02` (Đăng nhập), `WEB-PROF-01` (Hồ sơ), `WEB-PROF-02` (Mục tiêu học), `WEB-STRK-01` (Heatmap 365 ngày).
* **Lộ trình & Unit 3 Bước (7)**: `WEB-PATH-01` (Bản đồ Saga Map), `WEB-UNIT-01` (Flashcard 3D), `WEB-UNIT-02` (Đọc hiểu tương tác popover), `WEB-UNIT-03` (Sắp xếp từ Framer Motion), `WEB-UNIT-04` (Dịch câu gợi ý), `WEB-UNIT-05` (Gemini giải thích lỗi sai ngữ pháp), `WEB-UNIT-06` (Màn hình Victory).
* **Ôn tập khoa học & Sổ tay (3)**: `WEB-SRS-01` (Kho từ cần ôn hôm nay), `WEB-SRS-02` (Đánh giá độ nhớ SM-2), `WEB-NOTE-01` (Sổ tay từ vựng).
* **Đa phương tiện & Đánh giá (2)**: `WEB-VID-01` (Video phụ đề tương tác), `WEB-TEST-01` (Kiểm tra đầu vào Placement).
* **Gói PRO & Thanh toán VietQR (2)**: `WEB-PAY-01` (Quét mã VietQR PayOS), `WEB-PAY-02` (Lịch sử thuê bao).

### Phân Hệ 2: `memofit-admin` (20 Chức Năng - Quản Trị & Vận Hành) · Feature DB Matrix
* **RBAC & Quản trị Khách hàng CRM (3)**: `ADM-RBAC-01` (Phân quyền động), `ADM-USER-01` (Quản trị học viên), `ADM-USER-02` (Hồ sơ học viên 360 độ).
* **Gói cước, Thuê bao & Đối soát PayOS (3)**: `ADM-PLAN-01` (Quản lý gói PRO), `ADM-SUB-01` (Quản trị thuê bao), `ADM-PAY-01` (Đối soát đơn hàng PayOS).
* **CMS Từ vựng & Lộ trình học (5)**: `ADM-COL-01` (Bộ sưu tập), `ADM-VOC-01` (Từ điển chi tiết), `ADM-VOC-02` (Nhập Excel hàng loạt), `ADM-PATH-01` (Khung lộ trình CEFR), `ADM-PATH-02` (Chặng học Unit).
* **Gemini AI Studio (3)**: `ADM-AI-01` (AI sinh câu hỏi), `ADM-AI-02` (AI soạn bài đọc B1), `ADM-AI-03` (Quản lý Prompt mẫu).
* **Đề thi & Nội dung đa phương tiện (3)**: `ADM-QUES-01` (Ngân hàng câu hỏi & duyệt), `ADM-EXAM-01` (Đề thi Placement), `ADM-VID-01` (Quản trị video phụ đề).
* **Cấu hình & Thống kê (3)**: `ADM-CFG-01` (Cấu hình hệ thống động), `ADM-DASH-01` (Thống kê doanh thu PayOS), `ADM-DASH-02` (Thống kê tiến độ học tập).

### Phân Hệ 3: `memofit-api` (11 Dịch Vụ - Backend & Workers) · Feature DB Matrix
* **Core & Security (3)**: `API-AUTH-01` (JWT), `API-AUTH-02` (Email OTP), `API-RBAC-01` (Dynamic RBAC Guard).
* **Learning Engine & SM-2 (2)**: `API-SM2-01` (Thuật toán SM-2), `API-UNIT-01` (Orchestrator Unit 3 bước).
* **Gemini AI Integration (2)**: `API-GEM-01` (Sinh bài đọc/câu hỏi), `API-GEM-02` (Phân tích lỗi sai ngữ pháp).
* **Payment & Subscriptions (2)**: `API-PAY-01` (Tạo link VietQR), `API-PAY-02` (Xác thực Webhook PayOS HMAC-SHA256).
* **Background Worker & Analytics (2)**: `API-CRON-01` (Quét thuê bao hết hạn), `API-STAT-01` (Aggregation Analytics cho Heatmap & Doanh thu).

---

## Smart Links · Feature DB Matrix

- Thiết kế cũ 28 bảng chia 7 phân hệ; `schema.prisma` hiện có 36 model (30 đã commit + 6 bảng TOEIC chưa commit) ([READ-IF: cần định nghĩa cột chi tiết của một bảng] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).

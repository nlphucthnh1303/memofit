---
id: features-system-feature-catalog
layer: 2-spoke
keywords: ["feature", "catalog", "system-feature-catalog", "admin_permissions"]
related_code: []
ai_links:
  - target: "[[features/system-database-and-feature-matrix]]"
    when: "cần ánh xạ chức năng ↔ bảng dữ liệu"
---

# DANH MỤC CHỨC NĂNG HỆ THỐNG MEMOFIT (PHIÊN BẢN CHUẨN DOANH NGHIỆP & TỐI GIẢN HIỆN ĐẠI)
**Định hướng phát triển:**
- Loại bỏ hoàn toàn game hóa áp lực (Không tim, không cày EXP, không đua top ảo).
- Thiết kế UI hiện đại, tối giản (Linear / Apple style) với chuyển động mượt mà bằng **Framer Motion**.
- Hoàn thiện đầy đủ phân hệ Vận hành Doanh nghiệp: **CRM Khách hàng, Quản lý Thuê bao (Subscriptions), Phân quyền nhân sự (RBAC), Đối soát PayOS, và Gemini AI**.
- Kiến trúc Cơ sở dữ liệu: **28 Bảng chuẩn hóa** (thiết kế; `schema.prisma` hiện có 36 model), 100% không hardcode tham số.

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (danh mục thời bản đồ ải học; chức năng học viên đã được thay thế bởi FEAT-TOEIC-002..010)
> - Quy tắc liên quan: BR-SYS-01..03, BR-FND-02, BR-PAY-08, BR-ADM-10..13, BR-LIM-04
> - Chênh lệch với đặc tả: WEB-PATH-01, WEB-UNIT-01..06, API-UNIT-01 (Unit 3 bước) không có trong đặc tả; WEB-VID-01, WEB-TEST-01, ADM-USER-02, ADM-DASH-01, ADM-PATH-01/02, ADM-VID-01, WEB-PAY-01 (PayOS thật) Ngoài phạm vi (OQ-19); thiếu Dashboard, 4 kỹ năng theo Part, sổ lỗi, trợ giảng có hạn mức, mã kích hoạt (BR-ADM-12)
> - Sai lệch với code: WEB-PATH-01, WEB-UNIT-01..06 đã gỡ khỏi web (API `POST /api/v1/curriculum/stages/:id/session/start|complete` còn nhưng không được gọi); API-RBAC-01 không đọc `admin_permissions`, mọi route dùng `requireRole` (`memofit-api/src/middleware/rbac.middleware.js:20-33`); API-CRON-01 không chạy hằng ngày, chỉ khi Admin gọi `POST /api/v1/subscriptions/admin/cron-expire`; API-GEM-01 không có Retry/Exponential Backoff (`memofit-api/src/services/ai.service.js`); WEB-PAY-01 không "kích hoạt tức thì": nút xác nhận gửi webhook không chữ ký và bị từ chối 400; WEB-PROF-02 không có giờ nhắc (`user_study_goals` không có cột này)
> - Điểm chờ chốt: OQ-02, OQ-05, OQ-19

---

## 1. PHÂN HỆ MEMOFIT-WEB (ỨNG DỤNG HỌC VIÊN - MODERN LEARNER WEB APP) · Feature Catalog
*Nền tảng: React, Vite, TypeScript, Tailwind CSS, Framer Motion*

| STT | Mã Chức Năng | Tên Chức Năng | Mô Tả Trải Nghiệm & Hành Động Học Viên | Mức Độ Ưu Tiên |
| :---: | :--- | :--- | :--- | :---: |
| **1** | `WEB-AUTH-01` | Đăng ký & Xác thực OTP | Nhập email, nhận mã OTP 6 số qua email để kích hoạt tài khoản an toàn | Cao (P0) |
| **2** | `WEB-AUTH-02` | Đăng nhập & Quên mật khẩu | Đăng nhập nhận JWT; quy trình cấp lại mật khẩu qua OTP email | Cao (P0) |
| **3** | `WEB-PROF-01` | Hồ sơ cá nhân (Profile) | Xem avatar, tên hiển thị, ngày tham gia, quản lý gói cước đang sử dụng | Cao (P0) |
| **4** | `WEB-PROF-02` | Thiết lập mục tiêu học tập | Cài đặt mục tiêu cá nhân (15 phút/ngày, 10 từ/ngày) kèm giờ nhắc nhở | Trung bình (P1) |
| **5** | `WEB-STRK-01` | Biểu đồ nhiệt Streak (Heatmap)| Hiển thị ô vuông cường độ học tập 365 ngày kiểu GitHub, tạo thói quen bền bỉ | Cao (P0) |
| **6** | `WEB-PATH-01` | Bản đồ Lộ trình (Saga Map) | Cây bài học tối giản uốn lượn mở khóa từng Unit theo chuẩn CEFR (A1 -> C2) | Cao (P0) |
| **7** | `WEB-UNIT-01` | Bước 1: Flashcard từ vựng | Lật thẻ 3D mượt mà bằng Framer Motion: Từ, IPA, audio phát âm, nghĩa, ví dụ | Cao (P0) |
| **8** | `WEB-UNIT-02` | Bước 2: Đọc hiểu tương tác | Đọc đoạn văn ngắn B1; bấm vào bất kỳ từ nào để mở Popover tra nghĩa và nghe âm | Cao (P0) |
| **9** | `WEB-UNIT-03` | Bước 3: Sắp xếp từ (Scramble) | Kéo thả hoặc click các token từ xếp thành câu đúng với spring physics Framer Motion | Cao (P0) |
| **10**| `WEB-UNIT-04` | Bước 3: Dịch câu có gợi ý | Nhập câu hoàn chỉnh dựa trên từ khóa bắt buộc, rèn luyện phản xạ Output | Cao (P0) |
| **11**| `WEB-UNIT-05` | AI Giải thích lỗi sai ngữ pháp | Khi làm bài viết sai, Gemini AI đóng vai gia sư giải thích ngắn gọn lỗi ngữ pháp | Cao (P0) |
| **12**| `WEB-UNIT-06` | Màn hình Hoàn thành bài học | Animation tối giản thanh lịch chúc mừng, cập nhật tiến trình chặng học | Cao (P0) |
| **13**| `WEB-SRS-01`  | Ôn tập ngắt quãng (Due Words) | Danh sách từ vựng cần ôn tập hôm nay được tính toán tự động theo thuật toán SM-2 | Cao (P0) |
| **14**| `WEB-SRS-02`  | Đánh giá độ nhớ từ vựng | Học viên đánh giá mức độ nhớ sau mỗi thẻ từ để SM-2 lên lịch chu kỳ kế tiếp | Cao (P0) |
| **15**| `WEB-NOTE-01` | Sổ tay từ vựng cá nhân | Lưu lại các từ tâm đắc hoặc từ khó; thêm ghi chú cá nhân và lọc theo nhãn tags | Trung bình (P1) |
| **16**| `WEB-VID-01`  | Video bài giảng tương tác | Xem video ngắn có phụ đề song ngữ Anh-Việt đồng bộ, click tra từ trên phụ đề | Trung bình (P1) |
| **17**| `WEB-TEST-01` | Kiểm tra đầu vào (Placement) | Bài kiểm tra 15-20 câu đa kỹ năng để tự động xếp cấp độ phù hợp, nhảy cóc chặng | Trung bình (P1) |
| **18**| `WEB-PAY-01`  | Đăng ký gói PRO qua VietQR | Xem bảng giá gói cước, quét mã QR thanh toán PayOS tự động kích hoạt tức thì | Cao (P0) |
| **19**| `WEB-PAY-02`  | Lịch sử giao dịch cá nhân | Xem danh sách các đơn hàng đã thanh toán, thời hạn gói PRO hiện tại | Trung bình (P1) |

---

## 2. PHÂN HỆ MEMOFIT-ADMIN (CỔNG QUẢN TRỊ VIÊN & VẬN HÀNH DOANH NGHIỆP) · Feature Catalog
*Nền tảng: Angular 21, Angular SSR, Tailwind CSS, Angular Material*

| STT | Mã Chức Năng | Tên Chức Năng | Mô Tả Nghiệp Vụ & Hành Động Quản Trị Viên | Mức Độ Ưu Tiên |
| :---: | :--- | :--- | :--- | :---: |
| **1** | `ADM-RBAC-01` | Quản lý Phân quyền (RBAC) | Tạo vai trò (`SUPER_ADMIN`, Giáo viên, CSKH, Kế toán) và gán ma trận quyền hạn | Cao (P0) |
| **2** | `ADM-USER-01` | Quản trị Học viên / Khách hàng | Xem danh sách học viên (CRM), tìm kiếm, lọc theo trạng thái (`ACTIVE`, `BANNED`) | Cao (P0) |
| **3** | `ADM-USER-02` | Hồ sơ học viên 360 độ | Xem chi tiết tiến độ học, lịch sử streak, danh sách đơn hàng đã mua của học viên | Cao (P0) |
| **4** | `ADM-PLAN-01` | Quản lý Gói cước (Subscriptions) | Thiết lập danh mục gói PRO (1 tháng, 1 năm), cấu hình giá tiền VND và ngày dùng | Cao (P0) |
| **5** | `ADM-SUB-01`  | Quản trị Thuê bao học viên | Theo dõi danh sách học viên đang dùng gói PRO, ngày hết hạn, gia hạn thủ công | Cao (P0) |
| **6** | `ADM-PAY-01`  | Quản lý Đơn hàng & Đối soát PayOS| Danh sách giao dịch VietQR, mã tham chiếu ngân hàng, kiểm tra khiếu nại khách hàng | Cao (P0) |
| **7** | `ADM-COL-01`  | Quản lý Bộ sưu tập từ vựng | Tạo mới, sửa, xóa các bộ từ vựng theo chủ đề (TOEIC, IELTS, Oxford, Du lịch...) | Cao (P0) |
| **8** | `ADM-VOC-01`  | Quản lý Từ vựng chi tiết | Thêm, sửa, xóa từ vựng (Từ, Loại từ, Phiên âm IPA, Nghĩa, Audio, Ví dụ, Cụm từ) | Cao (P0) |
| **9** | `ADM-VOC-02`  | Nhập hàng loạt qua Excel/JSON | Tải lên file bảng tính để nạp hàng trăm từ vựng cùng lúc vào hệ thống | Trung bình (P1) |
| **10**| `ADM-PATH-01` | Quản trị Khung Lộ trình | Tạo các Level CEFR (A1, A2, B1, B2, C1, C2) và mô tả mục tiêu đầu ra | Cao (P0) |
| **11**| `ADM-PATH-02` | Quản trị Chặng học (Units) | Sắp xếp thứ tự các Unit trên lộ trình, gán bộ từ vựng và bài đọc vào Unit | Cao (P0) |
| **12**| `ADM-AI-01`   | AI Studio: Sinh câu hỏi tự động | Chọn từ vựng, Gemini AI tự động sinh câu hỏi Cloze Test & MCQ kèm đáp án bẫy | Cao (P0) |
| **13**| `ADM-AI-02`   | AI Studio: Soạn bài đọc hiểu | Nhập 5 từ vựng, Gemini AI tự viết đoạn văn ngắn B1 kèm câu hỏi đọc hiểu | Cao (P0) |
| **14**| `ADM-AI-03`   | Quản lý Prompt Mẫu (AI Prompts) | Tinh chỉnh nội dung Prompt và chỉ số Temperature gửi cho Gemini AI trực tiếp | Trung bình (P1) |
| **15**| `ADM-QUES-01` | Ngân hàng Câu hỏi & Duyệt | Xem trước các câu hỏi AI sinh, chỉnh sửa đáp án và bấm duyệt (`is_approved`) | Cao (P0) |
| **16**| `ADM-EXAM-01` | Quản lý Đề thi đánh giá | Tạo bài thi Placement Test hoặc đề kiểm tra cuối Level, đặt thời gian làm bài | Trung bình (P1) |
| **17**| `ADM-VID-01`  | Quản lý Video tương tác | Tải lên bài giảng video, biên tập các dòng phụ đề song ngữ theo mốc thời gian | Trung bình (P1) |
| **18**| `ADM-CFG-01`  | Cấu hình Hệ thống Động | Điều chỉnh các tham số toàn cục (model AI, ngưỡng SM-2, thời gian thi) không hardcode | Cao (P0) |
| **19**| `ADM-DASH-01` | Dashboard Thống kê doanh thu | Biểu đồ doanh thu PayOS theo ngày/tháng, tỷ lệ chuyển đổi học viên Free sang PRO | Cao (P0) |
| **20**| `ADM-DASH-02` | Dashboard Thống kê học tập | Số lượng học viên active, tỷ lệ làm chủ từ vựng toàn hệ thống, top từ vựng hay sai | Trung bình (P1) |

---

## 3. PHÂN HỆ MEMOFIT-API (CENTRAL REST API & BACKEND SERVICES) · Feature Catalog
*Nền tảng: Node.js, Express 5, Prisma ORM, PostgreSQL*

| STT | Mã Chức Năng | Tên Dịch Vụ / Endpoint | Mô Tả Kỹ Thuật & Nghiệp Vụ Xử Lý | Mức Độ Ưu Tiên |
| :---: | :--- | :--- | :--- | :---: |
| **1** | `API-AUTH-01` | JWT & Password Hashing | Băm mật khẩu bcrypt, phát hành Access Token xác thực stateless | Cao (P0) |
| **2** | `API-AUTH-02` | Dịch vụ Gửi OTP Email | Sinh mã 6 số ngẫu nhiên, giới hạn 5 phút, gửi qua Nodemailer | Cao (P0) |
| **3** | `API-RBAC-01` | Dynamic RBAC Middleware | Kiểm tra quyền truy cập theo ma trận quyền hạn (`admin_permissions`) | Cao (P0) |
| **4** | `API-SM2-01`  | Thuật toán SM-2 Engine | Tính toán Ease Factor, Interval Days, cập nhật ngày ôn tập kế tiếp | Cao (P0) |
| **5** | `API-UNIT-01` | Unit Session Orchestrator | Khởi tạo phiên học 3 bước (Vocab $\rightarrow$ Reading $\rightarrow$ Writing) cho Unit | Cao (P0) |
| **6** | `API-GEM-01`  | Gemini AI Content Generator | Gọi Gemini 2.5 sinh câu hỏi, sinh bài đọc, có cơ chế Retry & Exponential Backoff | Cao (P0) |
| **7** | `API-GEM-02`  | Gemini Grammar Analyzer | Phân tích câu trả lời học viên, chỉ ra lỗi sai ngữ pháp bằng tiếng Việt | Cao (P0) |
| **8** | `API-PAY-01`  | Khởi tạo VietQR PayOS | Tạo link thanh toán động, sinh mã đơn hàng `order_code` duy nhất | Cao (P0) |
| **9** | `API-PAY-02`  | PayOS Webhook Receiver | Xác thực chữ ký HMAC-SHA256, tự động kích hoạt gói PRO trong Transaction DB | Cao (P0) |
| **10**| `API-CRON-01` | Worker Quét Thuê bao hết hạn | Chạy hàng ngày kiểm tra và chuyển trạng thái thuê bao sang `EXPIRED` | Cao (P0) |
| **11**| `API-STAT-01` | Aggregation Analytics Engine | Tính toán biểu đồ Heatmap Streak 365 ngày và thống kê doanh thu cho Admin | Trung bình (P1) |

---

## Smart Links · Feature Catalog

- Ma trận 28 bảng thiết kế × chức năng: 19 chức năng web, 20 chức năng admin, 11 dịch vụ API ([READ-IF: cần ánh xạ chức năng ↔ bảng dữ liệu] [[features/system-database-and-feature-matrix|system-database-and-feature-matrix]]).
- Thiết kế cũ 28 bảng chia 7 phân hệ; `schema.prisma` hiện có 36 model (30 đã commit + 6 bảng TOEIC chưa commit) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).

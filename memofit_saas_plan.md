# TÀI LIỆU ĐỀ TÀI TIỂU LUẬN
## Xây Dựng Nền Tảng Học Từ Vựng Tiếng Anh Thông Minh Tích Hợp Trí Tuệ Nhân Tạo và Thuật Toán Lặp Lại Ngắt Quãng

---

## 1. GIỚI THIỆU ĐỀ TÀI

### 1.1. Bối Cảnh và Vấn Đề

Học từ vựng tiếng Anh là một trong những thách thức lớn đối với người học ngôn ngữ, đặc biệt tại Việt Nam. Thực tế cho thấy phần lớn người học ghi nhớ từ mới theo phương pháp truyền thống như học thuộc lÃ²ng hoặc ghi chép lặp lại mà không có hệ thống lịch ôn tập phù hợp. Hệ quả là tỉ lệ quên từ theo đường cong Ebbinghaus diễn ra rất nhanh, dẫn đến việc học tập kém hiệu quả và thiếu bền vững.

Bên cạnh đó, các ứng dụng học từ vựng phổ biến hiện nay như Anki hay Quizlet tuy có hỗ trợ flashcard và lặp lại ngắt quãng, nhưng nội dung câu hỏi luyện tập được tạo thủ công, thiếu tính cá nhân hóa và không thích ứng được với trình độ của từng người học. Trong khi đó, các nền tảng học ngôn ngữ thương mại như Duolingo có hệ thống bài học thông minh nhưng lại không cho phép người dùng tự xây dựng bộ từ vựng theo nhu cầu riêng.

Ngoài ra, hiện chưa có một nền tảng học từ vựng nào hỗ trợ đồng thời ba yếu tố cốt lõi:
- Thuật toán lịch ôn tập dựa trên khoa học nhận thức (Spaced Repetition)
- Tự động sinh câu hỏi luyện tập cá nhân hóa bằng Trí tuệ Nhân tạo
- Hệ thống quản trị nội dung tập trung cho phép kiểm soát chất lượng toàn nền tảng

Đây chính là khoảng trống mà đề tài này hướng đến giải quyết.

### 1.2. Mục Tiêu Đề Tài

Đề tài xây dựng hệ thống Memofit, một nền tảng SaaS học từ vựng tiếng Anh tích hợp trí tuệ nhân tạo và thuật toán lặp lại ngắt quãng SM-2, với hai phân hệ chính:

**Phân hệ dành cho người học (User Application):** Cho phép người dùng tạo bộ từ vựng, luyện tập theo flashcard và câu hỏi trắc nghiệm do AI tạo ra, theo dõi tiến độ học tập và nhận lịch ôn tập tối ưu theo thuật toán SM-2.

**Phân hệ quản trị nền tảng (Admin Panel):** Cho phép quản trị viên quản lý toàn bộ người dùng, kiểm duyệt nội dung câu hỏi do AI sinh ra, xây dựng thư viện bộ từ vựng hệ thống công khai và theo dõi hiệu quả hoạt động của toàn nền tảng.

### 1.3. Phạm Vi Đề Tài

Đề tài tập trung vào:
- Xây dựng hai ứng dụng web sử dụng Angular 21 (User App và Admin Panel)
- Xây dựng REST API backend sử dụng Express.js và cơ sở dữ liệu MongoDB
- Tích hợp Gemini AI để tự động sinh câu hỏi luyện tập theo ngữ cảnh
- Triển khai thuật toán SM-2 và cơ chế học thích ứng theo kết quả người dùng
- Xây dựng hệ thống phân quyền vai trò và mô hình đăng ký dịch vụ (Subscription)

Đề tài không bao gồm tích hợp cổng thanh toán thực tế, ứng dụng di động native và chức năng đa ngôn ngữ mở rộng (ngoài cặp Anh - Việt).

---

## 2. VẤN ĐỀ ĐỀ TÀI GIẢI QUYẾT

### 2.1. Vấn Đề 1 — Tỉ Lệ Quên Từ Cao Do Thiếu Lịch Ôn Tập Khoa Học

Nghiên cứu của Hermann Ebbinghaus chỉ ra rằng trong vòng 24 giờ sau khi học, con người có thể quên đến 70% nội dung nếu không có sự ôn tập. Người học thông thường không có công cụ nào nhắc nhở hoặc tính toán thời điểm ôn tập tối ưu cho từng từ vựng cụ thể.

Giải pháp: Hệ thống triển khai thuật toán SM-2 (SuperMemo-2) để tự động tính toán khoảng thời gian ôn tập phù hợp cho từng từ dựa trên lịch sử trả lời của người dùng, bao gồm các tham số ease factor, repetitions, interval days và next review date.

### 2.2. Vấn Đề 2 — Câu Hỏi Luyện Tập Đơn Điệu, Thiếu Cá Nhân Hóa

Phần lớn ứng dụng học từ vựng sử dụng câu hỏi được soạn thủ công theo template cố định, dẫn đến việc người học nhàm chán và không được thử thách đúng với trình độ thực tế của mình.

Giải pháp: Hệ thống tích hợp Gemini AI để tự động sinh câu hỏi đa dạng theo từng từ vựng cụ thể, bao gồm các dạng: trắc nghiệm chọn đáp án, điền từ vào chỗ trống (cloze test), nghe và gõ từ, nhìn từ và gõ nghĩa. Quan trọng hơn, hệ thống điều chỉnh độ phức tạp của câu hỏi theo ba chế độ học thích ứng dựa trên kết quả thực tế của phiên học.

### 2.3. Vấn Đề 3 — Không Có Cơ Chế Kiểm Soát Chất Lượng Nội Dung AI

Khi AI được dùng để tự động tạo nội dung học tập, không thể đảm bảo 100% câu hỏi sinh ra đều có chất lượng và phù hợp về mặt ngôn ngữ, ngữ cảnh. Điều này có thể ảnh hưởng tiêu cực đến trải nghiệm học.

Giải pháp: Hệ thống Admin Panel cung cấp module duyệt câu hỏi do AI sinh ra trước khi câu hỏi được phân phối rộng rãi. Quản trị viên có thể phê duyệt hoặc từ chối từng câu hỏi, đồng thời xem thống kê tỉ lệ chất lượng qua thời gian.

### 2.4. Vấn Đề 4 — Thiếu Nền Tảng Tập Trung Kết Hợp Nội Dung Hệ Thống và Nội Dung Người Dùng

Duolingo chỉ cung cấp nội dung do hệ thống biên soạn; Anki và Quizlet chỉ cho phép nội dung người dùng tự tạo. Không có nền tảng nào kết hợp cả hai mô hình.

Giải pháp: Memofit triển khai mô hình lai, trong đó Admin xây dựng các bộ từ vựng hệ thống theo chủ đề chuẩn (IELTS, TOEIC, Giao tiếp, Học thuật...) để mọi người dùng có thể học, đồng thời cho phép người dùng tự tạo bộ từ vựng riêng và chọn chia sẻ công khai nếu muốn. Đây là điểm khác biệt cốt lõi so với các ứng dụng hiện có.

---

## 3. NHỮNG GÌ ĐỀ TÀI SẼ XÂY DỰNG

### 3.1. Kiến Trúc Tổng Thể Hệ Thống

Hệ thống gồm ba thành phần chính triển khai độc lập nhưng chia sẻ cùng một backend API:

```
memofit/
├── front-end/      - Ứng dụng người dùng (Angular 21 - hiện có, mở rộng)
├── admin/          - Bảng quản trị (Angular 21 - xây dựng mới)
└── back-end/       - REST API chung (Express.js + MongoDB - mở rộng)
```

Backend cung cấp hai nhóm API riêng biệt:
- `/api/*` — Dành cho người dùng cuối, yêu cầu xác thực JWT với role user
- `/api/admin/*` — Dành riêng cho quản trị viên, yêu cầu JWT với role admin

### 3.2. Phân Hệ Người Dùng (User Application) — Mở Rộng

Phần này kế thừa những gì đã có và bổ sung thêm các tính năng sau:

**Thư Viện Bộ Từ Vựng Công Khai**

Người dùng có thể truy cập và học từ các bộ từ vựng hệ thống do Admin biên soạn theo các chủ đề IELTS, TOEIC, giao tiếp hàng ngày, từ vựng học thuật. Ngoài ra, người dùng có thể sao chép bộ từ vựng của người khác về tài khoản cá nhân để học và chỉnh sửa.

**Hệ Thống Học Thích Ứng Theo AI — Ba Chế Độ**

Dựa trên kết quả của mỗi phiên học, hệ thống phân tích và chuyển chế độ AI tự động:

- Chế độ Ôn Tập (Remediation): Kích hoạt khi tỉ lệ trả lời đúng trong phiên dưới 50%. AI sinh câu hỏi đơn giản hơn, có kèm gợi ý giải thích bằng tiếng Việt, câu ví dụ trong ngữ cảnh cụ thể.
- Chế độ Tiêu Chuẩn (Standard): Hoạt động ở mức bình thường, AI sinh câu hỏi đa dạng theo lịch SM-2.
- Chế độ Thách Thức (Challenge): Kích hoạt khi tỉ lệ trả lời đúng trên 80%. AI sinh câu hỏi phức tạp hơn với idioms, collocations và câu hỏi suy luận ngữ cảnh học thuật.

**Mô Hình Đăng Ký Dịch Vụ (Subscription Tier)**

Hệ thống phân chia hai mức dịch vụ:

| Tính Năng | Gói Miễn Phí | Gói Pro |
|---|---|---|
| Bộ từ vựng cá nhân | Tối đa 2 bộ | Không giới hạn |
| Số từ mỗi bộ | Tối đa 50 từ | Không giới hạn |
| Sinh câu hỏi AI | Tối đa 10 câu/ngày | Không giới hạn |
| Học từ bộ hệ thống | Co | Co |
| Analytics nâng cao | Khong | Co |

Bảng xếp hạng (Leaderboard) và hệ thống thành tích theo chuỗi ngày học (Streak Badges).

### 3.3. Phân Hệ Quản Trị (Admin Panel) — Xây Dựng Mới

Đây là phần trọng tâm cần xây dựng mới hoàn toàn, bao gồm sáu module chính:

#### Module 1: Trang Tổng Quan Quản Trị (Admin Dashboard)

Hiển thị các chỉ số vận hành quan trọng của nền tảng theo thời gian thực:
- Tổng số người dùng đăng ký, số người dùng hoạt động trong ngày
- Tổng số phiên học đang diễn ra, số từ vựng được học trong ngày
- Biểu đồ tăng trưởng người dùng theo 7 và 30 ngày
- Danh sách 10 bộ từ vựng được học nhiều nhất trên nền tảng

#### Module 2: Quản Lý Người Dùng (User Management)

- Danh sách tất cả người dùng với khả năng lọc theo trạng thái tài khoản và gói dịch vụ
- Xem chi tiết hồ sơ và lịch sử học tập của từng người dùng
- Kích hoạt hoặc vô hiệu hóa tài khoản người dùng
- Gán và thu hồi vai trò trong hệ thống (user, admin, content_creator)
- Xuất danh sách người dùng ra file Excel phục vụ báo cáo

API sẽ bổ sung:
- `GET /api/admin/users` — Lấy danh sách người dùng có phân trang và bộ lọc
- `PUT /api/admin/users/:id/role` — Cập nhật vai trò người dùng
- `PUT /api/admin/users/:id/status` — Kích hoạt hoặc chặn tài khoản

#### Module 3: Quản Lý Nội Dung (Content Management)

**Quản lý bộ từ vựng hệ thống:** Admin tạo, chỉnh sửa và xóa các bộ từ vựng hệ thống công khai theo chủ đề chuẩn hóa. Mỗi bộ từ vựng được gắn nhãn chủ đề, cấp độ và xuất xứ để người dùng dễ lọc tìm.

**Quản lý từ vựng hàng loạt:** Thêm và chỉnh sửa từ vựng thông qua giao diện trực tiếp hoặc import từ file Excel với khả năng xem trước trước khi xác nhận.

**Quản lý nhãn chủ đề (Tag Manager):** Tạo và chỉnh sửa danh mục nhãn chủ đề dùng để phân loại bộ từ vựng trên toàn nền tảng.

API sẽ bổ sung:
- `GET/POST/PUT/DELETE /api/admin/collections` — CRUD bộ từ hệ thống
- `GET /api/admin/tags` — Quản lý danh mục nhãn

#### Module 4: Kiểm Duyệt Câu Hỏi AI (Question Review Board)

- Hiển thị tất cả câu hỏi do AI sinh ra đang chờ kiểm duyệt, sắp xếp theo thời gian tạo
- Giao diện xem chi tiết câu hỏi gồm đề bài, đáp án đúng, đáp án nhiễu và thông tin từ vựng liên quan
- Hành động phê duyệt hoặc từ chối từng câu hỏi, kèm lý do từ chối
- Thống kê tỉ lệ phê duyệt, từ chối theo thời gian và theo từng bộ từ vựng
- Tìm kiếm và lọc câu hỏi theo trạng thái, loại câu hỏi, ngày tạo

API sẽ bổ sung:
- `GET /api/admin/questions?status=pending` — Lấy câu hỏi chờ duyệt
- `PUT /api/admin/questions/:id/approve` — Phê duyệt hoặc từ chối câu hỏi

#### Module 5: Quản Lý AI (AI Configuration)

**AI Playground:** Giao diện cho phép Admin thử nghiệm trực tiếp việc sinh câu hỏi bằng AI — nhập từ vựng, chọn loại câu hỏi, chọn chế độ khó và xem câu hỏi được tạo ra ngay lập tức. Mục đích là kiểm tra và tinh chỉnh prompt template trước khi áp dụng cho toàn hệ thống.

**Cấu hình Prompt Template:** Admin chỉnh sửa cấu trúc prompt cho từng loại câu hỏi và từng chế độ học thích ứng (Remediation, Standard, Challenge) mà không cần thay đổi code.

**Nhật ký AI (AI Logs):** Bảng lưu toàn bộ lịch sử các yêu cầu sinh câu hỏi gửi đến Gemini AI, bao gồm nội dung prompt, phản hồi nhận về, thời gian xử lý và trạng thái. Dữ liệu này phục vụ phân tích chất lượng AI trong tiểu luận.

#### Module 6: Phân Tích Nền Tảng (Analytics & Reports)

- Retention rate: Tỉ lệ người dùng quay lại học sau 1 ngày, 7 ngày, 30 ngày
- DAU/MAU: Số người dùng hoạt động theo ngày và theo tháng
- Thống kê từ vựng khó: Những từ có tỉ lệ trả lời sai cao nhất trên toàn nền tảng
- Hiệu quả AI: Câu hỏi do AI sinh ra có tỉ lệ trả lời đúng như thế nào so với câu hỏi thủ công
- Xuất báo cáo ra file Excel

### 3.4. Mở Rộng Backend API

Các nhóm API cần bổ sung vào backend hiện có:

| Nhóm | Base Path | Chức Năng |
|---|---|---|
| Admin Auth Middleware | Tất cả /api/admin/* | Kiểm tra JWT role admin |
| Admin Users | /api/admin/users | CRUD và phân quyền người dùng |
| Admin Collections | /api/admin/collections | Quản lý bộ từ hệ thống |
| Admin Questions | /api/admin/questions | Kiểm duyệt câu hỏi AI |
| Admin Stats | /api/admin/stats | Số liệu thống kê nền tảng |
| Admin AI Config | /api/admin/ai | Cấu hình và nhật ký AI |
| Public Collections | /api/collections/public | Thư viện bộ từ công khai |
| Leaderboard | /api/leaderboard | Bảng xếp hạng người dùng |

### 3.5. Mở Rộng Mô Hình Dữ Liệu

Các trường cần bổ sung vào database hiện có:

**Bảng Users (bổ sung):**
- `role`: Vai trò trong hệ thống, giá trị: user, admin, content_creator
- `subscription_tier`: Gói dịch vụ, giá trị: free, pro
- `subscription_expires_at`: Ngày hết hạn gói Pro

**Bảng Collections (bổ sung):**
- `is_public`: Trạng thái chia sẻ công khai
- `created_by_type`: Phân biệt bộ từ hệ thống (system) hay người dùng tạo (user)
- `tags`: Mảng nhãn chủ đề

**Bảng Quiz Sessions (bổ sung):**
- `ai_mode`: Chế độ AI thích ứng của phiên học, giá trị: remediation, standard, challenge

**Bảng mới — AI Logs:**
- `prompt`: Nội dung prompt gửi đến AI
- `response`: Phản hồi từ AI
- `vocabulary_id`: Từ vựng liên quan
- `question_type`: Loại câu hỏi
- `ai_mode`: Chế độ học
- `processing_time_ms`: Thời gian xử lý
- `created_at`: Thời điểm tạo

---

## 4. TECHNOLOGY STACK

| Thành Phần | Công Nghệ | Ghi Chú |
|---|---|---|
| User Application Frontend | Angular 21 (SSR) | Hiện có, mở rộng |
| Admin Panel Frontend | Angular 21 (Standalone) | Xây dựng mới |
| Backend API | Express.js 5 | Hiện có, mở rộng |
| Cơ Sở Dữ Liệu | MongoDB + Mongoose | Hiện có |
| AI Engine | Google Gemini API | Hiện có, mở rộng |
| Xác Thực | JWT + Bcrypt | Hiện có |
| File Upload | Multer | Hiện có |
| Admin Charts | ng2-charts + Chart.js | Cần cài thêm |
| Rate Limiting | express-rate-limit | Cần cài thêm |
| Deploy | Railway hoặc Render | Phục vụ User Study |

---

## 5. KẾ HOẠCH TRIỂN KHAI 3 THÁNG

### Tháng 1 — Xây Dựng Admin Panel Core

**Tuần 1:** Khởi tạo project Admin Panel, thiết kế layout và hệ thống navigation. Bổ sung trường `role` vào User model, xây dựng middleware kiểm tra quyền admin cho toàn bộ nhóm route `/api/admin/*`. Tạo trang đăng nhập riêng cho Admin.

**Tuần 2:** Xây dựng module Quản Lý Người Dùng — danh sách người dùng có phân trang, bộ lọc, chức năng đổi vai trò và kích hoạt/chặn tài khoản. Tích hợp API tương ứng.

**Tuần 3:** Xây dựng module Quản Lý Nội Dung — CRUD bộ từ vựng hệ thống, giao diện duyệt câu hỏi AI theo trạng thái, chức năng phê duyệt và từ chối.

**Tuần 4:** Xây dựng Admin Dashboard với các biểu đồ thống kê KPI. Tích hợp API thống kê tổng quan và retention analysis.

### Tháng 2 — AI Thích Ung va Tinh Nang SaaS

**Tuần 5:** Triển khai cơ chế AI thích ứng ba chế độ. Bổ sung trường `ai_mode` vào quiz session, xây dựng service phân tích kết quả phiên học và chọn chế độ AI phù hợp. Cập nhật frontend để hiển thị chế độ hiện tại.

**Tuần 6:** Xây dựng tính năng Thư Viện Công Khai — API lấy danh sách bộ từ công khai, trang Khám Phá trên User App với bộ lọc theo nhãn chủ đề, chức năng sao chép bộ từ về học.

**Tuần 7:** Triển khai logic mô hình Subscription — bổ sung trường `subscription_tier` vào User, middleware kiểm tra giới hạn tài nguyên theo gói, giao diện trang nâng cấp gói dịch vụ trên User App.

**Tuần 8:** Xây dựng module AI Configuration trong Admin Panel — AI Playground, cấu hình prompt template, bảng nhật ký AI.

### Thang 3 — Hoan Thien va Nghien Cuu

**Tuần 9:** Xây dựng Leaderboard và hệ thống thành tích cơ bản. Triển khai hệ thống lên server công khai (Railway hoặc Render) để chuẩn bị cho User Study.

**Tuần 10:** Thực hiện User Study với 15 đến 30 người dùng thực tế. Thu thập phản hồi qua bảng khảo sát SUS (System Usability Scale). Người dùng được sử dụng hệ thống trong hai đến ba tuần.

**Tuần 11:** Xuất và phân tích dữ liệu từ các bảng quiz_results và user_vocabulary_progress. Vẽ biểu đồ retention curve, phân bố ease factor. Hoàn thiện kỹ thuật, xử lý bug phát sinh.

**Tuần 12:** Viết hoàn chỉnh báo cáo tiểu luận theo cấu trúc chương mục. Chuẩn bị video demo và slide thuyết trình.

---

## 6. CẤU TRÚC BÁO CÁO TIỂU LUẬN

**Chương 1: Giới Thiệu**
- 1.1. Bối cảnh và lý do chọn đề tài
- 1.2. Mục tiêu nghiên cứu
- 1.3. Phạm vi và giới hạn
- 1.4. Bố cục tiểu luận

**Chương 2: Cơ Sở Lý Thuyết**
- 2.1. Lý thuyết quên và đường cong Ebbinghaus
- 2.2. Phương pháp Spaced Repetition và thuật toán SM-2
- 2.3. Adaptive Learning và cá nhân hóa trong giáo dục
- 2.4. Generative AI và ứng dụng trong sinh nội dung học tập
- 2.5. Mô hình SaaS trong giáo dục trực tuyến
- 2.6. Phân tích các ứng dụng liên quan: Duolingo, Anki, Quizlet

**Chương 3: Phân Tích và Thiết Kế Hệ Thống**
- 3.1. Yêu cầu chức năng và phi chức năng
- 3.2. Sơ đồ Use Case toàn hệ thống
- 3.3. Kiến trúc hệ thống tổng thể
- 3.4. Thiết kế cơ sở dữ liệu
- 3.5. Thiết kế API
- 3.6. Thiết kế giao diện Admin Panel
- 3.7. Thiết kế cơ chế AI thích ứng

**Chương 4: Cài Đặt và Thực Nghiệm**
- 4.1. Môi trường triển khai
- 4.2. Phân hệ người dùng — các chức năng cốt lõi
- 4.3. Phân hệ quản trị — Admin Panel
- 4.4. Cơ chế AI thích ứng ba chế độ
- 4.5. Kết quả User Study và phân tích dữ liệu học tập
- 4.6. Đánh giá hiệu quả thuật toán SM-2 qua dữ liệu thực tế

**Chương 5: Kết Luận và Hướng Phát Triển**
- 5.1. Kết quả đạt được
- 5.2. Hạn chế của đề tài
- 5.3. Hướng nghiên cứu và phát triển tiếp theo

**Tài Liệu Tham Khảo**

**Phụ Lục:** Tài liệu API, sơ đồ cơ sở dữ liệu, biểu đồ UML, ảnh chụp màn hình hệ thống

---

## 7. ĐIỂM NỔI BẬT VÀ ĐÓNG GÓP CỦA ĐỀ TÀI

Đề tài có những điểm khác biệt và đóng góp chính so với các hệ thống hiện có:

**Mô hình nội dung lai (Hybrid Content Model):** Kết hợp nội dung hệ thống do Admin biên soạn và nội dung do người dùng tự tạo trong cùng một nền tảng, điều mà các ứng dụng lớn như Duolingo hay Anki không cung cấp.

**AI thích ứng theo kết quả học tập:** Thay vì AI chỉ sinh câu hỏi đơn thuần, hệ thống phân tích kết quả thực tế của từng phiên học để điều chỉnh độ phức tạp và kiểu câu hỏi một cách tự động.

**Kiểm soát chất lượng AI có hệ thống:** Quy trình kiểm duyệt câu hỏi AI qua Admin Panel tạo ra một vòng phản hồi chất lượng, đảm bảo nội dung học tập đáng tin cậy.

**Dữ liệu thực nghiệm từ người dùng thực:** Kết quả User Study cung cấp bằng chứng thực tế về hiệu quả của thuật toán SM-2 và cơ chế AI thích ứng, tăng giá trị nghiên cứu của tiểu luận.

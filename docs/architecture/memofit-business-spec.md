---
id: architecture-memofit-business-spec
layer: 2-spoke
keywords: ["business-spec", "dac-ta-nghiep-vu", "toeic", "free-pro", "hybrid-grading", "socratic", "adaptive", "human-in-the-loop", "BR-"]
related_code: ["memofit-api", "memofit-web", "memofit-admin"]
ai_links: []
---

# Đặc Tả Nghiệp Vụ Chuẩn · Hệ Thống MemoFit (TOEIC 4 Kỹ Năng + Nền Tảng)

> **Vai trò của tài liệu**: đây là nguồn sự thật duy nhất về nghiệp vụ của bản tái cấu trúc. Mọi tài liệu kiến trúc, tài liệu tính năng (`FEAT-*`) và code phải khớp với các quy tắc `BR-*` dưới đây. Khi tài liệu khác nói khác, tài liệu này thắng; điểm lệch được ghi trong báo cáo rà soát.
>
> **Nguồn**: đặc tả do chủ dự án cung cấp ngày 2026-11-27, giữ nguyên nội dung nghiệp vụ, chỉ gắn mã quy tắc để truy vết. Phần đối chiếu chuẩn ETS (Phụ lục A) và các điểm chưa rõ cần chốt (Phụ lục B) là phần bổ sung khi rà soát, **chưa phải quyết định** cho tới khi chủ dự án duyệt.
>
> **Tiêu chí thiết kế**: mọi cơ chế bám sát khả năng xử lý thực tế của hệ thống web và AI hiện tại, loại bỏ tính năng phóng đại hoặc thiếu khả thi.

---

## 1. Phân Tách Vai Trò (3 Phân Hệ)

| Mã | Quy tắc |
|---|---|
| BR-SYS-01 | **Phân hệ Học viên (Web)**: đăng ký lộ trình, học Nền tảng, luyện 4 kỹ năng theo từng Part TOEIC, nhận chấm chữa từ AI, dùng trợ giảng AI và quản lý gói cước cá nhân. |
| BR-SYS-02 | **Phân hệ Quản trị & Biên tập (Admin)**: nạp kho đề chuẩn (dữ liệu gốc), điều khiển AI sinh câu hỏi mới từ đề gốc, kiểm duyệt học liệu trước khi phát hành, quản lý người dùng và gói trả phí. |
| BR-SYS-03 | **Phân hệ Xử lý Lõi (API)**: giữ toàn bộ quy tắc nghiệp vụ: xác thực quyền Free/Pro, tính tiến độ học tập, chấm tự động bài trắc nghiệm, điều phối ngữ cảnh gửi sang AI và giới hạn hạn mức AI để kiểm soát chi phí. |

---

## 2. Phân Hệ Học Viên (Web)

### 2.1. Định danh, chọn mục tiêu & Bảng điều khiển

| Mã | Quy tắc |
|---|---|
| BR-ONB-01 | Người dùng tạo tài khoản và thiết lập mục tiêu thi ngay lần đầu vào hệ thống. Có 2 hệ: **Hệ 2 kỹ năng** gồm Nền tảng + Listening + Reading (nhóm cần chứng chỉ L&R); **Hệ 4 kỹ năng** gồm Nền tảng + Listening + Reading + Speaking + Writing. |
| BR-ONB-02 | **Bảng điều khiển (Dashboard)** hiển thị tổng quan mức độ hoàn thành theo từng mảng: Nền tảng và từng kỹ năng. |
| BR-ONB-03 | **Gợi ý học hôm nay (Daily Mix)**: tự động đề xuất **3 nhiệm vụ ngắn** dựa trên dữ liệu thực tế của học viên (ví dụ: ôn 5 từ sắp quên ở Nền tảng + làm 1 bài Reading Part 5 + sửa lại 2 lỗi sai gần nhất). Daily Mix dẫn dắt theo buổi học mà không phá vỡ cấu trúc chia Tab. |
| BR-ONB-04 | **Bản đồ điểm yếu**: liệt kê các chủ đề từ vựng hay quên và các dạng ngữ pháp / Part có tỷ lệ trả lời sai cao nhất. |

### 2.2. Khối 1 · Tab Nền tảng (Từ vựng & Cấu trúc câu)

Nội dung chia theo chủ đề công sở kinh điển của TOEIC: Hợp đồng, Nhân sự, Tài chính, Du lịch công tác, Văn phòng, Vận chuyển…

| Mã | Quy tắc |
|---|---|
| BR-FND-01 | **Flashcard theo ngữ cảnh**: mỗi từ hiển thị từ gốc, từ loại, phiên âm chuẩn, âm thanh phát âm (nghe mẫu), nghĩa tiếng Việt, cụm từ đi kèm hay gặp (collocation) và ít nhất một câu ví dụ trong bối cảnh công sở. |
| BR-FND-02 | **Lặp lại ngắt quãng**: sau mỗi thẻ, học viên tự đánh giá **Quên / Khó nhớ / Đã thuộc**. Từ "Quên" xuất hiện lại ngay trong phiên học và vào ngày hôm sau; từ "Đã thuộc" giãn chu kỳ nhắc **3 ngày → 7 ngày → 14 ngày**. |
| BR-FND-03 | **Cấu trúc câu & ngữ pháp cốt lõi**: trình bày ngắn gọn các chủ điểm hay bị bẫy trong TOEIC (từ loại, chia thì, câu bị động, mệnh đề quan hệ rút gọn, câu điều kiện, liên từ – giới từ). |
| BR-FND-04 | Mỗi chủ điểm ngữ pháp có công thức, ví dụ đúng/sai và **bài kiểm tra nhanh 3–5 câu** (chọn đáp án hoặc sắp xếp từ thành câu) để xác nhận học viên đã hiểu. |
| BR-FND-05 | **Liên kết với 4 kỹ năng**: hệ thống ghi nhận danh sách từ vựng và cấu trúc học viên đã học xong ở Nền tảng để **ưu tiên** đưa vào bài luyện tập và bài kiểm tra ở 4 Tab kỹ năng. |

### 2.3. Khối 2 · 4 Tab kỹ năng chuẩn TOEIC (chia theo Part)

Điều hướng tách riêng 4 kỹ năng để học viên chủ động chọn đúng kỹ năng và Part muốn luyện.

#### A. Listening (Part 1–4)

| Mã | Quy tắc |
|---|---|
| BR-LIS-01 | **Part 1 · Mô tả tranh**: hiển thị 1 hình, phát 4 câu mô tả bằng âm thanh (ẩn chữ lúc nghe), học viên chọn câu khớp tranh. |
| BR-LIS-02 | **Part 2 · Hỏi – Đáp ngắn**: phát 1 câu hỏi/câu nói và 3 câu phản hồi, học viên chọn câu đáp tự nhiên nhất. |
| BR-LIS-03 | **Part 3 · Hội thoại ngắn & Part 4 · Bài nói độc thoại**: phát đoạn hội thoại/thông báo kèm 3 câu hỏi trắc nghiệm liên tiếp. |
| BR-LIS-04 | **Transcript song ngữ** chỉ mở **sau khi nộp bài**, bôi đậm từ khóa dẫn tới đáp án đúng. |
| BR-LIS-05 | **Nghe chép chính tả (Dictation / Gap-fill)**: nghe **từng câu rời** trong đoạn và gõ lại các từ còn thiếu; hệ thống so sánh với bản gốc, bôi đỏ từ thiếu hoặc sai chính tả. |
| BR-LIS-06 | **Tốc độ phát**: 0.8×, 1.0×, 1.2×. |

#### B. Reading (Part 5–7)

| Mã | Quy tắc |
|---|---|
| BR-RDG-01 | **Part 5 · Hoàn thành câu**: câu đơn 1 chỗ trống, kiểm tra trực tiếp ngữ pháp và từ vựng đã học ở Nền tảng. |
| BR-RDG-02 | **Part 6 · Hoàn thành đoạn văn**: đoạn ngắn (email/thông báo) có 4 chỗ trống, gồm cả điền từ và điền nguyên câu. |
| BR-RDG-03 | **Part 7 · Đọc hiểu đoạn đơn & đa đoạn**: bố cục chia đôi màn hình (trái là văn bản, phải là câu hỏi) để không phải cuộn liên tục. |
| BR-RDG-04 | **Đánh dấu dẫn chứng**: khi xem kết quả, hệ thống bôi sáng câu/đoạn chứa thông tin trả lời cho từng câu hỏi. |
| BR-RDG-05 | **Giải thích phương án nhiễu**: ngoài đáp án đúng, giải thích ngắn vì sao từng phương án khác sai (sai từ loại, sai thì, sai nghĩa ngữ cảnh). |
| BR-RDG-06 | **Tra và lưu từ trên bài đọc**: nhấn một từ để xem nhanh nghĩa và lưu thẳng về sổ từ vựng của Nền tảng. |

#### C. Writing (Part 1–3)

| Mã | Quy tắc |
|---|---|
| BR-WRT-01 | **Part 1 · Viết câu theo tranh**: 1 ảnh kèm **2 từ khóa bắt buộc** (có thể lấy từ danh sách từ vừa học ở Nền tảng); học viên viết 1 câu đúng ngữ pháp, khớp nội dung tranh. |
| BR-WRT-02 | **Part 2 · Phản hồi Email**: 1 email tình huống công sở kèm các yêu cầu cụ thể (hỏi thông tin, xin lỗi khách hàng, đề xuất lịch họp…) và **đồng hồ đếm ngược 10 phút**. |
| BR-WRT-03 | **Part 3 · Viết luận nêu quan điểm**: chủ đề tranh luận công sở/xã hội, có **bộ đếm số từ thời gian thực**. |
| BR-WRT-04 | **Ép vận dụng từ vựng (Vocabulary-to-Output)**: ở chế độ luyện tập thường (không phải thi thử thuần), hiển thị **3–5 từ mục tiêu** theo chủ đề; học viên gõ đúng từ nào thì từ đó được tích xanh theo thời gian thực. |
| BR-WRT-05 | **Chấm chữa AI theo Rubric**, phản hồi cố định 4 phần: (1) điểm theo từng tiêu chí: mức độ hoàn thành yêu cầu đề, độ chính xác ngữ pháp, cách dùng từ vựng (gồm việc dùng đúng ngữ cảnh các từ mục tiêu), độ mạch lạc; (2) sửa lỗi trực tiếp trên từng câu: câu gốc lỗi gì và câu đề xuất; (3) bản nâng cấp tham khảo viết lại tự nhiên hơn nhưng **giữ nguyên ý của người học**; (4) trích **1–2 nhóm lỗi ngữ pháp nghiêm trọng nhất** đẩy vào Hồ sơ lỗi sai cá nhân. |

#### D. Speaking (Part 1–5)

Bám cấu trúc đề TOEIC Speaking hiện hành và giới hạn trong khả năng trung thực của Speech-to-Text.

| Mã | Quy tắc |
|---|---|
| BR-SPK-01 | **Part 1 · Đọc to đoạn văn bản**: hiển thị đoạn thông báo/quảng cáo ngắn, có thời gian chuẩn bị rồi thu âm đọc lại. |
| BR-SPK-02 | **Part 2 · Miêu tả tranh**: 1 ảnh, đồng hồ đếm ngược thời gian chuẩn bị và **45 giây** thu âm miêu tả (xem Phụ lục A, mục A1: ETS quy định 30 giây). |
| BR-SPK-03 | **Part 3 · Trả lời câu hỏi nhanh**: 3 câu hỏi liên tiếp về một chủ đề quen thuộc, trả lời trong 15–30 giây mỗi câu. |
| BR-SPK-04 | **Part 4 · Trả lời dựa trên thông tin cho sẵn**: hiển thị bảng lịch trình/thông báo, học viên đọc rồi trả lời câu hỏi. |
| BR-SPK-05 | **Part 5 · Trình bày quan điểm**: nêu quan điểm và lý do về một vấn đề công sở trong 60 giây. |
| BR-SPK-06 | Học viên bấm ghi âm trực tiếp trên trình duyệt và **nghe lại bản thu** của chính mình. |
| BR-SPK-07 | Hệ thống chuyển giọng nói thành văn bản (transcript). |
| BR-SPK-08 | **Part 1**: đối chiếu văn bản nhận diện được với văn bản gốc, chỉ ra từ đọc thiếu, đọc sai hoặc bị nhận diện nhầm (dấu hiệu phát âm chưa rõ). |
| BR-SPK-09 | **Part 2–5**: AI dựa trên transcript và đề bài để đánh giá nội dung có trúng ý không, độ đầy đủ thông tin, lỗi ngữ pháp, cách dùng từ vựng; gợi ý **1 bài nói mẫu** tự nhiên kèm **âm thanh mẫu** để nghe và nói nhại theo (shadowing). |

### 2.4. Trợ lý AI khóa ngữ cảnh (Context-Locked Pedagogical Tutor)

Gắn trực tiếp vào từng màn bài học, không phải khung chat tự do.

| Mã | Quy tắc |
|---|---|
| BR-TUT-01 | **Nhận diện ngữ cảnh tự động**: khi mở trợ lý ở một câu hỏi, hệ thống tự nạp đoạn văn, câu hỏi, đáp án đúng, giải thích gốc và phương án học viên vừa chọn sai; học viên không phải sao chép đề. |
| BR-TUT-02 | **Gợi mở từng bước khi chưa nộp bài**: nếu học viên hỏi đáp án, AI **từ chối đưa đáp án ngay** và gợi ý theo nấc: Nấc 1 chỉ ra từ khóa hoặc loại kiến thức ngữ pháp liên quan → Nấc 2 chỉ rõ dòng chứa thông tin trong bài → chỉ khi học viên đã chọn đáp án hoặc chủ động bấm **"Xem giải thích đầy đủ"** mới giải chi tiết. |
| BR-TUT-03 | **Khi đã nộp bài**: AI phân tích vì sao lựa chọn sai rơi vào "bẫy" của đề TOEIC và đưa thêm **1 ví dụ tương tự**. |
| BR-TUT-04 | **Khóa phạm vi hội thoại**: chỉ trả lời quanh bài học hiện tại và kiến thức tiếng Anh liên quan; lịch sự từ chối yêu cầu lạc đề (lập trình, viết văn ngoài lề, trò chuyện phiếm) để chống lạm dụng tài nguyên. |

### 2.5. Vòng lặp khắc phục lỗi sai (Error-Driven Adaptive Loop)

| Mã | Quy tắc |
|---|---|
| BR-ADP-01 | **Thu thập tự động** vào **Sổ lỗi sai cá nhân** khi học viên: trả lời sai một câu Reading/Listening; gõ sai từ trong Dictation; đánh dấu "Quên" ở Nền tảng; bị AI phát hiện lỗi ngữ pháp **lặp lại** khi chấm Writing/Speaking. Mỗi lỗi được gắn nhãn: **Từ vựng yếu / Điểm ngữ pháp yếu / Part yếu**. |
| BR-ADP-02 | **Chế độ "Luyện tập khắc phục điểm yếu"** (chọn từ Dashboard hoặc trong từng Tab): không đưa đề ngẫu nhiên mà lọc bài tập có gắn đúng nhãn từ vựng/ngữ pháp học viên đang yếu; với tài khoản Pro, có thể yêu cầu AI sinh một bài ngắn xoáy vào đúng các lỗi đó. |
| BR-ADP-03 | **Xóa lỗi khi đã thành thạo**: một lỗi chỉ được đánh dấu **"Đã khắc phục"** khi học viên trả lời đúng dạng kiến thức đó **liên tiếp đủ số lần quy định** (ví dụ 2–3 lần) **trong các phiên học khác nhau**. |

---

## 3. Phân Hệ Quản Trị & Biên Tập (Admin)

Mục tiêu: chất lượng học liệu (không để AI tự tung tự tác) và quản trị thương mại.

### 3.1. Học liệu Nền tảng

| Mã | Quy tắc |
|---|---|
| BR-ADM-01 | Quản lý danh mục **Chủ đề TOEIC**: thêm, sửa, ẩn/hiện, sắp xếp thứ tự học. |
| BR-ADM-02 | Quản lý **kho Từ vựng** (nhập tay hoặc nhập hàng loạt từ file chuẩn; quản lý audio phát âm, phiên âm, ví dụ) và **kho Cấu trúc ngữ pháp** cốt lõi. |

### 3.2. Kho Đề chuẩn (Seed Data Bank)

| Mã | Quy tắc |
|---|---|
| BR-ADM-03 | Nhập và lưu câu hỏi TOEIC đã được kiểm chứng làm **Dữ liệu gốc (Template/Seed)**. |
| BR-ADM-04 | Gắn nhãn cho từng câu gốc: **Kỹ năng, Part, Độ khó** (tương ứng mức điểm 450 / 650 / 800+), **Chủ điểm ngữ pháp** (ví dụ: bẫy từ loại, bẫy thì hiện tại hoàn thành) và **dạng bẫy đáp án**. |
| BR-ADM-05 | Quản lý tài nguyên đính kèm: hình ảnh (Listening Part 1, Speaking Part 2, Writing Part 1) và tệp âm thanh gốc/tổng hợp (Listening). |

### 3.3. Xưởng sinh đề AI & Kiểm duyệt (Human-in-the-Loop)

Mọi học liệu mới do AI tạo đều đi qua 4 bước, không bao giờ đến thẳng học viên.

| Mã | Quy tắc |
|---|---|
| BR-ADM-06 | **Bước 1 · Chọn mẫu gốc & tham số**: biên tập viên chọn 1 hoặc nhiều câu gốc từ Kho Đề chuẩn, chọn Part mục tiêu, độ khó và danh sách từ vựng Nền tảng muốn lồng ghép. |
| BR-ADM-07 | **Bước 2 · AI sinh bản nháp (Isomorphic Generation)**: gửi đề mẫu + từ vựng sang AI để tạo câu mới có bối cảnh khác nhưng **giữ nguyên cấu trúc đề, độ dài tương đương và cấu trúc đáp án nhiễu**. Kết quả **luôn ở trạng thái Bản nháp (Draft)**, học viên chưa nhìn thấy. |
| BR-ADM-08 | **Bước 3 · Kiểm duyệt & chỉnh sửa**: biên tập viên xem bản nháp **cạnh đề gốc**, sửa câu chữ, kiểm tra **tính duy nhất của đáp án đúng** và phần giải thích. |
| BR-ADM-09 | **Bước 4 · Xuất bản hoặc Từ chối**: chỉ câu hỏi được bấm **Xuất bản** mới hiển thị trên Web và được gắn cờ quyền (Miễn phí / Trả phí). |

### 3.4. Người dùng, Gói cước & Giám sát hạn mức AI

| Mã | Quy tắc |
|---|---|
| BR-ADM-10 | **Tài khoản học viên**: xem danh sách, trạng thái hoạt động (khóa/mở khóa tài khoản vi phạm), lịch sử gói cước đang dùng. |
| BR-ADM-11 | **Gói dịch vụ (Plans)**: cấu hình tên gói, thời hạn (tháng / quý / trọn khóa), giá hiển thị, danh sách quyền lợi mở khóa và **hạn mức lượt dùng AI theo ngày/tháng**. |
| BR-ADM-12 | **Yêu cầu nâng cấp / kích hoạt gói**: duyệt đơn nâng cấp, kích hoạt thủ công hoặc cấp **mã kích hoạt (Voucher/Code)** phục vụ vận hành và demo. |
| BR-ADM-13 | **Thống kê vận hành cơ bản**: học viên mới, tỷ lệ nâng cấp Pro, số câu hỏi theo từng Part, **tổng lượt gọi AI theo ngày** để không vượt ngân sách. |

---

## 4. Logic Vận Hành Lõi & Mô Hình Trả Phí

### 4.1. Phân quyền gói cước (Freemium vs Pro)

| Mã | Hạng mục | Gói Free | Gói Pro |
|---|---|---|---|
| BR-PAY-01 | Nơi kiểm soát | Kiểm soát thống nhất **tại API**, không chỉ ẩn nút trên giao diện. | Như Free. |
| BR-PAY-02 | Tab Nền tảng | Chủ đề nhập môn (mức cơ bản 0–450). | Toàn bộ kho chủ đề từ vựng & ngữ pháp (tới 800+). |
| BR-PAY-03 | Listening & Reading | Một số bộ đề mẫu ở các Part cơ bản (Part 1, 2, 5). | Toàn bộ ngân hàng đề đủ 7 Part, kèm Dictation & Highlight đầy đủ. |
| BR-PAY-04 | Speaking & Writing | Học thử giới hạn (ví dụ 1–2 đề mẫu đầu tiên). | Toàn bộ đề luyện tập 8 Part (5 Speaking + 3 Writing). |
| BR-PAY-05 | AI chấm Viết & Nói | Tối đa khoảng **2 lượt/ngày**. | Hạn mức cao theo chính sách dùng hợp lý (khoảng **30–50 lượt/ngày**). |
| BR-PAY-06 | Trợ lý AI khóa ngữ cảnh | Khoảng **5 câu hỏi/ngày**. | Hạn mức mở rộng trong suốt quá trình làm bài. |
| BR-PAY-07 | Luyện tập khắc phục điểm yếu | Xem danh sách lỗi và ôn lại câu cũ đã làm sai. | Thêm **AI sinh biến thể bài tập mới** đánh vào lỗi cá nhân. |
| BR-PAY-08 | Hết hạn Pro | Không áp dụng. | Dữ liệu tiến độ, từ đã thuộc, lịch sử bài đã chấm **không bị xóa**; hệ thống tự hạ quyền về Free (khóa Part nâng cao, áp lại hạn mức AI cơ bản) cho tới khi gia hạn. |

### 4.2. Chấm điểm lai (Hybrid Grading)

| Mã | Quy tắc |
|---|---|
| BR-GRD-01 | **Chấm bằng quy tắc xác định, không dùng AI**: toàn bộ trắc nghiệm (Listening Part 1–4, Reading Part 5–7), bài kiểm tra ngữ pháp cơ bản, bài điền từ (Dictation so khớp chuỗi đã chuẩn hóa chữ hoa/thường và dấu câu). Kết quả tức thì, chính xác, không tốn chi phí AI. |
| BR-GRD-02 | **Chấm bằng AI có kiểm soát (Rubric-based)**: chỉ cho bài sản xuất ngôn ngữ mở (**Writing Part 1–3**, **Speaking Part 2–5**). Mỗi lần chấm dùng khung tiêu chí cố định theo chuẩn TOEIC để điểm ổn định, tránh lúc lỏng lúc chặt. |

---

## 5. Ranh Giới Thực Tế (Cam Kết Không "Ảo Giác" Tính Năng)

| Mã | Quy tắc |
|---|---|
| BR-LIM-01 | **Phát âm Speaking**: dùng Speech-to-Text + AI đánh giá trên văn bản thu được. Hệ thống đánh giá được nội dung, ngữ pháp, từ vựng, cấu trúc ý và **mức phát âm đủ rõ để máy nhận đúng từ**; **không tuyên bố** chấm chi tiết âm vị (phoneme) hay ngữ điệu. |
| BR-LIM-02 | **Câu hỏi do AI tạo**: không cho AI tự xuất bản đề ra toàn bộ học viên; bắt buộc dùng đề gốc đã kiểm chứng làm khuôn + Admin kiểm duyệt. Riêng bài ôn tập cá nhân hóa ngắn cho Pro được gắn nhãn rõ **"Bài tập luyện nhanh tạo bởi AI"** và có **nút báo lỗi**. |
| BR-LIM-03 | **Độ trễ AI**: chấm Writing/Speaking hoặc sinh đề mất vài giây; giao diện bắt buộc có trạng thái chờ rõ ràng (theo từng bước) và **chống bấm nộp lặp** để không trừ oan hạn mức AI. |
| BR-LIM-04 | **Thanh toán**: trong phạm vi đồ án, hoàn thiện đủ logic phân quyền, trạng thái đơn hàng, kích hoạt/gia hạn/hết hạn gói và chặn truy cập trái phép. Giao dịch tiền thật dùng môi trường **Sandbox**, hoặc mô phỏng xác nhận thanh toán / mã kích hoạt từ Admin. |

---

## Phụ Lục A · Đối Chiếu Cấu Trúc Đề ETS

Nguồn đã kiểm chứng: *Sample Tests — TOEIC® Speaking & Writing Tests, Computer Delivered* (ETS) và *TOEIC® 4 Skills Tests Examinee Handbook* (ETS), trích ngày 2026-11-27. Thang điểm từng câu (0–3, 0–5…) **chưa được xác minh** từ hai tài liệu này nên không dùng làm căn cứ.

### A1. Speaking (11 câu, khoảng 20 phút)

| Câu ETS | Dạng bài | Chuẩn bị | Trả lời | Tiêu chí ETS | Đối chiếu với đặc tả |
|---|---|---|---|---|---|
| 1–2 | Read a text aloud | 45 giây | 45 giây | Phát âm; ngữ điệu và trọng âm | BR-SPK-01 thiếu thời lượng. ETS chấm ngữ điệu, MemoFit không chấm (BR-LIM-01), cần ghi rõ trên giao diện. |
| 3–4 | Describe a picture | 45 giây | **30 giây** | + ngữ pháp, từ vựng, mạch lạc | **BR-SPK-02 ghi 45 giây thu âm, ETS là 30 giây.** |
| 5–7 | Respond to questions | 3 giây | 15 / 15 / 30 giây | + mức liên quan và đầy đủ nội dung | Khớp BR-SPK-03. |
| 8–10 | Respond using information provided | 45 giây đọc thông tin, 3 giây chuẩn bị | 15 / 15 / 30 giây (câu 10 nghe 2 lần) | như trên | BR-SPK-04 thiếu thời gian đọc 45 giây và thời lượng trả lời. |
| 11 | Express an opinion | 45 giây | 60 giây | như trên | BR-SPK-05 thiếu 45 giây chuẩn bị. |

Bảng dạng bài hiện hành của ETS **không có** dạng "Propose a solution". Dữ liệu seed hiện có đề "Speaking Part 5 · Propose a Solution" là dạng đề cũ, lệch với BR-SPK-05.

### A2. Writing (8 câu, khoảng 60 phút)

| Câu ETS | Dạng bài | Thời gian | Tiêu chí ETS | Đối chiếu với đặc tả |
|---|---|---|---|---|
| 1–5 | Write a sentence based on a picture: 1 câu/tranh, **2 từ hoặc cụm từ** bắt buộc, được đổi dạng và thứ tự | 8 phút cho cả 5 câu | Ngữ pháp; mức liên quan tới tranh | Khớp BR-WRT-01. Tiêu chí ETS chỉ có 2, khác bộ 4 tiêu chí chung của BR-WRT-05. |
| 6–7 | Respond to a written request (e-mail) | **10 phút mỗi email** | Chất lượng và sự đa dạng câu; từ vựng; tổ chức | Khớp BR-WRT-02. |
| 8 | Write an opinion essay | **30 phút** | Quan điểm có lý do/ví dụ; ngữ pháp; từ vựng; tổ chức. Bài hiệu quả thường **tối thiểu 300 từ** | BR-WRT-03 thiếu thời gian 30 phút và mốc 300 từ. |

### A3. Listening (bản tuyến tính, 100 câu, 45 phút)

| Part ETS | Số câu | Ghi chú ETS | Đối chiếu |
|---|---|---|---|
| Photographs | 6 | 3–4 câu mô tả, chỉ phát 1 lần, không hiện chữ | Khớp BR-LIS-01. |
| Question – Response | 25 | Không hiện chữ | Khớp BR-LIS-02. |
| Conversations | 39 (13 đoạn × 3 câu) | Câu hỏi vừa nghe vừa hiện chữ | Khớp BR-LIS-03. |
| Short Talks | 30 (10 bài × 3 câu) | như trên | Khớp BR-LIS-03. |

Tốc độ 0.8× / 1.2× (BR-LIS-06) là công cụ luyện tập, đề thật chỉ phát 1 tốc độ.

---

## Phụ Lục B · Điểm Chưa Rõ Hoặc Mâu Thuẫn Trong Đặc Tả (Chờ Chủ Dự Án Chốt)

Mỗi mục có một **đề xuất mặc định** để tài liệu và code có điểm tựa; đề xuất chỉ thành quyết định khi được duyệt.

| Mã | Vấn đề | Đề xuất mặc định |
|---|---|---|
| OQ-01 | BR-ONB-01 không nói học viên **Hệ 2 kỹ năng** thấy gì ở Speaking/Writing, và có đổi hệ sau này được không. | Hệ 2 kỹ năng ẩn Speaking/Writing khỏi điều hướng, Dashboard và Daily Mix; đổi hệ được trong Hồ sơ, không mất dữ liệu. |
| OQ-02 | BR-FND-02 không định nghĩa lịch cho "Khó nhớ" và mốc sau 14 ngày; đồng thời mâu thuẫn với thuật toán SM-2 bốn mức đang dùng trong code và tài liệu (FEAT-SRS-001/002, tab "Ôn tập SM-2"). | Áp dụng thang của đặc tả: Quên → lặp lại trong phiên + 1 ngày; Khó nhớ → 1 ngày rồi 3 ngày; Đã thuộc → 3 → 7 → 14 ngày → "Thành thạo" (nhắc lại sau 30 ngày). Đổi tên tab thành "Ôn tập ngắt quãng". |
| OQ-03 | BR-ONB-03 quy định 3 nhiệm vụ; Daily Mix trong code hiện có 4 thẻ và chọn cố định, không dựa trên dữ liệu học viên. | Theo đặc tả: 3 nhiệm vụ, sinh từ từ sắp quên + Part yếu nhất + lỗi chưa khắc phục gần nhất. |
| OQ-04 | BR-ONB-04 chưa định nghĩa cách tính "tỷ lệ sai cao nhất". | Tỷ lệ sai trên 20 lần làm gần nhất của mỗi Part/chủ điểm, chỉ xếp hạng khi đủ tối thiểu 5 lần. |
| OQ-05 | **Thang độ khó**: đặc tả dùng mức điểm TOEIC (0–450 / 650 / 800+); code và tài liệu hiện dùng nhãn CEFR A1–C2 (commit "CEFR-only wording"). | Chọn một thang chính cho gắn nhãn nội dung. Đề xuất: dải điểm TOEIC (≤450, 450–650, 650–800, 800+) là thang chính; CEFR chỉ hiển thị tham khảo khi có bảng quy đổi chính thức của ETS. |
| OQ-06 | Hạn mức AI nêu bằng "ví dụ" (Free 2 lượt chấm/ngày, 5 câu hỏi trợ lý/ngày; Pro 30–50); code hiện dùng **một quỹ chung** `ai_credits_remaining` (mặc định 5/ngày) cho mọi tính năng AI và coi Pro là không giới hạn. | Hạn mức **tách theo tính năng** (chấm bài, trợ lý, sinh bài khắc phục), lưu trong `system_configurations`, mặc định Free 2 / 5 / 0, Pro 40 / 100 / 10 mỗi ngày, reset 00:00 giờ Việt Nam. |
| OQ-07 | BR-PAY-03 chưa nói Free có Transcript/Dictation/Highlight hay không và "một số bộ đề" là bao nhiêu. | Free: 2 bộ mỗi Part 1, 2, 5; có Transcript và Dictation cho các bộ này; Highlight dẫn chứng chỉ Pro. |
| OQ-08 | BR-PAY-04 "1–2 đề mẫu đầu tiên" chưa rõ tính theo Part hay tổng. | 1 đề đầu tiên của mỗi Part. |
| OQ-09 | BR-ADP-03 chưa chốt số lần đúng liên tiếp và định nghĩa "phiên học khác nhau"; code hiện cho học viên tự bấm "Đã nắm vững". | 2 lần đúng liên tiếp ở 2 ngày khác nhau; bỏ nút tự đánh dấu hoặc chỉ giữ cho lỗi từ vựng. |
| OQ-10 | BR-WRT-05 dùng chung 4 tiêu chí cho mọi Part; ETS chấm Part 1 theo 2 tiêu chí (Phụ lục A2). Đặc tả chưa nói thang điểm. Code lưu `grammar_score`, `vocabulary_score`, `coherence_score`, thiếu "mức hoàn thành yêu cầu đề". | Rubric theo từng Part bám tiêu chí ETS; thang nội bộ 0–100 cho mỗi tiêu chí; không quy đổi sang thang 0–200 của ETS khi chưa có căn cứ. |
| OQ-11 | BR-SPK-02 (45 giây) lệch ETS (30 giây); BR-SPK-01/04/05 thiếu thời lượng. | Dùng đúng thời lượng ETS ở Phụ lục A1. |
| OQ-12 | BR-GRD-01 chưa liệt kê Speaking Part 1 (đối chiếu transcript với văn bản gốc là so khớp xác định, theo BR-SPK-08). | Xếp Speaking Part 1 vào chấm xác định, không tốn lượt AI. |
| OQ-13 | BR-WRT-04 (3–5 từ mục tiêu) và BR-WRT-01 (2 từ bắt buộc) chồng nhau ở Part 1. | Part 1 dùng đúng 2 từ của đề; danh sách 3–5 từ mục tiêu chỉ áp dụng Part 2–3. |
| OQ-14 | BR-SPK-09 cần âm thanh mẫu để shadowing nhưng chưa nói nguồn. | Đọc bài mẫu bằng giọng TTS của trình duyệt, ghi rõ là giọng máy. |
| OQ-15 | BR-SPK-06 cho nghe lại bản thu nhưng chưa nói có lưu file ghi âm lên máy chủ không (dữ liệu cá nhân). | Chỉ phát lại trên máy học viên, không tải file ghi âm lên máy chủ; chỉ gửi transcript. |
| OQ-16 | BR-PAY-06 chưa nói đơn vị đếm của trợ lý (mỗi tin nhắn hay mỗi câu hỏi bài tập). | Mỗi lần học viên gửi một lượt hỏi được tính 1. |
| OQ-17 | BR-ADM-11 có thời hạn "trọn khóa" nhưng mô hình hết hạn (BR-PAY-08) giả định gói có ngày kết thúc. | "Trọn khóa" = gói có ngày kết thúc theo khóa học do Admin đặt; không có gói vĩnh viễn. |
| OQ-18 | Đặc tả nói "biên tập viên" và "quản trị viên" nhưng chưa định nghĩa quyền từng vai trò; code có `STAFF_CONTENT` / `STAFF_ADMIN` và bảng `admin_roles`. | Biên tập viên = quyền nội dung (Nền tảng, Kho đề, Xưởng AI, kiểm duyệt); Quản trị viên = toàn quyền kể cả người dùng, gói cước, thống kê. |
| OQ-19 | **Phạm vi**: các phân hệ đang có trong code/tài liệu nhưng không có trong đặc tả: Video bài giảng song ngữ, Thi thử / Kiểm tra xếp lớp, Biểu đồ nhiệt streak & nhắc mục tiêu học, CRM hồ sơ 360°, Báo cáo điều hành doanh thu, Khung lộ trình CEFR & ải học cũ (Legacy), cổng PayOS thật. | Cần quyết định từng mục: giữ (bổ sung vào đặc tả), đóng băng (ẩn khỏi giao diện) hay gỡ. Cho tới khi có quyết định, tài liệu đánh dấu "Ngoài phạm vi đặc tả". |
| OQ-20 | Hướng thiết kế giao diện: `DESIGN.md` ở gốc dự án là bản phân tích thương hiệu MongoDB; tài liệu kiến trúc TOEIC ghi "Duolingo-inspired"; 3 màn đang theo hướng tối giản. Đặc tả không quy định thẩm mỹ. | Ngoài phạm vi tài liệu nghiệp vụ; chốt trong FEAT-TOEIC-001 (Q1). |

### B2. Điểm phát sinh khi rà soát tài liệu và code (2026-11-27)

| Mã | Vấn đề | Đề xuất mặc định |
|---|---|---|
| OQ-21 | BR-ONB-02 chưa định nghĩa "mức độ hoàn thành" của từng mảng. | Tỷ lệ nội dung **được phép theo gói** đã làm ít nhất 1 lần, kèm tỷ lệ đúng 20 lần gần nhất (FEAT-TOEIC-011). |
| OQ-22 | BR-FND-04 không nói thế nào là "đã hiểu" sau bài kiểm tra nhanh. | Đúng từ 80% trở lên; làm lại không giới hạn, lưu điểm cao nhất (FEAT-TOEIC-013). |
| OQ-23 | Trả lời câu luyện tập có gắn từ vựng có được đổi lịch ôn tập không (code hiện chạy SM-2 cả ở đây). | Không. Lịch ôn chỉ đổi theo tự đánh giá Quên / Khó nhớ / Đã thuộc; trả lời sai chỉ ghi sổ lỗi (FEAT-TOEIC-014). |
| OQ-24 | Code có hai cơ chế phân quyền: enum `users.role` (đang dùng) và ma trận `admin_roles` / `admin_permissions` (không route nào thực thi). | Giữ enum vai trò (biên tập viên = MODERATOR, quản trị viên = ADMIN / SUPER_ADMIN); ẩn và đóng băng màn ma trận quyền. |
| OQ-25 | Quyền Pro đang lưu chung trong `users.role` (`PRO_USER`): thanh toán và hết hạn ghi đè vai trò, kể cả của nhân viên; admin đặt tay `PRO_USER` thì thành Pro vĩnh viễn. | Pro xác định **chỉ** từ thuê bao còn hạn trong `user_subscriptions`; không bao giờ đổi vai trò nhân viên; cấm đặt `PRO_USER` bằng tay. |
| OQ-26 | Gia hạn khi gói còn hạn, đơn thất bại / hủy, lưu giao dịch. | Gia hạn cộng dồn từ `end_date` hiện tại; đơn có trạng thái `FAILED` / `CANCELLED`; mọi thanh toán ghi `payment_transactions`. |
| OQ-27 | BR-LIM-04: hiện không có đường kích hoạt Pro nào chạy được từ web (không có QR, nút "Tôi đã chuyển khoản" tự gửi webhook không chữ ký). | Đường chính trong đồ án: **mã kích hoạt** và **yêu cầu nâng cấp do Admin duyệt** (FEAT-TOEIC-012); PayOS chỉ chạy Sandbox nếu giữ; gỡ nút tự gửi webhook. |
| OQ-28 | Chi tiết đếm hạn mức AI. | Nhân viên không chịu hạn mức học viên nhưng vẫn được ghi lượt; 2 lượt chấm/ngày của Free dùng chung cho Viết và Nói; một đề Speaking Part 3/4 (3 câu) tính 1 lượt; lượt hỏi trợ lý bị từ chối vì lạc đề không tính. |
| OQ-29 | "Lỗi ngữ pháp **lặp lại**" (BR-ADP-01) và "**1–2 nhóm lỗi nghiêm trọng nhất**" (BR-WRT-05) chưa có định nghĩa chung. | Mỗi lần chấm, AI trả tối đa 2 nhóm lỗi theo danh mục cố định, xếp theo mức nghiêm trọng; nhóm nào xuất hiện ở ít nhất 2 trong 3 bài gần nhất thì ghi vào sổ lỗi. |
| OQ-30 | Nguồn và cách đóng lỗi không gắn với câu trắc nghiệm. | Trợ lý AI **không** ghi sổ lỗi (chỉ việc nộp bài mới ghi). Lỗi ngữ pháp Viết/Nói đóng khi 2 bài ở 2 ngày khác nhau không còn nhóm đó; từ chép sai trong Dictation đóng khi chép đúng câu chứa từ đó ở ngày khác. |
| OQ-31 | Bài luyện nhanh do AI sinh cho Pro (BR-ADP-02, BR-LIM-02): có lưu, chấm ở đâu, báo lỗi đi đâu. | Lưu lại, chấm trên máy chủ, có tính vào đếm đúng liên tiếp của BR-ADP-03; nút báo lỗi tạo mục trong hàng chờ của biên tập viên. |
| OQ-32 | Dictation: ngưỡng "đạt câu" 85% không có trong đặc tả; từ sai trong câu "đạt" hiện không vào sổ lỗi; Dictation là bài riêng hay chế độ trên đoạn nghe. | Giữ 85% làm ngưỡng đạt câu, nhưng **mọi** từ thiếu/sai đều ghi sổ lỗi; Dictation là chế độ luyện trên chính đoạn nghe học viên đã làm. |
| OQ-33 | Dùng giọng đọc máy (TTS) của trình duyệt thay audio thật cho bài nghe buộc phải gửi transcript xuống trước khi nộp (trái BR-LIS-04). | Bài nghe có chấm điểm **bắt buộc** dùng tệp audio do Admin quản lý; TTS chỉ dùng cho phát âm từ vựng và bài nói mẫu (OQ-14). |
| OQ-34 | BR-RDG-04/05: dẫn chứng và giải thích phương án nhiễu do ai tạo. | Biên tập viên nhập; AI được gợi ý sẵn trong bản nháp nhưng phải qua duyệt như mọi nội dung khác. |
| OQ-35 | BR-TUT, BR-RDG-06: trợ lý mở từ đâu, có ô hỏi tự do không; tra nghĩa dùng nguồn nào. | Mỗi câu có nút mở trợ lý cả trước và sau khi nộp; có ô hỏi tự do nhưng khóa ngữ cảnh. Tra nghĩa lấy từ kho từ vựng nội bộ; từ chưa có trong kho thì báo "chưa có trong kho", không gọi AI. |
| OQ-36 | BR-ADM-06..09: đơn vị sinh/duyệt Part 3/4/6/7, độ khó, dạng bẫy, cách Từ chối, nhiều câu gốc. | Sinh và duyệt theo **nhóm câu** (một đoạn nghe/đọc + các câu hỏi); độ khó được chọn lệch tối đa 1 bậc so với câu gốc; danh mục dạng bẫy cố định do quản trị viên quản lý; Từ chối giữ bản ghi kèm lý do; chọn nhiều câu gốc thì sinh theo từng câu. |
| OQ-37 | Các đường sinh nội dung AI không dùng đề gốc: "Sinh theo bộ từ vựng", AI Reading Studio (lưu thẳng bài đọc), màn "Prompt Gemini" (không có tác dụng). | Sinh theo bộ từ vựng chỉ dùng cho bài luyện nhanh Pro có nhãn AI; bài đọc do AI sinh phải qua Draft và duyệt; ẩn màn Prompt Gemini cho tới khi API thực sự đọc cấu hình. |
| OQ-38 | BR-ONB-01..03: khảo sát lần đầu có bắt buộc không, tab mặc định, Daily Mix cho học viên mới. | Bắt buộc, không đóng được khi chưa chọn hệ; hỏi lại khi đăng nhập mà chưa có hệ; tab mặc định là Dashboard và Daily Mix chuyển sang Dashboard; học viên mới nhận Daily Mix theo phương án dự phòng của FEAT-TOEIC-011. |
| OQ-39 | Học viên chuyển tab khi đang chờ AI chấm: hiện kết quả mất dù đã trừ lượt. | Được chuyển tab; kết quả lưu trên máy chủ và hiện lại khi quay về. |
| OQ-40 | Writing: Part 1 luyện từng câu hay 5 câu/8 phút; hết giờ thì sao; chế độ đề tự do (bỏ qua kiểm tra gói). | Chế độ luyện từng câu, chế độ thi 5 câu/8 phút; hết giờ thì lưu nháp và cảnh báo, không tự nộp; đề tự do chỉ dành cho Pro. |
| OQ-41 | Speaking: người không có micro (ví dụ Firefox) gõ thay; quy tắc so khớp Part 1 với số, giờ, viết tắt và ngưỡng đạt. | Được gõ để luyện Part 2–5, kết quả ghi rõ "nhập bằng bàn phím"; Part 1 bắt buộc thu âm. So khớp chuẩn hóa số và giờ ("three" = "3"); đạt khi nhận đúng từ 90% số từ. |
| OQ-42 | Nền tảng: "chủ đề TOEIC" ứng với Unit hay Lesson; thế nào là "đã học xong" (BR-FND-05); câu ví dụ công sở có bắt buộc. | Chủ đề = Unit. Một từ "đã học" khi đã được tự đánh giá ít nhất 1 lần; một chủ điểm ngữ pháp "đã học" khi qua kiểm tra nhanh. Bắt buộc ít nhất 1 câu ví dụ công sở cho mỗi từ ở mức dữ liệu. |
| OQ-43 | Sổ từ vựng cá nhân (đích của BR-RDG-06) hiện không mở được ở đâu trên web. | Đặt trong tab Nền tảng. |
| OQ-44 | Mỗi màn có 2 tài liệu mô tả khác nhau (FEAT-UIWEB/UIADM và FEAT-AUTH/SRS/VOCABULARY/EXAM/ANALYTICS/PROFILE/PAYMENT/CURRICULUM/AI); quy tắc RULE-001 (SM-2 thang 0–5) trái BR-FND-02. | Màn giao diện giữ tài liệu FEAT-UIWEB/UIADM, phần API giữ tài liệu theo module; bản trùng đánh dấu `Superseded`. Sửa RULE-001 khi OQ-02 được chốt. |

---

## Smart Links · Đặc Tả Nghiệp Vụ MemoFit

- Kiến trúc đích hiện thực đặc tả này, ánh xạ BR → module, bảng, API, màn hình và khoảng cách với code ([READ-IF: thiết kế hoặc sửa tính năng thuộc bản tái cấu trúc TOEIC] [[architecture/toeic-target-architecture|toeic-target-architecture]]).
- Kết quả rà soát toàn bộ tài liệu theo đặc tả này ([READ-IF: cần biết tài liệu nào lệch đặc tả hoặc quyết định nào đang chờ] [[audit/2026-11-27-docs-business-review|docs-business-review]]).
- Kế hoạch xác minh và chốt bản tái cấu trúc ([AUTO-SKIP] [[features/toeic/feat-toeic-001-ke-hoach-xac-minh-va-chot-ban-tai-cau-truc-toeic-4-ky-nang/plan|FEAT-TOEIC-001 · plan]]).

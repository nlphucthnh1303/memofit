---
id: features-ai-feat-ai-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01-test-spec
layer: 3-leaf
keywords: ["FEAT-AI-001", "TASK-P2-07", "memofit-api", "questions", "system_configurations", "/api/v1/admin/ai/generate-passage", "/api/v1/admin/ai/generate-questions.", "/api/v1/ai/generate-passage", "/api/v1/ai/generate-questions", "dich", "gemini", "sinh", "noi", "dung", "bai", "doc", "cau", "hoi", "dong", "api"]
related_code: ["memofit-api/src/services/ai.service.js", "memofit-api/src/services/question.service.js", "memofit-api/src/controllers/ai.controller.js", "memofit-api/src/routes/ai.route.js"]
ai_links: []
---

# Test Specification: [FEAT-AI-001] - Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `AI` | **Sprint**: `Sprint 3: AI Studio Soạn Thảo & Duyệt Câu Hỏi`  
> **Cờ đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- **Vai trò bắt buộc (Required Role)**: `SUPER_ADMIN hoặc CONTENT_EDITOR`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: questions, ai_prompt_templates & quiz_results
-- Bản ghi kiểm thử mẫu:
ai_prompt_templates (id: 1, template_code: 'PASSAGE_B1_GEN', model_name: 'gemini-1.5-pro', temperature: 0.7, system_prompt: 'You are an expert CEFR English teacher...'); questions (id: 801, question_type: 'MULTIPLE_CHOICE', question_text: 'What does resilient mean?', correct_answer: 'Able to recover quickly', wrong_answers: '["Fragile", "Lazy", "Angry"]'::json, is_ai_generated: true, is_approved: false)
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Gửi danh sách 5 từ vựng hợp lệ | `Gemini API phản hồi 200 JSON` | `CONTENT_EDITOR` | **Sinh bài đọc + 3 câu hỏi trắc nghiệm nháp** | `200 OK (is_approved=false)` |
| `R-02` | Gemini API timeout quá 15 giây | `Mạng chập chờn / Quota limit` | `CONTENT_EDITOR` | **Báo lỗi kết nối AI trung thực, không bịa text** | `504 Gateway Timeout (Retry button)` |
| `R-03` | Học viên trả lời sai câu Reading rồi mở Gia sư AI (luồng học 3 bước cũ đã bị gỡ) | `questions` có bản ghi theo `questionId` | `USER` | **Gemini phân tích lỗi sai bằng tiếng Việt qua `POST /api/v1/ai/analyze-error`** | `200 OK` |
| `R-04` | Biên tập viên bấm Duyệt câu hỏi AI | `questions.is_approved=false` | `CONTENT_EDITOR` | **Chuyển is_approved=true, đưa vào ngân hàng** | `200 OK (Question Approved)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Nhiệt độ Gemini (temperature), Số lượng từ vựng input (word_count)`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Tham số Temperature** | `-0.1 (Âm)` | `0.0 (Tuyệt đối tất định)` | `0.7 (Chuẩn sáng tạo cân bằng)` | `1.0 (Giới hạn max)` | `1.1 (Vượt trần)` | `Chuỗi text 'high', null, NaN` |
| **Số từ vựng đầu vào sinh bài** | `0 từ` | `1 từ` | `5 từ (Chuẩn bài đọc B1)` | `10 từ (Tối đa 1 đoạn)` | `11 từ` | `Từ ngữ bậy bạ, prompt injection` |
| **Độ dài bài đọc sinh ra (words)** | `50 từ (Quá ngắn)` | `100 từ (Cận min)` | `180 từ (Chuẩn B1)` | `300 từ (Cận max)` | `350 từ` | `Nội dung ảo rỗng (Empty hallucination)` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-AI-001-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `SUPER_ADMIN hoặc CONTENT_EDITOR` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-AI-001-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-AI-001-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-AI-001-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-AI-001-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-AI-001-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-AI-001-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-AI-001-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-AI-001-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-AI-001-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-AI-001
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-AI-001

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- **Kịch bản tích hợp**: `Gọi Gemini AI với prompt chọn 5 từ vựng, verify sinh bài đọc B1 JSON chuẩn schema và cloze test`
- **Hợp đồng kế thừa**: `Gemini API Client, POST /api/v1/ai/generate-passage, POST /api/v1/ai/generate-questions`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-AI-001 Dich vu Gemini AI Sinh Noi dung Bai
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.

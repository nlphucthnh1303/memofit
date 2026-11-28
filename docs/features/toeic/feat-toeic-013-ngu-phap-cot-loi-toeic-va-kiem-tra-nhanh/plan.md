---
id: features-toeic-feat-toeic-013-ngu-phap-cot-loi-toeic-va-kiem-tra-nhanh-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-013", "toeic", "ngu", "phap", "cot", "loi", "toeic", "kiem", "tra", "nhanh"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-013 - Ngữ pháp cốt lõi TOEIC và bài kiểm tra nhanh 3-5 câu

- **Mã tính năng**: FEAT-TOEIC-013
- **Mục tiêu tính năng**: Biến phần ngữ pháp của Nền tảng từ ghi chú JSON gắn trong chủ đề thành **kho chủ điểm ngữ pháp có cấu trúc**. Mỗi chủ điểm có:
  - công thức;
  - ví dụ đúng **và ví dụ sai**;
  - **bài kiểm tra nhanh 3–5 câu** (chọn đáp án hoặc sắp xếp từ thành câu), chấm xác định trên máy chủ.

  Chủ điểm đã qua kiểm tra được dùng để ưu tiên bài luyện ở 4 kỹ năng và để gắn nhãn câu hỏi trong Kho đề.
- **Trạng thái**: Planned
- **Phạm vi phụ trách**: Full-stack (memofit-api, memofit-web, memofit-admin)
- **Kế hoạch tổng**: FEAT-TOEIC-001
- **Nguồn nghiệp vụ**: BR-FND-03, BR-FND-04, BR-FND-05, BR-ADM-02 (kho cấu trúc ngữ pháp), BR-ADM-04 (nhãn chủ điểm), BR-GRD-01, BR-PAY-02
- **Kiến trúc đích**: `docs/architecture/toeic-target-architecture.md`, mục 3 (hàng "Ngữ pháp cốt lõi")
- **Điểm chờ chốt**: OQ-05 (thang độ khó), OQ-22 (ngưỡng đạt bài kiểm tra nhanh, đề xuất mới ở mục 5)
- **Liên quan**: FEAT-TOEIC-004 (Nền tảng hiện có), FEAT-TOEIC-010 (nhãn chủ điểm trong Kho đề), FEAT-TOEIC-011 (tiến độ và bản đồ điểm yếu)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini Pro | Thinking: High
- **Lý do**: Có bảng mới và cần chuyển dữ liệu từ `collections.grammar_notes` sang. Tính năng gắn khóa ngoại cho `questions`, sửa cả 3 repo, và có chấm điểm trên máy chủ, nơi không được lộ đáp án trước khi nộp.
- **Hành động đề xuất cho bạn**: Chốt OQ-05 và OQ-22, chuyển sang chế độ Pro / Thinking cao, rồi chạy `/execute FEAT-TOEIC-013`.

---

## 1. Hiện Trạng Code (đọc ngày 2026-11-27)

| Hạng mục | Hiện trạng | Bằng chứng |
|---|---|---|
| Lưu trữ | Ngữ pháp nằm trong cột JSON `collections.grammar_notes`. Mỗi mục có `title`, `formula`, `explanation`, `examples[]` và chỉ có ví dụ đúng. | `memofit-api/prisma/schema.prisma:292`, `memofit-api/prisma/seed_toeic_4skills.js:75-92`, `memofit-admin/src/app/services/toeic-admin.service.ts:8-13` |
| Hiển thị | Tab con "Ngữ pháp" trong màn Nền tảng chỉ liệt kê ghi chú, không có bài kiểm tra. | `memofit-web/src/features/foundation/FoundationView.tsx:375-381`, `:697-726` |
| Quản trị | Biên tập ghi chú trong TOEIC Studio, cùng form với chủ đề. | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts:211` |
| Nhãn câu hỏi | `questions.grammar_point` là chuỗi tự do, không nối được với ghi chú ngữ pháp. | `memofit-api/prisma/schema.prisma` (model `questions`) |
| Ưu tiên theo cái đã học | Chưa có. Danh sách bài luyện không xét học viên đã học chủ điểm nào. | `memofit-api/src/services/toeic.service.js:459-492` |

---

## 2. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · DB | `memofit-api/prisma/schema.prisma` | Modified | Model `grammar_points`, `user_grammar_progress`; `questions.grammar_point_id` |
| API · DB | `memofit-api/prisma/migrations/<timestamp>_add_grammar_points/migration.sql` | Created | Tạo bảng, chuyển dữ liệu từ `grammar_notes` |
| API · Seed | `memofit-api/prisma/seed_toeic_4skills.js` | Modified | Seed chủ điểm có ví dụ sai và 3–5 câu kiểm tra mỗi chủ điểm |
| API · Validator | `memofit-api/src/validators/toeic.validators.js` | Modified | Schema tạo/sửa chủ điểm, câu kiểm tra, nộp bài |
| API · Service | `memofit-api/src/services/grammar.service.js` | Created | Đọc chủ điểm theo quyền, chấm bài kiểm tra, ghi tiến độ |
| API · Service | `memofit-api/src/services/toeic.service.js` | Modified | `listPracticeExercises` ưu tiên câu gắn chủ điểm đã học |
| API · Controller / Route | `memofit-api/src/controllers/toeic.controller.js`, `memofit-api/src/routes/toeic.route.js` | Modified | Endpoint mục 3 |
| Web · Nền tảng | `memofit-web/src/features/foundation/FoundationView.tsx` | Modified | Tab "Ngữ pháp" đọc từ API mới, mở bài kiểm tra nhanh |
| Web · Nền tảng | `memofit-web/src/features/foundation/GrammarQuiz.tsx` | Created | Làm bài 3–5 câu, hiện kết quả sau khi nộp |
| Web · Service | `memofit-web/src/services/toeicService.ts` | Modified | Gọi API ngữ pháp |
| Admin · TOEIC Studio | `memofit-admin/src/app/components/toeic-studio/toeic-studio.ts`, `toeic-studio.html` | Modified | Quản lý kho ngữ pháp và câu kiểm tra (thay ô ghi chú JSON) |
| Admin · Service | `memofit-admin/src/app/services/toeic-admin.service.ts` | Modified | API quản trị ngữ pháp |
| E2E | `e2e/specs/12-grammar-quick-quiz.spec.ts` | Created | Học viên làm bài kiểm tra; admin tạo chủ điểm |

---

## 3. Chi Tiết API

### 3.1. Học viên
- **`GET /api/v1/toeic/grammar-points?unitId=`**: danh sách chủ điểm được phép theo gói, kèm `passed` và `bestScorePercent` của học viên.
- **`GET /api/v1/toeic/grammar-points/:id`**:
  - Trả về công thức, giải thích, ví dụ đúng/sai và các câu kiểm tra. **Không** có đáp án và giải thích đáp án.
  - Chủ điểm PRO với tài khoản FREE trả 403 `PRO_REQUIRED`.
- **`POST /api/v1/toeic/grammar-points/:id/quiz/submit`**:
  - Body: `{ "answers": [ { "questionId": 1, "answer": "B" }, { "questionId": 2, "answer": ["The", "report", "was", "submitted"] } ] }`
  - Response: `{ "scorePercent": 80, "passed": true, "results": [ { "questionId": 1, "isCorrect": true, "correctAnswer": "B", "explanation": "..." } ] }`
  - Chấm xác định theo BR-GRD-01, không gọi AI. Câu sắp xếp từ được so khớp sau khi chuẩn hóa hoa/thường, khoảng trắng và dấu câu cuối câu.

### 3.2. Quản trị (`STAFF_CONTENT`; xóa cần `STAFF_ADMIN`, theo quy ước hiện có của `toeic.route.js`)
- `POST /api/v1/toeic/grammar-points`, `PUT /api/v1/toeic/grammar-points/:id`, `DELETE /api/v1/toeic/grammar-points/:id` (xóa mềm).
- `PUT /api/v1/toeic/grammar-points/:id/quiz-questions`: thay toàn bộ 3–5 câu kiểm tra của chủ điểm. Ngoài khoảng 3–5 câu thì trả 400.

---

## 4. Phương Án & Từng Bước Thực Hiện

### 4.1. Tầng dữ liệu
1. Tạo bảng `grammar_points`:
   - `collection_id` là chủ đề Nền tảng chứa chủ điểm.
   - Các cột nội dung: `key` (duy nhất, dùng làm nhãn), `title`, `formula`, `explanation`.
   - `correct_examples` (JSON mảng chuỗi) và `wrong_examples` (JSON mảng `{ wrong, right, reason }`).
   - Các cột quản lý: `difficulty_band` (theo OQ-05), `access_tier`, `order_index`, `is_hidden`, `is_delete`, `created_at`, `updated_at`.
2. Câu kiểm tra dùng lại bảng `questions` với `skill = 'GRAMMAR'`, `question_type` là `MULTIPLE_CHOICE` hoặc `SENTENCE_ORDER`, và `grammar_point_id` trỏ về chủ điểm. Bảng nhận thêm cột `questions.grammar_point_id` (nullable, khóa ngoại).
3. Tạo bảng `user_grammar_progress` gồm `user_id`, `grammar_point_id`, `attempts`, `best_score_percent`, `passed_at`. Khóa duy nhất là `(user_id, grammar_point_id)`.
4. Chuyển dữ liệu:
   - Mỗi phần tử trong `collections.grammar_notes` thành 1 dòng `grammar_points`. `wrong_examples` để rỗng, chờ biên tập bổ sung.
   - Câu hỏi có `grammar_point` trùng `title` thì gán `grammar_point_id`.
   - Cột JSON cũ chỉ được xóa sau khi web và admin đã chuyển sang API mới.

### 4.2. Tầng logic nghiệp vụ
1. Lọc quyền tại máy chủ theo `access_tier` (BR-PAY-02); chủ điểm ẩn hoặc xóa không trả cho học viên.
2. Chấm bài kiểm tra:
   - Tính `scorePercent`. `passed` theo ngưỡng OQ-22.
   - Cập nhật `user_grammar_progress` trong 1 transaction.
   - Ghi mỗi câu vào `practice_attempts` của FEAT-TOEIC-011 (nếu bảng đã có) để bản đồ điểm yếu tính được tỷ lệ sai theo chủ điểm.
3. Ưu tiên theo cái đã học (BR-FND-05): trong `listPracticeExercises`, câu có `grammar_point_id` thuộc chủ điểm học viên đã đạt được xếp trước, sau đó mới theo thứ tự hiện có.
4. Ghi `grammar_point_id` vào câu hỏi Kho đề. Phần giao diện gắn nhãn thuộc FEAT-TOEIC-010; tính năng này cung cấp danh mục.

### 4.3. Tầng giao diện
1. **Web, tab "Ngữ pháp" của chủ đề**: mỗi chủ điểm hiện công thức, ví dụ đúng, ví dụ sai kèm lý do, nút làm bài kiểm tra nhanh, và trạng thái đã đạt / điểm cao nhất.
2. **Web, bài kiểm tra**:
   - Hiện từng câu theo thứ tự; nộp một lần.
   - Chỉ sau khi nộp mới hiện đáp án đúng và giải thích.
   - Nút nộp bị khóa trong lúc chờ phản hồi để chống nộp lặp.
3. **Admin, TOEIC Studio**: khu vực "Kho ngữ pháp" thay cho ô ghi chú trong form chủ đề. Khu vực này gồm danh sách theo chủ đề, form chủ điểm (ví dụ đúng/sai), trình soạn 3–5 câu kiểm tra, và các thao tác ẩn/hiện, sắp xếp.

---

## 5. Tiêu Chí Chấp Nhận & Điểm Chờ Chốt

| Mã | Quy tắc | Tiêu chí |
|---|---|---|
| AC-01 | BR-FND-03 | Mọi chủ điểm seed có công thức, ít nhất 1 ví dụ đúng và 1 ví dụ sai, và thuộc một chủ đề Nền tảng. |
| AC-02 | BR-FND-04 | Mỗi chủ điểm có 3–5 câu kiểm tra; API từ chối lưu số câu ngoài khoảng này. |
| AC-03 | BR-GRD-01 | Response `GET` không chứa đáp án; chấm trên máy chủ không gọi Gemini. |
| AC-04 | BR-PAY-02 | Tài khoản FREE nhận 403 với chủ điểm PRO, kể cả khi gọi thẳng API. |
| AC-05 | BR-FND-05 | Học viên đã đạt chủ điểm X thấy câu gắn X đứng đầu danh sách luyện Part 5. |
| AC-06 | BR-ADM-02 | Admin tạo, sửa, ẩn, sắp xếp chủ điểm và câu kiểm tra; học viên thấy thay đổi ngay. |

**Đề xuất OQ-22 (mới, chờ chốt)**: ngưỡng "đã hiểu" của bài kiểm tra nhanh. Mặc định đề xuất: đúng từ 80% trở lên, tức đúng hết với bài 3–4 câu và đúng tối thiểu 4/5 với bài 5 câu. Học viên được làm lại không giới hạn; lưu điểm cao nhất.

## 6. Rủi Ro & Điểm Cần Xác Minh
1. Chuyển dữ liệu dựa trên khớp `title` với `questions.grammar_point` (chuỗi tự do) có thể bỏ sót. Cần báo cáo số câu không khớp sau migration.
2. Ví dụ sai chưa có trong dữ liệu hiện tại, nên biên tập phải bổ sung trước khi đạt AC-01.
3. `.partial()` của Zod 4 vẫn áp default (đã phát hiện ở FEAT-TOEIC-004), nên schema sửa không được đặt default cho `access_tier`.
4. Thang độ khó phụ thuộc OQ-05.

## 7. Ràng Buộc Kỹ Thuật & Quy Chuẩn Bắt Buộc
- Tuyệt đối không viết comment trong code (Zero-Comment Policy).
- Naming conventions: camelCase cho biến/hàm, PascalCase cho Class/Type, kebab-case cho API.
- Không thêm layout, component, modal hay helperText ngoài mục 4.3.
- Không đánh dấu `Verified` hay `Completed` khi chưa có output test chứng minh.
- Thực thi qua `/execute FEAT-TOEIC-013`.

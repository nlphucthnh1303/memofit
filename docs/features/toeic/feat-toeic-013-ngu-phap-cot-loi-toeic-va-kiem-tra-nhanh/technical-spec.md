---
id: features-toeic-feat-toeic-013-ngu-phap-cot-loi-toeic-va-kiem-tra-nhanh-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-013", "toeic", "ngu", "phap", "cot", "loi", "toeic", "kiem", "tra", "nhanh"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-013 - Ngữ pháp cốt lõi TOEIC và bài kiểm tra nhanh 3-5 câu

- **Mã tính năng**: FEAT-TOEIC-013
- **Trạng thái**: Planned (thiết kế, code chưa có)
- **Nguồn nghiệp vụ**: BR-FND-03, BR-FND-04, BR-FND-05, BR-ADM-02, BR-ADM-04, BR-GRD-01, BR-PAY-02

---

## 1. Luồng Làm Bài Kiểm Tra

```mermaid
sequenceDiagram
  participant W as Web (GrammarQuiz)
  participant A as grammar.service
  participant G as subscriptionGuard
  participant DB as PostgreSQL
  W->>A: GET /toeic/grammar-points/:id
  A->>G: assertTierAccess(userId, access_tier)
  A->>DB: grammar_points + questions (không lấy correct_answer, explanation)
  A-->>W: Chủ điểm + 3–5 câu
  W->>A: POST /toeic/grammar-points/:id/quiz/submit
  A->>G: assertTierAccess
  A->>DB: BEGIN
  A->>DB: upsert user_grammar_progress
  A->>DB: practice_attempts (nếu FEAT-TOEIC-011 đã có bảng)
  A->>DB: COMMIT
  A-->>W: scorePercent, passed, kết quả từng câu kèm đáp án và giải thích
```

## 2. Schema Đề Xuất

```prisma
model grammar_points {
  id               Int                     @id @default(autoincrement())
  collection_id    Int
  key              String                  @unique @db.VarChar(100)
  title            String                  @db.VarChar(255)
  formula          String                  @db.Text
  explanation      String                  @db.Text
  correct_examples Json
  wrong_examples   Json
  difficulty_band  String?                 @db.VarChar(20)
  access_tier      String                  @default("FREE") @db.VarChar(20)
  order_index      Int                     @default(0)
  is_hidden        Boolean                 @default(false)
  is_delete        String                  @default("0") @db.Char(1)
  created_at       DateTime                @default(now()) @db.Timestamp(6)
  updated_at       DateTime?               @updatedAt @db.Timestamp(6)
  collection       collections             @relation(fields: [collection_id], references: [id])
  questions        questions[]
  progress         user_grammar_progress[]

  @@index([collection_id, order_index])
}

model user_grammar_progress {
  id                 Int            @id @default(autoincrement())
  user_id            Int
  grammar_point_id   Int
  attempts           Int            @default(0)
  best_score_percent Int            @default(0)
  passed_at          DateTime?      @db.Timestamp(6)
  updated_at         DateTime?      @updatedAt @db.Timestamp(6)
  user               users          @relation(fields: [user_id], references: [id], onDelete: Cascade)
  grammar_point      grammar_points @relation(fields: [grammar_point_id], references: [id], onDelete: Cascade)

  @@unique([user_id, grammar_point_id])
}
```

`questions` thêm `grammar_point_id Int?` cùng quan hệ tới `grammar_points`. Kiểu của `is_delete` phải theo đúng quy ước hiện có của các bảng khác khi viết migration.

## 3. Chấm Điểm
- `MULTIPLE_CHOICE`: so `answer` với `correct_answer` sau khi bỏ khoảng trắng hai đầu.
- `SENTENCE_ORDER`:
  - `correct_answer` lưu câu đúng.
  - Ghép mảng từ của học viên bằng một khoảng trắng.
  - So sánh không phân biệt hoa/thường, gộp khoảng trắng và bỏ dấu câu cuối.
- `scorePercent = round(100 × số câu đúng / tổng số câu)`; `passed = scorePercent >= ngưỡng OQ-22`.
- Học viên được nộp lại nhiều lần. Mỗi lần nộp tăng `attempts`. `best_score_percent` giữ giá trị lớn nhất, còn `passed_at` chỉ đặt ở lần đạt đầu tiên.

## 4. Kịch Bản Kiểm Thử

| ID | Tầng | Kịch bản | Kỳ vọng |
|---|---|---|---|
| TC-FEAT-TOEIC-013-01 | API | GET chủ điểm | Không có trường `correctAnswer` hay `explanation` trong câu hỏi |
| TC-FEAT-TOEIC-013-02 | API | FREE đọc chủ điểm PRO | 403 `PRO_REQUIRED` |
| TC-FEAT-TOEIC-013-03 | API | Nộp đúng 4/5 | `scorePercent = 80`, `passed = true` (theo đề xuất OQ-22) |
| TC-FEAT-TOEIC-013-04 | API | Câu sắp xếp khác hoa/thường và có dấu chấm cuối | Được chấm đúng |
| TC-FEAT-TOEIC-013-05 | API | Admin lưu 2 câu hoặc 6 câu | 400 |
| TC-FEAT-TOEIC-013-06 | API | Ưu tiên chủ điểm đã đạt | Câu gắn chủ điểm đã đạt đứng đầu `GET /toeic/practice?part=PART_5` |
| TC-FEAT-TOEIC-013-07 | Migration | Chạy migration trên bản sao DB dev | Số dòng `grammar_points` bằng tổng số phần tử `grammar_notes`; in ra danh sách câu không khớp nhãn |
| TC-FEAT-TOEIC-013-08 | E2E | Học viên làm bài kiểm tra | Đáp án chỉ hiện sau khi nộp; nút nộp khóa khi đang gửi |

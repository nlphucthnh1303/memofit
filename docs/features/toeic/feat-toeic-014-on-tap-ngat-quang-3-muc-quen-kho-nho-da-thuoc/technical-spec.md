---
id: features-toeic-feat-toeic-014-on-tap-ngat-quang-3-muc-quen-kho-nho-da-thuoc-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-014", "toeic", "tap", "ngat", "quang", "muc", "quen", "kho", "nho", "thuoc"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-014 - Ôn tập ngắt quãng 3 mức Quên, Khó nhớ, Đã thuộc

- **Mã tính năng**: FEAT-TOEIC-014
- **Trạng thái**: Planned (thiết kế, code chưa có)
- **Nguồn nghiệp vụ**: BR-FND-02, BR-ADP-01

---

## 1. Luồng Đánh Giá Thẻ

```mermaid
sequenceDiagram
  participant W as Web (SrsFlashcardSession / FoundationView)
  participant A as recordReview
  participant L as srsLadder.service
  participant E as errorAdaptive.service
  participant DB as PostgreSQL
  W->>A: POST /user-vocabulary-progress/review { rating }
  A->>DB: BEGIN
  A->>L: nextSchedule(progress, rating, todayVN, config)
  L-->>A: srsStep, nextReviewDate, status, requeueInSession
  A->>DB: upsert user_vocabulary_progress
  alt rating = FORGOT
    A->>E: logUserError (Từ vựng yếu, vocabulary_id)
  end
  A->>DB: user_streak_history
  A->>DB: COMMIT
  A-->>W: progress (+ requeueInSession)
```

## 2. Hàm Thuần `nextSchedule`

Đầu vào: `{ srsStep, lastRating, status }`, `rating`, `today` (ngày theo giờ Việt Nam), `config = { ladderDays: [3, 7, 14], masteredReviewDays: 30 }`.

| Điều kiện | srsStep mới | nextReviewDate | status | requeueInSession |
|---|---|---|---|---|
| `FORGOT` | 0 | today + 1 | `warning` | true |
| `HARD`, lastRating ≠ `HARD` | giữ | today + 1 | `learning` | false |
| `HARD`, lastRating = `HARD` | giữ | today + 3 | `learning` | false |
| `KNOWN`, srsStep < 3 | srsStep + 1 | today + ladderDays[srsStep] | `learning` | false |
| `KNOWN`, srsStep = 3 | 3 | today + masteredReviewDays | `mastered` | false |

`lastRating` mới bằng `rating`. `forgot_count` tăng 1 khi `FORGOT`.

## 3. Kịch Bản Kiểm Thử

| ID | Tầng | Kịch bản | Kỳ vọng |
|---|---|---|---|
| TC-FEAT-TOEIC-014-01 | Unit | Bảng mục 2, từng dòng | Đúng giá trị đầu ra |
| TC-FEAT-TOEIC-014-02 | Unit | KNOWN ×3 từ bậc 0 | Khoảng 3, 7, 14 ngày |
| TC-FEAT-TOEIC-014-03 | API | `rating = FORGOT` | `requeueInSession = true`; 1 lỗi Từ vựng yếu; `forgot_count = 1` |
| TC-FEAT-TOEIC-014-04 | API | FORGOT 2 lần cùng từ | Sổ lỗi gộp thành 1 mục với `occurrence_count = 2` |
| TC-FEAT-TOEIC-014-05 | API | `rating = 5` (kiểu cũ) | 400 |
| TC-FEAT-TOEIC-014-06 | Migration | Bản sao DB dev | Số dòng có `next_review_date` và số dòng `mastered` không đổi |
| TC-FEAT-TOEIC-014-07 | E2E | Phiên ôn 3 thẻ, đánh "Quên" thẻ 1 | Thẻ 1 xuất hiện lại cuối phiên |
| TC-FEAT-TOEIC-014-08 | E2E | Flashcard trong bài Nền tảng | Có 3 nút; đánh giá xong thì `GET /due` ngày mai có từ "Quên" |

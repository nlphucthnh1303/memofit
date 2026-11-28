---
id: features-toeic-feat-toeic-014-on-tap-ngat-quang-3-muc-quen-kho-nho-da-thuoc-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-014", "toeic", "tap", "ngat", "quang", "muc", "quen", "kho", "nho", "thuoc"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-014 - Ôn tập ngắt quãng 3 mức Quên, Khó nhớ, Đã thuộc

## [2026-11-27] Khởi tạo kế hoạch tính năng
- Tạo mã để phủ BR-FND-02 (3 mức tự đánh giá, lịch 3 → 7 → 14 ngày) và nguồn lỗi "Quên" của BR-ADP-01.
- Hiện trạng đã đọc:
  - Code dùng SM-2 bốn mức (`SrsFlashcardSession.tsx:27-30`, `sm2.service.js`).
  - SM-2 được gọi ở 3 nơi.
  - Flashcard Nền tảng không ghi lịch ôn.
  - Đánh giá thấp không vào sổ lỗi.
- Đề xuất lịch theo OQ-02, các cột mới của `user_vocabulary_progress`, cách chuyển dữ liệu, và OQ-23 (bài luyện tập có đổi lịch ôn hay không).
- Trạng thái: Planned. Chưa viết code.

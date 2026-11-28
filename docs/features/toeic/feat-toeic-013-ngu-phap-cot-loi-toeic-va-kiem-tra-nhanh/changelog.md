---
id: features-toeic-feat-toeic-013-ngu-phap-cot-loi-toeic-va-kiem-tra-nhanh-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-013", "toeic", "ngu", "phap", "cot", "loi", "toeic", "kiem", "tra", "nhanh"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-013 - Ngữ pháp cốt lõi TOEIC và bài kiểm tra nhanh 3-5 câu

## [2026-11-27] Khởi tạo kế hoạch tính năng
- Tạo mã để phủ BR-FND-03/04 (chủ điểm có ví dụ đúng/sai, kiểm tra nhanh 3–5 câu) và phần "kho cấu trúc ngữ pháp" của BR-ADM-02.
- Hiện trạng đã đọc: ngữ pháp chỉ là JSON `collections.grammar_notes`, có ví dụ đúng nhưng không có ví dụ sai, không có bài kiểm tra; `questions.grammar_point` là chuỗi tự do.
- Đề xuất bảng `grammar_points`, `user_grammar_progress`, cột `questions.grammar_point_id`, và OQ-22 (ngưỡng đạt).
- Trạng thái: Planned. Chưa viết code.

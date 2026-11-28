---
id: features-toeic-feat-toeic-011-onboarding-he-ky-nang-dashboard-daily-mix-va-ban-do-diem-yeu-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-011", "toeic", "onboarding", "nang", "dashboard", "daily", "mix", "ban", "diem", "yeu"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-011 - Onboarding chọn hệ kỹ năng, Dashboard tiến độ, Daily Mix và bản đồ điểm yếu

## [2026-11-27] Khởi tạo kế hoạch tính năng
- Tạo mã FEAT-TOEIC-011 để phủ mục 2.1 của đặc tả nghiệp vụ (BR-ONB-01..04). Trước đó, phần này chưa có tính năng nào phụ trách.
- Hiện trạng code đã đọc:
  - Onboarding chưa có lựa chọn hệ kỹ năng.
  - Chưa có Dashboard học viên.
  - Daily Mix có 4 thẻ, giống nhau cho mọi học viên và không lọc theo gói (`errorAdaptive.service.js:138-172`).
  - Bài luyện tập không lưu lịch sử làm bài (`toeic.service.js:494-655`).
- Đề xuất bảng `practice_attempts` và cột `user_study_goals.skill_track`.
- Đề xuất OQ-21 (định nghĩa "% hoàn thành").
- Trạng thái: Planned. Chưa viết code.

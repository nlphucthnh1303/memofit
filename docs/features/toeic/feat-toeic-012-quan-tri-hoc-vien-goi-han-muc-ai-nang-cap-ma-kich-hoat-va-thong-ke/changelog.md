---
id: features-toeic-feat-toeic-012-quan-tri-hoc-vien-goi-han-muc-ai-nang-cap-ma-kich-hoat-va-thong-ke-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-012", "toeic", "quan", "tri", "hoc", "vien", "goi", "han", "muc", "nang", "cap", "kich"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-012 - Quản trị học viên, gói và hạn mức AI, duyệt nâng cấp, mã kích hoạt và thống kê vận hành

## [2026-11-27] Khởi tạo kế hoạch tính năng
- Tạo mã để phủ BR-ADM-10..13 cùng phần cấu hình và đếm lượt của BR-PAY-05..08.
- Hiện trạng đã đọc:
  - Có quản lý người dùng và trạng thái `BANNED`, middleware `auth` chặn tài khoản bị khóa ở mỗi request, nhưng màn CRM chưa có nút khóa/mở.
  - Gói không có hạn mức AI.
  - Hạn mức AI là một quỹ chung, PRO không giới hạn, và không có sổ lượt gọi AI.
  - Chưa có mã kích hoạt hay yêu cầu nâng cấp chờ duyệt.
  - Hết hạn chỉ chạy khi gọi tay.
  - Thống kê điều hành thiếu số câu theo Part và lượt AI theo ngày.
- Đề xuất các bảng `plan_ai_quotas`, `ai_usage_events`, `upgrade_requests`, `activation_codes`, `activation_redemptions`; hàm kích hoạt dùng chung; job hết hạn hằng ngày.
- Trạng thái: Planned. Chưa viết code.

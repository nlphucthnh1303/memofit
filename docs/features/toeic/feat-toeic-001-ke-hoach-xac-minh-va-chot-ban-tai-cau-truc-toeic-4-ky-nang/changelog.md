---
id: features-toeic-feat-toeic-001-ke-hoach-xac-minh-va-chot-ban-tai-cau-truc-toeic-4-ky-nang-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-001", "toeic", "hoach", "xac", "minh", "chot", "ban", "tai", "cau", "truc", "toeic", "nang"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-001 - Kế hoạch Xác minh và Chốt bản Tái cấu trúc TOEIC 4 Kỹ năng

## [2026-11-27] Khởi tạo kế hoạch xác minh (Planned)
- Cấp mã FEAT-TOEIC-001 làm kế hoạch tổng cho bản tái cấu trúc TOEIC 4 kỹ năng, kèm 9 tính năng con FEAT-TOEIC-002..010 ở trạng thái `Unverified`.
- Ghi nhận bằng chứng tĩnh: `prisma validate` hợp lệ, API load được, `tsc` web và admin không lỗi. Chưa chạy migration, chưa có test API, web chưa có cấu hình ESLint.
- Xóa 25 tài liệu tính năng cũ đã bị thay thế hoặc có code đã bị gỡ: FEAT-LEARNING-001..007, FEAT-UIWEB-007..014, FEAT-UIWEB-018, FEAT-UIWEB-019, FEAT-MEDIA-003, FEAT-AI-005, FEAT-WRITING-001, FEAT-UI-001..005.
- Mở 4 quyết định cần chốt (Q1–Q4): hướng thiết kế, phạm vi MVP so với bản audit 2026-11-21, số phận video web, admin legacy curriculum.

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Chủ dự án ban hành đặc tả nghiệp vụ chuẩn; lưu tại `docs/architecture/memofit-business-spec.md` (mã BR-*, 20 điểm chờ chốt OQ).
- Viết kiến trúc đích `docs/architecture/toeic-target-architecture.md`.
- Tạo FEAT-TOEIC-011..014 cho phần đặc tả chưa có tính năng phụ trách.
- Thêm Q5 (các OQ của đặc tả), Giai đoạn 4b (đưa code về đúng đặc tả), sửa tiêu chí hạn mức AI cho khớp BR-PAY-05..07, ghi kết quả `migrate status` lần 2.

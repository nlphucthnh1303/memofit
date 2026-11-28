---
id: features-toeic-feat-toeic-004-nen-tang-toeic-unit-lesson-tu-vung-va-ngu-phap-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-004", "toeic", "nen", "tang", "toeic", "unit", "lesson", "vung", "ngu", "phap"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-004 - Nền tảng TOEIC: Unit → Lesson → Từ vựng & Ngữ pháp

## [2026-11-27] Tài liệu hóa phần code đã viết (Unverified)
- Ghi nhận code hiện có (chưa commit):
  - DB: migration `20261126145631` (bảng `foundation_units`, `foundation_lessons`, cột `vocabularies.lesson_id`, `vocabularies.image_url`) và phần `collections` của migration `20261126140834` (`skill_category`, `cefr_level`, `access_tier`, `grammar_notes`); seed 5 Unit / 13 Lesson / 64 từ kèm 82 ảnh SVG placeholder.
  - API: 9 route `/toeic/foundation*` (khóa PRO bằng che dữ liệu ở danh sách và `403 PRO_REQUIRED` ở chi tiết Lesson; xóa Unit/Lesson là xóa mềm, không lan xuống con); `/vocabularies` nhận `lesson_id`, `image_url`.
  - Web: `FoundationView.tsx` (Unit → Lesson → danh sách từ hoặc lật thẻ cục bộ, Ngữ pháp, Vận dụng, nút chuyển từ khóa sang Writing) + `toeicService.getFoundation` / `getFoundationLesson`.
  - Admin: TOEIC Studio tab `FOUNDATION` (CRUD Unit, Lesson, từ vựng, công thức ngữ pháp) và ô `image_url` ở Kho từ vựng.
- Thay thế tài liệu cũ đã xóa: FEAT-LEARNING-002, FEAT-LEARNING-003, FEAT-UIWEB-009
- Rủi ro mở: 22 mục, xem plan.md mục 4.

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Đối chiếu 10 BR với `docs/architecture/memofit-business-spec.md`: Đáp ứng 0 · Một phần 7 (BR-FND-01, BR-FND-03, BR-FND-04, BR-FND-05, BR-ADM-01, BR-ADM-02, BR-PAY-02) · Chưa có 2 (BR-FND-02, BR-ADP-01) · Mâu thuẫn 1 (BR-PAY-01: lộ nội dung PRO qua `/vocabularies` và `GET /collections/:id`).
- BR-FND-02 chuyển FEAT-TOEIC-014; BR-FND-03, BR-FND-04 chuyển FEAT-TOEIC-013; 004 chỉ ghi hiện trạng.
- Thêm khối đối chiếu đầu plan.md, mục 5 "Đối Chiếu Đặc Tả Nghiệp Vụ" (9 việc theo ưu tiên), 2 rủi ro mới (tổng 24), 6 ghi chú lệch đặc tả và 8 kịch bản kiểm thử TC-FEAT-TOEIC-004-13..20 trong technical-spec.md.
- Điểm chờ chốt: OQ-02, OQ-05, OQ-14; đề xuất thêm 3 câu hỏi mới (ánh xạ "Chủ đề", định nghĩa "đã học xong", bắt buộc ví dụ công sở).

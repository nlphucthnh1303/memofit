---
id: features-toeic-feat-toeic-010-template-bank-3-lop-va-sinh-de-dong-dang-toeic-studio-admin-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-010", "toeic", "template", "bank", "lop", "sinh", "dong", "dang", "toeic", "studio", "admin"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-010 - Template Bank 3 lớp và sinh đề đồng dạng (TOEIC Studio Admin)

## [2026-11-27] Tài liệu hóa phần code đã viết (Unverified)
- Ghi nhận code hiện có (chưa commit):
  - DB: enum `question_mode` thêm 14 giá trị; bảng `questions` thêm `is_reference`, `template_id` (FK tự tham chiếu), `access_tier`, `skill`, `toeic_part`, `metadata`, `transcript`, … (migration `20261126140834`); seed 11 câu mẫu chuẩn và 1 bản nháp AI chưa duyệt.
  - API: `GET /toeic/templates` và `POST /toeic/templates/:id/generate-isomorphic` (chỉ `STAFF_CONTENT`); Gemini sinh bản nháp `is_ai_generated=true`, `is_approved=false`, gắn `template_id`; Gemini lỗi trả `503 AI_UNAVAILABLE`, không có dữ liệu giả thay thế; `/questions` nhận và lọc các trường TOEIC.
  - Admin: TOEIC Studio 4 tab (tab `TEMPLATES` tạo Template chuẩn Lớp 1), AI Question Generator chế độ sinh đồng dạng (lưu nháp qua `POST /questions`), Ngân hàng câu hỏi có tab "Template Chuẩn", bộ lọc skill/gói/CEFR và nút duyệt; route `/dashboard/toeic-studio`, mục sidebar mới và 2 mục "(Legacy)".
  - Học viên chỉ nhận câu `is_approved=true` qua `/toeic/practice` và submit; bản nháp hiện chưa sao chép `metadata`/`transcript`/ảnh/audio của câu mẫu.
- Thay thế tài liệu cũ đã xóa: Không
- Rủi ro mở: 17 mục, xem plan.md mục 4.

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Đối chiếu 9 BR với `docs/architecture/memofit-business-spec.md`: Đáp ứng 0 · Một phần 8 (BR-ADM-03, BR-ADM-04, BR-ADM-05, BR-ADM-06, BR-ADM-07, BR-ADM-08, BR-ADM-09, BR-PAY-01) · Chưa có 0 · Mâu thuẫn 1 (BR-LIM-02: chế độ "Sinh theo Bộ từ vựng" sinh câu không có đề gốc làm khuôn).
- Điểm lệch chính: thiếu nhãn Độ khó theo dải điểm và Dạng bẫy; chỉ chọn 1 câu gốc; không duyệt cạnh đề gốc; không có Từ chối kèm lý do; `questions.is_approved` mặc định `true`.
- Thêm khối đối chiếu đầu plan.md, mục 5 "Đối Chiếu Đặc Tả Nghiệp Vụ" (9 việc theo ưu tiên), 4 rủi ro mới (tổng 21), 6 ghi chú lệch đặc tả và 7 kịch bản kiểm thử TC-FEAT-TOEIC-010-13..19 trong technical-spec.md.
- Điểm chờ chốt: OQ-05, OQ-18; đề xuất thêm 5 câu hỏi mới (đơn vị sinh cho Part 3/4/6/7, độ khó khi sinh đồng dạng, danh mục dạng bẫy, ngữ nghĩa Từ chối, cách dùng nhiều câu gốc).

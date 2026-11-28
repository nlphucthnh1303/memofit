---
id: features-toeic-feat-toeic-008-writing-toeic-part-1-3-va-cham-rubric-ai-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-008", "toeic", "writing", "toeic", "part", "cham", "rubric"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-008 - Writing TOEIC Part 1–3 và chấm Rubric AI

## [2026-11-27] Tài liệu hóa phần code đã viết (Unverified)
- Ghi nhận code hiện có (chưa commit):
  - API: bảng `writing_submissions` và 11 cột mới của `writing_prompts` (migration `20261125150017`, `20261126140834`); 10 endpoint `/api/v1/writing-prompts` và `/api/v1/writing-submissions`; lưu nháp không tốn lượt, chấm trực tiếp trừ 1 AI credit trước khi gọi `aiService.evaluateParagraph` (rubric chung 4 điểm 0–100), riêng `POST /:id/evaluate` không trừ credit và không kiểm gói PRO.
  - Chủ sở hữu bài viết được kiểm ở xem chi tiết, chấm lại, xóa (trả 404 cho bài người khác); xóa bài là xóa mềm; "diff từng câu" là danh sách `corrections` do AI tự sinh.
  - Web: `WritingView.tsx` viết lại hoàn toàn (thay bài sắp xếp câu cứng) cùng `WritingEditorPane`, `WritingFeedbackPane`, `WritingHistoryList`, `writingService.ts`; lối vào từ Foundation và Sổ tay qua `openWritingStudio`. Admin: tab `WRITING` trong TOEIC Studio.
  - Đã kiểm khi viết tài liệu: `tsc --noEmit` web và admin 0 lỗi; Zod 4 `.partial()` điền default khi PUT đề (xác nhận bằng `safeParse`).
- Thay thế tài liệu cũ đã xóa: FEAT-WRITING-001
- Rủi ro mở: 22 mục, xem plan.md mục 4.

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Nguồn: `docs/architecture/memofit-business-spec.md` (BR-*, Phụ lục A2, Phụ lục B). Trạng thái vẫn `Unverified`; không sửa code.
- Kết quả 12 BR: **Đáp ứng 0** · **Một phần 11** (BR-WRT-01, BR-WRT-02, BR-WRT-03, BR-WRT-04, BR-WRT-05, BR-GRD-02, BR-PAY-04, BR-ADP-01, BR-FND-05, BR-ADM-05, BR-LIM-03) · **Chưa có 0** · **Mâu thuẫn 1** (BR-PAY-05).
- plan.md: thêm khối tóm tắt đối chiếu đầu tài liệu, mục 5 "Đối Chiếu Đặc Tả Nghiệp Vụ" (bảng BR, 11 việc cần làm theo ưu tiên, 4 điểm chờ chốt mới OQ-WRT-A..D); mục "Ràng Buộc Kỹ Thuật" đổi thành mục 6; thêm rủi ro #23–#28 (tổng 28 mục).
- Sửa nội dung: bỏ thang điểm ETS từng câu (0–3/0–4/0–5, quy đổi 0–200) khỏi rủi ro #8 (plan) và mục 4.4 (technical-spec) vì đặc tả Phụ lục A xác nhận thang này chưa được xác minh, không dùng làm căn cứ.
- technical-spec.md: thêm 8 khối ghi chú `⚠️ Lệch đặc tả` (mục 4.1, 4.2, 4.4, 4.6, 5.1, 5.2, 5.5, mục 6) và 11 kịch bản TC-FEAT-TOEIC-008-13..23 "theo đặc tả, code chưa đáp ứng".

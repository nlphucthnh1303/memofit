---
id: features-toeic-feat-toeic-007-speaking-toeic-part-1-5-va-ai-cham-transcript-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-007", "toeic", "speaking", "toeic", "part", "cham", "transcript"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-007 - Speaking TOEIC Part 1–5 và AI chấm transcript

## [2026-11-27] Tài liệu hóa phần code đã viết (Unverified)
- Ghi nhận code hiện có (chưa commit):
  - API: bảng `speaking_prompts`, `speaking_submissions` (migration `20261126140834`), 7 endpoint `/api/v1/toeic/speaking-prompts` và `/speaking-submissions`, hàm `submitSpeakingAttempt` trừ 1 AI credit trước khi gọi `aiService.evaluateSpeaking` (Gemini chấm 5 điểm 0–100 chỉ từ văn bản transcript), ghi lỗi `PRONUNCIATION` vào `user_error_logs`.
  - Web: `SpeakingView.tsx` + hook `useSpeech.ts` (Web Speech STT `en-US`, gõ tay khi trình duyệt không hỗ trợ như Firefox), bộ đếm thời lượng nói đếm lên (chưa có đếm ngược chuẩn bị/nói), lịch sử 25 bài gần nhất.
  - Admin: tab `SPEAKING` trong TOEIC Studio (tạo/sửa đề cho STAFF_CONTENT, xóa mềm chỉ ADMIN/SUPER_ADMIN), mặc định `access_tier = PRO`.
  - Đã kiểm khi viết tài liệu: `tsc --noEmit` web và admin 0 lỗi; Zod 4 `.partial()` điền default khi PUT (xác nhận bằng `safeParse`).
- Thay thế tài liệu cũ đã xóa: Không
- Rủi ro mở: 21 mục, xem plan.md mục 4.

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Nguồn: `docs/architecture/memofit-business-spec.md` (BR-*, Phụ lục A1, Phụ lục B). Trạng thái vẫn `Unverified`; không sửa code.
- Kết quả 16 BR: **Đáp ứng 1** (BR-SPK-07) · **Một phần 8** (BR-SPK-01, BR-SPK-02, BR-SPK-04, BR-SPK-09, BR-PAY-04, BR-ADP-01, BR-ADM-05, BR-LIM-03) · **Chưa có 3** (BR-SPK-03, BR-SPK-06, BR-SPK-08) · **Mâu thuẫn 4** (BR-SPK-05, BR-LIM-01, BR-GRD-02, BR-PAY-05).
- plan.md: thêm khối tóm tắt đối chiếu đầu tài liệu, mục 5 "Đối Chiếu Đặc Tả Nghiệp Vụ" (bảng BR, 12 việc cần làm theo ưu tiên, 4 điểm chờ chốt mới OQ-SPK-A..D); mục "Ràng Buộc Kỹ Thuật" đổi thành mục 6; thêm rủi ro #22–#27 (tổng 27 mục).
- technical-spec.md: thêm 9 ghi chú `⚠️ Lệch đặc tả` (mục 4.1, 4.2, 4.4, 4.5, 4.6, 5.1, 5.3, mục 6) và 14 kịch bản TC-FEAT-TOEIC-007-13..26 "theo đặc tả, code chưa đáp ứng".
- Fact từ Phụ lục A đã giải quyết rủi ro #19: ETS hiện hành không còn dạng "Propose a solution"; Part 5 là Express an opinion (45 giây chuẩn bị, 60 giây nói).

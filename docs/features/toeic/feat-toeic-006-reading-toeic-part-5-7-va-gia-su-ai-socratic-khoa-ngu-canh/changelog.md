---
id: features-toeic-feat-toeic-006-reading-toeic-part-5-7-va-gia-su-ai-socratic-khoa-ngu-canh-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-006", "toeic", "reading", "toeic", "part", "gia", "socratic", "khoa", "ngu", "canh"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-006 - Reading TOEIC Part 5–7 và gia sư AI Socratic khóa ngữ cảnh

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Đối chiếu 14 quy tắc với `docs/architecture/memofit-business-spec.md`: Đáp ứng 1 (BR-GRD-01), Một phần 8 (BR-RDG-01, BR-RDG-02, BR-RDG-03, BR-TUT-01, BR-TUT-03, BR-TUT-04, BR-ADP-01, BR-LIM-03), Chưa có 3 (BR-RDG-04, BR-RDG-05, BR-RDG-06), Mâu thuẫn 2 (BR-TUT-02, BR-PAY-06).
- plan.md: thêm khối đối chiếu đầu tài liệu, mục 5 "Đối Chiếu Đặc Tả Nghiệp Vụ" (bảng BR, 10 việc theo ưu tiên, điểm chờ chốt), 3 rủi ro mới #14–#16; "Ràng Buộc Kỹ Thuật" chuyển thành mục 6.
- technical-spec.md: 10 ghi chú lệch đặc tả, 12 kịch bản TC-13..TC-24 theo đặc tả.
- Điểm chờ chốt: OQ-16, OQ-06; đề xuất bổ sung về nguồn dữ liệu dẫn chứng/phương án nhiễu, điểm mở trợ lý khi chưa nộp, nguồn tra nghĩa từ.

## [2026-11-27] Tài liệu hóa phần code đã viết (Unverified)
- Ghi nhận code hiện có (chưa commit):
  - Reading dùng chung `GET /api/v1/toeic/practice` (skill `READING`, PART_5..PART_7) và `POST /api/v1/toeic/practice/:id/submit` (MCQ, `SENTENCE_INSERTION`, `PARAPHRASE` chấm ở nhánh mặc định); seed 2 passage (Part 6, Part 7) và 5 câu Reading, trong đó PART_7 là PRO và 1 câu chưa duyệt.
  - `POST /api/v1/ai/analyze-error` mở rộng: `analyzeErrorSchema` thêm `passageContent`, `mode` (`SOCRATIC`/`EXPLAIN`), `hintLevel`, `questionId`; controller lấy passage theo `questionId` khi client không gửi, ghi `user_error_logs` theo `error_pattern` của AI; `analyzeGrammarError` có 2 prompt, trả `evidence_clue`, `revealAnswer`; AI lỗi → 503 `AI_UNAVAILABLE`, không có fallback giả; không trừ AI credit, không kiểm tra tier; "khóa ngữ cảnh" chỉ ở mức prompt.
  - Web `ReadingView.tsx` (passage 2 cột, nút gia sư khi sai), `AiTutorDrawer.tsx` (ẩn/hiện đáp án theo `revealAnswer`, nút xem giải thích đầy đủ), `learningService.analyzeError` nhận payload mới; `startStageSession`/`completeStageSession` không còn nơi gọi.
  - `tsc --noEmit` của `memofit-web` 0 lỗi; chưa chạy API, Gemini, DB, E2E.
- Thay thế tài liệu cũ đã xóa: FEAT-AI-005, FEAT-UIWEB-013, FEAT-LEARNING-004, FEAT-UIWEB-010
- Rủi ro mở: 13 mục, xem plan.md mục 4.

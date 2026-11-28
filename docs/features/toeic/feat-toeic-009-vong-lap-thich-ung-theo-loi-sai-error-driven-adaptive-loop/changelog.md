---
id: features-toeic-feat-toeic-009-vong-lap-thich-ung-theo-loi-sai-error-driven-adaptive-loop-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-009", "toeic", "vong", "lap", "thich", "ung", "theo", "loi", "sai", "error", "driven", "adaptive"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-009 - Vòng lặp thích ứng theo lỗi sai (Error-Driven Adaptive Loop)

## [2026-11-27] Tài liệu hóa phần code đã viết (Unverified)
- Ghi nhận code hiện có (chưa commit):
  - API: bảng `user_error_logs` (migration `20261126140834_add_toeic_4skills_and_adaptive`) và `errorAdaptive.service.js` (`logUserError`, `getAdaptiveOverview`, `getAdaptiveDrillQuestions`, `resolveErrorLog`) với 4 endpoint `/api/v1/toeic/adaptive/*`.
  - Ghi lỗi từ 4 nguồn: nộp bài luyện sai, chấm Speaking, chấm Writing (mode EVALUATE), gia sư AI `POST /ai/analyze-error`; gộp lỗi theo `(user_id, skill, error_pattern, resolved = false)`.
  - `POST /adaptive/generate-drill` trừ 1 AI credit (FREE) trước khi gọi Gemini `generateAdaptivePractice`; câu sinh ra chỉ trả về, không lưu, không có API chấm kết quả.
  - Web: `AdaptiveView.tsx` (Daily Mix, nhật ký lỗi, từ yếu SM-2, drill chấm tại client) + `toeicService` + tab `adaptive` trong điều hướng.
- Thay thế tài liệu cũ đã xóa: Không
- Rủi ro mở: 16 mục, xem plan.md mục 4.

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Đối chiếu 10 BR được giao với `docs/architecture/memofit-business-spec.md`: Đáp ứng 0 · Một phần 4 (BR-ADP-01, BR-ADP-02, BR-LIM-02, BR-LIM-03) · Chưa có 3 (BR-ONB-02, BR-ONB-04, BR-FND-02) · Mâu thuẫn 3 (BR-ADP-03, BR-ONB-03, BR-PAY-07).
- plan.md: thêm khối "Đối chiếu đặc tả nghiệp vụ" ở đầu tài liệu; thêm mục 5 "Đối Chiếu Đặc Tả Nghiệp Vụ" (bảng 10 BR, 12 việc cần làm theo ưu tiên, điểm chờ chốt); bổ sung rủi ro #17–#20 (tổng 20 mục); mục "Ràng Buộc Kỹ Thuật" chuyển thành mục 6.
- technical-spec.md: thêm ghi chú "⚠️ Lệch đặc tả" dưới các đoạn mô tả hiện trạng trái đặc tả; thêm 10 kịch bản TC-FEAT-TOEIC-009-13 → 22 (theo đặc tả, code chưa đáp ứng).
- Điểm chờ chốt: OQ-03, OQ-04, OQ-09 (liên quan OQ-01, OQ-02, OQ-06) và 6 đề xuất mới N1–N6 tại plan.md mục 5.3.

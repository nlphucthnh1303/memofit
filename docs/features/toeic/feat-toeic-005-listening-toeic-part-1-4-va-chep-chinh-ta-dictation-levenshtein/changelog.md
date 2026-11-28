---
id: features-toeic-feat-toeic-005-listening-toeic-part-1-4-va-chep-chinh-ta-dictation-levenshtein-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-005", "toeic", "listening", "toeic", "part", "chep", "chinh", "dictation", "levenshtein"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-005 - Listening TOEIC Part 1–4 và chép chính tả Dictation (Levenshtein)

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Đối chiếu 11 quy tắc với `docs/architecture/memofit-business-spec.md`: Đáp ứng 2 (BR-GRD-01, BR-LIM-03), Một phần 5 (BR-LIS-02, BR-LIS-05, BR-PAY-03, BR-ADP-01, BR-ADM-05), Chưa có 1 (BR-LIS-03), Mâu thuẫn 3 (BR-LIS-01, BR-LIS-04, BR-LIS-06).
- plan.md: thêm khối đối chiếu đầu tài liệu, mục 5 "Đối Chiếu Đặc Tả Nghiệp Vụ" (bảng BR, 10 việc theo ưu tiên, điểm chờ chốt), 3 rủi ro mới #14–#16; "Ràng Buộc Kỹ Thuật" chuyển thành mục 6.
- technical-spec.md: 9 ghi chú lệch đặc tả, 10 kịch bản TC-13..TC-22 theo đặc tả.
- Điểm chờ chốt: OQ-07; đề xuất bổ sung về ngưỡng đạt Dictation, nguồn âm thanh Listening, vị trí Dictation trong Part 3/4.

## [2026-11-27] Tài liệu hóa phần code đã viết (Unverified)
- Ghi nhận code hiện có (chưa commit):
  - API `GET /api/v1/toeic/practice` và `POST /api/v1/toeic/practice/:id/submit` (`toeic.route.js`, `toeic.controller.js`, `toeic.service.js`, `toeic.validators.js`), chấm `LISTEN_SELECT` (nhánh mặc định), `DICTATION` (Levenshtein mức từ, đạt khi ≥ 85%) và `GAP_FILL_AUDIO`; khóa PRO bằng `sanitizeQuestionForLearner` và `assertTierAccess`; câu sai ghi `user_error_logs`.
  - Schema/migration `20261126140834_add_toeic_4skills_and_adaptive` thêm enum và các cột `audio_url`, `image_url`, `transcript`, `metadata`, `skill`, `toeic_part`, `access_tier` cho `questions`; seed 4 câu Listening PART_1..PART_4 (không có `audio_url`).
  - Web `ListeningView.tsx` + `toeicService.ts` + `useSpeech.ts`: lọc Part, phát file audio hoặc TTS trình duyệt đọc `transcript`, hiển thị diff Dictation tô màu.
  - Đã chạy thử bản trích nguyên văn của `computeDictationDiff`: thuật toán Levenshtein mức từ đúng; `tsc --noEmit` của `memofit-web` 0 lỗi. Chưa chạy API, DB, E2E.
- Thay thế tài liệu cũ đã xóa: Không
- Rủi ro mở: 13 mục, xem plan.md mục 4.

---
id: features-uiadm-feat-uiadm-017-trinh-dung-de-thi-va-chon-cau-hoi-exam-builder-stepper-view-changelog
layer: 3-leaf
keywords: ["FEAT-UIADM-017", "TASK-UIADM-17", "memofit-admin", "questions", "system_configurations", "/api/v1/admin/exams", "/api/v1/admin/exams/:id/questions..", "/api/v1/exams", "/api/v1/dashboard/admin-summary", "trinh", "dung", "thi", "chon", "cau", "hoi", "exam", "builder", "stepper", "view"]
related_code: ["memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts", "memofit-admin/src/app/components/exams/exam-detail/exam-detail.html"]
ai_links: []
---

# Changelog: [FEAT-UIADM-017] - Trinh Dung De Thi va Chon Cau Hoi Exam Builder Stepper View

## [2026-11-09] Khởi Tạo Kế Hoạch Màn Hình Giao Diện (Planned) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
- Cấp phát mã định danh duy nhất: `FEAT-UIADM-017` (Task ID: `TASK-UIADM-17`).
- Phân rã kiến trúc UI theo chuẩn `design-taste-frontend` và Strict UI Guardrails.
- Xác định đầy đủ:
  - Component hierarchy & File Matrix cụ thể.
  - No Unsolicited helperText & Clean Form Labels.
  - Header Action Placement & Filter Bar Standardization.
  - Bộ kịch bản kiểm thử chống gian lận trong `test-spec.md`.
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa: `plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`.


## [2026-11-15] - Triển khai một phần Sprint 6 (đính chính 2026-11-27) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
- Đính chính 2026-11-27: câu "hoàn thiện module" trước đây là câu chung cho cả Sprint 6. Code hiện có `memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts` (chọn câu đã duyệt, gỡ câu, đổi thứ tự); chưa có wizard 3 bước và bước Xuất bản. Ngoài phạm vi đặc tả (OQ-19).
- Tuân thủ Zero-Comment Policy, Strict UI Guardrails và chuẩn Art Direction design-taste-frontend.

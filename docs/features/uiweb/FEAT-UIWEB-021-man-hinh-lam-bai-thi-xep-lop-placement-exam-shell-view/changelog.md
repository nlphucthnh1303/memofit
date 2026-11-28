---
id: features-uiweb-feat-uiweb-021-man-hinh-lam-bai-thi-xep-lop-placement-exam-shell-view-changelog
layer: 3-leaf
keywords: ["FEAT-UIWEB-021", "TASK-UIWEB-21", "memofit-web", "questions", "system_configurations", "/api/v1/exams/:id/submit", "man", "hinh", "lam", "bai", "thi", "xep", "lop", "placement", "exam", "shell", "view"]
related_code: ["memofit-web/src/features/exam/ExamRunnerView.tsx", "memofit-web/src/services/examService.ts"]
ai_links: []
---

# Changelog: [FEAT-UIWEB-021] - Man hinh Lam Bai Thi Xep Lop Placement Exam Shell View

## [2026-11-09] Khởi Tạo Kế Hoạch Màn Hình Giao Diện (Planned) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
- Cấp phát mã định danh duy nhất: `FEAT-UIWEB-021` (Task ID: `TASK-UIWEB-21`).
- Phân rã kiến trúc UI theo chuẩn `design-taste-frontend` và Strict UI Guardrails.
- Xác định đầy đủ:
  - Component hierarchy & File Matrix cụ thể.
  - No Unsolicited helperText & Clean Form Labels.
  - Header Action Placement & Filter Bar Standardization.
  - Bộ kịch bản kiểm thử chống gian lận trong `test-spec.md`.
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa: `plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`.


## [2026-11-15] - Hoàn thành triển khai Sprint 6 · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
- Hoàn thiện module FEAT-UIWEB-021: Triển khai hệ thống đề thi đánh giá xếp lớp CEFR, chấm điểm tự động, quản lý video bài giảng tương tác với phụ đề song ngữ và trình soạn đề thi. Rà soát 2026-11-27: phần video bài giảng không đúng hiện trạng web, `features/video/VideoView.tsx` không được render.
- Tuân thủ Zero-Comment Policy, Strict UI Guardrails và chuẩn Art Direction design-taste-frontend.

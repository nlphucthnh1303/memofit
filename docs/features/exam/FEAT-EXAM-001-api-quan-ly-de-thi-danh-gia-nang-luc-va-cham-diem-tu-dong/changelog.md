---
id: features-exam-feat-exam-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong-changelog
layer: 3-leaf
keywords: ["FEAT-EXAM-001", "TASK-P4-10", "memofit-api", "exam_questions", "exams", "system_configurations", "/api/v1/exams/placement", "/api/v1/exams/:id/submit.", "/api/v1/exams/start", "/api/v1/exams/submit", "api", "quan", "thi", "danh", "gia", "nang", "luc", "cham", "diem", "dong"]
related_code: ["memofit-api/src/controllers/exams.controller.js", "memofit-api/src/routes/exams.route.js", "memofit-api/src/controllers/exam_questions.controller.js", "memofit-api/src/routes/exam_questions.route.js"]
ai_links: []
---

# Changelog: [FEAT-EXAM-001] - API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong

## [2026-11-09] Khởi Tạo Kế Hoạch Tính Năng (Planned) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
- Cấp phát mã định danh duy nhất: `FEAT-EXAM-001` (Task ID: `TASK-P4-10`).
- Phân rã 5 tầng kiến trúc kỹ thuật và đánh giá Token Economy (🟡 MEDIUM).
- Xác định Design Pattern chuẩn hóa:
  - Backend: `Strategy Pattern (Exam Scoring Strategy), Session Manager Pattern`
  - Frontend: `N/A (Backend Exam Service)`
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa: `plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`.


## [2026-11-15] - Hoàn thành triển khai Sprint 6 · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
- Ghi chú rà soát 2026-11-27: mục này chưa được kiểm chứng. Hiện trạng code: có API đề thi và chấm tự động (`memofit-api/src/controllers/exams.controller.js`), không có kiểm thời gian, chặn nộp lại hay endpoint `/exams/placement`; phần video bài giảng nêu dưới đây thuộc FEAT-MEDIA-001. Tính năng ngoài phạm vi đặc tả (OQ-19).
- Hoàn thiện module FEAT-EXAM-001: Triển khai hệ thống đề thi đánh giá xếp lớp CEFR, chấm điểm tự động, quản lý video bài giảng tương tác với phụ đề song ngữ và trình soạn đề thi.
- Tuân thủ Zero-Comment Policy, Strict UI Guardrails và chuẩn Art Direction design-taste-frontend.

---
id: features-curriculum-feat-curriculum-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr-changelog
layer: 3-leaf
keywords: ["FEAT-CURRICULUM-001", "TASK-P2-01", "memofit-api", "learning_paths", "path_stages", "path_topics", "reading_passages", "system_configurations", "/api/v1/admin/paths", "/api/v1/admin/stages.", "/api/v1/curriculum/paths", "api", "crud", "trinh", "hoc", "chang", "cefr"]
related_code: ["memofit-api/src/services/curriculum.service.js", "memofit-api/src/controllers/curriculum.controller.js", "memofit-api/src/routes/curriculum.route.js"]
ai_links: []
---

# Changelog: [FEAT-CURRICULUM-001] - API CRUD Lo trinh Hoc va Chang hoc CEFR

## [2026-11-09] Khởi Tạo Kế Hoạch Tính Năng (Planned) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- Cấp phát mã định danh duy nhất: `FEAT-CURRICULUM-001` (Task ID: `TASK-P2-01`).
- Phân rã 5 tầng kiến trúc kỹ thuật và đánh giá Token Economy (🟡 MEDIUM).
- Xác định Design Pattern chuẩn hóa:
  - Backend: `Repository-Service Pattern, Unit of Work, Nested Transaction`
  - Frontend: `N/A (Backend API)`
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa: `plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`.


## [2026-11-15] - Ghi nhận triển khai (chưa kiểm chứng) Sprint 2 · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- Rà soát 2026-11-27: web học viên không còn dùng lộ trình và ải học (`RoadmapView.tsx`, `LessonModal.tsx` đã xóa); API còn, thành code chết phía web; chưa có bằng chứng chạy thật (`memofit-api` không có test, `package.json:7`).
- Tuân thủ Zero-Comment Policy, Strict UI Guardrails và chuẩn Art Direction design-taste-frontend.

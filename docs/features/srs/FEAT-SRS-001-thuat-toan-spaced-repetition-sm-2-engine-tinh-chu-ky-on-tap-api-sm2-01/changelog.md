---
id: features-srs-feat-srs-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01-changelog
layer: 3-leaf
keywords: ["FEAT-SRS-001", "TASK-P4-01", "memofit-api", "system_configurations", "user_vocabulary_progress", "/api/v1/client/srs/due-words", "/api/v1/client/srs/review.", "/api/v1/srs/due-words", "/api/v1/srs/review", "thuat", "toan", "spaced", "repetition", "engine", "tinh", "chu", "tap", "api", "sm2"]
related_code: ["memofit-api/src/services/sm2.service.js", "memofit-api/src/controllers/user_vocabulary_progress.controller.js", "memofit-api/src/validators/admin.validators.js", "memofit-api/src/routes/user_vocabulary_progress.route.js"]
ai_links: []
---

# Changelog: [FEAT-SRS-001] - Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01

## [2026-11-09] Khởi Tạo Kế Hoạch Tính Năng (Planned) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
- Cấp phát mã định danh duy nhất: `FEAT-SRS-001` (Task ID: `TASK-P4-01`).
- Phân rã 5 tầng kiến trúc kỹ thuật và đánh giá Token Economy (🔴 HIGH).
- Xác định Design Pattern chuẩn hóa:
  - Backend: `Strategy Pattern (SRS Algorithm Strategy), Pure Domain Service Pattern`
  - Frontend: `N/A (Backend Core Engine)`
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa: `plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`.


## [2026-11-15] - Ghi nhận triển khai (chưa kiểm chứng) Sprint 5 · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
- Code có: SM-2 (`sm2.service.js`), tab "Ôn tập SM-2" (`SrsReviewView.tsx`) với 4 nút đánh giá. Rà soát 2026-11-27: chưa có bằng chứng chạy thật; thuật toán lệch BR-FND-02 (OQ-02, thay thế dự kiến FEAT-TOEIC-014).
- Tuân thủ Zero-Comment Policy, Strict UI Guardrails và chuẩn Art Direction design-taste-frontend.

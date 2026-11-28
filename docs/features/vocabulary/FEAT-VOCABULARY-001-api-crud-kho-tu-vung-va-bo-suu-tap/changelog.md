---
id: features-vocabulary-feat-vocabulary-001-api-crud-kho-tu-vung-va-bo-suu-tap-changelog
layer: 3-leaf
keywords: ["FEAT-VOCABULARY-001", "TASK-P2-04", "memofit-api", "collections", "system_configurations", "vocabularies", "/api/v1/vocabularies", "/api/v1/collections.", "api", "crud", "kho", "vung", "suu", "tap"]
related_code: ["memofit-api/src/controllers/vocabularies.controller.js", "memofit-api/src/controllers/collections.controller.js", "memofit-api/src/routes/vocabularies.route.js"]
ai_links: []
---

# Changelog: [FEAT-VOCABULARY-001] - API CRUD Kho Tu Vung va Bo Suu Tap

## [2026-11-09] Khởi Tạo Kế Hoạch Tính Năng (Planned) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
- Cấp phát mã định danh duy nhất: `FEAT-VOCABULARY-001` (Task ID: `TASK-P2-04`).
- Phân rã 5 tầng kiến trúc kỹ thuật và đánh giá Token Economy (🟡 MEDIUM).
- Xác định Design Pattern chuẩn hóa:
  - Backend: `Repository-Service Pattern, Specification Pattern (Filters & Search)`
  - Frontend: `N/A (Backend API)`
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa: `plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`.


## [2026-11-15] - Ghi nhận triển khai (chưa kiểm chứng) Sprint 2 · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
- Rà soát 2026-11-27: API có (`vocabularies.route.js`, `collections.route.js`) nhưng chưa có bằng chứng chạy thật (`memofit-api` không có test, `package.json:7`); khẳng định "kiểm thử đồng bộ giữa API, Web Client và Admin CMS" không có bằng chứng.
- Tuân thủ Zero-Comment Policy, Strict UI Guardrails và chuẩn Art Direction design-taste-frontend.

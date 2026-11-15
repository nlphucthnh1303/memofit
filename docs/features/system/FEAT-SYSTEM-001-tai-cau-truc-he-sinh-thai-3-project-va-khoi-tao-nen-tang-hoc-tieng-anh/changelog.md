---
id: features-system-feat-system-001-tai-cau-truc-he-sinh-thai-3-project-va-khoi-tao-nen-tang-hoc-tieng-anh-changelog
layer: 3-leaf
keywords: ["FEAT-SYSTEM-001", "Workspace Root", "interactive_videos", "learning_paths", "path_stages", "questions", "subscription_orders", "system_configurations", "/api/v1/health", "sinh", "projects", "anh", "duolingo", "style"]
related_code: ["memofit-api/prisma/schema.prisma", "memofit-api/src/middleware/role.middleware.js", "memofit-api/src/routes/index.js", "memofit-api/src/services/payos.service.js", "memofit-admin/src/app/app.routes.ts", "memofit-web/package.json", "memofit-web/src/App.tsx", "memofit-web/src/features/roadmap/"]
ai_links: []
---

# Changelog: [FEAT-SYSTEM-001] - Tái Cấu Trúc Hệ Sinh Thái 3 Projects & Khởi Tạo Nền Tảng Học Tiếng Anh Duolingo-Style

## [2026-11-02] Hoàn tất kế hoạch kiến trúc & đặc tả kỹ thuật · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects
- **Cấp phát Feature Code**: `FEAT-SYSTEM-001` thuộc module `SYSTEM`.
- **Đặc tả kiến trúc**: Phân chia rõ ràng vai trò:
  - `memofit-web`: Xây dựng bằng React (Vite + Tailwind + Framer Motion) cho trải nghiệm học viên Duolingo-style.
  - `memofit-admin`: Tái sử dụng Angular 21 (từ repo `front-end` hiện tại) làm Cổng Quản trị CMS.
  - `memofit-api`: Nâng cấp Express 5 + Prisma (từ repo `back-end`), hỗ trợ RBAC, PayOS VietQR, và API lộ trình.
- **Tài liệu tham chiếu**:
  - Xuất bản bộ tài liệu đặc tả: `plan.md`, `technical-spec.md`, `multi-project-ecosystem-specification.md`
  - `plan.md`
  - `technical-spec.md`
  - `test-spec.md`
  - `changelog.md`

---
id: 00-router
layer: 1-hub
keywords: ["router", "hub", "doc_engine", "feature_db", "tier-1", "fast-track", "smart-links"]
related_code: [".agents/scripts/doc_engine.py", ".agents/scripts/feature_db.py", ".agents/scripts/doc_graph.py"]
ai_links: []
---

# Docs Router · Bảng Định Tuyến Task → Rule → CLI

> Không `read_file` mò trong `docs/`. Tra cứu bằng CLI, mỗi kết quả ≤ 3 chunk / ≤ 800 tokens. Đọc file đầy đủ chỉ khi qua cổng `[READ-IF]`, tối đa 1 hop.

## Bảng Định Tuyến Task Theo Phạm Vi File (Trigger → Rule → CLI)

| Phạm vi task / đuôi file | Rule bắt buộc | Lệnh CLI tra cứu spec |
|---|---|---|
| Mọi task code | `.agents/rules/core-system-rules.md` (Zero-Comment, naming, UI guardrails) | `python3 .agents/scripts/feature_db.py search "<kw>" --code-only` |
| `memofit-web/**/*.tsx`, `*.ts` UI học viên | `.agents/rules/ui-form-rules.md` | `python3 .agents/scripts/doc_engine.py search "<FEAT-CODE> <component>"` |
| `memofit-admin/**/*.ts`, `*.html` bảng / bộ lọc | `.agents/rules/ui-filter-rules.md` + `ui-form-rules.md` | `python3 .agents/scripts/doc_engine.py search "<FEAT-CODE> toolbar filter"` |
| `memofit-api` route / controller / service | `.agents/rules/anti-shortcut-and-verification-rules.md` | `python3 .agents/scripts/doc_engine.py search "<FEAT-CODE> endpoint DTO"` |
| Chuẩn REST, envelope, Swagger | [AUTO-SKIP] [[architecture/api-standards\|api-standards]] (lỗi thật trả `{success:false, error:{code,message}}` theo `memofit-api/src/utils/apiResponse.js`, validation trả 400; các tài liệu ghi RFC 7807 / 422 là sai) | `python3 .agents/scripts/doc_engine.py search "envelope apiResponse"` |
| Prisma schema, migration, bảng DB | [READ-IF: thay đổi cột, quan hệ hoặc migration Prisma] [[architecture/enterprise-crm-billing-database-spec\|db-schema-spec]] (schema hiện có 36 model, đối chiếu `memofit-api/prisma/schema.prisma`) | `python3 .agents/scripts/doc_engine.py search "<table_name>"` |
| `.env`, `system_configurations` | [AUTO-SKIP] [[architecture/environment-variables-dictionary\|env-dictionary]] | `python3 .agents/scripts/doc_engine.py search "<ENV_NAME>"` |
| Luồng OTP → JWT, PayOS (phiên học 3 bước đã gỡ khỏi web) | [READ-IF: sửa luồng liên module xác thực, phiên học hoặc thanh toán] [[architecture/system-flows/system-architecture-and-data-flows\|system-data-flows]] | `python3 .agents/scripts/doc_engine.py search "PayOS webhook"` |
| SM-2, tiến độ unit, `user_vocabulary_progress` (sẽ thay bằng thang 3 mức của FEAT-TOEIC-014) | [READ-IF: sửa thuật toán SM-2 hoặc lưu tiến độ unit] [[architecture/system-flows/unit-progress-and-srs-flow\|srs-flow]] | `python3 .agents/scripts/doc_engine.py search "SM-2 ease_factor"` |
| Viết / chạy test một tính năng | `.agents/rules/anti-shortcut-and-verification-rules.md` | `python3 .agents/scripts/doc_engine.py search "<FEAT-CODE> test case"` |
| Lập kế hoạch tính năng mới (`/plan-feature`) | `.agents/rules/planning-critical-thinking-rules.md` | `python3 .agents/scripts/feature_db.py search "<kw>"` |
| Kiến trúc liên repo `[ARCH]` | [READ-IF: người dùng gắn nhãn ARCH hoặc thiết kế tính năng mới liên repo] [[architecture/multi-project-ecosystem-specification\|ecosystem-spec]] | `python3 .agents/scripts/doc_engine.py search "<module> architecture"` |
| Nghiệp vụ chuẩn: quy tắc `BR-*`, Free/Pro, hạn mức AI, chấm điểm lai, điểm chờ chốt `OQ-*` | [READ-IF: thêm, sửa hoặc đánh giá bất kỳ hành vi nghiệp vụ nào của học viên, admin hoặc API] [[architecture/memofit-business-spec\|business-spec]] | `python3 .agents/scripts/doc_engine.py search "BR-<MÃ>"` |
| Kiến trúc đích TOEIC & khoảng cách với code | [READ-IF: thiết kế hoặc lập kế hoạch tính năng thuộc bản tái cấu trúc TOEIC] [[architecture/toeic-target-architecture\|toeic-target-arch]] | `python3 .agents/scripts/doc_engine.py search "kiến trúc đích <module>"` |
| Kiến trúc TOEIC 4 kỹ năng & tab 3 repo (hiện trạng code) | [READ-IF: làm việc trên 5 trụ cột TOEIC, Template Lớp 1-2, Speaking, Dictation, Adaptive] [[architecture/toeic-4skills-system-architecture\|toeic-arch]] & [AUTO-SKIP] [[architecture/project-tabs-and-features-map\|tabs-map]] | `python3 .agents/scripts/doc_engine.py search "TOEIC 4 kỹ năng Template"` |
| Tra mã FEAT theo màn hình / phân hệ | [AUTO-SKIP] [[features/master-feature-index\|master-feature-index]] (87 FEAT cũ đã rà soát theo đặc tả + FEAT-TOEIC-001..014) | `python3 .agents/scripts/feature_db.py search "<kw>" --code-only` |
| Lộ trình sprint, phụ thuộc giữa FEAT | [AUTO-SKIP] [[architecture/project-wbs-master-roadmap\|wbs-roadmap]] (10 sprint, Sprint 0 → 9) | `python3 .agents/scripts/doc_engine.py search "Sprint <n>"` |
| Tài liệu nào lệch đặc tả, trạng thái sau rà soát, quyết định đang chờ | [AUTO-SKIP] [[audit/2026-11-27-docs-business-review\|docs-business-review]] | `python3 .agents/scripts/doc_engine.py search "Đối chiếu đặc tả nghiệp vụ"` |
| Quy tắc dự án đang hiệu lực | [AUTO-SKIP] [[rules/active-rules\|active-rules]] (Zero-Comment, Zero-Mock/Hardcode/Fallback, Swagger `/api-docs`, cách ly repo) | `python3 .agents/scripts/doc_engine.py search "active rules"` |

## Bảo Trì Đồ Thị Docs Sau Khi Thêm Hoặc Sửa Tài Liệu (Smart-Graph Maintenance)

| Việc | Lệnh |
|---|---|
| Gắn frontmatter, tiêu đề định danh, Smart Links cho docs mới | `python3 .agents/scripts/doc_graph.py apply` |
| Kiểm tra nhãn link, DAG 3 tầng, link gãy | `python3 .agents/scripts/doc_graph.py check` |
| Dựng lại chỉ mục tìm kiếm FTS5 | `python3 .agents/scripts/doc_engine.py build` |

## Quy Ước 3 Tầng & Nhãn Link (DAG Layers & Link Directives)

| Tầng | Phạm vi | Link ra ngoài |
|---|---|---|
| `1-hub` | `docs/00-ROUTER.md` | Chỉ trỏ xuống tầng 2 / 3 |
| `2-spoke` | `plan.md`, `technical-spec.md`, `01-plan.md`, `02-flow.md`, kiến trúc, luồng, danh mục | Mục `## Smart Links ·` cuối file, mọi link có nhãn |
| `3-leaf` | `test-spec.md`, `changelog.md`, `rules/`, schema DB, env, API standards, báo cáo lịch sử | Không có link ra, điểm dừng tuyệt đối |

`[AUTO-SKIP]`: câu chứa link đã đủ thông tin, không mở. `[READ-IF: <điều kiện>]`: chỉ mở khi task khớp đúng điều kiện. Max hop = 1.

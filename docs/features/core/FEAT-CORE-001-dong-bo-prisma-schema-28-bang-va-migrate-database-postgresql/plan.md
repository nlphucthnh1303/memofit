---
id: features-core-feat-core-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql-plan
layer: 2-spoke
keywords: ["FEAT-CORE-001", "TASK-P1-01", "memofit-api", "questions", "system_configurations", "users", "dong", "prisma", "schema", "bang", "migrate", "database", "postgresql"]
related_code: ["memofit-api/prisma/schema.prisma", "memofit-api/prisma/migrations/", "memofit-api/prisma/seed.js"]
ai_links:
  - target: "[[features/core/FEAT-CORE-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-CORE-001"
  - target: "[[features/core/FEAT-CORE-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-CORE-001"
---

# Implementation Plan: [FEAT-CORE-001] - Dong bo Prisma Schema 28 bang va Migrate Database PostgreSQL

- **Mã tính năng**: `FEAT-CORE-001`
- **Task ID**: `TASK-P1-01`
- **Mục tiêu tính năng**: Dong bo Prisma Schema 28 bang va Migrate Database PostgreSQL
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ONB-01, BR-ADM-11, BR-ADM-12, BR-PAY-08, BR-ADP-01
> - Chênh lệch với đặc tả: Schema không có hệ kỹ năng của học viên (BR-ONB-01), hạn mức AI theo gói (BR-ADM-11; `subscription_plans` chỉ có `features` JSON), mã kích hoạt/voucher và đơn nâng cấp chờ duyệt (BR-ADM-12); nhãn độ khó dùng CEFR (`cefr_level`, `target_band`) thay cho dải điểm TOEIC (OQ-05); `users.role` gộp vai trò nhân viên với quyền lợi Pro (`PRO_USER`).
> - Sai lệch với code: Schema hiện có 36 model, không phải 28: 30 bảng trong migration `20261121000000_baseline` (đã commit) và 6 bảng trong 3 migration chưa commit (`writing_submissions`; `speaking_prompts`, `speaking_submissions`, `user_error_logs`; `foundation_units`, `foundation_lessons`). Lịch sử git chưa từng có bản 28 bảng (16 → 30). Seed là `prisma/seed.js` gọi `seed_master.js` (kèm `seed_toeic_4skills.js`, `seed_foundation_units.js`), không có `seed.ts`; `PRISMA_POOL_SIZE` được seed nhưng `src/lib/prisma.js:3` không đọc. Đã sửa số bảng, tên file seed.
> - Điểm chờ chốt: OQ-01, OQ-05, OQ-06, OQ-17 (hướng xử lý: FEAT-TOEIC-011, FEAT-TOEIC-012)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Thay đổi nền tảng cốt lõi CSDL 28 bảng, ảnh hưởng toàn bộ các thực thể, quan hệ khóa ngoại và dữ liệu hệ sinh thái.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate
- **Backend Pattern**: Repository Pattern, Database Migration Scripting, Strict 3NF Normalization
- **Frontend Pattern**: N/A (Backend Core DB)
- **Lý do lựa chọn & Cách áp dụng**: Thiết lập cấu trúc CSDL chuẩn hóa 3NF, phân tách rõ ràng các quan hệ quan trọng giữa Users, Learning Paths, Questions, SRS, Subscriptions và PayOS.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate
Triển khai chức năng `Dong bo Prisma Schema 28 bang va Migrate Database PostgreSQL` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/prisma/schema.prisma` | Sửa đổi | Hoàn thiện định nghĩa đầy đủ các bảng và enums (hiện 36 model) |
| `memofit-api/prisma/migrations/` | Tạo mới | Tạo migration SQL commit cấu trúc CSDL mới |
| `memofit-api/prisma/seed.js` | Tạo mới/Sửa | Seed dữ liệu mẫu ban đầu (admin user, configs, CEFR levels) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate
- **Tầng Dữ Liệu**: Quản lý tầng dữ liệu Prisma ORM kết nối PostgreSQL. Toàn bộ 36 bảng hiện tại, không hardcode id.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

- Đặc tả kỹ thuật FEAT-CORE-001: bảng `questions`, `system_configurations`, `users`; file chính `memofit-api/prisma/schema.prisma`, `memofit-api/prisma/migrations/` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-CORE-001] [[features/core/FEAT-CORE-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql/technical-spec|FEAT-CORE-001 · technical-spec]]).
- Kiểm thử FEAT-CORE-001: 10 test case `TC-FEAT-CORE-001-01`…`TC-FEAT-CORE-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-CORE-001] [[features/core/FEAT-CORE-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql/test-spec|FEAT-CORE-001 · test-spec]]).
- Lịch sử FEAT-CORE-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/core/FEAT-CORE-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql/changelog|FEAT-CORE-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

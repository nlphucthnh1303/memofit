---
id: features-billing-feat-billing-002-giao-dien-quan-tri-goi-cuoc-pro-va-cau-hinh-gia-tien-adm-plan-01-plan
layer: 2-spoke
keywords: ["FEAT-BILLING-002", "TASK-P5-02", "memofit-admin", "subscription_plans", "system_configurations", "users", "/api/v1/billing/subscriptions/my", "giao", "dien", "quan", "tri", "goi", "cuoc", "pro", "cau", "hinh", "gia", "tien", "adm", "plan"]
related_code: ["memofit-admin/src/app/components/billing/plan-list.component.ts", "memofit-admin/src/app/components/billing/plan-form.component.ts"]
ai_links:
  - target: "[[features/billing/FEAT-BILLING-002-giao-dien-quan-tri-goi-cuoc-pro-va-cau-hinh-gia-tien-adm-plan-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-BILLING-002"
  - target: "[[features/billing/FEAT-BILLING-002-giao-dien-quan-tri-goi-cuoc-pro-va-cau-hinh-gia-tien-adm-plan-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-BILLING-002"
---

# Implementation Plan: [FEAT-BILLING-002] - Giao dien Quan tri Goi cuoc PRO va Cau hinh Gia tien ADM-PLAN-01

- **Mã tính năng**: `FEAT-BILLING-002`
- **Task ID**: `TASK-P5-02`
- **Mục tiêu tính năng**: Giao dien Quan tri Goi cuoc PRO va Cau hinh Gia tien ADM-PLAN-01
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: CMS Gói cước trên Admin: tạo mới gói cước PRO, chỉnh sửa giá tiền VND, cấu hình số ngày sử dụng và ưu đãi.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Presentational-Container Pattern, Reactive Form, Currency Formatting
- **Lý do lựa chọn & Cách áp dụng**: Hiển thị và nhập liệu tiền tệ VND chuẩn xác, không làm tròn sai số.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va
Triển khai chức năng `Giao dien Quan tri Goi cuoc PRO va Cau hinh Gia tien ADM-PLAN-01` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/billing/plan-list.component.ts` | Tạo mới | Danh sách các gói cước đang quản lý |
| `memofit-admin/src/app/components/billing/plan-form.component.ts` | Tạo mới | Form tạo/sửa gói cước với định dạng tiền VND |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va
- **Tầng Dữ Liệu**: Kết nối API /api/v1/admin/subscriptions/plans. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-BILLING-002 Giao dien Quan tri Goi cuoc PRO va

- Đặc tả kỹ thuật FEAT-BILLING-002: endpoint `GET /api/v1/billing/subscriptions/my`; bảng `subscription_plans`, `system_configurations`, `users`; file chính `memofit-admin/src/app/components/billing/plan-list.component.ts`, `memofit-admin/src/app/components/billing/plan-form.component.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-BILLING-002] [[features/billing/FEAT-BILLING-002-giao-dien-quan-tri-goi-cuoc-pro-va-cau-hinh-gia-tien-adm-plan-01/technical-spec|FEAT-BILLING-002 · technical-spec]]).
- Kiểm thử FEAT-BILLING-002: 10 test case `TC-FEAT-BILLING-002-01`…`TC-FEAT-BILLING-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-BILLING-002] [[features/billing/FEAT-BILLING-002-giao-dien-quan-tri-goi-cuoc-pro-va-cau-hinh-gia-tien-adm-plan-01/test-spec|FEAT-BILLING-002 · test-spec]]).
- Lịch sử FEAT-BILLING-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/billing/FEAT-BILLING-002-giao-dien-quan-tri-goi-cuoc-pro-va-cau-hinh-gia-tien-adm-plan-01/changelog|FEAT-BILLING-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

---
id: features-rbac-feat-rbac-002-giao-dien-quan-tri-nhan-vien-va-ma-tran-phan-quyen-rbac-adm-rbac-01-plan
layer: 2-spoke
keywords: ["FEAT-RBAC-002", "TASK-P1-05", "memofit-admin", "system_configurations", "/api/v1/rbac/roles/:roleId/permissions", "giao", "dien", "quan", "tri", "nhan", "vien", "tran", "phan", "quyen", "rbac", "adm"]
related_code: ["memofit-admin/src/app/components/roles/roles.ts", "memofit-admin/src/app/components/roles/roles.html", "memofit-admin/src/app/services/rbac.service.ts"]
ai_links:
  - target: "[[features/rbac/FEAT-RBAC-002-giao-dien-quan-tri-nhan-vien-va-ma-tran-phan-quyen-rbac-adm-rbac-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-RBAC-002"
  - target: "[[features/rbac/FEAT-RBAC-002-giao-dien-quan-tri-nhan-vien-va-ma-tran-phan-quyen-rbac-adm-rbac-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-RBAC-002"
---

# Implementation Plan: [FEAT-RBAC-002] - Giao dien Quan tri Nhan vien va Ma tran Phan quyen RBAC ADM-RBAC-01

- **Mã tính năng**: `FEAT-RBAC-002`
- **Task ID**: `TASK-P1-05`
- **Mục tiêu tính năng**: Giao dien Quan tri Nhan vien va Ma tran Phan quyen RBAC ADM-RBAC-01
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02
> - Chênh lệch với đặc tả: Đặc tả chỉ nêu biên tập viên và quản trị viên; màn quản trị vai trò với ma trận 5 module × 5 hành động và vai trò tài chính/CSKH không có trong đặc tả.
> - Sai lệch với code: Trạng thái `Planned` trong khi code đã có: màn thật là `memofit-admin/src/app/components/roles/roles.ts` (route `/dashboard/roles`), service gọi `/rbac/roles` (`services/rbac.service.ts:28`); không có API `/admin/permissions`, không có chức năng gán vai trò cho nhân viên; ma trận lưu được nhưng API không áp dụng (xem FEAT-RBAC-001); `ADMIN` mở được màn nhưng chỉ `SUPER_ADMIN` được lưu (`memofit-api/src/routes/rbac.route.js:22-23`). Đã sửa tên file, endpoint.
> - Điểm chờ chốt: OQ-18, OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Xây dựng màn hình Angular quản trị vai trò nhân viên, ma trận checkbox phân quyền theo tài nguyên, tuân thủ UI Guardrails.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Presentational-Container Pattern, Angular Signals, Reactive Form Pattern
- **Lý do lựa chọn & Cách áp dụng**: Container quản lý gọi API phân quyền và lưu trạng thái, Presentational Component hiển thị bảng ma trận checkbox tối giản.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma
Triển khai chức năng `Giao dien Quan tri Nhan vien va Ma tran Phan quyen RBAC ADM-RBAC-01` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/roles/roles.ts` | Tạo mới | Container quản lý danh sách roles và ma trận permissions |
| `memofit-admin/src/app/components/roles/roles.html` | Tạo mới | UI ma trận quyền gọn gàng, nút lưu ở toolbar |
| `memofit-admin/src/app/services/rbac.service.ts` | Tạo mới | Angular Service gọi API /api/v1/rbac/roles |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma
- **Tầng Dữ Liệu**: Kết nối API /api/v1/rbac/roles (không có API /api/v1/admin/permissions). Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-RBAC-002 Giao dien Quan tri Nhan vien va Ma

- Đặc tả kỹ thuật FEAT-RBAC-002: endpoint `PUT /api/v1/rbac/roles/:roleId/permissions`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/roles/roles.ts`, `memofit-admin/src/app/components/roles/roles.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-RBAC-002] [[features/rbac/FEAT-RBAC-002-giao-dien-quan-tri-nhan-vien-va-ma-tran-phan-quyen-rbac-adm-rbac-01/technical-spec|FEAT-RBAC-002 · technical-spec]]).
- Kiểm thử FEAT-RBAC-002: 10 test case `TC-FEAT-RBAC-002-01`…`TC-FEAT-RBAC-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-RBAC-002] [[features/rbac/FEAT-RBAC-002-giao-dien-quan-tri-nhan-vien-va-ma-tran-phan-quyen-rbac-adm-rbac-01/test-spec|FEAT-RBAC-002 · test-spec]]).
- Lịch sử FEAT-RBAC-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/rbac/FEAT-RBAC-002-giao-dien-quan-tri-nhan-vien-va-ma-tran-phan-quyen-rbac-adm-rbac-01/changelog|FEAT-RBAC-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

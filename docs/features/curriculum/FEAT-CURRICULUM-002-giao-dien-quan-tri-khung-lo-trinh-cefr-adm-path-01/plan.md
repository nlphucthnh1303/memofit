---
id: features-curriculum-feat-curriculum-002-giao-dien-quan-tri-khung-lo-trinh-cefr-adm-path-01-plan
layer: 2-spoke
keywords: ["FEAT-CURRICULUM-002", "TASK-P2-02", "memofit-admin", "system_configurations", "/api/v1/curriculum/units/:unitId", "giao", "dien", "quan", "tri", "khung", "trinh", "cefr", "adm", "path"]
related_code: ["memofit-admin/src/app/components/curriculum/paths/paths.ts", "memofit-admin/src/app/components/curriculum/paths/paths.html", "memofit-admin/src/app/services/curriculum.service.ts"]
ai_links:
  - target: "[[features/curriculum/FEAT-CURRICULUM-002-giao-dien-quan-tri-khung-lo-trinh-cefr-adm-path-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-CURRICULUM-002"
  - target: "[[features/curriculum/FEAT-CURRICULUM-002-giao-dien-quan-tri-khung-lo-trinh-cefr-adm-path-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-CURRICULUM-002"
---

# Implementation Plan: [FEAT-CURRICULUM-002] - Giao dien Quan tri Khung Lo trinh CEFR ADM-PATH-01

- **Mã tính năng**: `FEAT-CURRICULUM-002`
- **Task ID**: `TASK-P2-02`
- **Mục tiêu tính năng**: Giao dien Quan tri Khung Lo trinh CEFR ADM-PATH-01
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: Không có BR tương ứng
> - Chênh lệch với đặc tả: Khung lộ trình CEFR thuộc OQ-19; admin đã gắn nhãn "Khung CEFR (Legacy)" (`memofit-admin/src/app/components/sidebar/sidebar.ts:124`). Thang A1–C2 (`components/curriculum/paths/paths.ts:30`) khác thang điểm TOEIC của đặc tả (OQ-05).
> - Sai lệch với code: component thật `components/curriculum/paths/paths.ts|html`, không có `path-list.component.*`; service `services/curriculum.service.ts` gọi `/api/v1/curriculum/paths` (đã sửa). Không có endpoint `/api/v1/curriculum/units/:unitId`. DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-19, OQ-05 (FEAT-TOEIC-001 Q4)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Màn hình Admin quản lý các Level CEFR (A1 đến C2), lọc theo cấp độ và cấu hình mục tiêu đầu ra.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Master-Detail Pattern, Angular Signals, Filter Bar Standardization
- **Lý do lựa chọn & Cách áp dụng**: Cung cấp cái nhìn tổng quan toàn bộ lộ trình CEFR với thanh filter gọn gàng và nút Tạo mới trên header.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR
Triển khai chức năng `Giao dien Quan tri Khung Lo trinh CEFR ADM-PATH-01` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/curriculum/paths/paths.ts` | Tạo mới | Component hiển thị danh sách cấp độ CEFR |
| `memofit-admin/src/app/components/curriculum/paths/paths.html` | Tạo mới | UI danh sách cấp độ tối giản |
| `memofit-admin/src/app/services/curriculum.service.ts` | Tạo mới | Service gọi API lộ trình học |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR
- **Tầng Dữ Liệu**: Kết nối API /api/v1/curriculum/paths. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-CURRICULUM-002 Giao dien Quan tri Khung Lo trinh CEFR

- Đặc tả kỹ thuật FEAT-CURRICULUM-002: endpoint `GET /api/v1/curriculum/paths`, `POST /api/v1/curriculum/paths`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/curriculum/paths/paths.ts`, `memofit-admin/src/app/components/curriculum/paths/paths.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-CURRICULUM-002] [[features/curriculum/FEAT-CURRICULUM-002-giao-dien-quan-tri-khung-lo-trinh-cefr-adm-path-01/technical-spec|FEAT-CURRICULUM-002 · technical-spec]]).
- Kiểm thử FEAT-CURRICULUM-002: 10 test case `TC-FEAT-CURRICULUM-002-01`…`TC-FEAT-CURRICULUM-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-CURRICULUM-002] [[features/curriculum/FEAT-CURRICULUM-002-giao-dien-quan-tri-khung-lo-trinh-cefr-adm-path-01/test-spec|FEAT-CURRICULUM-002 · test-spec]]).
- Lịch sử FEAT-CURRICULUM-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/curriculum/FEAT-CURRICULUM-002-giao-dien-quan-tri-khung-lo-trinh-cefr-adm-path-01/changelog|FEAT-CURRICULUM-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

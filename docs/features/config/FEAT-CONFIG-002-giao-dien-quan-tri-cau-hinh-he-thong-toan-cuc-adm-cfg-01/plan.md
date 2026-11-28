---
id: features-config-feat-config-002-giao-dien-quan-tri-cau-hinh-he-thong-toan-cuc-adm-cfg-01-plan
layer: 2-spoke
keywords: ["FEAT-CONFIG-002", "TASK-P1-09", "memofit-admin", "system_configurations", "/api/v1/system-configurations/:configKey", "giao", "dien", "quan", "tri", "cau", "hinh", "thong", "toan", "cuc", "adm", "cfg"]
related_code: ["memofit-admin/src/app/components/global-configs/global-configs.ts", "memofit-admin/src/app/components/global-configs/global-configs.html", "memofit-admin/src/app/services/config.service.ts"]
ai_links:
  - target: "[[features/config/FEAT-CONFIG-002-giao-dien-quan-tri-cau-hinh-he-thong-toan-cuc-adm-cfg-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-CONFIG-002"
  - target: "[[features/config/FEAT-CONFIG-002-giao-dien-quan-tri-cau-hinh-he-thong-toan-cuc-adm-cfg-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-CONFIG-002"
---

# Implementation Plan: [FEAT-CONFIG-002] - Giao dien Quan tri Cau hinh He thong Toan cuc ADM-CFG-01

- **Mã tính năng**: `FEAT-CONFIG-002`
- **Task ID**: `TASK-P1-09`
- **Mục tiêu tính năng**: Giao dien Quan tri Cau hinh He thong Toan cuc ADM-CFG-01
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ADM-11
> - Chênh lệch với đặc tả: Không trái BR; màn này là nơi cấu hình hạn mức Free theo đề xuất OQ-06 nhưng chưa có khóa nào cho hạn mức theo tính năng.
> - Sai lệch với code: Trạng thái `Planned` trong khi code đã có: màn thật là `memofit-admin/src/app/components/global-configs/global-configs.ts` (route `/dashboard/global-configs`), không phải `settings/settings.component.*`; service gọi `/system-configurations` (`services/config.service.ts:21`). Ô kiểu dữ liệu có INTEGER/DECIMAL (`global-configs.html:101-105`) mà API từ chối (`memofit-api/src/validators/admin.validators.js:104`): theo đọc code, lưu một cấu hình INTEGER đã seed sẽ nhận 400 (chưa chạy thử). Đã sửa tên file, endpoint.
> - Điểm chờ chốt: OQ-06

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: Trang Settings tối giản trên Admin portal để cấu hình các tham số vận hành mà không phải sửa code hay restart server.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Presentational-Container Pattern, Reactive Form Pattern
- **Lý do lựa chọn & Cách áp dụng**: Form động render danh sách key-value dựa trên metadata cấu hình từ API.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong
Triển khai chức năng `Giao dien Quan tri Cau hinh He thong Toan cuc ADM-CFG-01` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/global-configs/global-configs.ts` | Sửa đổi | Tải cấu hình, quản lý form và submit cập nhật |
| `memofit-admin/src/app/components/global-configs/global-configs.html` | Sửa đổi | Layout bảng tham số gọn gàng, không helperText thừa |
| `memofit-admin/src/app/services/config.service.ts` | Tạo mới | Service gọi API /api/v1/system-configurations |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong
- **Tầng Dữ Liệu**: Gọi API /api/v1/system-configurations. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-CONFIG-002 Giao dien Quan tri Cau hinh He thong

- Đặc tả kỹ thuật FEAT-CONFIG-002: endpoint `PUT /api/v1/system-configurations/:configKey`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/global-configs/global-configs.ts`, `memofit-admin/src/app/components/global-configs/global-configs.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-CONFIG-002] [[features/config/FEAT-CONFIG-002-giao-dien-quan-tri-cau-hinh-he-thong-toan-cuc-adm-cfg-01/technical-spec|FEAT-CONFIG-002 · technical-spec]]).
- Kiểm thử FEAT-CONFIG-002: 10 test case `TC-FEAT-CONFIG-002-01`…`TC-FEAT-CONFIG-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-CONFIG-002] [[features/config/FEAT-CONFIG-002-giao-dien-quan-tri-cau-hinh-he-thong-toan-cuc-adm-cfg-01/test-spec|FEAT-CONFIG-002 · test-spec]]).
- Lịch sử FEAT-CONFIG-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/config/FEAT-CONFIG-002-giao-dien-quan-tri-cau-hinh-he-thong-toan-cuc-adm-cfg-01/changelog|FEAT-CONFIG-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

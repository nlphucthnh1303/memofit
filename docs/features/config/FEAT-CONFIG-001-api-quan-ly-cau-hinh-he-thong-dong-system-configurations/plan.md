---
id: features-config-feat-config-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations-plan
layer: 2-spoke
keywords: ["FEAT-CONFIG-001", "TASK-P1-08", "memofit-api", "system_configurations", "/api/v1/system-configurations", "/api/v1/system-configurations/:configKey", "/api/v1/system-configurations", "api", "quan", "cau", "hinh", "thong", "dong", "system", "configurations"]
related_code: ["memofit-api/src/services/config.service.js", "memofit-api/src/controllers/config.controller.js", "memofit-api/src/routes/config.route.js"]
ai_links:
  - target: "[[features/config/FEAT-CONFIG-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-CONFIG-001"
  - target: "[[features/config/FEAT-CONFIG-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-CONFIG-001"
---

# Implementation Plan: [FEAT-CONFIG-001] - API Quan ly Cau hinh He thong Dong system_configurations

- **Mã tính năng**: `FEAT-CONFIG-001`
- **Task ID**: `TASK-P1-08`
- **Mục tiêu tính năng**: API Quan ly Cau hinh He thong Dong system_configurations
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ADM-11, BR-PAY-05, BR-PAY-06, BR-SYS-03
> - Chênh lệch với đặc tả: Không trái BR. Chưa có khóa cấu hình hạn mức AI theo tính năng (OQ-06); chỉ `FREE_DAILY_AI_CREDITS` được đọc nhưng không có trong seed, nên rơi về hằng số 5 (`memofit-api/src/services/subscriptionGuard.service.js:4,13-19`), trái quy tắc cấm fallback.
> - Sai lệch với code: Trạng thái `Planned` trong khi code đã có. Endpoint thật `/api/v1/system-configurations` (`src/app.js:68`, `src/routes/config.route.js:19-22`), không có `/api/v1/admin/configs`; không có cache; PUT là upsert và đặt lại `data_type`=STRING, `description`=null, `is_public`=false khi request thiếu trường (`src/services/config.service.js:18-33`); validator chỉ nhận STRING/NUMBER/BOOLEAN/JSON (`src/validators/admin.validators.js:104`) trong khi seed dùng INTEGER (`prisma/seed_master.js:28-31`). Đã sửa tên file, endpoint, DTO, changelog quyền.
> - Điểm chờ chốt: OQ-06

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite / Flash | Thinking: Low
- **Lý do**: CRUD các tham số cấu hình hệ thống dạng key-value (model AI, ngưỡng SM-2, cờ tính năng) từ bảng system_configurations.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong
- **Backend Pattern**: Singleton Cache Pattern, Repository-Service Pattern
- **Frontend Pattern**: N/A (Backend API)
- **Lý do lựa chọn & Cách áp dụng**: Lưu cache cấu hình trong bộ nhớ để tránh query DB liên tục, tự động làm mới khi có thay đổi.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong
Triển khai chức năng `API Quan ly Cau hinh He thong Dong system_configurations` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/config.service.js` | Tạo mới | Lấy config theo key, cập nhật (upsert), xóa config; chưa có in-memory cache |
| `memofit-api/src/controllers/config.controller.js` | Tạo mới | Endpoints GET /api/v1/system-configurations và PUT /api/v1/system-configurations |
| `memofit-api/src/routes/config.route.js` | Tạo mới | Định nghĩa routes cấu hình và Swagger docs |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong
- **Tầng Dữ Liệu**: GET /api/v1/system-configurations, PUT /api/v1/system-configurations/:configKey. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

- Đặc tả kỹ thuật FEAT-CONFIG-001: endpoint `GET /api/v1/system-configurations`, `PUT /api/v1/system-configurations`; bảng `system_configurations`; file chính `memofit-api/src/services/config.service.js`, `memofit-api/src/controllers/config.controller.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-CONFIG-001] [[features/config/FEAT-CONFIG-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations/technical-spec|FEAT-CONFIG-001 · technical-spec]]).
- Kiểm thử FEAT-CONFIG-001: 10 test case `TC-FEAT-CONFIG-001-01`…`TC-FEAT-CONFIG-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-CONFIG-001] [[features/config/FEAT-CONFIG-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations/test-spec|FEAT-CONFIG-001 · test-spec]]).
- Lịch sử FEAT-CONFIG-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/config/FEAT-CONFIG-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations/changelog|FEAT-CONFIG-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).

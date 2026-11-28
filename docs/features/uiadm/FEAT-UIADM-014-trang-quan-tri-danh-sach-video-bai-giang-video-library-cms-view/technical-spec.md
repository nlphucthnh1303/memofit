---
id: features-uiadm-feat-uiadm-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view-technical-spec
layer: 2-spoke
keywords: ["FEAT-UIADM-014", "TASK-UIADM-14", "memofit-admin", "system_configurations", "/api/v1/admin/videos", "/api/v1/admin/videos/upload..", "/api/v1/media/videos", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "danh", "sach", "video", "bai", "giang", "library", "cms", "view"]
related_code: ["memofit-admin/src/app/components/media/video-list/video-list.ts", "memofit-admin/src/app/components/media/video-list/video-list.html"]
ai_links: []
---

# Technical Specification: [FEAT-UIADM-014] - Trang Quan Tri Danh Sach Video Bai Giang Video Library CMS View

- **Mã tính năng**: `FEAT-UIADM-014`
- **Phân hệ**: `memofit-admin` | **Sprint**: `Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`MEDIUM`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Trang Quan Tri Danh Sach Video Bai Giang Video Library CMS View` (`FEAT-UIADM-014`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Angular 21 Standalone Components, Angular Signals State Management, Material Design Data Grids.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `VideoLibraryTableDTO, GET /api/v1/media/videos`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/media/videos` | Công khai (`optionalAuth`) | Danh sách video |
| `POST` | `/api/media/videos` | `STAFF_CONTENT` (MODERATOR, ADMIN, SUPER_ADMIN) | Thêm video bằng URL |
| `PUT` | `/api/media/videos/:id` | `STAFF_CONTENT` (MODERATOR, ADMIN, SUPER_ADMIN) | Sửa video |
| `DELETE` | `/api/media/videos/:id` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN) | Xóa video |

> Nguồn: `memofit-api/src/routes/media.route.js:18-22`. Mọi route được đăng ký cả dưới `/api/v1` và `/api` (`memofit-api/src/app.js:90-91`); Admin Console gọi tiền tố `/api` (`memofit-admin/src/app/environments/environment.ts`). Hai dòng `/api/v1/dashboard/admin-summary` ghi trước đây không tồn tại (rà soát 2026-11-27).

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

Schema Zod thật: `createVideoSchema`, `updateVideoSchema` (`memofit-api/src/validators/content.validators.js:272-288`). Khối `AdminSummaryQueryDTO` ghi trước đây không thuộc tính năng này (rà soát 2026-11-27).

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

Envelope thật: `{ "success": true, "data", "meta"?, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:11-25`). `data` là mảng `interactive_videos` kèm `_count.subtitles` (`memofit-api/src/controllers/media.controller.js:15-45`). Mẫu `totalLearners/proSubscribers/...` ghi trước đây thuộc endpoint không tồn tại (rà soát 2026-11-27).

### 2.4. Định Dạng Lỗi Thực Tế (chưa theo RFC 7807) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

Đính chính 2026-11-27: code hiện tại **không** dùng RFC 7807. Lỗi trả về `application/json` dạng `{ "success": false, "error": { "code", "message", "details"? }, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:27-40`, `memofit-api/src/middleware/errorHandler.js:4-57`). Ví dụ thiếu quyền: HTTP `403`, `error.code = "FORBIDDEN"` từ `requireRole` (`memofit-api/src/middleware/rbac.middleware.js:20-33`).

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Admin Quản Trị Viên
    participant UI as Presentation (Angular Admin View Component (memofit-admin/src/app/))
    participant Guard as Middleware & Security Guards
    participant Service as AdminHttpClientService & SignalsStore
    participant DB as PostgreSQL (Backend PostgreSQL (Prisma ORM))

    Actor->>UI: Thao tác giao diện [Trang Quan Tri Danh Sach Video Bai Giang Video Library CMS View]
    UI->>Guard: Gửi Request HTTP kèm JWT Bearer Token
    Note over Guard: Xác thực JWT & Kiểm tra RBAC Matrix Guard
    Guard->>Guard: Kiểm định schema DTO với Zod Validator
    Guard->>Service: Chuyển tiếp DTO hợp lệ vào Service Layer
    Service->>DB: Thực thi truy vấn dữ liệu ($transaction)
    Note over DB: Ghi nhận bản ghi thực tế, kiểm tra tính toàn vẹn khóa ngoại
    DB-->>Service: Trả về tập kết quả dữ liệu từ PostgreSQL
    Service->>Service: Serialize dữ liệu theo DTO Envelope Chuẩn
    Service-->>UI: Response JSON (HTTP 200/201)
    UI-->>Actor: Cập nhật trạng thái giao diện & Thông báo thành công
```

---

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `apiUrl` | `memofit-admin` | `URL` | Có | `http://localhost:3000/api` | Địa chỉ Backend Express.js phục vụ các màn hình quản trị Angular |
| `production` | `memofit-admin` | `Boolean` | Có | `false` | Cờ chế độ build production của Angular |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| _(không có)_ | — | — | Màn này không đọc tham số nào trong `system_configurations`; khóa `ADMIN_PAGE_SIZE_DEFAULT` ghi trước đây không có trong seed lẫn code (rà soát 2026-11-27) |

---

## Smart Links · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

- Kiểm thử FEAT-UIADM-014: 10 test case `TC-FEAT-UIADM-014-01`…`TC-FEAT-UIADM-014-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view/test-spec|FEAT-UIADM-014 · test-spec]]).
- Lịch sử FEAT-UIADM-014: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view/changelog|FEAT-UIADM-014 · changelog]]).
- Bảng dữ liệu FEAT-UIADM-014: `interactive_videos`, `video_subtitles` thuộc schema Prisma hiện tại (36 model, `memofit-api/prisma/schema.prisma`) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi thực tế dạng `{success:false, error:{code,message,details?}, timestamp}`, chưa theo RFC 7807 ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).

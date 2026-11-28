---
id: features-uiweb-feat-uiweb-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal-technical-spec
layer: 2-spoke
keywords: ["FEAT-UIWEB-027", "TASK-UIWEB-27", "memofit-web", "system_configurations", "/api/v1/subscriptions/checkout", "modal", "quet", "vietqr", "thanh", "toan", "payos", "checkout"]
related_code: ["memofit-web/src/features/payment/PaymentModal.tsx", "memofit-web/src/services/subscriptionService.ts"]
ai_links: []
---

# Technical Specification: [FEAT-UIWEB-027] - Modal Quet Ma VietQR Thanh Toan PayOS VietQR Checkout Modal

- **Mã tính năng**: `FEAT-UIWEB-027`
- **Phân hệ**: `memofit-web` | **Sprint**: `Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Modal Quet Ma VietQR Thanh Toan PayOS VietQR Checkout Modal` (`FEAT-UIWEB-027`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: React 19 Client-Side Architecture, Framer Motion Choreography, Zustand Store, Axios BFF Interceptor.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `PayOSCheckoutDTO, Dynamic VietQR, Polling Payment Status Listener`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/v1/subscriptions/checkout` | JWT học viên | Body `planId`; tạo đơn `PENDING` và link PayOS; trả `orderId`, `orderCode`, `checkoutUrl`, `amount`, `plan`, không có `qrCode` (subscription.service.js:92-150) |
| `POST` | `/api/v1/subscriptions/webhook` | Công khai, bắt buộc chữ ký PayOS | Web đang tự gọi với `{code:"00", orderCode}` không có chữ ký nên bị từ chối 400 (subscription.service.js:153-161) |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

```typescript
export interface DashboardViewQueryDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  None (tự động đính kèm JWT Bearer Token trong Axios HTTP Interceptor)
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

```json
{
    "success": true,
    "data": {
      "streak": 15,
      "wordsLearnedToday": 18,
      "dailyTarget": 20,
      "currentLevel": "A2",
      "activeUnit": { "id": "unit_002", "title": "Family & Relationships" }
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `401` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/unauthorized",
  "title": "Phiên làm việc hết hạn",
  "status": 401,
  "detail": "Token JWT hết hạn. Hệ thống tự động chuyển hướng về trang /login.",
  "instance": "GET /api/v1/user-profiles/dashboard",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Học Viên
    participant UI as Presentation (React Web Feature View (memofit-web/src/features/))
    participant Guard as Middleware & Security Guards
    participant Service as AxiosBffApiClient & ZustandStore
    participant DB as PostgreSQL (Local State & Backend PostgreSQL)

    Actor->>UI: Thao tác giao diện [Modal Quet Ma VietQR Thanh Toan PayOS VietQR Checkout Modal]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `VITE_API_URL` | `memofit-web` | `URL` | Có | `http://localhost:3000/api/v1` | Địa chỉ backend API phục vụ toàn bộ màn hình React Web |
| `VITE_APP_ENV` | `memofit-web` | `String` | Không | `development` | Môi trường ứng dụng web |
| `VITE_PAYOS_RETURN_URL` | `memofit-web` | `URL` | Không | `http://localhost:5173/payment/success` | URL chuyển hướng sau khi thanh toán VietQR |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| (không có) | — | — | Màn này không đọc tham số nào từ `system_configurations`; `VITE_ENABLE_MOCK` không tồn tại trong code (rà soát 2026-11-27) |

---

## Smart Links · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

- Kiểm thử FEAT-UIWEB-027: 10 test case `TC-FEAT-UIWEB-027-01`…`TC-FEAT-UIWEB-027-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal/test-spec|FEAT-UIWEB-027 · test-spec]]).
- Lịch sử FEAT-UIWEB-027: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal/changelog|FEAT-UIWEB-027 · changelog]]).
- Bảng dữ liệu FEAT-UIWEB-027: `system_configurations` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).

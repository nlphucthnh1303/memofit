---
id: architecture-api-standards
layer: 3-leaf
keywords: ["api", "standards", "api-standards", "/api/v1/"]
related_code: ["memofit-api/src/docs/index.js", "memofit-api/src/app.js", "memofit-api/src/utils/apiResponse.js"]
ai_links: []
---

# TIÊU CHUẨN THIẾT KẾ API VÀ HƯỚNG DẪN TÍCH HỢP SWAGGER UI (API STANDARDS & SWAGGER SPECIFICATION)

> **Mục tiêu**: Chuẩn hóa 100% các API Contracts trong hệ sinh thái Memofit (`memofit-api`), đảm bảo tính nhất quán, minh bạch, dễ dàng kiểm thử và tích hợp giữa Frontend (React Web, Angular Admin) và Backend.  
> **Cam kết**: 100% Zero-Comment Policy trong mã nguồn logic, tuân thủ nghiêm ngặt chuẩn quốc tế RFC 7807 Problem Details và OpenAPI 3.0.  
> **Tài liệu liên quan**: Sơ Đồ Luồng Dữ Liệu Toàn Cục · Từ Điển Biến Môi Trường · Lộ Trình WBS Mạng Nơ-ron

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả (chuẩn kỹ thuật, không mô tả nghiệp vụ trái BR)
> - Quy tắc liên quan: BR-SYS-03, BR-PAY-01
> - Chênh lệch với đặc tả: Không
> - Sai lệch với code: đây là chuẩn mục tiêu, code chưa theo ở các điểm: lỗi trả `{ success: false, error: { code, message, details? }, timestamp }` kiểu `application/json`, không phải RFC 7807 (`memofit-api/src/utils/apiResponse.js:27-40`); lỗi validate trả 400 `VALIDATION_ERROR`, không phải 422 (`src/middleware/validate.js:39`); phân trang trả `meta: { page, limit, total, totalPages }`, `limit` mặc định 100 (`src/utils/pagination.js:3-45`); không có rate limit 429 (không có thư viện rate-limit trong `package.json`); route vẫn đăng ký song song ở `/api` và `/api/v1` (`src/app.js:90-91`); đã sửa đường dẫn Swagger, entrypoint và cổng
> - Điểm chờ chốt: Không

---

## 1. QUY CHUẨN ĐỊNH DANH ENDPOINT RESTFUL (ROUTING CONVENTIONS) · API Standards

Tất cả các endpoint trong `memofit-api` bắt buộc tuân theo quy tắc:
1. **Tiền tố phiên bản (API Versioning)**: `/api/v1/` đặt ở đầu mọi route.
2. **Kebab-case danh từ số nhiều (Plural Kebab-case)**: Đại diện cho tài nguyên (resources), không sử dụng động từ trong URL.
   - ✅ Hợp lệ: `GET /api/v1/vocabularies`, `POST /api/v1/learning-units`, `GET /api/v1/user-profiles/{userId}`
   - ❌ Sai quy chuẩn: `GET /api/v1/getVocabularies`, `POST /api/v1/create_unit`, `POST /api/v1/userProfile`
3. **Các hành động phi chuẩn (RPC-style Actions)**: Khi một hành động nghiệp vụ không thuần CRUD, sử dụng sub-resource hoặc động từ kebab-case sau dấu gạch chéo:
   - ✅ Hợp lệ: `POST /api/v1/auth/otp/send`, `POST /api/v1/learning-units/{id}/submit-step`, `POST /api/v1/payment/payos/create`

### Bảng Quy Chuẩn Phương Thức HTTP (HTTP Methods) · API Standards

| Method | Mục đích | Yêu cầu Idempotency | Mã HTTP thành công |
| :--- | :--- | :---: | :---: |
| `GET` | Đọc dữ liệu tài nguyên (không làm thay đổi trạng thái hệ thống) | Có | `200 OK` |
| `POST` | Tạo mới tài nguyên hoặc thực thi tác vụ xử lý | Không | `201 Created` / `200 OK` |
| `PUT` | Thay thế toàn bộ bản ghi tài nguyên | Có | `200 OK` |
| `PATCH` | Cập nhật một phần các trường của bản ghi | Có | `200 OK` |
| `DELETE` | Xóa tài nguyên (soft-delete hoặc hard-delete theo nghiệp vụ) | Có | `200 OK` / `204 No Content` |

---

## 2. CHUẨN HÓA DTO REQUEST & RESPONSE (DATA TRANSFER OBJECTS) · API Standards

### 2.1. Phân Trang & Lọc Chuẩn Hóa (Pagination & Filtering DTO) · API Standards

Mọi endpoint danh sách (`GET`) hỗ trợ phân trang bắt buộc nhận query parameters chuẩn:
```typescript
interface PaginationQueryParams {
  page?: number;        // Mặc định: 1, Min: 1
  limit?: number;       // Mặc định: 20, Max: 100
  search?: string;      // Từ khóa tìm kiếm (sanitize SQL Injection / XSS)
  sortBy?: string;      // Tên trường sắp xếp (ví dụ: 'createdAt')
  sortOrder?: 'asc' | 'desc'; // Mặc định: 'desc'
}
```

Cấu trúc JSON Response phân trang chuẩn hóa (Envelope Pattern):
```json
{
  "success": true,
  "data": [
    { "id": "uuid-001", "name": "Item 1" },
    { "id": "uuid-002", "name": "Item 2" }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 150,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

### 2.2. DTO Phản Hồi Đơn Bản Ghi (Single Resource Envelope) · API Standards
```json
{
  "success": true,
  "data": {
    "id": "uuid-001",
    "email": "learner@memofit.vn",
    "role": "LEARNER",
    "createdAt": "2026-11-10T10:00:00.000Z"
  },
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

---

## 3. CHUẨN BÁO LỖI QUỐC TẾ RFC 7807 (PROBLEM DETAILS FOR HTTP APIS) · API Standards

Khi API gặp lỗi nghiệp vụ, xác thực hoặc sự cố hệ thống, máy chủ trả về `Content-Type: application/problem+json` với cấu trúc bất biến:

```typescript
interface ProblemDetails {
  type: string;          // URI định danh loại lỗi cụ thể (ví dụ: 'https://api.memofit.vn/errors/invalid-credentials')
  title: string;         // Tóm tắt ngắn gọn lỗi (Human-readable title)
  status: number;        // Mã trạng thái HTTP (400, 401, 403, 404, 409, 422, 500)
  detail: string;        // Giải thích chi tiết nguyên nhân phát sinh lỗi
  instance: string;      // Đường dẫn API phát sinh lỗi (ví dụ: '/api/v1/auth/login')
  invalidParams?: Array<{
    name: string;        // Tên trường vi phạm
    reason: string;      // Lý do từ chối (e.g. 'Email không đúng định dạng')
  }>;
  timestamp: string;     // ISO 8601 UTC timestamp
}
```

### Ví dụ Thực Tế: Lỗi 422 Unprocessable Entity (Validation Error) · API Standards
```json
{
  "type": "https://api.memofit.vn/errors/validation-error",
  "title": "Dữ liệu đầu vào không hợp lệ",
  "status": 422,
  "detail": "Yêu cầu có 2 trường không vượt qua kiểm định schema.",
  "instance": "/api/v1/auth/register",
  "invalidParams": [
    {
      "name": "email",
      "reason": "Email phải là địa chỉ hộp thư hợp lệ dạng user@domain.com"
    },
    {
      "name": "password",
      "reason": "Mật khẩu phải chứa ít nhất 8 ký tự, gồm 1 chữ hoa, 1 chữ thường và 1 số"
    }
  ],
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

### Bảng Mã Lỗi Phổ Biến & Ứng Xử Chuẩn Hóa · API Standards

| HTTP Status | Problem Title | Tình Huống Phát Sinh | Cách Xử Lý Phía Client |
| :---: | :--- | :--- | :--- |
| `400 Bad Request` | Cú pháp yêu cầu không hợp lệ | Thiếu body, JSON sai định dạng | Không retry tự động; hiển thị lỗi hệ thống |
| `401 Unauthorized` | Phiên làm việc hết hạn hoặc không có Token | Thiếu header `Authorization` hoặc JWT invalid | Điều hướng về màn hình Login; kích hoạt refresh token |
| `403 Forbidden` | Quyền truy cập bị từ chối | Role không thỏa mãn yêu cầu RBAC Guard | Hiển thị màn hình 403 Access Denied |
| `404 Not Found` | Tài nguyên không tồn tại | ID bản ghi không tìm thấy trong DB | Hiển thị thông báo bản ghi đã bị xóa |
| `409 Conflict` | Xung đột trạng thái dữ liệu | Email đã tồn tại, đơn hàng đã được thanh toán | Yêu cầu người dùng kiểm tra thông tin trùng lặp |
| `429 Too Many Requests` | Vượt ngưỡng Rate Limit | Gửi OTP quá 3 lần/phút | Hiển thị bộ đếm đếm ngược (Countdown) |
| `500 Internal Error` | Lỗi máy chủ nội bộ | Exception không bắt được, DB mất kết nối | Ghi Sentry/Winston log; hiển thị thông báo hỗ trợ |

---

## 4. HƯỚNG DẪN KÍCH HOẠT VÀ KIỂM THỬ TRÊN SWAGGER UI · API Standards

Hệ thống tài liệu hóa API vận hành trực tiếp tại endpoint `/api-docs` trên máy chủ `memofit-api`.

### 4.1. Kiến Trúc Tích Hợp (Zero-Comment Compliant) · API Standards
Để tuân thủ tuyệt đối **Zero-Comment Policy** (cấm chèn comment rác vào controllers/services), cấu hình Swagger được tách riêng biệt:
- File đặc tả OpenAPI: module JS theo tài nguyên tại `memofit-api/src/docs/*.js`, gom bởi `src/docs/index.js` (`swagger-jsdoc`).
- Entrypoint khởi chạy: `memofit-api/src/app.js` tích hợp `swagger-ui-express` (`/api-docs`, bản JSON tại `/api-docs.json`).

### 4.2. Quy Trình Xác Thực Trên Swagger UI (Try It Out) · API Standards
1. Truy cập máy chủ Local: `http://localhost:3000/api-docs` (hoặc Staging: `https://dev-api.memofit.vn/api-docs`).
2. Nhấn nút **Authorize (Hình ổ khóa)** ở góc trên bên phải.
3. Nhập chuỗi Bearer Token: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI...`
4. Chọn endpoint cần kiểm thử (ví dụ: `POST /api/v1/auth/otp/verify`).
5. Nhấn **Try it out**, điền payload JSON mẫu và bấm **Execute**.
6. Quan sát mã phản hồi HTTP, thời gian phản hồi (Latency) và cấu trúc Problem Details nếu có lỗi.

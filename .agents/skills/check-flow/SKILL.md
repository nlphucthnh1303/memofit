---
name: check-flow
description: Kiểm tra tính toàn vẹn của luồng xử lý dữ liệu và logic theo mã tính năng (FEAT-[MODULE]-[NUMBER]) hoặc toàn bộ hệ thống (all). Xuất sơ đồ sequence/flowchart và bảng đánh giá tính toàn vẹn kèm cảnh báo rủi ro. Dùng khi người dùng gõ /check-flow [feature-code | all].
---

# Skill `/check-flow` — Kiểm Tra Tính Toàn Vẹn Luồng (Flow Integrity Verification)

## 1. Mục Đích & Nguyên Tắc Hoạt Động
Lệnh `/check-flow [feature-code | all]` thực hiện rà soát từ đầu đến cuối luồng dữ liệu, phát hiện các điểm đứt gãy, sai lệch dữ liệu, dead-path hoặc xung đột giao tiếp giữa Frontend, BFF Proxy và Backend API.

### Phân Loại Tham Số:
- `<feature-code>` (ví dụ: `FEAT-AUTH-001`, `FEAT-ORDER-002`):
  Kiểm tra chi tiết luồng xử lý khép kín của riêng tính năng được chỉ định:
  `Client UI -> BFF Proxy -> Middleware -> Controller -> Service -> Repository -> Database`.
- `all`:
  Quét và đối chiếu toàn bộ các luồng giao tiếp chính của hệ sinh thái, phát hiện các route mồ côi (orphaned routes), xung đột endpoint, dead-path, hoặc các phương thức API chưa có backend hỗ trợ.

---

## 2. Quy Trình Kiểm Tra Luồng (Execution Workflow)

```mermaid
flowchart TD
    A["Nhận lệnh /check-flow [feature-code | all]"] --> B{"Tham số là feature-code hay all?"}
    B -->|feature-code| C["Tra cứu tài liệu tính năng & quét code xuyên suốt 6 tầng"]
    B -->|all| D["Quét toàn bộ API routes & client repositories trong workspace"]
    C --> E["Kiểm tra tính toàn vẹn & đối soát kiểu dữ liệu"]
    D --> E
    E --> F["Vẽ sơ đồ Mermaid (Sequence / Flowchart)"]
    F --> G["Lập Bảng đánh giá tính toàn vẹn & Cảnh báo rủi ro"]
```

### Bước 1: Thu Thập Thông Tin
1. **Nếu là `<feature-code>`**:
   - Tra cứu Local DB: `python3 .agents/scripts/feature_db.py get <feature-code>`.
   - Đọc `docs/features/[module]/[feature-code]-[slug]/technical-spec.md` và `plan.md`.
   - Khảo sát mã nguồn thực tế tại 6 tầng:
     1. Client UI Component & Form State (Web / Mobile / Admin).
     2. Client Repository & API client call.
     3. BFF / Proxy route (nếu có).
     4. Backend Route & Middleware (Auth, Request validation).
     5. Backend Controller & Service xử lý logic nghiệp vụ.
     6. Backend Repository & Database Schema (Migration / Model).
2. **Nếu là `all`**:
   - Quét file routes backend và documentation endpoints.
   - Quét các client repositories / API clients.

### Bước 2: Kiểm Tra & Đánh Giá Tính Toàn Vẹn
Rà soát các lỗi phổ biến trong luồng:
- **Kiểu dữ liệu (Payload mismatch)**: DTO phía frontend gửi lên có đúng tên trường và kiểu dữ liệu mà backend yêu cầu hay không.
- **Xác thực & Phân quyền (Auth & Permissions)**: Endpoint có thiếu Bearer token hoặc sai middleware không.
- **Xử lý ngoại lệ (Error handling)**: Phía client có bắt lỗi khi backend trả về HTTP 422, 401, 500 không.
- **Dead-path / Điểm đứt gãy**: Có route nào phía client gọi nhưng backend chưa định nghĩa, hoặc controller method không trả về ApiResponse envelope chuẩn không.

---

## 3. Cấu Trúc Báo Cáo Đầu Ra (Output Deliverable)

Báo cáo kết quả phải tuân thủ đúng cấu trúc chuẩn:

### 3.1. Sơ Đồ Biểu Diễn Luồng (Sequence Diagram / Flowchart)
Sử dụng cú pháp Mermaid trực quan:

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant UI as Giao diện (Admin/Web)
    participant Repo as Client Repository
    participant API as Backend Controller
    participant Svc as Service Layer
    participant DB as Database

    User->>UI: Thao tác gửi form
    UI->>Repo: Gọi method API
    Repo->>API: HTTP Request kèm Bearer Token
    API->>API: Validate FormRequest
    API->>Svc: Xử lý logic nghiệp vụ
    Svc->>DB: Query / Transaction
    DB-->>Svc: Kết quả bản ghi
    Svc-->>API: DTO kết quả
    API-->>Repo: Envelope JSON { success: true, data }
    Repo-->>UI: Phản hồi DTO
    UI-->>User: Cập nhật giao diện / Toast thông báo
```

### 3.2. Bảng Đánh Giá Tính Toàn Vẹn (Integrity Evaluation Table)

| Tầng kiến trúc | Thành phần thực thi | Trạng thái | Đánh giá tính toàn vẹn |
|---|---|---|---|
| **1. Client UI** | `src/pages/...` | `PASSED` / `WARNING` / `FAILED` | Validate form phía client đầy đủ, nút bấm có trạng thái loading. |
| **2. Client Repo** | `src/repositories/...` | `PASSED` / `WARNING` / `FAILED` | Gọi đúng method, đường dẫn API và truyền payload chuẩn DTO. |
| **3. BFF / Routing** | `src/app/api/...` | `PASSED` / `N/A` | Proxy chuyển tiếp chính xác headers và query parameters. |
| **4. Middleware** | `auth:sanctum` | `PASSED` / `WARNING` / `FAILED` | Kiểm tra token xác thực người dùng hợp lệ. |
| **5. Controller/Service**| `Modules/...` | `PASSED` / `WARNING` / `FAILED` | FormRequest validate chặt chẽ, service xử lý transaction. |
| **6. Database** | Bảng dữ liệu / Tables | `PASSED` / `WARNING` / `FAILED` | Migration/Schema có đầy đủ foreign key, indexes và soft deletes. |

### 3.3. Cảnh Báo Rủi Ro & Đề Xuất Khắc Phục (Risks & Recommendations)
- Liệt kê các rủi ro phát hiện được (nếu có): nguy cơ mất dữ liệu, điểm đứt gãy luồng, trường hợp null-pointer, timeout.
- Đưa ra hướng xử lý cụ thể cho từng rủi ro.
- Nếu là luồng mới hoặc quan trọng, lưu tài liệu sơ đồ vào `docs/architecture/system-flows/[feature-code]-flow.md`.

---
name: plan-feature
description: Khảo sát, hoạch định kiến trúc, sinh mã định danh duy nhất (FEAT-[MODULE]-[NUMBER]) và xuất bản tài liệu kế hoạch cho tính năng mới. Dùng khi người dùng gõ /plan-feature hoặc yêu cầu lên kế hoạch phát triển tính năng.
---

# Skill `/plan-feature` — Lập Kế Hoạch Phát Triển Tính Năng (Feature Planning)

## 1. Mục Đích & Nguyên Tắc Hoạt Động

Lệnh `/plan-feature <Tên hoặc Mô tả Tính Năng>` thực hiện khảo sát toàn diện, phân tích kiến trúc, tự động cấp phát mã định danh duy nhất cho tính năng (`FEAT-[MODULE]-[NUMBER]`), đăng ký vào Local DB và xuất bản file kế hoạch chi tiết tại `docs/features/[module]/[feature-code]-[slug]/plan.md`.

Tuân thủ nguyên tắc **Ưu tiên tài liệu (Docs-First Principle)**:
- Luôn khảo sát tài liệu trong `docs/` trước để nắm bắt nghiệp vụ và kiến trúc.
- Chỉ đọc mã nguồn khi tài liệu còn thiếu hoặc cần đối chiếu trạng thái kỹ thuật thực tế (schema database, interface, reusable components).

---

## 2. Quy Trình Thực Thi Chi Tiết (Execution Workflow)

```mermaid
flowchart TD
    A["Nhận lệnh /plan-feature"] --> B["1. Xác định Module & Sinh Feature Code"]
    B --> C["2. Ghi bản ghi vào Local DB (docs/features/features-db.json)"]
    C --> D["3. Khảo sát tài liệu docs/ & đối chiếu codebase"]
    D --> E["4. Xuất bản file docs/features/[module]/[feature-code]-[slug]/plan.md"]
    E --> F["5. Báo cáo kế hoạch cho người dùng kèm link file"]
```

### Bước 1: Xác Định Module & Cấp Phát Mã Tính Năng
1. Xác định tên module tương ứng với tính năng (ví dụ: `AUTH`, `ORDER`, `COURSE`, `LEAD`, `HOMEPAGE`, `SETTINGS`).
2. Sử dụng công cụ Local DB để lấy mã tính năng tiếp theo không trùng lặp:
   ```bash
   python3 .agents/scripts/feature_db.py create --module <MODULE> --title "<Tên tính năng>"
   ```
   Lệnh này tự động sinh mã `FEAT-[MODULE]-[NUMBER]` (ví dụ: `FEAT-HOMEPAGE-001`), khởi tạo thư mục `docs/features/[module]/[feature-code]-[slug]/` và tạo các file sẵn sàng:
   - `plan.md`
   - `technical-spec.md`
   - `changelog.md`

### Bước 2: Khảo Sát Tài Liệu & Codebase
1. **Đọc tài liệu trước**:
   - `docs/API_ENDPOINTS.md` (nếu có)
   - `docs/architecture/` và `docs/rules/active-rules.md`
2. **Khảo sát mã nguồn (nếu cần)**:
   - Schema database / migrations
   - Models, Repositories, Services hiện có để tái sử dụng
   - Types, Components giao diện có sẵn

### Bước 3: Xuất Bản Kế Hoạch Chi Tiết Vào `plan.md`
Thẩm định độ phức tạp của task theo 3 cấp độ:
- **🟢 LOW** (Sửa text, copy, dịch i18n, CSS, đổi vị trí component, sửa logic 1 file độc lập) -> Cấu hình: `Gemini Flash / Flash-Lite`, Thinking: `Low/Off`.
- **🟡 MEDIUM** (CRUD cơ bản, modal form mới, thêm cột bảng, bộ lọc dữ liệu, kết nối API có sẵn, 2–4 files) -> Cấu hình: `Gemini Flash`, Thinking: `Tiêu chuẩn`.
- **🔴 HIGH** (Auth, RBAC, Thanh toán, Migration DB cấu trúc lớn, refactor luồng đa repo, lỗi ẩn bất đồng bộ) -> Cấu hình: `Gemini Pro` hoặc `/boost`, Thinking: `Tối đa`.

Cập nhật nội dung đầy đủ vào file `docs/features/[module]/[feature-code]-[slug]/plan.md` theo đúng cấu trúc bắt buộc:

```markdown
# Implementation Plan: [FEAT-XXX-YYY] - [Tên Tính Năng]

- **Mã tính năng**: [FEAT-XXX-YYY]
- **Mục tiêu tính năng**: Tóm tắt ngắn gọn phạm vi và giá trị đạt được.
- **Trạng thái**: Planned
- **Phạm vi phụ trách**: Backend / Frontend / Full-stack (hoặc service cụ thể)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: [ 🟢 LOW | 🟡 MEDIUM | 🔴 HIGH ]
- **Cấu hình tối ưu**: [ Model: Gemini Flash-Lite / Flash / Pro ] | [ Thinking: Low / Medium / High ]
- **Lý do**: [ Phân tích ngắn gọn phạm vi file, rủi ro database / logic nghiệp vụ ]
- **Hành động đề xuất cho bạn**: [ Hướng dẫn người dùng đổi sang chế độ tương ứng trên UI trước khi gõ /execute ]

---

## 1. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| Backend | src/... / api/... | Created / Modified | Khai báo Model, Service, Endpoint |
| Frontend | src/... / components/... | Created / Modified | Giao diện, Form state, API client |

---

## 2. Chi Tiết API (API Specifications)

### API Tạo Mới (New Endpoints)
- **Method & Route**: `POST /api/v1/resource-items`
- **Request Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "name": "string",
    "status": "string"
  }
  ```
- **Response Schema** (Envelope chuẩn):
  ```json
  {
    "success": true,
    "data": { "id": 1, "name": "string" },
    "message": "Resource created successfully"
  }
  ```

### API Chỉnh Sửa (Modified Endpoints)
- **Route**: `PUT /api/v1/resource-items/{id}`
- **Thay đổi**: Bổ sung trường dữ liệu `priority: number`, cập nhật validation rules.

---

## 3. Phương Án Giải Quyết & Từng Bước Thực Hiện (Execution Roadmap)

### 3.1. Tầng Dữ Liệu & Database (Data Layer)
- Tạo migration cho bảng dữ liệu.
- Cấu hình Eloquent Model, relationships, fillable và casting.

### 3.2. Tầng Logic Nghiệp Vụ & Service (Business Logic Layer)
- Xây dựng FormRequest validate dữ liệu đầu vào.
- Hiện thực Repository & Service xử lý logic, transaction.
- Viết API Controller trả về ApiResponse envelope chuẩn.

### 3.3. Tầng Giao Diện Người Dùng (UI / Presentation Layer)
- Khai báo DTOs & TypeScript Interfaces.
- Viết Repository Client giao tiếp API.
- Xây dựng hoặc tích hợp Components giao diện tuân thủ nghiêm ngặt Design System và Core System Rules (không tự ý thêm layout/màu sắc/helperText ngoài phạm vi).

---

## 4. Ràng Buộc Kỹ Thuật & Quy Chuẩn Bắt Buộc
- Tuyệt đối không viết comment trong code (Zero-Comment Policy).
- Naming conventions: camelCase cho biến/hàm, PascalCase cho Class/Type, kebab-case cho API.
- Tuân thủ nguyên tắc tự chủ: Thực hiện qua lệnh `/execute [FEAT-XXX-YYY]`.
```

### Bước 4: Trình Bày Cho Người Dùng
- Báo cáo rõ mã tính năng đã cấp phát (ví dụ: `FEAT-AUTH-001`).
- Đính kèm đường dẫn trực tiếp (Markdown link file://) đến file `plan.md`.
- **Bắt buộc hiển thị bảng Khuyến nghị Chế độ Thực thi (Low/Medium/High)** và nhắc người dùng chuyển đổi Model/Thinking phù hợp trên giao diện để tối ưu token trước khi triển khai.
- Hướng dẫn bước tiếp theo: Sử dụng lệnh `/execute <feature-code>` để triển khai.

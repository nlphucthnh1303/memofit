---
name: write-docs
description: Tạo mới hoặc chuẩn hóa tài liệu kỹ thuật theo hệ thống thư mục quy chuẩn: docs/features/[module]/[feature-code]-[slug]/ (plan.md, technical-spec.md, changelog.md) hoặc docs/architecture/ (system flows). Dùng khi người dùng gõ /write-docs [feature-code | system].
---

# Skill `/write-docs` — Tạo Mới & Chuẩn Hóa Tài Liệu (Technical Documentation)

## 1. Mục Đích & Nguyên Tắc Hoạt Động
Lệnh `/write-docs [feature-code | system]` dùng để khởi tạo, cập nhật hoặc chuẩn hóa toàn bộ tài liệu kỹ thuật của dự án, đảm bảo tuân thủ nghiêm ngặt cây thư mục tài liệu thống nhất, không để tài liệu phân mảnh hoặc nằm rải rác.

### Cây Thư Mục Tài Liệu Quy Chuẩn (`/docs`):
```
docs/
├── architecture/
│   └── system-flows/
├── features/
│   └── [module-name]/
│       └── [feature-code]-[feature-slug]/
│           ├── plan.md
│           ├── technical-spec.md
│           └── changelog.md
├── rules/
│   └── active-rules.md
└── summaries/
    └── [session-date]-[session-id].md
```

---

## 2. Quy Trình Thực Thi Chi Tiết (Execution Workflow)

### Trường Hợp 1: `/write-docs <feature-code>`
1. **Kiểm tra & Lấy metadata**:
   - Truy vấn Local DB:
     ```bash
     python3 .agents/scripts/feature_db.py get <feature-code>
     ```
   - Xác định đường dẫn thư mục: `docs/features/[module]/[feature-code]-[slug]/`.
2. **Khởi tạo hoặc cập nhật bộ 3 file tài liệu**:
   - **`plan.md`**: Kế hoạch triển khai, ma trận file cần sửa, đặc tả API, lộ trình từng bước (Data -> Logic -> UI).
   - **`technical-spec.md`**: Đặc tả kỹ thuật chuyên sâu, sơ đồ luồng dữ liệu (Mermaid), chi tiết DTOs, bảng database, validation rules và xử lý ngoại lệ.
   - **`changelog.md`**: Nhật ký các mốc thay đổi theo ngày giờ, ghi chú chi tiết công việc đã thực hiện.
3. **Đảm bảo tính nhất quán**:
   - Tiêu đề rõ ràng, phân cấp Markdown mạch lạc (`#`, `##`, `###`).
   - Cập nhật trường `updatedAt` trong Local DB.

### Trường Hợp 2: `/write-docs system`
1. **Kiểm tra các thư mục cốt lõi**:
   - `docs/architecture/system-flows/`: Khởi tạo và cập nhật sơ đồ luồng dữ liệu hệ sinh thái (tương tác giữa frontend, backend, database, external services).
   - `docs/rules/active-rules.md`: Đồng bộ bộ quy tắc cốt lõi và các quy tắc mới nhất.
   - `docs/API_ENDPOINTS.md`: Chuẩn hóa danh sách API toàn hệ thống.
2. **Kiểm tra tính toàn vẹn**:
   - Đảm bảo không còn tài liệu nằm sai vị trí ngoài cấu trúc quy chuẩn.

---

## 3. Báo Cáo Kết Quả
- Liệt kê các file tài liệu đã được khởi tạo hoặc chuẩn hóa kèm clickable Markdown link (`file://`).
- Tóm tắt các mục chính vừa được cập nhật.

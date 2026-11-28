---
name: fix-bug
description: Sửa lỗi phát sinh theo phân loại cụ thể: /fix-bug <ui | logic> <feature-code>. Sửa lỗi giao diện (ui) hoặc thuật toán/API/database (logic), tuân thủ nghiêm ngặt quy tắc cấm comment trong code và không tự ý bổ sung UI thừa.
---

# Skill `/fix-bug` — Sửa Lỗi Tính Năng Theo Phân Loại (Bug Resolution)

## 1. Mục Đích & Nguyên Tắc Hoạt Động
Lệnh `/fix-bug <ui | logic> <feature-code>` dùng để định vị, điều tra nguyên nhân gốc rễ và sửa chữa dứt điểm lỗi phát sinh theo phân loại cụ thể của tính năng.

### Phân Loại Tham Số Bắt Buộc:
- `ui`:
  - Phạm vi: Sửa chữa layout bị vỡ, lỗi hiển thị responsive, CSS styling, HTML cấu trúc, component rendering sai trạng thái (loading/empty/error).
  - ⚠️ **Ràng buộc UI nghiêm ngặt**: Chỉ khắc phục đúng sai sót hiển thị của thiết kế hiện hữu. **Tuyệt đối không tự ý thêm bớt component, layout, màu sắc, animation, modal, helperText** ngoài phạm vi bug fix nếu chưa được phép.
- `logic`:
  - Phạm vi: Lỗi thuật toán xử lý dữ liệu, lỗi bất đồng bộ (async/await, promise race), tính toán sai số, lỗi validate FormRequest, lỗi API endpoint hoặc lỗi truy vấn database (query performance, relation mismatch).

> ⚠️ **Quy chuẩn mã nguồn khi sửa lỗi**:
> - **Cấm viết comment trong code**: Tuyệt đối không thêm bất kỳ comment nào (`// fix bug`, `# bugfix`, `/* updated */`) vào mã nguồn. Mọi giải thích nguyên nhân và giải pháp phải được trình bày tại phản hồi ngoài.
> - **Đúng trọng tâm**: Sửa trực tiếp vào file gây lỗi, không làm lan sang các tính năng khác.

---

## 2. Quy Trình Thực Thi Chi Tiết (Execution Workflow)

```mermaid
flowchart TD
    A["Nhận lệnh /fix-bug &lt;ui | logic&gt; &lt;feature-code&gt;"] --> B["1. Tra cứu tính năng & Đọc tài liệu liên quan"]
    B --> C["2. Tái hiện & Phân tích nguyên nhân gốc rễ (Root Cause)"]
    C --> D{"Loại lỗi: ui hay logic?"}
    D -->|ui| E["Sửa lỗi CSS/Layout/Rendering (Giữ nguyên cấu trúc UI hiện hữu)"]
    D -->|logic| F["Sửa lỗi thuật toán/API/Database (Zero-Comment Policy)"]
    E --> G["3. Kiểm thử hồi quy (Build / Test / Render check)"]
    F --> G
    G --> H["4. Cập nhật changelog.md của tính năng"]
    H --> I["5. Báo cáo nguyên nhân & cách khắc phục ra bên ngoài"]
```

### Bước 1: Định Vị Lỗi Theo Mã Tính Năng
1. Tra cứu metadata tính năng:
   ```bash
   python3 .agents/scripts/feature_db.py get <feature-code>
   ```
2. Mở file `technical-spec.md` và `plan.md` của tính năng để nắm bắt luồng chuẩn.
3. Thu thập bằng chứng lỗi: Log server, console error, HTTP response hoặc mô tả hiện tượng.

### Bước 2: Phân Tích Nguyên Nhân Gốc Rễ (Root Cause Analysis)
- Tìm đúng điểm gây lỗi:
  - Nếu `ui`: Kiểm tra Tailwind classes, flexbox/grid, props truyền vào component, điều kiện hiển thị boolean.
  - Nếu `logic`: Kiểm tra data type mapping, null checks, điều kiện IF/ELSE, transaction DB, error handling.

### Bước 3: Thực Hiện Sửa Đổi Mã Nguồn
- Sửa trực tiếp tại các file liên quan.
- Đảm bảo mã nguồn sau khi sửa sạch sẽ, chuẩn cú pháp và không chứa bất kỳ dòng comment nào.

### Bước 4: Kiểm Thử Xác Minh
- Chạy kiểm tra: `npm run build` (Frontend) hoặc `php artisan test` (Backend).
- Đảm bảo lỗi ban đầu đã được giải quyết 100% và không phát sinh lỗi phụ.

### Bước 5: Cập Nhật Tài Liệu & Báo Cáo
1. Thêm bản ghi sửa lỗi vào `docs/features/[module]/[feature-code]-[slug]/changelog.md`:
   ```markdown
   ## [YYYY-MM-DD] Bugfix (<ui|logic>): [Mô tả ngắn gọn]
   - Nguyên nhân: ...
   - Cách khắc phục: ...
   ```
2. Báo cáo cho người dùng với cấu trúc 3 phần rõ ràng:
   - 🐞 **Nguyên nhân gốc rễ (Root Cause)**.
   - 🛠️ **Phương án khắc phục đã áp dụng (Solution)**.
   - 📋 **Danh sách file đã sửa** kèm Markdown link `file://`.

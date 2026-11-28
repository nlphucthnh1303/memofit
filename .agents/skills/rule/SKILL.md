---
name: rule
description: Cập nhật, mở rộng bộ quy tắc ứng xử và ràng buộc của Agent. Đảm bảo không mâu thuẫn với 3 quy tắc cốt lõi và tự động cập nhật vào docs/rules/active-rules.md. Dùng khi người dùng gõ /rule <Nội dung quy tắc mới>.
---

# Skill `/rule` — Cập Nhật & Mở Rộng Quy Tắc Hệ Thống (Agent Rule Management)

## 1. Mục Đích & Nguyên Tắc Hoạt Động
Lệnh `/rule <Nội dung quy tắc mới>` cho phép người dùng định nghĩa, mở rộng hoặc siết chặt các ràng buộc kỹ thuật của AI Agent trong toàn bộ workspace.

> ⚠️ **Quy tắc thẩm định bắt buộc**:
> - Quy tắc mới **tuyệt đối không được mâu thuẫn** với 3 quy tắc cốt lõi ban đầu:
>   1. Cấm viết comment trong code.
>   2. Quy chuẩn đặt tên (`camelCase`, `PascalCase`, `kebab-case`).
>   3. Cấm tùy tiện sửa đổi hoặc bổ sung UI.
> - Nếu phát hiện có sự mâu thuẫn, Agent phải từ chối áp dụng và giải thích rõ xung đột cho người dùng.

---

## 2. Quy Trình Thực Thi Chi Tiết (Execution Workflow)

```mermaid
flowchart TD
    A["Nhận lệnh /rule &lt;Nội dung quy tắc mới&gt;"] --> B["1. Thẩm định đối chiếu với 3 quy tắc cốt lõi"]
    B --> C{"Có mâu thuẫn không?"}
    C -->|CÓ| D["Báo cáo xung đột & Từ chối áp dụng"]
    C -->|KHÔNG| E["2. Ghi nhận quy tắc vào bộ nhớ phiên làm việc (Active Memory)"]
    E --> F["3. Tự động ghi vào file docs/rules/active-rules.md"]
    F --> G["4. Phản hồi xác nhận thành công"]
```

### Bước 1: Thẩm Định Nội Dung Quy Tắc
- Kiểm tra xem quy tắc mới có yêu cầu viết comment trong code hay phá vỡ chuẩn đặt tên hay tự ý sửa UI hay không.
- Nếu hợp lệ, chuyển sang Bước 2.

### Bước 2: Kích Hoạt Tức Thì Vào Bộ Nhớ Phiên (Active Memory)
- Agent ghi nhận quy tắc mới vào context hiện hành và tuân thủ ngay lập tức cho các tác vụ tiếp theo trong phiên.

### Bước 3: Đồng Bộ Vào File Lưu Trữ
- Mở file `docs/rules/active-rules.md`.
- Thêm quy tắc mới vào phần tương ứng với tiêu đề, ngày giờ áp dụng và mô tả chi tiết:
  ```markdown
  ### [Quy Tắc Mới]: [Tên Quy Tắc] (Áp dụng: YYYY-MM-DD)
  - Mô tả: ...
  - Phạm vi áp dụng: ...
  ```

### Bước 4: Xác Nhận Với Người Dùng
- Báo cáo quy tắc đã được kích hoạt thành công kèm đường dẫn trực tiếp đến file `docs/rules/active-rules.md`.

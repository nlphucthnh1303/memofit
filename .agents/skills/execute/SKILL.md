---
name: execute
description: Hiện thực hóa mã nguồn cho một tính năng đã có kế hoạch (plan.md). Triển khai code theo từng bước, tuân thủ nghiêm ngặt quy tắc cấm comment và chuẩn đặt tên, sau đó cập nhật trạng thái Local DB.
---

# Skill `/execute` — Triển Khai Tính Năng Từ Kế Hoạch (Feature Execution)

## 1. Mục Đích & Nguyên Tắc Hoạt Động
Lệnh `/execute <feature-code>` chuyển đổi kế hoạch đã hoạch định tại `plan.md` thành mã nguồn hoàn chỉnh trong các repository tương ứng.

> ⚠️ **Quy chuẩn bắt buộc trong quá trình code**:
> 1. **Tuyệt đối không viết comment trong code**: Cấm `//`, `/* */`, `<!-- -->`, `#`, docstring nội bộ. Code phải tự tường minh.
> 2. **Chuẩn đặt tên**: Biến/hàm dùng `camelCase`, Class/Interface/Type dùng `PascalCase`, API dùng `kebab-case`.
> 3. **Cấm tùy tiện sửa/bổ sung UI**: Không thêm component, layout, màu sắc, animation, modal, helperText ngoài phạm vi kế hoạch.
> 4. **Tự chủ tuyệt đối**: Làm liên tục từ đầu đến cuối, không dừng lại hỏi ý kiến trung gian.

---

## 2. Quy Trình Thực Thi Chi Tiết (Execution Workflow)

```mermaid
flowchart TD
    A["Nhận lệnh /execute &lt;feature-code&gt;"] --> B["1. Tra cứu Local DB & Đọc plan.md"]
    B --> C["2. Cập nhật trạng thái Local DB -> In-Progress"]
    C --> D["3. Triển khai code theo từng bước (DB -> Logic -> UI)"]
    D --> E["4. Kiểm thử tự động (Build / Typecheck / Tests)"]
    E --> F["5. Cập nhật Local DB -> Completed & Đồng bộ changelog.md"]
    F --> G["6. Báo cáo kết quả hoàn thành"]
```

### Bước 1: Tra Cứu Kế Hoạch
1. Đọc metadata từ Local DB:
   ```bash
   python3 .agents/scripts/feature_db.py get <feature-code>
   ```
2. Đọc file `plan.md` tương ứng tại `docs/features/[module]/[feature-code]-[slug]/plan.md`.
3. Nắm rõ:
   - Danh sách file cần chỉnh sửa / tạo mới.
   - Chi tiết API và schema payload.
   - Các giai đoạn kỹ thuật (Data -> Logic -> UI).

### Bước 2: Cập Nhật Trạng Thái Bắt Đầu
Cập nhật trạng thái trong Local DB thành `In-Progress`:
```bash
python3 .agents/scripts/feature_db.py update-status <feature-code> In-Progress
```

### Bước 3: Triển Khai Mã Nguồn
1. **Tầng Dữ Liệu & Backend**:
   - Viết migration, Model, FormRequest, Repository, Service, Controller.
   - Kiểm tra kỹ không để lại bất kỳ dòng comment nào trong code.
2. **Tầng Giao Diện & Tích Hợp**:
   - Viết DTO types, API client repository, UI components, page integration.
   - Đảm bảo form và UI tuân thủ đúng chuẩn, không tự tiện thêm `helperText` hay styling thừa.

### Bước 4: Kiểm Thử & Xác Minh
Chạy build hoặc test tương ứng với repository:
- Backend: `composer test` hoặc `php artisan test`
- Frontend: `npm run build` hoặc `npm run typecheck`
Khắc phục ngay nếu có lỗi biên dịch hoặc lỗi cú pháp.

### Bước 5: Cập Nhật Trạng Thái Hoàn Thành
1. Cập nhật Local DB thành `Completed`:
   ```bash
   python3 .agents/scripts/feature_db.py update-status <feature-code> Completed
   ```
2. Cập nhật file `changelog.md` của tính năng (`docs/features/[module]/[feature-code]-[slug]/changelog.md`):
   - Ghi nhận ngày giờ hoàn thành, danh sách file đã tạo/sửa đổi.

### Bước 6: Báo Cáo Kết Quả Cho Người Dùng
- Tóm tắt các module đã hoàn tất.
- Danh sách file đã tạo và sửa đổi kèm liên kết Markdown `file://`.
- Xác nhận trạng thái tính năng đã chuyển sang `Completed`.

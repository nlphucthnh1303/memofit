---
name: update
description: Cập nhật hoặc mở rộng tính năng đã tồn tại dựa theo mã tính năng (FEAT-[MODULE]-[NUMBER]). Phân tích tác động lan truyền, cập nhật code và đồng bộ hóa tài liệu kỹ thuật cùng changelog.md. Dùng khi người dùng gõ /update <feature-code>.
---

# Skill `/update` — Cập Nhật & Mở Rộng Tính Năng (Feature Update)

## 1. Mục Đích & Nguyên Tắc Hoạt Động
Lệnh `/update <feature-code>` cho phép nâng cấp, chỉnh sửa hoặc mở rộng một tính năng đã tồn tại trong hệ sinh thái.

> ⚠️ **Quy chuẩn bắt buộc**:
> 1. **Tuân thủ 3 quy tắc hệ thống**: Cấm comment trong code, tuân thủ chuẩn đặt tên, cấm tùy tiện sửa/thêm UI.
> 2. **Phân tích tác động lan truyền (Impact Analysis)**: Luôn đánh giá các module, API, caller đang sử dụng tính năng này trước khi sửa đổi.
> 3. **Đồng bộ tài liệu**: Bắt buộc cập nhật file `technical-spec.md` và `changelog.md` của chính tính năng đó.

---

## 2. Quy Trình Thực Thi Chi Tiết (Execution Workflow)

```mermaid
flowchart TD
    A["Nhận lệnh /update &lt;feature-code&gt;"] --> B["1. Đọc metadata Local DB & tài liệu tính năng"]
    B --> C["2. Phân tích tác động lan truyền (Impact Analysis)"]
    C --> D["3. Thực hiện sửa đổi mã nguồn (Zero-Comment Policy)"]
    D --> E["4. Kiểm thử hồi quy (Build / Test)"]
    E --> F["5. Đồng bộ technical-spec.md & changelog.md"]
    F --> G["6. Cập nhật Local DB (updatedAt) & Báo cáo kết quả"]
```

### Bước 1: Thu Thập Ngữ Cảnh & Đọc Tài Liệu
1. Tra cứu thông tin tính năng từ Local DB:
   ```bash
   python3 .agents/scripts/feature_db.py get <feature-code>
   ```
2. Đọc các tài liệu hiện hành của tính năng:
   - `docs/features/[module]/[feature-code]-[slug]/plan.md`
   - `docs/features/[module]/[feature-code]-[slug]/technical-spec.md`
   - `docs/features/[module]/[feature-code]-[slug]/changelog.md`

### Bước 2: Phân Tích Tác Động Lan Truyền (Impact Analysis)
1. Xác định các file mã nguồn hiện tại đang thực thi tính năng.
2. Tìm kiếm các component, routes, hoặc services đang gọi hoặc phụ thuộc vào tính năng này (Consumers & Callers).
3. Đảm bảo thay đổi giữ được tính tương thích ngược (backward compatibility) và không gây breaking changes cho các luồng nghiệp vụ khác.

### Bước 3: Cập Nhật Mã Nguồn
1. Thực hiện chỉnh sửa mã nguồn một cách chính xác, tinh gọn.
2. Nghiêm cấm mọi hình thức comment trong code (`//`, `/* */`, `#`, `<!-- -->`).
3. Tuân thủ đúng chuẩn đặt tên (`camelCase`, `PascalCase`, `kebab-case`).

### Bước 4: Kiểm Thử & Kiểm Tra Hồi Quy
Chạy lệnh kiểm tra tính hợp lệ của mã nguồn:
- `npm run build` hoặc `npm run typecheck` (Frontend)
- `composer test` hoặc `php artisan test` (Backend)

### Bước 5: Đồng Bộ Hóa Tài Liệu & Changelog
1. Cập nhật file `technical-spec.md` nếu có thay đổi về kiến trúc, schema payload hoặc luồng dữ liệu.
2. Thêm ghi chú phiên bản mới vào `changelog.md` của tính năng:
   ```markdown
   ## [YYYY-MM-DD] Cập nhật tính năng: [Tóm tắt thay đổi]
   - Chi tiết thay đổi 1
   - Chi tiết thay đổi 2
   - Các file bị ảnh hưởng
   ```
3. Cập nhật `updatedAt` trong Local DB:
   ```bash
   python3 .agents/scripts/feature_db.py update-status <feature-code> Completed
   ```

### Bước 6: Báo Cáo Kết Quả
- Liệt kê tóm tắt các điểm đã cập nhật.
- Bảng danh sách các file đã sửa đổi kèm hyperlink Markdown `file://`.
- Link trực tiếp đến `changelog.md` đã cập nhật.

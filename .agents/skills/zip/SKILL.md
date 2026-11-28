---
name: zip
description: Tóm tắt và đóng gói toàn bộ phiên hội thoại dài thành tài liệu lưu trữ tại docs/summaries/[YYYY-MM-DD]-[session-id].md để sẵn sàng giải phóng context window (/clear). Dùng khi người dùng gõ /zip.
---

# Skill `/zip` — Tóm Tắt & Đóng Gói Phiên Làm Việc (Session Packaging & Context Archiving)

## 1. Mục Đích & Nguyên Tắc Hoạt Động
Lệnh `/zip` dùng để kết xuất toàn bộ diễn biến, quyết định kỹ thuật, mã nguồn đã sửa đổi và các task còn dang dở của phiên hội thoại hiện tại thành một file tài liệu lưu trữ vĩnh viễn tại `docs/summaries/[YYYY-MM-DD]-[session-id].md`.

Sau khi chạy lệnh `/zip`, người dùng có thể an tâm sử dụng lệnh `/clear` để reset sạch context window mà không lo bị thất lạc bất kỳ thông tin quan trọng nào.

---

## 2. Quy Trình Thực Thi Chi Tiết (Execution Workflow)

```mermaid
flowchart TD
    A["Nhận lệnh /zip"] --> B["1. Trích xuất toàn bộ dữ liệu hội thoại & git status"]
    B --> C["2. Tổng hợp quyết định kỹ thuật & danh sách file tác động"]
    C --> D["3. Ghi nhận các pending tasks (công việc còn dang dở)"]
    D --> E["4. Tạo file docs/summaries/[YYYY-MM-DD]-[session-id].md"]
    E --> F["5. Báo cáo hoàn tất & Gợi ý lệnh /clear"]
```

### Bước 1: Thu Thập Thông Tin Phiên Làm Việc
1. Lấy ngày tháng hiện tại (`YYYY-MM-DD`) và Conversation ID (ví dụ: `79a27bda`).
2. Rà soát toàn bộ các quyết định kiến trúc, thảo luận kỹ thuật, yêu cầu của người dùng đã thực hiện trong session.
3. Chạy `git status` / `git diff --stat` để lấy danh sách chính xác các file đã tạo mới hoặc chỉnh sửa.

### Bước 2: Tạo File Tóm Tắt Theo Cấu Trúc Bắt Buộc
Khởi tạo file `docs/summaries/[YYYY-MM-DD]-[session-id].md` với cấu trúc sau:

```markdown
# Session Summary: [YYYY-MM-DD] - [Session ID]

- **Thời gian lưu trữ**: YYYY-MM-DD HH:mm:ss
- **Conversation ID**: [ID]
- **Trạng thái**: Archived

---

## 1. Mục Tiêu & Yêu Cầu Chính Của Phiên Làm Việc
- Tóm tắt 2-3 gạch đầu dòng về mục đích phiên làm việc.

---

## 2. Các Quyết Định Kỹ Thuật Then Chốt (Key Architectural Decisions)
- Ghi lại toàn bộ các quyết định về cấu trúc, DB schema, API design, xử lý logic.
- Không lược bỏ các ràng buộc quan trọng.

---

## 3. Danh Sách File Đã Tạo & Sửa Đổi (File Manifest)

| File | Hành động | Mục đích thay đổi |
|---|---|---|
| `path/to/file` | Created / Modified | Tóm tắt thay đổi |

---

## 4. Công Việc Còn Dang Dở (Pending Tasks / Next Steps)
Checklist các việc cần làm tiếp theo khi mở session mới:
- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

---

## 5. Hướng Dẫn Nạp Lại Ngữ Cảnh Cho Session Mới
Khi mở session mới sau khi `/clear`, nạp lại ngữ cảnh bằng lệnh:
> "Đọc tài liệu tóm tắt tại: docs/summaries/[YYYY-MM-DD]-[session-id].md và tiếp tục các pending tasks."
```

### Bước 3: Báo Cáo Kết Quả Cho Người Dùng
- Đính kèm đường dẫn Markdown `file://` trực tiếp đến file summary vừa tạo.
- Hướng dẫn người dùng có thể gõ `/clear` để làm mới context mà vẫn bảo toàn 100% kết quả công việc.

---
name: clear
description: Xóa sạch ngữ cảnh làm việc tạm thời, giải phóng bộ nhớ trao đổi và bắt đầu phiên làm việc mới độc lập, không mang theo các giả định hoặc context cũ từ các prompt trước đó. Dùng khi người dùng gõ /clear, /reset, /clean-memory.
---

# Skill `/clear` — Dọn Dẹp Bộ Nhớ & Làm Tươi Ngữ Cảnh (Context & Memory Flush)

## Mục Đích
Giải phóng hoàn toàn các ngữ cảnh trao đổi cũ, loại bỏ các biến tạm thời, trạng thái sửa đổi trước đó và bắt đầu một luồng làm việc mới hoàn toàn trong sạch (Clean Slate), giúp AI không bị phân tâm hoặc đọc lại những thông tin không còn liên quan từ các prompt trước.

## Quy Trình Xử Lý (Protocol)

Khi người dùng thực hiện lệnh `/clear`:

1. **Xả bỏ Context Tạm Thời (Flush Working Memory)**:
   - Hủy bỏ toàn bộ các giả định, biến tạm, chuỗi hành động dở dang hoặc kết luận từ các phiên/nhiệm vụ trước.
   - Không tự động liên kết các câu hỏi hoặc yêu cầu tiếp theo với ngữ cảnh của các prompt cũ trừ khi người dùng chủ động yêu cầu cụ thể.

2. **Khôi Phục Trạng Thái Ban Đầu (Clean Slate State)**:
   - Đặt lại trọng tâm quan sát vào file đang làm việc hiện tại và các quy chuẩn cốt lõi.
   - Tiếp nhận nhiệm vụ tiếp theo như một phiên làm việc độc lập mới.

3. **Phản Hồi Xác Nhận**:
   - Trả lời người dùng bằng thông báo ngắn gọn, rõ ràng rằng bộ nhớ đã được làm sạch và AI sẵn sàng nhận nhiệm vụ mới.

---

### Mẫu Phản Hồi Khi Nhận Lệnh `/clear`:
```markdown
🧹 **Bộ nhớ ngữ cảnh đã được dọn sạch thành công! (Context Flushed)**

- Các ngữ cảnh và giả định từ các tác vụ trước đã được xóa bỏ.
- Sẵn sàng tiếp nhận nhiệm vụ mới với trạng thái độc lập 100%.

Bạn cần tôi hỗ trợ công việc gì tiếp theo?
```

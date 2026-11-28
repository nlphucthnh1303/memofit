---
name: ask
description: Đặt câu hỏi truy vấn, giải thích kiến trúc hoặc tham khảo ý kiến kỹ thuật ở chế độ cách ly (Isolated Mode). Không làm thay đổi trạng thái phiên làm việc (session state) và chống loãng ngữ cảnh. Dùng khi người dùng gõ /ask <Nội dung câu hỏi>.
---

# Skill `/ask` — Truy Vấn Kỹ Thuật Chế Độ Cách Ly (Isolated Query)

## 1. Mục Đích & Nguyên Tắc Hoạt Động
Lệnh `/ask <Nội dung câu hỏi>` cung cấp không gian phản hồi kỹ thuật độc lập, cho phép người dùng hỏi đáp, tra cứu kiến trúc, tư vấn giải pháp kỹ thuật mà **không làm xáo trộn ngữ cảnh làm việc hiện tại của agent**.

> ⚠️ **Đặc tính chế độ cách ly (Isolated Mode)**:
> - **Không thay đổi trạng thái phiên (Session State)**: Không làm gián đoạn hoặc can thiệp vào các task đang thực thi dở dang (ví dụ: đang code dở một feature hay bugfix).
> - **Chống loãng ngữ cảnh (Zero Context Pollution)**: Không lưu giữ các biến tạm, giả định rời rạc hoặc thông tin phân nhánh vào pipeline xử lý chính của agent.
> - **Chỉ đọc (Read-only Analysis)**: Không tự ý chỉnh sửa file, không chạy các lệnh làm thay đổi trạng thái repository.

---

## 2. Quy Trình Phản Hồi (Workflow)

1. **Tiếp nhận câu hỏi**: Phân tích nội dung truy vấn của người dùng.
2. **Khảo sát nhanh**: Tra tài liệu bằng `python3 .agents/scripts/doc_engine.py search "<từ khóa>"`, không mở dò file trong `docs/`. Chỉ đọc file khi kết quả search trỏ đúng file mà đoạn trích chưa đủ (tối đa 3 file, không lần theo link bên trong).
3. **Phản hồi súc tích, trực diện**:
   - Giải thích bản chất vấn đề ngắn gọn.
   - Trích dẫn trực tiếp file/đường dẫn liên quan kèm Markdown link `file://`.
   - Đưa ra khuyến nghị kỹ thuật tối ưu theo chuẩn của hệ thống.
4. **Giữ nguyên trạng thái agent**: Kết thúc câu trả lời mà không ghi nhận bất kỳ task mới nào vào phiên làm việc chính.

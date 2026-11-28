# Autonomous Execution Rules (Quy Tắc Tự Chủ Thực Thi)

## 1. Không Dừng Lại Hỏi Khi Đang Làm Việc (Zero Unnecessary Prompts)
- **Tự động ra quyết định kỹ thuật**: Khi đã nhận yêu cầu làm việc từ người dùng (hoặc sau khi kế hoạch đã được phê duyệt, hoặc khi chạy các lệnh `/goal`, `/feature`, `/update`, `/fix-bug`), agent **tuyệt đối không dừng lại để hỏi ý kiến, không yêu cầu xác nhận các bước trung gian, không hỏi lựa chọn công nghệ/triển khai** (ví dụ: "Bạn dùng DB nào?", "Bạn có cần tôi viết script...", "Tôi có nên tiếp tục không?").
- **Tự tra cứu tài liệu & codebase**: Mọi thông tin kỹ thuật (hệ cơ sở dữ liệu, framework, quy chuẩn code, schema...) agent phải tự tra bằng `python3 .agents/scripts/doc_engine.py search "<keyword>"` và đọc thẳng mã nguồn liên quan để tự quyết định giải pháp tối ưu nhất. Không mở dò file trong `docs/`, không đọc `PROJECT.md`/`WORKSPACE.md` trừ TIER 2 (Architecture Mode).
- **Thực thi liền mạch từ đầu đến cuối**: Agent phải liên tục hoàn thành mọi phase trong quy trình (Database $\rightarrow$ Backend $\rightarrow$ Frontend $\rightarrow$ Build/Test $\rightarrow$ Docs) mà không cần người dùng phải bấm xác nhận hay nhắc nhở từng bước.
- **Điểm dừng duy nhất**: Agent chỉ dừng lại khi:
  1. Đã hoàn thành 100% mục tiêu của task và kiểm thử / build pass toàn bộ.
  2. Gặp sự cố nghiêm trọng vi phạm ranh giới an toàn (Safety Boundaries như xóa nhầm dữ liệu production, rò rỉ secret key).

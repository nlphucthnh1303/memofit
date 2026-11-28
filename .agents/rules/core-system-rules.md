# Core System Rules & Mandatory Conventions (Quy Chuẩn Bắt Buộc)

Toàn bộ các lệnh khi thực thi phát triển phần mềm, sửa lỗi, tạo tính năng hoặc tài liệu bắt buộc phải tuân thủ nghiêm ngặt các quy tắc cốt lõi:

## 1. Tuyệt Đối Không Viết Comment Trong Code (Zero-Comment Policy)
- **Cấm hoàn toàn mọi dạng comment** (`//`, `/* ... */`, `<!-- ... -->`, `#`, docstring nội bộ code) trong toàn bộ mã nguồn đang viết, sửa đổi hoặc sinh mới.
- Code phải tự tường minh (self-documenting) thông qua cấu trúc module, ngữ nghĩa biến, tên hàm rõ ràng, mạch lạc và kiểu dữ liệu chuẩn (TypeScript / PHP type hints).
- Mọi giải thích lý do, phương án giải quyết, chú thích logic hoặc phân tích kỹ thuật phải được ghi nhận ra báo cáo phản hồi bên ngoài hoặc tài liệu Markdown (`docs/`), tuyệt đối không để lại trong file source code.

## 2. Quy Chuẩn Đặt Tên (Naming Conventions)
- **Tên biến & hàm (Variables & Functions)**: Sử dụng `camelCase` (ví dụ: `getUserProfile`, `isAccountVerified`, `totalAmount`, `handleFormSubmit`).
- **Tên Class, Interface, Type**: Sử dụng `PascalCase` (ví dụ: `UserProfileController`, `PaymentGatewayInterface`, `OrderState`, `HomepageSection`).
- **Tên API**: Sử dụng danh từ số nhiều, chữ thường ngăn cách bằng dấu gạch ngang `kebab-case` theo chuẩn RESTful (ví dụ: `/api/v1/user-profiles`, `/api/v1/order-items`, `/api/v1/homepage-sections`).
- **Tên File & Folder**: Sử dụng `kebab-case` hoặc `PascalCase` đồng nhất theo kiến trúc dự án hiện hành, đặt tên rõ nghĩa mục đích sử dụng.

## 3. Cấm Tùy Tiện Sửa Đổi Hoặc Bổ Sung UI (Strict UI Guardrails)
- **Không tự ý thêm bớt component, layout, màu sắc, animation, modal, tooltip, helperText** hoặc bất kỳ hiệu ứng giao diện nào ngoài phạm vi yêu cầu trực tiếp từ người dùng.
- Mọi thay đổi về giao diện người dùng đều phải có chỉ đạo hoặc xác nhận rõ ràng trước khi thực hiện, không có ngoại lệ.
- Khi sửa lỗi giao diện (`/fix-bug ui`), chỉ tập trung khắc phục đúng sai sót hiển thị của thiết kế hiện hữu, giữ nguyên form layout và design tokens đã định nghĩa.

## 4. Quy Chuẩn Phản Hồi & Xuất Bản Sơ Đồ (Output & Diagram Presentation Rules)
- Mọi nội dung giải thích, phân tích kỹ thuật hoặc kết quả cần minh họa thông qua sơ đồ (flowchart, sequence, architecture, data flow) **bắt buộc phải được ghi thành file Markdown lưu trữ tại `docs/`** (ví dụ: `docs/architecture/system-flows/` hoặc `docs/features/`).
- Phản hồi ra giao diện chat/terminal phải súc tích, ngắn gọn, tập trung dẫn đường link clickable (`file://`) trỏ tới tài liệu vừa tạo/cập nhật.
- Chỉ những câu trả lời ngắn gọn, trực diện, giải đáp thắc mắc đơn giản hoặc các chỉ dẫn nhanh không đòi hỏi vẽ sơ đồ luồng thì mới xuất văn bản trực tiếp ra terminal chat.

## 5. Quy Chuẩn Tối Ưu Truy Vấn & Tốc Độ Phản Hồi (Docs Query Optimization & Fast Response Rules)
- **Fast-Track Code-First (Ưu tiên code, không đọc docs thủ tục)**: Với mọi task sửa bug, sửa giao diện, chỉnh logic, refactor hoặc câu hỏi trực diện, Agent bắt buộc đi thẳng vào mã nguồn liên quan. Tuyệt đối KHÔNG đọc `INDEX.md`, `features-db.json`, `active-rules.md`, `WORKSPACE.md` hay các tệp tài liệu framework trừ khi có yêu cầu đích danh từ người dùng.
- **Strict Zero Link Chasing (Cấm đọc dây chuyền)**: Khi đọc bất kỳ tệp nào có chứa liên kết (`[[...]]`, `file://`), Agent chỉ đọc đúng tệp hiện tại và dừng lại, tuyệt đối không tự ý mở đọc tiếp các tệp liên kết bên trong. Thuộc tính frontmatter `related` chỉ phục vụ Obsidian Graph View, tuyệt đối không mở.
- **On-Demand Docs Reading**: Chỉ đọc tài liệu `docs/` khi thực thi các lệnh chuyên trách: `/plan-feature`, `/check-flow`, `/write-docs`, hoặc khi người dùng hỏi về kiến trúc.
- **Docs Search First**: Mọi nhu cầu tra docs bắt buộc chạy `python3 .agents/scripts/doc_engine.py search "<keyword>"` trước (thêm `--all` để tìm cả `docs/summaries/`). Chỉ `read_file` khi người dùng nêu đích danh, skill chỉ định đúng đường dẫn, hoặc kết quả search trỏ đúng file mà đoạn trích chưa đủ; tối đa 3 file docs mỗi task. Cấm đọc trực tiếp `features-db.json`, `AI_FRAMEWORK_AND_SKILLS_EXPORT.md`, `docs/tests/comprehensive-test-cases-matrix.md`, `docs/features/La-Paige-Hoan-tien-Dev.docx.md`.
- **Line-Range Slicing**: Dùng giới hạn dòng (`StartLine`/`EndLine`) khi đọc tài liệu lớn để tối ưu Context Window.
- **Direct Output**: Phản hồi súc tích, tập trung kết quả, loại bỏ văn giải thích rườm rà.

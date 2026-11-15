---
id: rules-active-rules
layer: 3-leaf
keywords: ["active", "rules", "active-rules", "system_configurations"]
related_code: ["memofit-api", "memofit-web", "memofit-admin"]
ai_links: []
---

# Active Rules & System Constraints

## I. Ba Nguyên Tắc Cốt Lõi Bất Biến · Active Rules
1. **Tuyệt đối không viết comment trong code (Zero-Comment Policy)**: Cấm hoàn toàn mọi dạng comment trong toàn bộ mã nguồn (`//`, `/* */`, `<!-- -->`, `#`, docstring). Toàn bộ giải thích kỹ thuật lưu tại `docs/`.
2. **Quy chuẩn đặt tên (Naming Conventions)**: `camelCase` (biến/hàm), `PascalCase` (Class/Type/Component), `UPPER_SNAKE_CASE` (Hằng số/Env), `kebab-case` (REST API danh từ số nhiều).
3. **Cấm tùy tiện sửa đổi hoặc bổ sung UI (Strict UI Guardrails)**: Không thêm bớt component, layout bừa bãi. Tuyệt đối không tự ý thêm `helperText`.

---

## II. Quy Tắc Tự Chủ & Thực Thi Chống Gian Lận (Anti-Shortcut & Integrity) · Active Rules
1. **Không hỏi lại khi đang làm (Zero Unnecessary Prompts)**: Làm liên tục từ đầu đến cuối sau khi kế hoạch được phê duyệt.
2. **Tuyệt Đối Cấm Mock Data, Hardcode & Fallback (Zero Mock, Hardcode & Fallback Policy)**:
   - Cấm tạo dữ liệu giả lập (`mock.ts`, `dummy.json`, in-memory mock arrays).
   - Cấm hardcode URL, secrets, test tokens, hoặc ngưỡng tham số (toàn bộ phải qua `.env` hoặc bảng `system_configurations`).
   - Cấm khối `catch` tự sinh ID giả lập hoặc `setIsSuccess(true)`. Lỗi thật phải báo trung thực và hiển thị Error State.
3. **Bắt Buộc Tài Liệu Kiểm Thử Toàn Diện (`test-spec.md`)**:
   - Mọi task phải có `test-spec.md` với các kịch bản chống làm tắt, kiểm tra tính toàn vẹn DB thực tế, xử lý Empty State và lỗi ngoại lệ.
   - AI phải thực thi và ghi nhận bằng chứng kiểm thử thực tế vào `changelog.md` trước khi đánh dấu hoàn thành.
4. **Bắt Buộc Tích Hợp Swagger / OpenAPI Cho Mọi API**:
   - Tất cả endpoint trong `memofit-api` bắt buộc phải có tài liệu và test được trực tiếp trên giao diện Swagger UI (`/api-docs`).
5. **Cách Ly Repository (Repository Isolation)**: Chỉ thao tác trên repository được giao nhiệm vụ (`memofit-web`, `memofit-admin`, hoặc `memofit-api`).

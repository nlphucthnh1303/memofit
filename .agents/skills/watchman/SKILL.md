---
name: watchman
description: Khởi chạy và điều khiển Watchman MCP Passive UI Observer. Cú pháp: /watchman <host> run để khởi chạy phiên quan sát trên host chỉ định (ví dụ /watchman http://localhost:3100 run), cùng các tiện ích quản lý và phân tích timeline.
---

# Skill `/watchman` — Giám Sát & Ghi Nhận Hành Vi UI Với Watchman MCP

## 1. Mục Đích & Cú Pháp Lệnh

Skill `/watchman` điều khiển máy chủ **Watchman MCP** (Passive UI Observer) nhằm khởi chạy phiên trình duyệt Chromium headed có nhúng In-Browser HUD, tự động ghi nhận tương tác chuột, bàn phím, Dual-Snapshot (click & settled), telemetry network và console logs.

### Cú Pháp Chính:
```bash
/watchman <host> run
```
*Ví dụ*:
- `/watchman http://localhost:3100 run`
- `/watchman localhost:3100 run` (tự động chuẩn hóa thành `http://localhost:3100`)
- `/watchman http://localhost:3000 run`

### Các Lệnh Tiện Ích Mở Rộng:
- `/watchman list` hoặc `/watchman tasks`: Liệt kê các tác vụ đã ghi nhận.
- `/watchman analyze <task_name>`: Phân tích chi tiết chuỗi hành động và lỗi của task.
- `/watchman bug`: Trích xuất context lỗi mới nhất để chuẩn bị fix bug.
- `/watchman clear`: Xóa sạch lịch sử các phiên và task tạm thời.
- `/watchman task-begin <task_name>`: Bắt đầu ghi một tác vụ cụ thể từ CLI.
- `/watchman task-finish`: Kết thúc tác vụ đang ghi và lưu manifest.

---

## 2. Quy Trình Thực Thi `/watchman <host> run`

```mermaid
flowchart TD
    A["Nhận lệnh: /watchman <host> run"] --> B["Trích xuất & Chuẩn hóa URL <host>"]
    B --> C["Gọi MCP Tool: watchman-mcp / start_observer_session"]
    C --> D{"Khởi chạy thành công?"}
    D -->|Có| E["Thông báo trạng thái sẵn sàng & hiển thị HUD hướng dẫn"]
    D -->|Lỗi| F["Báo lỗi & kiểm tra tiến trình Chromium / Port"]
```

### Bước 1: Phân Tích & Chuẩn Hóa Tham Số
1. Tách chuỗi `<host>` từ câu lệnh của người dùng:
   - Nếu người dùng nhập `http://localhost:3100 run` -> host là `http://localhost:3100`.
   - Nếu người dùng nhập `localhost:3100 run` -> tự động bổ sung `http://` thành `http://localhost:3100`.
   - Nếu người dùng nhập domain không có protocol -> tự động bổ sung `http://` hoặc `https://`.

### Bước 2: Gọi MCP Tool `start_observer_session`
Sử dụng công cụ `call_mcp_tool` với thông số:
- **ServerName**: `watchman-mcp`
- **ToolName**: `start_observer_session`
- **Arguments**:
  ```json
  {
    "url": "<normalized_url>",
    "headless": false
  }
  ```

### Bước 3: Phản Hồi Người Dùng
1. Xác nhận phiên quan sát đã được mở trên trình duyệt Chromium.
2. Hiển thị đường dẫn lưu trữ artifacts: `/tmp/mcp-ui-observer/`.
3. Nhắc nhở các phím tắt nhanh trên trình duyệt:
   - `Alt + Shift + S`: Bắt đầu Task mới (`Begin Task`).
   - `Alt + Shift + F`: Gắn cờ báo lỗi nóng (`Flag Bug / Quick Note`).
   - `Alt + Shift + E`: Kết thúc Task (`Finish Task`).
4. Lưu ý tính năng phiên bản mới:
   - **Tối ưu Token Gemini**: Tự động lọc nhiễu console/network và áp dụng chiến lược Hybrid Visual (giảm 75–85% token ảnh).
   - **Bảo mật dữ liệu**: Tự động che giấu (`[REDACTED]`) các trường mật khẩu, token, OTP trên UI và Network.

---

## 3. Quy Trình Xử Lý Các Lệnh Tiện Ích

### Khi nhận `/watchman tasks` hoặc `/watchman list`:
- Gọi `call_mcp_tool` -> `watchman-mcp` / `list_recorded_tasks`.
- Trình bày bảng danh sách các task đã ghi nhận kèm thời gian và số bước.

### Khi nhận `/watchman analyze <task_name>`:
- Gọi `call_mcp_tool` -> `watchman-mcp` / `analyze_task_by_name` với `task_name`.
- Trích xuất tóm tắt timeline, các API bị lỗi (4xx, 5xx) và console error.

### Khi nhận `/watchman bug`:
- Gọi `call_mcp_tool` -> `watchman-mcp` / `get_latest_bug_context`.
- Chuyển giao context cho lệnh `/fix-bug` để xử lý dứt điểm.

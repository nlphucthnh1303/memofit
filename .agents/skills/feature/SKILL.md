---
name: feature
description: Phát triển tính năng mới cho dự án theo quy trình chuẩn AI Development Framework. Dùng khi người dùng gõ /feature hoặc yêu cầu tạo tính năng mới.
---

# Skill `/feature` — Phát Triển Tính Năng Mới (Feature Implementation)

## Mục Đích
Hướng dẫn lập kế hoạch, khảo sát codebase, thiết kế, lập trình, kiểm thử tự động và tài liệu hóa tính năng mới cho hệ thống, đảm bảo tính ổn định, tương thích ngược và chất lượng code cao nhất.

## Quy Trình Thực Hiện (Workflow)

1. **Xác định Ngữ Cảnh & Mục Tiêu**:
   - Xác định module hoặc service mục tiêu từ yêu cầu.
   - Kiểm tra kiến trúc hiện hành và các file liên quan trực tiếp.

2. **Khảo sát Codebase (Silent Survey)**:
   - Phân tích các components, controllers, services, models, routes hoặc API contracts hiện có liên quan đến tính năng mới.
   - Kiểm tra schema database, validation rules và authorization nếu có nghiệp vụ mới.

3. **Lập Kế Hoạch & Thiết Kế Kiến Trúc**:
   - Sử dụng `/plan-feature <tên>` để đăng ký Feature Code và xuất bản file `plan.md`.
   - Xác định danh sách các file tạo mới / sửa đổi theo ma trận tác động.

4. **Lập Trình & Tạo Mã Nguồn**:
   - **Backend**: Tuân thủ Clean Architecture, Service/Repository pattern, validation, API contracts.
   - **Frontend**: Tuân thủ Component-Driven architecture, strict typing, responsive design tokens.
   - **Tuyệt đối tuân thủ Zero-Comment Policy** (cấm mọi comment trong code).

5. **Kiểm Thử & Tự Sửa Lỗi (Verification & Testing)**:
   - Chạy lệnh build hoặc test của dự án (`npm run build`, `cargo check`, `pytest`, `go test`, `composer test`...).
   - Đảm bảo 100% không có lỗi biên dịch, không tạo regression bug.

6. **Đồng Bộ Tài Liệu & Báo Cáo**:
   - Đồng bộ trạng thái vào `docs/features/features-db.json` qua `python3 .agents/scripts/feature_db.py update-status --code <FEAT-CODE> --status Completed`.
   - Cập nhật `technical-spec.md` và `changelog.md`.
   - Báo cáo kết quả súc tích cho người dùng kèm clickable links đến các file đã tạo/sửa.

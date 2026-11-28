import json
import os
import re

def main():
    db_path = "/home/thnh/Documents/Projects/memofit/docs/features/features-db.json"
    with open(db_path, "r", encoding="utf-8") as f:
        db = json.load(f)
    
    features_list = db.get("features", [])
    features_by_code = {f["featureCode"]: f for f in features_list}

    raw_network = {
        "FEAT-SYSTEM-001": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": True,
            "blast": "HIGH",
            "predecessors": [],
            "successors": ["FEAT-CORE-001"],
            "contracts": "Monorepo Root Setup, Workspace Dependencies, Base Scripts",
            "chain_test": "Kiểm tra build độc lập và tích hợp 3 repository: memofit-api, memofit-web, memofit-admin"
        },
        "FEAT-CORE-001": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-SYSTEM-001"],
            "successors": ["FEAT-UI-001", "FEAT-UI-006", "FEAT-AUTH-002", "FEAT-AUTH-003", "FEAT-CURRICULUM-001", "FEAT-VOCABULARY-001", "FEAT-EXAM-001", "FEAT-MEDIA-001", "FEAT-BILLING-001"],
            "contracts": "Prisma Schema 28 bảng chuẩn 3NF, PostgreSQL Migrations, Prisma Client DTOs",
            "chain_test": "Kiểm tra migrate schema database lên PostgreSQL thực tế, verify 28 quan hệ bảng và index foreign keys"
        },
        "FEAT-UI-001": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-CORE-001"],
            "successors": ["FEAT-UI-002", "FEAT-UI-003", "FEAT-UI-004", "FEAT-UI-005"],
            "contracts": "CSS Variables, Design Tokens, Tailwind v4 semantic tokens, dark mode classes",
            "chain_test": "Kiểm tra nạp toàn bộ token màu sắc, spacing và typography trong DOM memofit-web"
        },
        "FEAT-UI-002": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UI-001"],
            "successors": ["FEAT-UI-003", "FEAT-UI-004", "FEAT-UI-005", "FEAT-UIWEB-001", "FEAT-UIWEB-002", "FEAT-UIWEB-003", "FEAT-UIWEB-004", "FEAT-UIWEB-005", "FEAT-UIWEB-006", "FEAT-UIWEB-008", "FEAT-UIWEB-018", "FEAT-UIWEB-021", "FEAT-UIWEB-025", "FEAT-UIWEB-027"],
            "contracts": "Base UI Primitives: Button, Input, Modal, Badge, Card, Avatar",
            "chain_test": "Render và test tương tác sự kiện chuẩn (onClick, onChange, onDismiss) của các primitives"
        },
        "FEAT-UI-003": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": False,
            "blast": "HIGH",
            "predecessors": ["FEAT-UI-002"],
            "successors": ["FEAT-UIWEB-007", "FEAT-UIWEB-015", "FEAT-UIWEB-017", "FEAT-UIWEB-019", "FEAT-UIWEB-023", "FEAT-UIWEB-026", "FEAT-UIWEB-028"],
            "contracts": "App Shell Responsive: Desktop Sidebar, Mobile BottomNav, Sticky Header",
            "chain_test": "Kiểm tra responsive viewport từ mobile (375px) đến desktop (1440px), kích hoạt navigation"
        },
        "FEAT-UI-004": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UI-002"],
            "successors": ["FEAT-UIWEB-001", "FEAT-UIWEB-007", "FEAT-UIWEB-009", "FEAT-UIWEB-011", "FEAT-UIWEB-014"],
            "contracts": "Framer Motion Animation Presets: 3D Flip Card, Spring Physics, Page Transition Layout",
            "chain_test": "Kiểm tra render animation 60fps không giật lag và graceful fallback khi prefers-reduced-motion"
        },
        "FEAT-UI-005": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UI-002"],
            "successors": ["FEAT-UIWEB-002", "FEAT-UIWEB-003", "FEAT-UIWEB-004", "FEAT-UIWEB-008", "FEAT-UIWEB-027"],
            "contracts": "Feedback States: SkeletonLoader, EmptyStateCard, ErrorAlertBanner, ToastNotification",
            "chain_test": "Kiểm tra chuyển trạng thái từ Loading (Skeleton) -> Success hoặc Error Alert trung thực kèm Retry"
        },
        "FEAT-UI-006": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-CORE-001"],
            "successors": ["FEAT-UI-007", "FEAT-UI-008", "FEAT-UIADM-001"],
            "contracts": "Angular Material 21 Custom Theme, Tailwind Admin Color Palette, Typography Tokens",
            "chain_test": "Kiểm tra tải toàn bộ theme palette trên Angular admin root app component"
        },
        "FEAT-UI-007": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UI-006"],
            "successors": ["FEAT-UIADM-002", "FEAT-UIADM-004", "FEAT-UIADM-006", "FEAT-UIADM-008", "FEAT-UIADM-013", "FEAT-UIADM-014", "FEAT-UIADM-016", "FEAT-UIADM-018", "FEAT-UIADM-020", "FEAT-UIADM-021", "FEAT-UIADM-022", "FEAT-UIADM-023"],
            "contracts": "Admin DataTable Toolbar, Filter Bar Component, Header Primary Action Slot",
            "chain_test": "Kiểm tra event lọc bảng, phân trang server-side và click nút Tạo Mới trên Header"
        },
        "FEAT-UI-008": {
            "sprint": "Sprint 0: Nền Tảng Kỹ Thuật & Design System",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UI-006"],
            "successors": ["FEAT-UIADM-001", "FEAT-UIADM-003", "FEAT-UIADM-005", "FEAT-UIADM-007", "FEAT-UIADM-009", "FEAT-UIADM-010", "FEAT-UIADM-011", "FEAT-UIADM-012", "FEAT-UIADM-015", "FEAT-UIADM-017", "FEAT-UIADM-019", "FEAT-UIADM-024", "FEAT-UIADM-025"],
            "contracts": "Admin Clean Form Controls, Reactive Forms Validation, Zero helperText enforcement",
            "chain_test": "Kiểm tra form validation errors, disabled submit state và không xuất hiện text gợi ý rác"
        },

        "FEAT-AUTH-001": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-SYSTEM-001"],
            "successors": ["FEAT-AUTH-002", "FEAT-AUTH-003"],
            "contracts": "Legacy Auth Module (Được thay thế bởi FEAT-AUTH-002 & FEAT-AUTH-003)",
            "chain_test": "Kiểm tra tương thích ngược và chuyển dịch phiên làm việc sang stateless JWT"
        },
        "FEAT-AUTH-002": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-CORE-001"],
            "successors": ["FEAT-AUTH-005", "FEAT-UIWEB-002", "FEAT-UIWEB-003", "FEAT-UIWEB-005"],
            "contracts": "POST /api/v1/auth/otp/send, POST /api/v1/auth/otp/verify, verification_tokens table",
            "chain_test": "Gửi OTP qua SMTP/Nodemailer, lưu hash trong DB, xác thực mã OTP chính xác trong 300s"
        },
        "FEAT-AUTH-003": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-CORE-001"],
            "successors": ["FEAT-AUTH-004", "FEAT-AUTH-005", "FEAT-RBAC-001", "FEAT-UIWEB-004", "FEAT-PROFILE-001", "FEAT-CRM-001"],
            "contracts": "POST /api/v1/auth/login, POST /api/v1/auth/refresh, JWT Stateless Payload, users table",
            "chain_test": "Đăng nhập nhận Access Token (15m) + Refresh Token (7d), kiểm tra refresh token rotation"
        },
        "FEAT-RBAC-001": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-AUTH-003"],
            "successors": ["FEAT-RBAC-002", "FEAT-AUTH-004", "FEAT-CONFIG-001", "FEAT-CURRICULUM-001", "FEAT-VOCABULARY-001", "FEAT-EXAM-001", "FEAT-MEDIA-001", "FEAT-BILLING-001", "FEAT-UIADM-001", "FEAT-UIADM-023"],
            "contracts": "Dynamic RBAC Middleware Guard, roles, permissions, user_roles tables",
            "chain_test": "Kiểm tra chặn quyền 403 Forbidden khi user không có role tương ứng truy cập protected route"
        },
        "FEAT-RBAC-002": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-RBAC-001"],
            "successors": ["FEAT-UIADM-023"],
            "contracts": "RBAC Management Spec, role matrix definition",
            "chain_test": "Kiểm tra schema gán quyền nhân viên quản trị"
        },
        "FEAT-AUTH-004": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": True,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-AUTH-003", "FEAT-RBAC-001"],
            "successors": ["FEAT-UIADM-001"],
            "contracts": "Admin Auth Guard, Angular CanActivateFn, AdminSession State",
            "chain_test": "Xác thực token admin và quyền routing guard ngăn chặn người dùng thường truy cập trang quản trị"
        },
        "FEAT-AUTH-005": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-AUTH-002", "FEAT-AUTH-003"],
            "successors": ["FEAT-UIWEB-002", "FEAT-UIWEB-004"],
            "contracts": "React Auth Context Provider, useAuth Hook",
            "chain_test": "Kiểm tra lưu trữ token và đồng bộ trạng thái đăng nhập trên client React"
        },
        "FEAT-CONFIG-001": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-RBAC-001"],
            "successors": ["FEAT-CONFIG-002", "FEAT-UIADM-012", "FEAT-UIADM-024"],
            "contracts": "GET/PUT /api/v1/system-configurations, system_configurations table",
            "chain_test": "Cập nhật tham số toàn cục trong DB và verify API đọc tham số mới không cần khởi động lại server"
        },
        "FEAT-CONFIG-002": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-CONFIG-001"],
            "successors": ["FEAT-UIADM-024"],
            "contracts": "Global Config Admin Spec",
            "chain_test": "Kiểm tra liên kết điều khiển tham số toàn cục"
        },
        "FEAT-UIWEB-001": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UI-002", "FEAT-UI-004"],
            "successors": ["FEAT-UIWEB-002", "FEAT-UIWEB-004"],
            "contracts": "Landing Page View State, CTA Button Navigation",
            "chain_test": "Click CTA 'Bắt đầu học ngay' điều hướng chính xác sang màn hình Đăng ký FEAT-UIWEB-002"
        },
        "FEAT-UIWEB-002": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-001", "FEAT-AUTH-002", "FEAT-UI-005"],
            "successors": ["FEAT-UIWEB-003"],
            "contracts": "RegisterFormDTO, POST /api/v1/auth/register, email validation",
            "chain_test": "Nhập form đăng ký hợp lệ, gọi API gửi OTP thực tế và mở modal FEAT-UIWEB-003"
        },
        "FEAT-UIWEB-003": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-002", "FEAT-AUTH-002"],
            "successors": ["FEAT-UIWEB-004"],
            "contracts": "VerifyOtpDTO, POST /api/v1/auth/otp/verify, paste 6-digit handler",
            "chain_test": "Nhập OTP 6 số hợp lệ, verify qua API thành công và chuyển học viên sang Đăng nhập FEAT-UIWEB-004"
        },
        "FEAT-UIWEB-004": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-003", "FEAT-AUTH-003"],
            "successors": ["FEAT-UIWEB-005", "FEAT-UIWEB-006", "FEAT-UIWEB-007", "FEAT-UIWEB-023", "FEAT-UIWEB-026"],
            "contracts": "LoginRequestDTO, LoginResponseDTO, localStorage JWT, AuthContext",
            "chain_test": "Đăng nhập tài khoản vừa tạo, lưu JWT hợp lệ và chuyển tiếp đến Onboarding hoặc Saga Map"
        },
        "FEAT-UIWEB-005": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIWEB-004", "FEAT-AUTH-002"],
            "successors": ["FEAT-UIWEB-004"],
            "contracts": "ForgotPasswordDTO, POST /api/v1/auth/password/reset",
            "chain_test": "Yêu cầu đặt lại mật khẩu qua OTP email và đăng nhập lại bằng mật khẩu mới"
        },
        "FEAT-UIWEB-006": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIWEB-004"],
            "successors": ["FEAT-UIWEB-007", "FEAT-UIWEB-020"],
            "contracts": "OnboardingSurveyDTO, POST /api/v1/users/onboarding",
            "chain_test": "Chọn mục tiêu học và trình độ, lưu khảo sát và điều hướng vào Saga Map hoặc Placement Test"
        },
        "FEAT-UIADM-001": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UI-008", "FEAT-AUTH-004", "FEAT-RBAC-001"],
            "successors": ["FEAT-UIADM-002", "FEAT-UIADM-006", "FEAT-UIADM-008", "FEAT-UIADM-014", "FEAT-UIADM-016", "FEAT-UIADM-018", "FEAT-UIADM-020", "FEAT-UIADM-023", "FEAT-UIADM-024"],
            "contracts": "AdminLoginDTO, POST /api/v1/auth/admin/login, AdminSessionState",
            "chain_test": "Đăng nhập quyền SUPER_ADMIN thành công, load sidebar menu quản trị và routing guard cho phép truy cập"
        },
        "FEAT-UIADM-023": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-001", "FEAT-RBAC-001", "FEAT-UI-007"],
            "successors": [],
            "contracts": "GET/PUT /api/v1/rbac/roles, GET /api/v1/rbac/permissions, roles matrix grid",
            "chain_test": "Cập nhật ma trận quyền hạn vai trò nhân viên trên giao diện và kiểm tra API RBAC cập nhật ngay"
        },
        "FEAT-UIADM-024": {
            "sprint": "Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động",
            "critical": False,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-001", "FEAT-CONFIG-001", "FEAT-UI-008"],
            "successors": [],
            "contracts": "GET/PUT /api/v1/system-configurations, key-value configuration grid",
            "chain_test": "Sửa tham số SM2_INTERVAL_MIN trên UI và verify API đọc giá trị mới chính xác"
        },

        "FEAT-CURRICULUM-001": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-CORE-001", "FEAT-RBAC-001"],
            "successors": ["FEAT-CURRICULUM-002", "FEAT-CURRICULUM-003", "FEAT-LEARNING-001", "FEAT-UIADM-002", "FEAT-UIWEB-007"],
            "contracts": "GET/POST/PUT/DELETE /api/v1/curriculum/paths, /api/v1/curriculum/units, cefr_levels, units tables",
            "chain_test": "Tạo lộ trình CEFR A1 -> C2 và chặng Unit, kiểm tra tính toàn vẹn khóa ngoại và thứ tự sắp xếp sort_order"
        },
        "FEAT-CURRICULUM-002": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-CURRICULUM-001"],
            "successors": ["FEAT-UIADM-002"],
            "contracts": "Curriculum Paths Admin Spec",
            "chain_test": "Kiểm tra liên kết quản trị lộ trình CEFR"
        },
        "FEAT-CURRICULUM-003": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-CURRICULUM-001"],
            "successors": ["FEAT-UIADM-004"],
            "contracts": "Unit Stages Management Spec",
            "chain_test": "Kiểm tra liên kết quản trị chặng học Units"
        },
        "FEAT-VOCABULARY-001": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-CORE-001", "FEAT-RBAC-001"],
            "successors": ["FEAT-VOCABULARY-002", "FEAT-VOCABULARY-003", "FEAT-AI-001", "FEAT-LEARNING-001", "FEAT-VOCABULARY-004", "FEAT-UIADM-006", "FEAT-UIADM-008", "FEAT-UIWEB-017"],
            "contracts": "GET/POST/PUT/DELETE /api/v1/vocabularies, /api/v1/topics, vocabularies, topics tables",
            "chain_test": "CRUD từ vựng chi tiết kèm âm thanh IPA, ví dụ và gán vào chủ đề topic tương ứng"
        },
        "FEAT-VOCABULARY-002": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-VOCABULARY-001"],
            "successors": ["FEAT-UIADM-006", "FEAT-UIADM-008"],
            "contracts": "Vocabulary Dictionary Admin Spec",
            "chain_test": "Kiểm tra liên kết từ điển từ vựng chi tiết"
        },
        "FEAT-VOCABULARY-003": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-VOCABULARY-001"],
            "successors": ["FEAT-UIADM-009"],
            "contracts": "POST /api/v1/vocabularies/bulk-import, excel/json parser stream",
            "chain_test": "Upload file Excel 500 từ vựng mẫu, kiểm tra parse transaction atomic và rollback khi có lỗi dòng"
        },
        "FEAT-VOCABULARY-004": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-VOCABULARY-001"],
            "successors": ["FEAT-UIWEB-017"],
            "contracts": "Personal Vocabulary Notebook Spec",
            "chain_test": "Kiểm tra bookmark từ vựng của học viên"
        },
        "FEAT-UIADM-002": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-001", "FEAT-CURRICULUM-001", "FEAT-UI-007"],
            "successors": ["FEAT-UIADM-003"],
            "contracts": "CEFRPathsTableDTO, GET /api/v1/curriculum/paths",
            "chain_test": "Hiển thị danh sách lộ trình CEFR từ API, lọc theo cấp độ và click nút thêm mở FEAT-UIADM-003"
        },
        "FEAT-UIADM-003": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-002", "FEAT-UI-008"],
            "successors": ["FEAT-UIADM-004"],
            "contracts": "CreateCefrLevelDTO, POST /api/v1/curriculum/levels",
            "chain_test": "Lưu cấp độ CEFR mới qua modal form, reload bảng và chuyển tiếp vào quản lý Units FEAT-UIADM-004"
        },
        "FEAT-UIADM-004": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-003", "FEAT-UI-007"],
            "successors": ["FEAT-UIADM-005"],
            "contracts": "UnitStagesTableDTO, GET /api/v1/curriculum/levels/:id/units",
            "chain_test": "Sắp xếp thứ tự các Unit (drag-drop sort_order) và click chọn Unit mở trình soạn thảo FEAT-UIADM-005"
        },
        "FEAT-UIADM-005": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-004", "FEAT-VOCABULARY-001", "FEAT-UI-008"],
            "successors": ["FEAT-LEARNING-001"],
            "contracts": "UpdateUnitContentDTO, PUT /api/v1/curriculum/units/:id/content, reading_passages table",
            "chain_test": "Soạn bài đọc hiểu cho Unit, chọn danh sách từ vựng gán vào bài học và lưu thành công vào DB"
        },
        "FEAT-UIADM-006": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-001", "FEAT-VOCABULARY-001", "FEAT-UI-007"],
            "successors": ["FEAT-UIADM-007", "FEAT-UIADM-008", "FEAT-UIADM-009"],
            "contracts": "VocabularyTableDTO, GET /api/v1/vocabularies",
            "chain_test": "Hiển thị bảng từ vựng chi tiết, tìm kiếm từ theo keyword và mở modal sửa FEAT-UIADM-007"
        },
        "FEAT-UIADM-007": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIADM-006", "FEAT-UI-008"],
            "successors": ["FEAT-UIADM-006"],
            "contracts": "VocabularyFormDTO, POST/PUT /api/v1/vocabularies",
            "chain_test": "Thêm từ vựng mới đầy đủ IPA, audio URL, ví dụ thực tế và kiểm tra hiển thị trên bảng"
        },
        "FEAT-UIADM-008": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIADM-001", "FEAT-VOCABULARY-001", "FEAT-UI-007"],
            "successors": ["FEAT-UIADM-010"],
            "contracts": "TopicsTableDTO, GET/POST /api/v1/topics",
            "chain_test": "Tạo chủ đề từ vựng mới (IELTS, Business, Travel) và gán từ vựng vào bộ sưu tập"
        },
        "FEAT-UIADM-009": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIADM-006", "FEAT-VOCABULARY-003", "FEAT-UI-008"],
            "successors": ["FEAT-UIADM-006"],
            "contracts": "POST /api/v1/vocabularies/bulk-import, multipart/form-data upload",
            "chain_test": "Upload file Excel qua wizard UI, hiển thị thanh tiến trình nạp và kết quả số bản ghi thành công"
        },
        "FEAT-UIWEB-007": {
            "sprint": "Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-004", "FEAT-CURRICULUM-001", "FEAT-UI-003", "FEAT-UI-004"],
            "successors": ["FEAT-UIWEB-008", "FEAT-UIWEB-015", "FEAT-UIWEB-017", "FEAT-UIWEB-019"],
            "contracts": "SagaRoadmapDTO, GET /api/v1/curriculum/roadmap, user_progress table",
            "chain_test": "Hiển thị cây bài học Saga Map, node hoàn thành sáng, node khóa không click được, click node active mở FEAT-UIWEB-008"
        },

        "FEAT-AI-001": {
            "sprint": "Sprint 3: AI Studio Soạn Thảo & Duyệt Câu Hỏi",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-VOCABULARY-001"],
            "successors": ["FEAT-AI-002", "FEAT-AI-003", "FEAT-UIADM-010", "FEAT-UIADM-011"],
            "contracts": "Gemini API Client, POST /api/v1/ai/generate-passage, POST /api/v1/ai/generate-questions",
            "chain_test": "Gọi Gemini AI với prompt chọn 5 từ vựng, verify sinh bài đọc B1 JSON chuẩn schema và cloze test"
        },
        "FEAT-AI-002": {
            "sprint": "Sprint 3: AI Studio Soạn Thảo & Duyệt Câu Hỏi",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-AI-001"],
            "successors": ["FEAT-UIADM-010", "FEAT-UIADM-011"],
            "contracts": "AI Studio Spec",
            "chain_test": "Kiểm tra liên kết không gian AI Studio"
        },
        "FEAT-AI-003": {
            "sprint": "Sprint 3: AI Studio Soạn Thảo & Duyệt Câu Hỏi",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-AI-001"],
            "successors": ["FEAT-UIADM-012", "FEAT-UIADM-013"],
            "contracts": "AI Prompt Moderation Spec",
            "chain_test": "Kiểm tra cấu hình prompt templates"
        },
        "FEAT-UIADM-010": {
            "sprint": "Sprint 3: AI Studio Soạn Thảo & Duyệt Câu Hỏi",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIADM-006", "FEAT-AI-001", "FEAT-UI-008"],
            "successors": ["FEAT-UIADM-005"],
            "contracts": "GeneratePassageDTO, POST /api/v1/ai/generate-passage",
            "chain_test": "Chọn từ vựng từ kho, bấm sinh bài đọc trên UI, hiển thị kết quả sinh và nút gán vào Unit"
        },
        "FEAT-UIADM-011": {
            "sprint": "Sprint 3: AI Studio Soạn Thảo & Duyệt Câu Hỏi",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-006", "FEAT-AI-001", "FEAT-UI-008"],
            "successors": ["FEAT-UIADM-013"],
            "contracts": "GenerateQuestionsDTO, POST /api/v1/ai/generate-questions",
            "chain_test": "Sinh hàng loạt 10 câu hỏi trắc nghiệm qua Gemini, hiển thị danh sách nháp gửi sang bàn kiểm duyệt"
        },
        "FEAT-UIADM-012": {
            "sprint": "Sprint 3: AI Studio Soạn Thảo & Duyệt Câu Hỏi",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIADM-001", "FEAT-CONFIG-001", "FEAT-UI-008"],
            "successors": ["FEAT-AI-001"],
            "contracts": "PromptTemplateDTO, GET/PUT /api/v1/ai/prompt-templates",
            "chain_test": "Chỉnh sửa prompt system và temperature cho Gemini, lưu lại và kiểm tra lượt sinh tiếp theo áp dụng prompt mới"
        },
        "FEAT-UIADM-013": {
            "sprint": "Sprint 3: AI Studio Soạn Thảo & Duyệt Câu Hỏi",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-011", "FEAT-UI-007"],
            "successors": ["FEAT-LEARNING-001", "FEAT-EXAM-001"],
            "contracts": "ApproveQuestionDTO, PUT /api/v1/ai/questions/:id/approve, questions table",
            "chain_test": "Xem trước câu hỏi AI sinh, chỉnh sửa đáp án sai và bấm Duyệt chuyển trạng thái is_approved=true vào ngân hàng câu hỏi"
        },

        "FEAT-LEARNING-001": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-CURRICULUM-001", "FEAT-VOCABULARY-001", "FEAT-UIADM-013"],
            "successors": ["FEAT-LEARNING-002", "FEAT-LEARNING-003", "FEAT-LEARNING-004", "FEAT-LEARNING-005", "FEAT-LEARNING-006", "FEAT-LEARNING-007", "FEAT-SRS-001", "FEAT-ANALYTICS-001", "FEAT-UIWEB-008"],
            "contracts": "POST /api/v1/learning/sessions/start, POST /api/v1/learning/sessions/step, quiz_sessions table",
            "chain_test": "Khởi tạo phiên học Unit, điều phối tuần tự 3 bước: Flashcard -> Đọc hiểu -> Dịch câu, ghi nhận điểm và hoàn thành"
        },
        "FEAT-LEARNING-002": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-LEARNING-001"],
            "successors": ["FEAT-UIWEB-007"],
            "contracts": "Saga Map Unlock Spec",
            "chain_test": "Kiểm tra mở khóa node Unit sau khi hoàn thành phiên học"
        },
        "FEAT-LEARNING-003": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-LEARNING-001"],
            "successors": ["FEAT-UIWEB-009"],
            "contracts": "Step 1 Flashcard Spec",
            "chain_test": "Kiểm tra luồng lật thẻ từ vựng bước 1"
        },
        "FEAT-LEARNING-004": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-LEARNING-001"],
            "successors": ["FEAT-UIWEB-010"],
            "contracts": "Step 2 Interactive Reading Spec",
            "chain_test": "Kiểm tra tra từ popover trên đoạn văn bước 2"
        },
        "FEAT-LEARNING-005": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-LEARNING-001"],
            "successors": ["FEAT-UIWEB-011"],
            "contracts": "Step 3A Word Scramble Spec",
            "chain_test": "Kiểm tra sắp xếp token từ ghép câu bước 3A"
        },
        "FEAT-LEARNING-006": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-LEARNING-001"],
            "successors": ["FEAT-UIWEB-012"],
            "contracts": "Step 3B Guided Translation Spec",
            "chain_test": "Kiểm tra dịch câu có gợi ý bước 3B"
        },
        "FEAT-AI-004": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-LEARNING-001"],
            "successors": ["FEAT-AI-005", "FEAT-UIWEB-013"],
            "contracts": "POST /api/v1/ai/explain-error, Gemini grammar tutor prompt",
            "chain_test": "Gửi câu sai của học viên kèm câu chuẩn, nhận phân tích giải thích lỗi ngắn gọn bằng tiếng Việt"
        },
        "FEAT-AI-005": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-AI-004"],
            "successors": ["FEAT-UIWEB-013"],
            "contracts": "AI Feedback Spec",
            "chain_test": "Kiểm tra liên kết hiển thị feedback gia sư AI"
        },
        "FEAT-LEARNING-007": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-LEARNING-001"],
            "successors": ["FEAT-UIWEB-014"],
            "contracts": "Lesson Victory Summary Spec",
            "chain_test": "Kiểm tra tổng kết bài học"
        },
        "FEAT-UIWEB-008": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-007", "FEAT-LEARNING-001", "FEAT-UI-002"],
            "successors": ["FEAT-UIWEB-009"],
            "contracts": "UnitShellState, progress stepper (0-100%), onExit confirm dialog",
            "chain_test": "Vào phiên học Unit, ẩn sidebar toàn cục, thanh tiến độ hiển thị đúng và bắt đầu Bước 1 FEAT-UIWEB-009"
        },
        "FEAT-UIWEB-009": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-008", "FEAT-UI-004"],
            "successors": ["FEAT-UIWEB-010"],
            "contracts": "FlashcardDeckDTO, 3D flip card state, Web Audio API Hook",
            "chain_test": "Lật thẻ 3D xem mặt sau và nghe audio phát âm, lướt hết thẻ từ chuyển sang Bước 2 FEAT-UIWEB-010"
        },
        "FEAT-UIWEB-010": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-009"],
            "successors": ["FEAT-UIWEB-011"],
            "contracts": "ReadingPassageDTO, Tokenizer Word Popover, audio quick play",
            "chain_test": "Click từ vựng bất kỳ trên đoạn văn mở Popover tra nghĩa, hoàn thành bài đọc chuyển sang Bước 3A FEAT-UIWEB-011"
        },
        "FEAT-UIWEB-011": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-010", "FEAT-UI-004"],
            "successors": ["FEAT-UIWEB-012"],
            "contracts": "SentenceScrambleDTO, Token Slot spring motion",
            "chain_test": "Kéo thả/click các token từ ghép thành câu hoàn chỉnh, kiểm tra đúng và chuyển tiếp Bước 3B FEAT-UIWEB-012"
        },
        "FEAT-UIWEB-012": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-011"],
            "successors": ["FEAT-UIWEB-013", "FEAT-UIWEB-014"],
            "contracts": "GuidedTranslationDTO, Keyword Matcher, SubmitAnswer",
            "chain_test": "Gõ bản dịch có chứa từ khóa bắt buộc, nếu sai mở Drawer FEAT-UIWEB-013, nếu đúng chuyển sang FEAT-UIWEB-014"
        },
        "FEAT-UIWEB-013": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIWEB-012", "FEAT-AI-004"],
            "successors": ["FEAT-UIWEB-012"],
            "contracts": "ExplainErrorResponseDTO, AI Bottom Sheet, Diff Highlight",
            "chain_test": "Làm sai bài dịch, drawer gia sư AI trượt lên hiển thị phân tích lỗi ngữ pháp và cho phép học viên thử lại"
        },
        "FEAT-UIWEB-014": {
            "sprint": "Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI",
            "critical": True,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIWEB-012", "FEAT-UI-004"],
            "successors": ["FEAT-UIWEB-007", "FEAT-ANALYTICS-001"],
            "contracts": "SessionSummaryDTO, CompleteSession Mutation, Victory Animation",
            "chain_test": "Hoàn thành bài học, animation chúc mừng tối giản hiển thị, ghi nhận tiến độ vào DB và quay lại Saga Map"
        },

        "FEAT-SRS-001": {
            "sprint": "Sprint 5: Trí Nhớ Dài Hạn SM-2 & Sổ Tay Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-LEARNING-001"],
            "successors": ["FEAT-SRS-002", "FEAT-UIWEB-015", "FEAT-UIWEB-016"],
            "contracts": "GET /api/v1/srs/due-words, POST /api/v1/srs/review, srs_reviews table (SM-2: interval, repetition, efactor)",
            "chain_test": "Truy vấn danh sách từ đến hạn ôn tập hôm nay, gửi đánh giá điểm (0-5), tính chu kỳ tiếp theo chuẩn SM-2"
        },
        "FEAT-SRS-002": {
            "sprint": "Sprint 5: Trí Nhớ Dài Hạn SM-2 & Sổ Tay Từ Vựng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-SRS-001"],
            "successors": ["FEAT-UIWEB-015", "FEAT-UIWEB-016"],
            "contracts": "SRS Review Center Spec",
            "chain_test": "Kiểm tra phiên ôn tập ngắt quãng"
        },
        "FEAT-UIWEB-015": {
            "sprint": "Sprint 5: Trí Nhớ Dài Hạn SM-2 & Sổ Tay Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-007", "FEAT-SRS-001", "FEAT-UI-003"],
            "successors": ["FEAT-UIWEB-016"],
            "contracts": "DueWordsQueueDTO, GET /api/v1/srs/due-words",
            "chain_test": "Mở trung tâm ôn tập, hiển thị số lượng từ đến hạn hôm nay, bấm Bắt Đầu mở phiên thẻ FEAT-UIWEB-016"
        },
        "FEAT-UIWEB-016": {
            "sprint": "Sprint 5: Trí Nhớ Dài Hạn SM-2 & Sổ Tay Từ Vựng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-015", "FEAT-SRS-001"],
            "successors": ["FEAT-UIWEB-015"],
            "contracts": "RateReviewDTO, 4 nút đánh giá: Quên (Again), Khó (Hard), Nhớ (Good), Dễ (Easy)",
            "chain_test": "Đánh giá mức độ nhớ thẻ từ, gọi API cập nhật SM-2 và chuyển sang thẻ tiếp theo trong hàng đợi"
        },
        "FEAT-UIWEB-017": {
            "sprint": "Sprint 5: Trí Nhớ Dài Hạn SM-2 & Sổ Tay Từ Vựng",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIWEB-007", "FEAT-VOCABULARY-001", "FEAT-UI-003"],
            "successors": [],
            "contracts": "PersonalNotebookDTO, GET /api/v1/users/notebook, user_vocabularies table",
            "chain_test": "Xem danh sách từ vựng đã bookmark trong các bài học, lọc theo tag và click nghe audio phát âm"
        },

        "FEAT-EXAM-001": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-CORE-001", "FEAT-RBAC-001", "FEAT-UIADM-013"],
            "successors": ["FEAT-EXAM-002", "FEAT-EXAM-003", "FEAT-UIADM-016", "FEAT-UIWEB-020"],
            "contracts": "POST /api/v1/exams/start, POST /api/v1/exams/submit, exams, exam_submissions tables",
            "chain_test": "Tạo đề thi trắc nghiệm, nộp bài kiểm tra, hệ thống tự động chấm điểm và xếp cấp độ CEFR A1..C2"
        },
        "FEAT-EXAM-002": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-EXAM-001"],
            "successors": ["FEAT-UIADM-016"],
            "contracts": "Exam Management Admin Spec",
            "chain_test": "Kiểm tra quản trị ngân hàng đề thi"
        },
        "FEAT-EXAM-003": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-EXAM-001"],
            "successors": ["FEAT-UIWEB-020"],
            "contracts": "Placement Test Learner Spec",
            "chain_test": "Kiểm tra giao diện làm bài thi đầu vào"
        },
        "FEAT-UIADM-016": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-001", "FEAT-EXAM-001", "FEAT-UI-007"],
            "successors": ["FEAT-UIADM-017"],
            "contracts": "ExamTableDTO, GET /api/v1/exams",
            "chain_test": "Hiển thị danh sách đề thi Placement Test và cuối khóa, bấm tạo mới mở Stepper FEAT-UIADM-017"
        },
        "FEAT-UIADM-017": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-016", "FEAT-UI-008"],
            "successors": ["FEAT-UIWEB-020"],
            "contracts": "ExamBuilderDTO, POST /api/v1/exams, question picker",
            "chain_test": "Dựng đề thi gồm 20 câu chọn từ ngân hàng câu hỏi đã duyệt, đặt thời gian 15 phút và phát hành đề"
        },
        "FEAT-UIWEB-020": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIWEB-006", "FEAT-EXAM-001"],
            "successors": ["FEAT-UIWEB-021"],
            "contracts": "ExamIntroDTO, GET /api/v1/exams/placement/intro",
            "chain_test": "Hiển thị thông tin thể lệ bài thi Placement Test, bấm Bắt Đầu mở phòng thi FEAT-UIWEB-021"
        },
        "FEAT-UIWEB-021": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-020", "FEAT-EXAM-001", "FEAT-UI-002"],
            "successors": ["FEAT-UIWEB-022"],
            "contracts": "ExamPaperDTO, Countdown Timer 15:00, Question Palette 1-20, SubmitExam",
            "chain_test": "Làm bài thi trắc nghiệm đếm ngược thời gian thực, nộp bài thành công chuyển sang báo cáo FEAT-UIWEB-022"
        },
        "FEAT-UIWEB-022": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-021"],
            "successors": ["FEAT-UIWEB-007"],
            "contracts": "ExamResultDTO, CEFR Badge, Level Recommendation",
            "chain_test": "Hiển thị điểm số và cấp độ gợi ý (Ví dụ: B1), bấm Vào Lộ Trình cập nhật Saga Map bắt đầu từ chặng B1"
        },
        "FEAT-MEDIA-001": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-CORE-001", "FEAT-RBAC-001"],
            "successors": ["FEAT-MEDIA-002", "FEAT-MEDIA-003", "FEAT-UIADM-014", "FEAT-UIWEB-018"],
            "contracts": "GET/POST /api/v1/media/videos, videos, subtitles tables (bilingual synchronized cues)",
            "chain_test": "Lưu video bài giảng kèm timeline phụ đề song ngữ Anh-Việt đồng bộ theo từng giây"
        },
        "FEAT-MEDIA-002": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-MEDIA-001"],
            "successors": ["FEAT-UIADM-014"],
            "contracts": "Video Library Admin Spec",
            "chain_test": "Kiểm tra quản trị thư viện video"
        },
        "FEAT-MEDIA-003": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-MEDIA-001"],
            "successors": ["FEAT-UIWEB-018"],
            "contracts": "Interactive Video Player Spec",
            "chain_test": "Kiểm tra trình phát video tương tác"
        },
        "FEAT-UIADM-014": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIADM-001", "FEAT-MEDIA-001", "FEAT-UI-007"],
            "successors": ["FEAT-UIADM-015"],
            "contracts": "VideoLibraryTableDTO, GET /api/v1/media/videos",
            "chain_test": "Hiển thị danh sách video bài giảng và nút thêm mới mở trình biên tập FEAT-UIADM-015"
        },
        "FEAT-UIADM-015": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIADM-014", "FEAT-UI-008"],
            "successors": ["FEAT-UIWEB-018"],
            "contracts": "VideoSubtitleEditorDTO, POST /api/v1/media/videos/:id/subtitles",
            "chain_test": "Upload video và nhập mốc thời gian phụ đề song ngữ, xem trước preview video khớp phụ đề"
        },
        "FEAT-UIWEB-018": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIWEB-007", "FEAT-MEDIA-001", "FEAT-UI-003"],
            "successors": ["FEAT-UIWEB-019"],
            "contracts": "VideoLibraryDTO, GET /api/v1/media/videos",
            "chain_test": "Xem danh sách video bài giảng, chọn video mở trình phát tương tác FEAT-UIWEB-019"
        },
        "FEAT-UIWEB-019": {
            "sprint": "Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIWEB-018", "FEAT-MEDIA-001"],
            "successors": [],
            "contracts": "Synced Subtitle Transcript, Click to Lookup Word, HTML5 Video Controller",
            "chain_test": "Phát video, phụ đề tự cuộn theo giọng nói, click vào từ trên phụ đề video tự dừng và mở nghĩa từ"
        },

        "FEAT-ANALYTICS-001": {
            "sprint": "Sprint 7: Thống Kê Thói Quen (Streak 365) & Cá Nhân Hóa",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-LEARNING-001"],
            "successors": ["FEAT-ANALYTICS-002", "FEAT-UIWEB-024", "FEAT-ANALYTICS-003"],
            "contracts": "GET /api/v1/analytics/streak, streaks, daily_study_logs tables",
            "chain_test": "Học viên hoàn thành bài học, tự động tăng streak count, ghi log học và tính toán ma trận 365 ngày"
        },
        "FEAT-ANALYTICS-002": {
            "sprint": "Sprint 7: Thống Kê Thói Quen (Streak 365) & Cá Nhân Hóa",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-ANALYTICS-001"],
            "successors": ["FEAT-UIWEB-024"],
            "contracts": "Streak Heatmap Spec",
            "chain_test": "Kiểm tra biểu đồ nhiệt phong cách GitHub"
        },
        "FEAT-PROFILE-001": {
            "sprint": "Sprint 7: Thống Kê Thói Quen (Streak 365) & Cá Nhân Hóa",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-AUTH-003"],
            "successors": ["FEAT-UIWEB-025"],
            "contracts": "Study Goals Spec",
            "chain_test": "Kiểm tra thiết lập mục tiêu học tập"
        },
        "FEAT-UIWEB-023": {
            "sprint": "Sprint 7: Thống Kê Thói Quen (Streak 365) & Cá Nhân Hóa",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIWEB-004", "FEAT-UI-003"],
            "successors": ["FEAT-UIWEB-024", "FEAT-UIWEB-025", "FEAT-UIWEB-028"],
            "contracts": "UserProfileDTO, GET /api/v1/users/profile, PRO Status Badge",
            "chain_test": "Hiển thị hồ sơ cá nhân, ngày gia nhập, gói cước hiện tại và nút mở thiết lập mục tiêu"
        },
        "FEAT-UIWEB-024": {
            "sprint": "Sprint 7: Thống Kê Thói Quen (Streak 365) & Cá Nhân Hóa",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIWEB-023", "FEAT-ANALYTICS-001"],
            "successors": [],
            "contracts": "StreakHeatmapDTO, SVG Heatmap Matrix, Day Hover Tooltip",
            "chain_test": "Render biểu đồ nhiệt 365 ngày, hover ngày bất kỳ hiển thị số phút đã học và từ vựng đã nạp"
        },
        "FEAT-UIWEB-025": {
            "sprint": "Sprint 7: Thống Kê Thói Quen (Streak 365) & Cá Nhân Hóa",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIWEB-023", "FEAT-UI-002"],
            "successors": [],
            "contracts": "UpdateStudyGoalsDTO, PUT /api/v1/users/goals, time picker input",
            "chain_test": "Cài đặt mục tiêu 15 phút/ngày và giờ nhắc học, lưu thành công vào CSDL"
        },

        "FEAT-BILLING-001": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-CORE-001", "FEAT-RBAC-001"],
            "successors": ["FEAT-BILLING-002", "FEAT-PAYMENT-001", "FEAT-BILLING-003", "FEAT-UIADM-020", "FEAT-UIWEB-026"],
            "contracts": "GET/POST /api/v1/billing/plans, GET /api/v1/billing/subscriptions, subscription_plans, subscriptions tables",
            "chain_test": "Tạo gói cước PRO (1 tháng, 1 năm), quản lý trạng thái thuê bao ACTIVE, EXPIRED, CANCELLED"
        },
        "FEAT-BILLING-002": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-BILLING-001"],
            "successors": ["FEAT-UIADM-020"],
            "contracts": "Subscription Plans Admin Spec",
            "chain_test": "Kiểm tra quản trị gói cước PRO"
        },
        "FEAT-PAYMENT-001": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-BILLING-001"],
            "successors": ["FEAT-PAYMENT-002", "FEAT-PAYMENT-003", "FEAT-UIWEB-027"],
            "contracts": "POST /api/v1/payment/payos/create, PayOS SDK Client, orders table",
            "chain_test": "Tạo đơn hàng gói PRO, gọi PayOS API sinh mã VietQR động với mã tham chiếu ngân hàng chính xác"
        },
        "FEAT-PAYMENT-002": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-PAYMENT-001"],
            "successors": ["FEAT-UIADM-022", "FEAT-UIWEB-028", "FEAT-ANALYTICS-003"],
            "contracts": "POST /api/v1/payment/payos/webhook, HMAC SHA256 Signature Verification, orders, subscriptions tables",
            "chain_test": "Giả lập Webhook PayOS bắn về, verify chữ ký HMAC hợp lệ, tự động kích hoạt gói PRO trong DB"
        },
        "FEAT-PAYMENT-003": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-PAYMENT-001", "FEAT-PAYMENT-002"],
            "successors": ["FEAT-UIWEB-027", "FEAT-UIWEB-028"],
            "contracts": "VietQR Checkout Spec",
            "chain_test": "Kiểm tra thanh toán VietQR và lịch sử đơn hàng"
        },
        "FEAT-BILLING-003": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": False,
            "blast": "HIGH",
            "predecessors": ["FEAT-BILLING-001"],
            "successors": ["FEAT-UIADM-021"],
            "contracts": "Node-cron / BullMQ Worker, Daily Check Expired Subscriptions",
            "chain_test": "Worker quét thuê bao quá hạn, tự động cập nhật status=EXPIRED và hạ cấp tài khoản về FREE"
        },
        "FEAT-BILLING-004": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-BILLING-001", "FEAT-PAYMENT-002"],
            "successors": ["FEAT-UIADM-021", "FEAT-UIADM-022"],
            "contracts": "Subscription Reconciliation Admin Spec",
            "chain_test": "Kiểm tra đối soát thuê bao và đơn hàng PayOS"
        },
        "FEAT-UIADM-020": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-001", "FEAT-BILLING-001", "FEAT-UI-007"],
            "successors": ["FEAT-UIWEB-026"],
            "contracts": "PlansTableDTO, GET/POST/PUT /api/v1/billing/plans",
            "chain_test": "Cấu hình danh mục gói cước, giá bán VND và số ngày sử dụng hiển thị ra bảng giá học viên"
        },
        "FEAT-UIADM-021": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIADM-001", "FEAT-BILLING-001", "FEAT-BILLING-003", "FEAT-UI-007"],
            "successors": [],
            "contracts": "ActiveSubscriptionsTableDTO, GET /api/v1/billing/subscriptions",
            "chain_test": "Hiển thị danh sách thuê bao đang chạy, lọc theo ngày hết hạn và nút gia hạn thủ công"
        },
        "FEAT-UIADM-022": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIADM-001", "FEAT-PAYMENT-002", "FEAT-UI-007"],
            "successors": ["FEAT-ANALYTICS-003"],
            "contracts": "PayOSOrdersTableDTO, GET /api/v1/payment/orders, DateRangeFilter",
            "chain_test": "Kiểm tra danh sách đơn hàng VietQR, mã tham chiếu ngân hàng và trạng thái PAID/PENDING"
        },
        "FEAT-UIWEB-026": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-004", "FEAT-BILLING-001", "FEAT-UI-003"],
            "successors": ["FEAT-UIWEB-027"],
            "contracts": "PricingTableDTO, GET /api/v1/billing/plans/public, PlanToggle (1M/1Y)",
            "chain_test": "Xem bảng so sánh gói FREE vs PRO, chọn gói 1 Năm bấm Nâng Cấp mở modal QR FEAT-UIWEB-027"
        },
        "FEAT-UIWEB-027": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": True,
            "blast": "HIGH",
            "predecessors": ["FEAT-UIWEB-026", "FEAT-PAYMENT-001", "FEAT-UI-002"],
            "successors": ["FEAT-UIWEB-028"],
            "contracts": "PayOSCheckoutDTO, Dynamic VietQR, Polling Payment Status Listener",
            "chain_test": "Quét mã QR thanh toán PayOS, listener nhận trạng thái PAID, modal tự đóng chuyển sang FEAT-UIWEB-028"
        },
        "FEAT-UIWEB-028": {
            "sprint": "Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIWEB-027", "FEAT-PAYMENT-002", "FEAT-UI-003"],
            "successors": [],
            "contracts": "OrderHistoryDTO, GET /api/v1/users/orders, invoice cards",
            "chain_test": "Xem lịch sử đơn hàng vừa thanh toán, trạng thái ĐÃ THANH TOÁN màu xanh và hạn dùng gói PRO"
        },

        "FEAT-CRM-001": {
            "sprint": "Sprint 9: CRM Vận Hành & Executive Dashboard",
            "critical": False,
            "blast": "HIGH",
            "predecessors": ["FEAT-AUTH-003", "FEAT-LEARNING-001", "FEAT-BILLING-001"],
            "successors": ["FEAT-UIADM-018", "FEAT-UIADM-019"],
            "contracts": "GET /api/v1/crm/learners, GET /api/v1/crm/learners/:id/360, users, user_progress, subscriptions tables",
            "chain_test": "Truy xuất danh sách khách hàng CRM và tổng hợp hồ sơ 360 độ (streak, tiến độ, tổng chi tiêu)"
        },
        "FEAT-ANALYTICS-003": {
            "sprint": "Sprint 9: CRM Vận Hành & Executive Dashboard",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-PAYMENT-002", "FEAT-ANALYTICS-001"],
            "successors": ["FEAT-UIADM-025"],
            "contracts": "GET /api/v1/analytics/executive, daily revenue, conversion rate metrics",
            "chain_test": "Tính toán chỉ số KPI doanh thu PayOS theo tháng và tỷ lệ chuyển đổi từ Free sang PRO"
        },
        "FEAT-UIADM-018": {
            "sprint": "Sprint 9: CRM Vận Hành & Executive Dashboard",
            "critical": False,
            "blast": "MEDIUM",
            "predecessors": ["FEAT-UIADM-001", "FEAT-CRM-001", "FEAT-UI-007"],
            "successors": ["FEAT-UIADM-019"],
            "contracts": "LearnersTableDTO, GET /api/v1/crm/learners, StatusFilter",
            "chain_test": "Hiển thị danh sách toàn bộ học viên, tìm kiếm theo email/sđt và click xem hồ sơ FEAT-UIADM-019"
        },
        "FEAT-UIADM-019": {
            "sprint": "Sprint 9: CRM Vận Hành & Executive Dashboard",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIADM-018", "FEAT-UI-008"],
            "successors": [],
            "contracts": "Learner360ProfileDTO, GET /api/v1/crm/learners/:id/360, Modal View",
            "chain_test": "Xem chi tiết học viên: streak hiện tại, số từ đã thuộc, các đơn hàng đã mua và ghi chú CSKH"
        },
        "FEAT-UIADM-025": {
            "sprint": "Sprint 9: CRM Vận Hành & Executive Dashboard",
            "critical": False,
            "blast": "LOW",
            "predecessors": ["FEAT-UIADM-001", "FEAT-ANALYTICS-003", "FEAT-UI-007"],
            "successors": [],
            "contracts": "ExecutiveAnalyticsDTO, Revenue Chart, Conversion Funnel Card",
            "chain_test": "Hiển thị biểu đồ doanh thu theo tuần/tháng, tổng số học viên active và báo cáo tài chính"
        }
    }

    for code, data in raw_network.items():
        for p in data["predecessors"]:
            if p in raw_network:
                if code not in raw_network[p]["successors"]:
                    raw_network[p]["successors"].append(code)
        for s in data["successors"]:
            if s in raw_network:
                if code not in raw_network[s]["predecessors"]:
                    raw_network[s]["predecessors"].append(code)

    for feat in features_list:
        code = feat["featureCode"]
        net = raw_network.get(code, {
            "sprint": "Sprint 0: Nền Tảng",
            "critical": False,
            "blast": "LOW",
            "predecessors": [],
            "successors": [],
            "contracts": "Chưa định nghĩa",
            "chain_test": "Kiểm thử tiêu chuẩn"
        })
        feat["predecessors"] = net["predecessors"]
        feat["successors"] = net["successors"]
        feat["criticalPath"] = net["critical"]
        feat["blastRadius"] = net["blast"]
        feat["sprint"] = net["sprint"]
        feat["contracts"] = net["contracts"]
        feat["chainTest"] = net["chain_test"]

    with open(db_path, "w", encoding="utf-8") as f:
        json.dump(db, f, indent=2, ensure_ascii=False)
    print("Updated features-db.json with neural network graph!")

    updated_plans = 0
    updated_tests = 0

    for feat in features_list:
        code = feat["featureCode"]
        plan_rel = feat.get("planPath")
        test_rel = feat.get("testPath")
        net = raw_network.get(code)
        if not net:
            continue

        if plan_rel:
            plan_full = os.path.join("/home/thnh/Documents/Projects/memofit", plan_rel)
            if os.path.exists(plan_full):
                with open(plan_full, "r", encoding="utf-8") as f:
                    content = f.read()

                pred_links = []
                for p in net["predecessors"]:
                    p_feat = features_by_code.get(p)
                    if p_feat and p_feat.get("planPath"):
                        pred_links.append(f"[`{p}`: {p_feat['title']}](file:///home/thnh/Documents/Projects/memofit/{p_feat['planPath']})")
                    else:
                        pred_links.append(f"`{p}`")
                pred_str = ", ".join(pred_links) if pred_links else "*Không có (Task Khởi Nguyên)*"

                succ_links = []
                for s in net["successors"]:
                    s_feat = features_by_code.get(s)
                    if s_feat and s_feat.get("planPath"):
                        succ_links.append(f"[`{s}`: {s_feat['title']}](file:///home/thnh/Documents/Projects/memofit/{s_feat['planPath']})")
                    else:
                        succ_links.append(f"`{s}`")
                succ_str = ", ".join(succ_links) if succ_links else "*Không có (Điểm Kết Thúc Luồng)*"

                neural_block = f"""## 🔗 MẠNG NƠ-RON LIÊN KẾT & PHÂN TÍCH TÁC ĐỘNG (NEURAL DEPENDENCY & BLAST RADIUS)

### 1. Khớp Thần Kinh Tiến Trình (Lineage Predecessors & Successors)
- **Tiền đề bắt buộc (Predecessors)**: {pred_str}
- **Hệ quả kích hoạt (Successors)**: {succ_str}
- **Đường găng (Critical Path)**: {'🔴 **[CRITICAL PATH]** (Bắt buộc hoàn thành đúng hạn, ảnh hưởng toàn hệ thống)' if net['critical'] else '🟢 **[STANDARD]**'}
- **Sprint vận hành**: `{net['sprint']}`

### 2. Hợp Đồng Dữ Liệu Kế Thừa (Shared Contracts & Data Lineage)
- **Hợp đồng DTO / API / CSDL**: `{net['contracts']}`
- **Nguyên tắc luồng dữ liệu**: Dữ liệu phải kế thừa trực tiếp từ các task tiền đề, cấm tự tạo dữ liệu độc lập.

### 3. Đánh Giá Bán Kính Tác Động (Impact Blast Radius)
- **Mức độ ảnh hưởng khi thay đổi**: **`{net['blast']}`**
- **Phạm vi lan truyền**: Mọi thay đổi về contract hay logic của `{code}` sẽ kích hoạt kiểm tra lại toàn bộ danh sách Successors: {succ_str}.

---
"""
                pattern = r"## 🔗 MẠNG NƠ-RON LIÊN KẾT.*?(?=\n## |\Z)"
                if re.search(pattern, content, re.DOTALL):
                    content = re.sub(pattern, neural_block.strip(), content, flags=re.DOTALL)
                else:
                    target = "## 2. Phân Rã 5 Tầng"
                    if target in content:
                        content = content.replace(target, neural_block + "\n" + target)
                    else:
                        content += "\n\n" + neural_block

                with open(plan_full, "w", encoding="utf-8") as f:
                    f.write(content)
                updated_plans += 1

        if not test_rel or not os.path.exists(os.path.join("/home/thnh/Documents/Projects/memofit", test_rel)):
            folder = os.path.dirname(os.path.join("/home/thnh/Documents/Projects/memofit", plan_rel))
            test_full = os.path.join(folder, "test-spec.md")
            feat["testPath"] = os.path.relpath(test_full, "/home/thnh/Documents/Projects/memofit")
            base_test_content = f"""# Test Specification: [{code}] - {feat['title']}

- **Mã tính năng**: `{code}`
- **Task ID**: `{feat.get('number', 1)}`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-10

---

## 1. Mục Tiêu Kiểm Thử
Đảm bảo `{code}` vận hành chính xác 100%, tuân thủ Zero-Comment Policy, không có dữ liệu giả (No-Mock) và tương thích hoàn toàn với hệ thống.

---

## 2. Kịch Bản Kiểm Thử Đơn Vị (Unit Test)
- Kiểm tra tính hợp lệ của tham số đầu vào.
- Kiểm tra xử lý ngoại lệ và lỗi trung thực.

---
"""
            with open(test_full, "w", encoding="utf-8") as f:
                f.write(base_test_content)
        else:
            test_full = os.path.join("/home/thnh/Documents/Projects/memofit", test_rel)

        if os.path.exists(test_full):
            with open(test_full, "r", encoding="utf-8") as f:
                t_content = f.read()

            pred_names = ", ".join(net["predecessors"]) if net["predecessors"] else "Khởi nguyên"
            integration_block = f"""## 🧪 KIỂM THỬ TÍCH HỢP LIÊN TÍNH NĂNG (CROSS-FEATURE INTEGRATION TEST)

### 1. Kịch Bản Tích Hợp Chuỗi (Integration Chain Test)
- **Chuỗi tiền đề bắt buộc**: `{pred_names}`
- **Kịch bản kiểm thử luồng thực tế**: `{net['chain_test']}`
- **Chống Mock Tích Hợp**: Tuyệt đối không giả lập phản hồi của các tiền đề (`{pred_names}`). Toàn bộ dữ liệu phải được truy vấn trực tiếp từ môi trường kiểm thử thực tế.

---
"""
            t_pattern = r"## 🧪 KIỂM THỬ TÍCH HỢP.*?(?=\n## |\Z)"
            if re.search(t_pattern, t_content, re.DOTALL):
                t_content = re.sub(t_pattern, integration_block.strip(), t_content, flags=re.DOTALL)
            else:
                target = "## 2. Kịch Bản Kiểm Thử"
                if target in t_content:
                    t_content = t_content.replace(target, integration_block + "\n" + target)
                else:
                    t_content += "\n\n" + integration_block

            with open(test_full, "w", encoding="utf-8") as f:
                f.write(t_content)
            updated_tests += 1

    with open(db_path, "w", encoding="utf-8") as f:
        json.dump(db, f, indent=2, ensure_ascii=False)

    print(f"Neural Docs Sync Complete: {updated_plans} plan.md updated, {updated_tests} test-spec.md updated!")

main()

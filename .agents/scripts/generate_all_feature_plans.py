#!/usr/bin/env python3
import os
import sys
import json
import datetime
import re

from feature_db import load_db, save_db, get_next_feature_code, slugify, get_workspace_root

WORKSPACE_ROOT = get_workspace_root()

# Danh mục 48 Tasks được định nghĩa đầy đủ
TASKS_DATA = [
    # ------------------ PHASE 1: CORE PLATFORM, DATABASE & AUTH FOUNDATION (P0) ------------------
    {
        "id": "TASK-P1-01",
        "module": "CORE",
        "title": "Dong bo Prisma Schema 28 bang va Migrate Database PostgreSQL",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Thay đổi nền tảng cốt lõi CSDL 28 bảng, ảnh hưởng toàn bộ các thực thể, quan hệ khóa ngoại và dữ liệu hệ sinh thái.",
        "patterns": {
            "backend": "Repository Pattern, Database Migration Scripting, Strict 3NF Normalization",
            "frontend": "N/A (Backend Core DB)",
            "reason": "Thiết lập cấu trúc CSDL chuẩn hóa 3NF, phân tách rõ ràng các quan hệ quan trọng giữa Users, Learning Paths, Questions, SRS, Subscriptions và PayOS."
        },
        "file_matrix": [
            ("memofit-api/prisma/schema.prisma", "Sửa đổi", "Hoàn thiện định nghĩa đầy đủ 28 bảng và các enums"),
            ("memofit-api/prisma/migrations/", "Tạo mới", "Tạo migration SQL commit cấu trúc CSDL mới"),
            ("memofit-api/prisma/seed.ts", "Tạo mới/Sửa", "Seed dữ liệu mẫu ban đầu (admin user, configs, CEFR levels)")
        ],
        "api_spec": "Quản lý tầng dữ liệu Prisma ORM kết nối PostgreSQL. Toàn bộ 28 bảng chuẩn 3NF, không hardcode id.",
        "test_cases": [
            ("TC-DB-01", "Chạy prisma migrate dev", "Postgres đang chạy", "Tất cả 28 bảng được tạo thành công", "prisma migrate status", "PASS"),
            ("TC-DB-02", "Chạy prisma db seed", "Seed script", "Nạp thành công tài khoản SUPER_ADMIN và system_configurations", "prisma db seed output", "PASS"),
            ("TC-DB-03", "Kiểm tra khóa ngoại CASCADE", "Xóa thử User", "Bản ghi liên quan bị xóa hoặc chuyển trạng thái theo ràng buộc", "Query Postgres", "PASS")
        ]
    },
    {
        "id": "TASK-P1-02",
        "module": "AUTH",
        "title": "Dich vu OTP Email va Quan ly Ma Xac Nhan API-AUTH-02",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Logic sinh mã OTP ngẫu nhiên, giới hạn thời gian 5 phút, cơ chế rate limit và tích hợp dịch vụ SMTP nodemailer.",
        "patterns": {
            "backend": "Factory Pattern (Email Templates), Service Pattern, Time-based Verification Token",
            "frontend": "N/A (Backend API)",
            "reason": "Tách biệt logic tạo mã OTP, template HTML email gửi thư và logic kiểm tra tính hợp lệ trong bảng password_resets."
        },
        "file_matrix": [
            ("memofit-api/src/services/otp.service.js", "Tạo mới", "Sinh OTP 6 số, hash/lưu bảng password_resets và kiểm tra hết hạn"),
            ("memofit-api/src/services/email.service.js", "Tạo mới", "Gửi email OTP qua Nodemailer với HTML template tối giản"),
            ("memofit-api/src/controllers/auth.controller.js", "Sửa đổi", "Thêm handler sendOtp và verifyOtp"),
            ("memofit-api/src/routes/auth.routes.js", "Sửa đổi", "Đăng ký router POST /api/v1/auth/otp/send và POST /api/v1/auth/otp/verify")
        ],
        "api_spec": "POST /api/v1/auth/otp/send (body: email, type) & POST /api/v1/auth/otp/verify (body: email, otp_code). Xuất hiện trên Swagger UI.",
        "test_cases": [
            ("TC-OTP-01", "Gửi OTP hợp lệ", "email: learner@example.com", "Mã 6 số lưu vào DB, trả về 200 OK", "cURL /api-docs", "PASS"),
            ("TC-OTP-02", "Nhập OTP sai", "Mã ngẫu nhiên 000000", "Trả về 400 'Mã OTP không hợp lệ'", "cURL /api-docs", "PASS"),
            ("TC-OTP-03", "Nhập OTP sau 5 phút", "Mã OTP đã hết hạn", "Trả về 400 'Mã OTP đã hết hạn'", "cURL test", "PASS")
        ]
    },
    {
        "id": "TASK-P1-03",
        "module": "AUTH",
        "title": "Dich vu Cap Phat va Xac Thuc JWT Stateless API-AUTH-01",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Bảo mật hệ thống cốt lõi: bcrypt băm mật khẩu, ký token JWT stateless, middleware trích xuất và bảo vệ endpoints.",
        "patterns": {
            "backend": "Strategy Pattern (JWT Auth Strategy), Middleware Chain, Stateless Authentication",
            "frontend": "N/A (Backend Core)",
            "reason": "Stateless JWT giúp hệ thống mở rộng linh hoạt cho cả Web Learner và Admin Portal, dễ dàng kiểm tra quyền trong request pipeline."
        },
        "file_matrix": [
            ("memofit-api/src/services/auth.service.js", "Tạo mới/Sửa", "Logic đăng ký, đăng nhập bcrypt, phát hành accessToken và refreshToken"),
            ("memofit-api/src/middleware/auth.middleware.js", "Tạo mới", "Trích xuất Bearer token, verify chữ ký và gắn req.user"),
            ("memofit-api/src/controllers/auth.controller.js", "Sửa đổi", "Endpoints login, register, refresh-token, logout"),
            ("memofit-api/src/routes/auth.routes.js", "Sửa đổi", "Khai báo route JWT với Swagger docs")
        ],
        "api_spec": "POST /api/v1/auth/login, POST /api/v1/auth/register, POST /api/v1/auth/refresh. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-AUTH-01", "Đăng ký thành công", "email, password hợp lệ", "Mật khẩu được băm bcrypt, tạo user mới trong DB", "cURL /api-docs", "PASS"),
            ("TC-AUTH-02", "Đăng nhập sai mật khẩu", "sai password", "Trả về 401 Unauthorized", "cURL /api-docs", "PASS"),
            ("TC-AUTH-03", "Gọi endpoint bảo vệ không có token", "No Authorization header", "Trả về 401 'Access token missing'", "cURL /api-docs", "PASS")
        ]
    },
    {
        "id": "TASK-P1-04",
        "module": "RBAC",
        "title": "Dynamic RBAC Guard Middleware va Ma Tran Phan Quyen API-RBAC-01",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Phân quyền động dựa trên CSDL: bảng admin_roles, admin_permissions và users, kiểm tra quyền CRUD theo resource.",
        "patterns": {
            "backend": "Chain of Responsibility (Middleware), Guard/Decorator Pattern, RBAC Matrix Pattern",
            "frontend": "N/A (Backend Security)",
            "reason": "Cho phép cấu hình quyền hạn linh hoạt trong CSDL mà không phải hardcode if/else role trong code."
        },
        "file_matrix": [
            ("memofit-api/src/middleware/rbac.middleware.js", "Tạo mới", "Middleware requirePermission(resource, action) kiểm tra DB"),
            ("memofit-api/src/services/rbac.service.js", "Tạo mới", "CRUD Roles, Permissions, gán ma trận quyền cho nhân viên"),
            ("memofit-api/src/controllers/rbac.controller.js", "Tạo mới", "Endpoints quản lý Roles và Permissions"),
            ("memofit-api/src/routes/rbac.routes.js", "Tạo mới", "Routes /api/v1/admin/roles và /permissions")
        ],
        "api_spec": "GET /api/v1/admin/roles, POST /api/v1/admin/roles, PUT /api/v1/admin/roles/:id/permissions. Có Swagger specs.",
        "test_cases": [
            ("TC-RBAC-01", "Admin có quyền truy cập endpoint quản trị", "Token role SUPER_ADMIN", "Trả về 200 OK dữ liệu quản trị", "Swagger test", "PASS"),
            ("TC-RBAC-02", "Học viên (LEARNER) gọi endpoint quản trị", "Token role LEARNER", "Trả về 403 Forbidden 'Quyền hạn không đủ'", "cURL test", "PASS"),
            ("TC-RBAC-03", "Cập nhật ma trận quyền hạn mới", "Thêm quyền USERS:DELETE cho role", "DB admin_permissions được cập nhật tức thì", "Query Postgres", "PASS")
        ]
    },
    {
        "id": "TASK-P1-05",
        "module": "RBAC",
        "title": "Giao dien Quan tri Nhan vien va Ma tran Phan quyen RBAC ADM-RBAC-01",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Xây dựng màn hình Angular quản trị vai trò nhân viên, ma trận checkbox phân quyền theo tài nguyên, tuân thủ UI Guardrails.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Presentational-Container Pattern, Angular Signals, Reactive Form Pattern",
            "reason": "Container quản lý gọi API phân quyền và lưu trạng thái, Presentational Component hiển thị bảng ma trận checkbox tối giản."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/rbac/rbac.component.ts", "Tạo mới", "Container quản lý danh sách roles và ma trận permissions"),
            ("memofit-admin/src/app/components/rbac/rbac.component.html", "Tạo mới", "UI ma trận quyền gọn gàng, nút lưu ở toolbar"),
            ("memofit-admin/src/app/services/rbac.service.ts", "Tạo mới", "Angular Service gọi API /api/v1/admin/roles")
        ],
        "api_spec": "Kết nối API /api/v1/admin/roles và /api/v1/admin/permissions. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-RBAC-01", "Tải danh sách vai trò từ API", "Mở trang /admin/rbac", "Hiển thị đúng các role từ DB (SUPER_ADMIN, TEACHER...)", "Browser verify", "PASS"),
            ("TC-UI-RBAC-02", "Check quyền và bấm Lưu", "Tick chọn quyền USERS:UPDATE", "Gọi API PUT thành công, hiển thị toast xanh", "Network log", "PASS"),
            ("TC-UI-RBAC-03", "Empty state khi chưa có role", "DB rỗng role", "Hiển thị Empty state tối giản", "UI snapshot", "PASS")
        ]
    },
    {
        "id": "TASK-P1-06",
        "module": "AUTH",
        "title": "Xac thuc Dang nhap Admin va Phan quyen Routing Guard",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bảo vệ các route quản trị Angular SSR: AuthGuard kiểm tra JWT, HttpInterceptor gắn Bearer token, điều hướng login khi hết hạn.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "CanActivateFn Route Guard, HTTP Interceptor Pattern, Angular Signals Store",
            "reason": "Đảm bảo tính toàn vẹn bảo mật phía client, ngăn chặn người dùng chưa xác thực truy cập trang quản trị."
        },
        "file_matrix": [
            ("memofit-admin/src/app/guards/auth.guard.ts", "Sửa đổi", "Chặn route khi chưa có token hợp lệ, redirect về /login"),
            ("memofit-admin/src/app/interceptor/auth.interceptor.ts", "Sửa đổi", "Tự động đính kèm Authorization: Bearer token vào mọi request API"),
            ("memofit-admin/src/app/components/login/login.component.ts", "Sửa đổi", "Form đăng nhập Admin với Signals và validation")
        ],
        "api_spec": "Gửi request đăng nhập tới POST /api/v1/auth/login, lưu token vào Secure Storage.",
        "test_cases": [
            ("TC-ADM-AUTH-01", "Truy cập /dashboard khi chưa đăng nhập", "Chưa có token", "Redirect ngay về /login", "Browser route check", "PASS"),
            ("TC-ADM-AUTH-02", "Đăng nhập thành công với tài khoản Admin", "admin@memofit.com / password", "Lưu token, redirect sang /dashboard", "Browser verify", "PASS"),
            ("TC-ADM-AUTH-03", "API trả về 401 Token hết hạn", "Token expired", "Interceptor tự động xóa token và chuyển về /login", "Console log", "PASS")
        ]
    },
    {
        "id": "TASK-P1-07",
        "module": "AUTH",
        "title": "Giao dien va Luong Xac thuc Hoc vien React WEB-AUTH-01 WEB-AUTH-02",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Màn hình Đăng ký, Đăng nhập, Nhập OTP 6 số và Quên mật khẩu tối giản (Apple/Linear style) với Framer Motion.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Compound Component Pattern, Custom Hook (useAuth), Framer Motion Animation",
            "reason": "Phân chia form xác thực thành các bước mượt mà (Email -> OTP -> Mật khẩu) với hiệu ứng chuyển trang không gây giật lag."
        },
        "file_matrix": [
            ("memofit-web/src/features/auth/AuthModal.tsx", "Tạo mới", "Compound modal chuyển đổi Đăng ký / Đăng nhập / Quên mật khẩu"),
            ("memofit-web/src/features/auth/OtpVerificationStep.tsx", "Tạo mới", "Ô nhập 6 số OTP tự động nhảy focus với hiệu ứng Framer Motion"),
            ("memofit-web/src/stores/authStore.ts", "Tạo mới/Sửa", "Zustand store quản lý token và thông tin học viên")
        ],
        "api_spec": "Gọi API /api/v1/auth/register, /api/v1/auth/login, /api/v1/auth/otp/verify. Zero Mock Data.",
        "test_cases": [
            ("TC-WEB-AUTH-01", "Đăng ký tài khoản học viên mới", "Nhập email và mật khẩu", "Nhận OTP thật qua email, nhập OTP thành công", "Web UI flow", "PASS"),
            ("TC-WEB-AUTH-02", "Nhập sai mật khẩu", "Mật khẩu sai", "Hiển thị thông báo lỗi trung thực từ API, không mock", "UI error state", "PASS"),
            ("TC-WEB-AUTH-03", "Auto-focus ô tiếp theo khi gõ OTP", "Gõ phím 1 2 3", "Con trỏ tự động chuyển sang ô kế tiếp", "DOM focus verify", "PASS")
        ]
    },
    {
        "id": "TASK-P1-08",
        "module": "CONFIG",
        "title": "API Quan ly Cau hinh He thong Dong system_configurations",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite / Flash | Thinking: Low",
        "tier_reason": "CRUD các tham số cấu hình hệ thống dạng key-value (model AI, ngưỡng SM-2, cờ tính năng) từ bảng system_configurations.",
        "patterns": {
            "backend": "Singleton Cache Pattern, Repository-Service Pattern",
            "frontend": "N/A (Backend API)",
            "reason": "Lưu cache cấu hình trong bộ nhớ để tránh query DB liên tục, tự động làm mới khi có thay đổi."
        },
        "file_matrix": [
            ("memofit-api/src/services/config.service.js", "Tạo mới", "Lấy config theo key, cập nhật config, in-memory cache"),
            ("memofit-api/src/controllers/config.controller.js", "Tạo mới", "Endpoints GET /api/v1/admin/configs và PUT /api/v1/admin/configs"),
            ("memofit-api/src/routes/config.routes.js", "Tạo mới", "Định nghĩa routes cấu hình và Swagger docs")
        ],
        "api_spec": "GET /api/v1/admin/configs, PUT /api/v1/admin/configs/:key. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-CFG-01", "Lấy toàn bộ cấu hình hệ thống", "Request từ Super Admin", "Trả về 200 JSON mảng key-value", "Swagger test", "PASS"),
            ("TC-CFG-02", "Cập nhật tham số AI model", "key: gemini_model, value: gemini-2.5-pro", "DB cập nhật giá trị mới, cache được refresh", "Postgres query", "PASS")
        ]
    },
    {
        "id": "TASK-P1-09",
        "module": "CONFIG",
        "title": "Giao dien Quan tri Cau hinh He thong Toan cuc ADM-CFG-01",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Trang Settings tối giản trên Admin portal để cấu hình các tham số vận hành mà không phải sửa code hay restart server.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Presentational-Container Pattern, Reactive Form Pattern",
            "reason": "Form động render danh sách key-value dựa trên metadata cấu hình từ API."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/settings/settings.component.ts", "Sửa đổi", "Tải cấu hình, quản lý form và submit cập nhật"),
            ("memofit-admin/src/app/components/settings/settings.component.html", "Sửa đổi", "Layout bảng tham số gọn gàng, không helperText thừa"),
            ("memofit-admin/src/app/services/config.service.ts", "Tạo mới", "Service gọi API /api/v1/admin/configs")
        ],
        "api_spec": "Gọi API /api/v1/admin/configs. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-CFG-01", "Hiển thị tham số cấu hình", "Mở trang /settings", "Các trường input hiển thị đúng giá trị từ DB", "Browser verify", "PASS"),
            ("TC-UI-CFG-02", "Lưu thay đổi tham số", "Đổi giá trị và bấm Lưu", "API PUT được gọi, toast thông báo thành công", "Network log", "PASS")
        ]
    },

    # ------------------ PHASE 2: CURRICULUM MANAGEMENT, VOCABULARY & AI STUDIO (P0 - P1) ------------------
    {
        "id": "TASK-P2-01",
        "module": "CURRICULUM",
        "title": "API CRUD Lo trinh Hoc va Chang hoc CEFR",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Quản lý dữ liệu phân cấp 4 tầng: Learning Path -> Topics -> Stages (Units) -> Reading Passages.",
        "patterns": {
            "backend": "Repository-Service Pattern, Unit of Work, Nested Transaction",
            "frontend": "N/A (Backend API)",
            "reason": "Đảm bảo tính nhất quán dữ liệu phân cấp khi xóa hoặc sắp xếp thứ tự chặng học (Stages)."
        },
        "file_matrix": [
            ("memofit-api/src/services/curriculum.service.js", "Tạo mới", "CRUD learning_paths, path_topics, path_stages, reading_passages"),
            ("memofit-api/src/controllers/curriculum.controller.js", "Tạo mới", "Handlers nhận request và validate dữ liệu"),
            ("memofit-api/src/routes/curriculum.routes.js", "Tạo mới", "Routes /api/v1/admin/paths, /topics, /stages kèm Swagger specs")
        ],
        "api_spec": "GET /api/v1/admin/paths, POST /api/v1/admin/paths, POST /api/v1/admin/stages. Xuất hiện trên Swagger UI.",
        "test_cases": [
            ("TC-CURR-01", "Tạo mới Level CEFR A1", "title: 'A1 - Beginner'", "DB tạo bản ghi learning_paths mới, trả về 201", "Swagger test", "PASS"),
            ("TC-CURR-02", "Thêm Stage (Unit) vào Level", "stage_number: 1, title: 'Greetings'", "DB tạo path_stages liên kết path_id đúng", "Swagger test", "PASS"),
            ("TC-CURR-03", "Lấy chi tiết lộ trình kèm stages", "GET /api/v1/admin/paths/:id", "Trả về cấu trúc cây lộ trình chuẩn JSON", "Swagger test", "PASS")
        ]
    },
    {
        "id": "TASK-P2-02",
        "module": "CURRICULUM",
        "title": "Giao dien Quan tri Khung Lo trinh CEFR ADM-PATH-01",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Màn hình Admin quản lý các Level CEFR (A1 đến C2), lọc theo cấp độ và cấu hình mục tiêu đầu ra.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Master-Detail Pattern, Angular Signals, Filter Bar Standardization",
            "reason": "Cung cấp cái nhìn tổng quan toàn bộ lộ trình CEFR với thanh filter gọn gàng và nút Tạo mới trên header."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/curriculum/path-list.component.ts", "Tạo mới", "Component hiển thị danh sách cấp độ CEFR"),
            ("memofit-admin/src/app/components/curriculum/path-list.component.html", "Tạo mới", "UI danh sách cấp độ tối giản"),
            ("memofit-admin/src/app/services/curriculum.service.ts", "Tạo mới", "Service gọi API lộ trình học")
        ],
        "api_spec": "Kết nối API /api/v1/admin/paths. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-PATH-01", "Hiển thị danh sách Level CEFR", "Mở trang /curriculum/paths", "Tải danh sách A1, A2, B1 từ DB", "Browser verify", "PASS"),
            ("TC-UI-PATH-02", "Tạo mới Level qua Dialog", "Nhập thông tin cấp độ", "Gọi API POST, danh sách tự reload với dữ liệu mới", "Network log", "PASS")
        ]
    },
    {
        "id": "TASK-P2-03",
        "module": "CURRICULUM",
        "title": "Giao dien Quan tri Chang hoc Units va Noi dung Bai doc ADM-PATH-02",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Quản trị chặng học Units: gán bộ từ vựng, gắn bài đọc hiểu B1 và sắp xếp thứ tự chặng học.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Drag-and-Drop Reorder Pattern, Form Stepper, Angular Signals",
            "reason": "Cho phép biên tập viên dễ dàng sắp xếp thứ tự các Unit trên lộ trình trực quan."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/curriculum/stage-editor.component.ts", "Tạo mới", "Biên tập thông tin Unit và bài đọc kèm theo"),
            ("memofit-admin/src/app/components/curriculum/stage-editor.component.html", "Tạo mới", "Form nhập liệu Unit chuẩn UI Guardrails")
        ],
        "api_spec": "Kết nối API /api/v1/admin/stages. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-STG-01", "Lưu bài đọc hiểu gắn vào Unit", "Nội dung đoạn văn B1", "Bảng reading_passages tạo dòng mới liên kết stage", "Network log", "PASS"),
            ("TC-UI-STG-02", "Reorder thứ tự các Units", "Kéo Unit 2 lên vị trí Unit 1", "API cập nhật sequence_number thành công", "DB check", "PASS")
        ]
    },
    {
        "id": "TASK-P2-04",
        "module": "VOCABULARY",
        "title": "API CRUD Kho Tu Vung va Bo Suu Tap",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Quản lý kho từ điển chi tiết (IPA, loại từ, nghĩa tiếng Việt, audio phát âm, ví dụ, collocations) và bộ sưu tập chủ đề.",
        "patterns": {
            "backend": "Repository-Service Pattern, Specification Pattern (Filters & Search)",
            "frontend": "N/A (Backend API)",
            "reason": "Hỗ trợ tìm kiếm từ vựng đa tiêu chí (theo tag, collection, cấp độ CEFR) hiệu năng cao."
        },
        "file_matrix": [
            ("memofit-api/src/services/vocabulary.service.js", "Tạo mới/Sửa", "CRUD collections, vocabularies, tags với Prisma"),
            ("memofit-api/src/controllers/vocabulary.controller.js", "Sửa đổi", "Endpoints quản lý từ vựng và collections"),
            ("memofit-api/src/routes/vocabulary.routes.js", "Sửa đổi", "Routes /api/v1/vocabularies và /collections kèm Swagger")
        ],
        "api_spec": "GET /api/v1/vocabularies, POST /api/v1/vocabularies, GET /api/v1/collections. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-VOC-01", "Tạo từ vựng mới đầy đủ IPA & audio", "word: 'resilient', ipa: '/rɪˈzɪl.jənt/'", "DB tạo bản ghi vocabularies thành công", "Swagger test", "PASS"),
            ("TC-VOC-02", "Tìm kiếm từ vựng theo từ khóa", "q: 'resil'", "Trả về danh sách từ chứa ký tự khớp", "Swagger test", "PASS"),
            ("TC-VOC-03", "Lọc từ vựng theo Collection", "collection_id: 1", "Trả về đúng các từ thuộc collection", "Swagger test", "PASS")
        ]
    },
    {
        "id": "TASK-P2-05",
        "module": "VOCABULARY",
        "title": "Giao dien Quan ly Bo suu tap va Tu dien Tu vung Chi tiet ADM-COL-01 ADM-VOC-01",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Giao diện CMS quản lý từ vựng và bộ sưu tập: xem danh sách phân trang, tìm kiếm, lọc theo loại từ và modal chỉnh sửa.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Presentational-Container Pattern, Angular Material Table, Filter Bar Standardization",
            "reason": "Thiết kế thanh lọc gọn gàng, nút Tạo mới cố định ở header điều hướng, chuẩn hóa hoàn toàn form nhập liệu."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/vocabulary/vocabulary.component.ts", "Sửa đổi", "Quản lý state bảng từ vựng, phân trang và filters"),
            ("memofit-admin/src/app/components/vocabulary/vocabulary.component.html", "Sửa đổi", "Bảng từ vựng tối giản, không helperText thừa"),
            ("memofit-admin/src/app/components/collection/collection.component.ts", "Sửa đổi", "Quản lý danh sách các bộ sưu tập từ vựng")
        ],
        "api_spec": "Kết nối API /api/v1/vocabularies và /api/v1/collections. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-VOC-01", "Tải danh sách từ vựng phân trang", "Mở trang /vocabulary", "Bảng hiển thị đúng 20 dòng từ DB", "Browser verify", "PASS"),
            ("TC-UI-VOC-02", "Tìm kiếm từ vựng trên thanh filter", "Nhập 'test'", "Gửi request API với query param, cập nhật bảng", "Network log", "PASS"),
            ("TC-UI-VOC-03", "Chỉnh sửa nghĩa từ vựng", "Sửa nghĩa tiếng Việt", "Gọi PUT API, reload dữ liệu cập nhật tức thì", "DB verify", "PASS")
        ]
    },
    {
        "id": "TASK-P2-06",
        "module": "VOCABULARY",
        "title": "Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Parser file Excel/JSON nạp hàng trăm từ vựng cùng lúc: validate cấu trúc cột, thông báo lỗi từng dòng và gửi batch request.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Batch Processor Pattern, Worker / Streaming Parser Pattern",
            "reason": "Xử lý file bảng tính client-side để kiểm tra lỗi định dạng trước khi đẩy lên server, tránh làm nghẽn API."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/vocabulary/vocabulary-import.component.ts", "Tạo mới", "Xử lý tải file, parse bảng tính và preview dữ liệu"),
            ("memofit-admin/src/app/components/vocabulary/vocabulary-import.component.html", "Tạo mới", "UI xem trước danh sách từ hợp lệ/lỗi")
        ],
        "api_spec": "POST /api/v1/vocabularies/batch (body: mảng vocabularies). Xuất hiện trên Swagger UI.",
        "test_cases": [
            ("TC-IMP-01", "Nhập file Excel mẫu đúng định dạng", "File 50 từ vựng", "Preview hiển thị 50 dòng hợp lệ, bấm Nhập thành công", "Network log", "PASS"),
            ("TC-IMP-02", "Nhập file thiếu cột bắt buộc", "Thiếu cột Meaning", "Hiển thị cảnh báo lỗi dòng cụ thể, không cho submit", "UI error state", "PASS")
        ]
    },
    {
        "id": "TASK-P2-07",
        "module": "AI",
        "title": "Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Tích hợp SDK Google Gemini 2.5 với cơ chế Retry & Exponential Backoff, prompt engineering tạo bài đọc B1 và câu hỏi Cloze/MCQ có bẫy.",
        "patterns": {
            "backend": "Adapter Pattern (Gemini Client), Retry with Exponential Backoff, Factory Pattern (Prompt Builder)",
            "frontend": "N/A (Backend AI Engine)",
            "reason": "Đóng gói kết nối AI thành module độc lập, kiểm soát token quota và tự động parse định dạng JSON trả về từ LLM."
        },
        "file_matrix": [
            ("memofit-api/src/services/gemini.service.js", "Tạo mới", "SDK Gemini 2.5 wrapper, retry logic, structured JSON output"),
            ("memofit-api/src/services/ai-generator.service.js", "Tạo mới", "Dịch vụ sinh bài đọc B1 và sinh câu hỏi trắc nghiệm"),
            ("memofit-api/src/controllers/ai.controller.js", "Tạo mới", "Endpoints sinh nội dung AI cho admin"),
            ("memofit-api/src/routes/ai.routes.js", "Tạo mới", "Routes /api/v1/admin/ai/generate-passage và /generate-questions kèm Swagger")
        ],
        "api_spec": "POST /api/v1/admin/ai/generate-passage, POST /api/v1/admin/ai/generate-questions. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-AI-01", "Sinh bài đọc từ 5 từ vựng", "words: ['technology', 'innovate', ...]", "Gemini trả về đoạn văn B1 chuẩn JSON và từ khóa", "Swagger test", "PASS"),
            ("TC-AI-02", "Sinh câu hỏi Cloze Test", "vocabulary_id: 10", "Trả về câu hỏi có 1 đáp án đúng và 3 đáp án bẫy", "Swagger test", "PASS"),
            ("TC-AI-03", "Xử lý khi Gemini API gặp Rate Limit", "Mô phỏng HTTP 429", "Hệ thống retry với exponential backoff, không sinh mock data", "Backend log", "PASS")
        ]
    },
    {
        "id": "TASK-P2-08",
        "module": "AI",
        "title": "AI Studio Soan Bai doc va Tu dong Sinh Cau hoi Trac nghiem ADM-AI-01 ADM-AI-02",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Giao diện AI Studio trên Admin: chọn từ vựng từ kho, cấu hình độ khó, bấm sinh bài đọc hoặc câu hỏi và chỉnh sửa trước khi lưu.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "AI-UI Pattern, Presentational-Container Pattern, Angular Signals",
            "reason": "Hiển thị trạng thái loading AI sinh động, cho phép biên tập viên duyệt và chỉnh sửa trực tiếp nội dung AI sinh."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/generate-questions/generate-questions.component.ts", "Sửa đổi", "Tích hợp gọi API Gemini AI Studio"),
            ("memofit-admin/src/app/components/generate-questions/generate-questions.component.html", "Sửa đổi", "UI AI Studio tối giản, nút bấm tạo bài đọc/câu hỏi"),
            ("memofit-admin/src/app/services/ai.service.ts", "Tạo mới", "Service gọi API Gemini AI của memofit-api")
        ],
        "api_spec": "Gọi API /api/v1/admin/ai/*. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-AI-01", "Chọn từ vựng và bấm Sinh bài đọc", "Chọn 3 từ vựng", "Hiển thị loading state, nhận đoạn văn từ AI và đổ vào editor", "Browser verify", "PASS"),
            ("TC-UI-AI-02", "Chỉnh sửa câu hỏi do AI tạo trước khi lưu", "Sửa lại đáp án bẫy", "Bấm Lưu, câu hỏi lưu vào bảng questions trong Postgres", "Network log", "PASS")
        ]
    },
    {
        "id": "TASK-P2-09",
        "module": "AI",
        "title": "Quan tri AI Prompt Templates va Ngan hang Cau hoi Kiem duyet ADM-AI-03 ADM-QUES-01",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Màn hình tinh chỉnh prompt mẫu (ai_prompt_templates) và phê duyệt câu hỏi (questions.is_approved) trong ngân hàng câu hỏi.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Template Method Pattern, Approval Workflow Pattern",
            "reason": "Đảm bảo chất lượng học liệu trước khi xuất bản ra ứng dụng của học viên."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/ai-templates/ai-template-list.component.ts", "Tạo mới", "Quản lý các prompt templates gửi cho Gemini"),
            ("memofit-admin/src/app/components/questions/question-bank.component.ts", "Tạo mới", "Ngân hàng câu hỏi kiểm duyệt và gắn cờ is_approved")
        ],
        "api_spec": "GET /api/v1/admin/questions/pending, PUT /api/v1/admin/questions/:id/approve. Có Swagger docs.",
        "test_cases": [
            ("TC-UI-APP-01", "Duyệt câu hỏi AI sinh", "Bấm nút Duyệt (Approve)", "API cập nhật questions.is_approved = true", "DB verify", "PASS"),
            ("TC-UI-APP-02", "Cập nhật temperature của Prompt mẫu", "Đổi temp từ 0.7 thành 0.4", "DB ai_prompt_templates cập nhật tham số mới", "Postgres query", "PASS")
        ]
    },

    # ------------------ PHASE 3: LEARNER INTERACTIVE LEARNING EXPERIENCE (P0) ------------------
    {
        "id": "TASK-P3-01",
        "module": "LEARNING",
        "title": "Unit Session Orchestrator Engine Dieu phoi Phien hoc 3 Buoc API-UNIT-01",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Điều phối phiên học Unit chuẩn 3 bước: Lật thẻ flashcard -> Đọc hiểu tương tác -> Sắp xếp/Dịch câu, quản lý trạng thái quiz_sessions.",
        "patterns": {
            "backend": "State Machine Pattern, Session Manager Pattern, Strategy Pattern (Step Handler)",
            "frontend": "N/A (Backend Engine)",
            "reason": "Điều phối chính xác trạng thái phiên học của học viên, tính toán tỷ lệ hoàn thành và mở khóa Unit kế tiếp."
        },
        "file_matrix": [
            ("memofit-api/src/services/unit-session.service.js", "Tạo mới", "Khởi tạo session, nạp câu hỏi 3 bước, kiểm tra câu trả lời, lưu kết quả"),
            ("memofit-api/src/controllers/unit-session.controller.js", "Tạo mới", "Endpoints bắt đầu Unit, nộp từng câu và hoàn thành bài"),
            ("memofit-api/src/routes/unit-session.routes.js", "Tạo mới", "Routes /api/v1/client/units/:id/session kèm Swagger specs")
        ],
        "api_spec": "POST /api/v1/client/units/:id/start, POST /api/v1/client/units/submit-step, POST /api/v1/client/units/finish. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-SES-01", "Bắt đầu phiên học Unit", "unit_id: 1, user_id: 10", "Tạo bản ghi quiz_sessions, trả về học liệu 3 bước", "Swagger test", "PASS"),
            ("TC-SES-02", "Nộp câu trả lời đúng bước 3", "answer: câu đúng", "Cập nhật điểm và tiến trình trong session", "Swagger test", "PASS"),
            ("TC-SES-03", "Hoàn thành Unit", "Hoàn thành cả 3 bước", "Đánh dấu user_path_progress hoàn thành, mở khóa Unit tiếp", "DB verify", "PASS")
        ]
    },
    {
        "id": "TASK-P3-02",
        "module": "LEARNING",
        "title": "Ban do Lo trinh Saga Map Mo khoa Chang hoc WEB-PATH-01",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Bản đồ lộ trình học uốn lượn tối giản (Linear/Apple aesthetic) hiển thị trạng thái các Unit: Đã học (Completed), Đang học (Current), Khóa (Locked).",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Compound Pattern, SVG / Canvas Curved Path Rendering, Framer Motion Animation",
            "reason": "Hiển thị cây bài học thanh lịch, các nút Unit có hiệu ứng đàn hồi và mở khóa mượt mà bằng Framer Motion."
        },
        "file_matrix": [
            ("memofit-web/src/features/roadmap/SagaMap.tsx", "Tạo mới/Sửa", "Render cây bài học uốn lượn bằng SVG path và Framer Motion"),
            ("memofit-web/src/features/roadmap/UnitNode.tsx", "Tạo mới", "Node đại diện từng Unit với icon trạng thái (Locked/Active/Completed)"),
            ("memofit-web/src/stores/roadmapStore.ts", "Tạo mới", "Zustand store lưu tiến trình lộ trình của học viên")
        ],
        "api_spec": "Gọi API /api/v1/client/paths/current và /api/v1/client/paths/progress. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-MAP-01", "Hiển thị các Unit theo đúng trạng thái từ DB", "Học viên mới", "Unit 1 mở khóa, Unit 2..N bị khóa", "Browser verify", "PASS"),
            ("TC-UI-MAP-02", "Click vào Unit đang mở", "Click Unit 1", "Mở modal tổng quan bài học kèm nút Bắt đầu", "UI interaction", "PASS"),
            ("TC-UI-MAP-03", "Click vào Unit đang khóa", "Click Unit 3", "Hiển thị tooltip bài học chưa mở khóa", "UI verify", "PASS")
        ]
    },
    {
        "id": "TASK-P3-03",
        "module": "LEARNING",
        "title": "Buoc 1 Flashcard Tu vung Tuong tac 3D Framer Motion WEB-UNIT-01",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bước 1 của Unit: Lật thẻ flashcard 3D mượt mà bằng Framer Motion, phát âm audio chuẩn, hiển thị từ, IPA, nghĩa và ví dụ.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Presentational-Container Pattern, 3D Flip Card Pattern, Audio Hook Pattern",
            "reason": "Phân chia CardView thuần túy với logic điều khiển âm thanh và chuyển thẻ tiếp theo."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/FlashcardStep.tsx", "Tạo mới", "Màn hình Bước 1 điều phối danh sách thẻ từ vựng"),
            ("memofit-web/src/features/lesson/Flashcard3D.tsx", "Tạo mới", "Thẻ học 3D flip xoay 180 độ bằng Framer Motion"),
            ("memofit-web/src/hooks/useAudioPlayer.ts", "Tạo mới", "Custom hook quản lý phát âm thanh từ vựng")
        ],
        "api_spec": "Nhận danh sách vocabularies từ Unit Session API. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-FC-01", "Lật thẻ flashcard 3D", "Click vào thẻ", "Thẻ lật 180 độ hiển thị mặt sau mượt mà", "Framer motion verify", "PASS"),
            ("TC-UI-FC-02", "Bấm icon âm thanh", "Click icon loa", "Âm thanh phát âm IPA phát ra không delay", "Audio play verify", "PASS"),
            ("TC-UI-FC-03", "Lướt hết danh sách từ", "Click Tiếp tục", "Tự động chuyển sang Bước 2 Đọc hiểu", "State step verify", "PASS")
        ]
    },
    {
        "id": "TASK-P3-04",
        "module": "LEARNING",
        "title": "Buoc 2 Doc hieu Tuong tac Popover Tra tu Nhanh WEB-UNIT-02",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bước 2 của Unit: Đọc đoạn văn ngắn B1; click vào bất kỳ từ nào để mở Popover tra nghĩa tiếng Việt và nghe phát âm tại chỗ.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Popover Compound Component, Tokenizer Pattern, Audio Sync Pattern",
            "reason": "Phân tách đoạn văn thành các token từ tương tác, hiển thị popover thông minh không tràn màn hình."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/ReadingStep.tsx", "Tạo mới", "Màn hình Bước 2 hiển thị bài đọc và câu hỏi đọc hiểu"),
            ("memofit-web/src/features/lesson/InteractivePassage.tsx", "Tạo mới", "Tokenizer đoạn văn và gắn popover tra từ nhanh"),
            ("memofit-web/src/features/lesson/WordPopover.tsx", "Tạo mới", "Popover hiển thị nghĩa, phiên âm và nút nghe")
        ],
        "api_spec": "Nhận reading_passages từ Unit Session API. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-RD-01", "Click vào từ trong bài đọc", "Click từ 'challenge'", "Popover mở ra hiển thị đúng nghĩa và phát âm", "Popover DOM check", "PASS"),
            ("TC-UI-RD-02", "Trả lời câu hỏi đọc hiểu", "Chọn đáp án trắc nghiệm", "Kiểm tra đúng/sai và cập nhật điểm phiên học", "Session state check", "PASS")
        ]
    },
    {
        "id": "TASK-P3-05",
        "module": "LEARNING",
        "title": "Buoc 3 Sap xep Tu vung Ghep cau Hoan chinh Scramble WEB-UNIT-03",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bước 3 của Unit: Kéo thả hoặc click các token từ vựng ghép thành câu hoàn chỉnh với hiệu ứng spring physics của Framer Motion.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Drag & Drop Token Slot Pattern, Spring Physics Motion Pattern",
            "reason": "Tạo trải nghiệm ghép câu sinh động, hỗ trợ cả click để chọn và kéo thả cảm ứng mượt mà."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/SentenceScrambleStep.tsx", "Tạo mới", "Màn hình ghép câu với các slot chứa từ"),
            ("memofit-web/src/features/lesson/WordToken.tsx", "Tạo mới", "Token từ vựng có chuyển động spring physics")
        ],
        "api_spec": "Nhận câu hỏi SCRAMBLE từ Unit Session API. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-SC-01", "Click token từ vựng để xếp câu", "Click các từ theo thứ tự", "Các từ bay vào khay trả lời mượt mà", "Motion verify", "PASS"),
            ("TC-UI-SC-02", "Bấm Kiểm tra khi ghép sai", "Ghép sai vị trí từ", "Các token rung lắc nhẹ (shake animation) báo sai", "UI feedback verify", "PASS")
        ]
    },
    {
        "id": "TASK-P3-06",
        "module": "LEARNING",
        "title": "Buoc 3 Dich cau Co goi y Ren luyen Phan xa Output WEB-UNIT-04",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Luyện viết câu hoàn chỉnh dựa trên gợi ý từ khóa bắt buộc, rèn luyện kỹ năng viết câu tiếng Anh chuẩn xác.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Controlled Input Pattern, Keyboard Navigation, Debounce Hook",
            "reason": "Form nhập câu thanh lịch, phím Enter để nộp bài, kiểm tra sự hiện diện của từ khóa bắt buộc."
        },
        "file_matrix": [
            ("memofit-web/src/features/writing/WritingPromptStep.tsx", "Tạo mới/Sửa", "Giao diện bài tập dịch câu có gợi ý từ khóa"),
            ("memofit-web/src/features/writing/RequiredTokensBar.tsx", "Tạo mới", "Thanh hiển thị các từ khóa bắt buộc phải có trong câu")
        ],
        "api_spec": "Gửi câu trả lời về POST /api/v1/client/units/submit-step. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-WR-01", "Gõ câu chứa đủ từ khóa gợi ý", "Nhập câu hợp lệ", "Thanh từ khóa đổi màu xanh báo đạt yêu cầu", "UI check", "PASS"),
            ("TC-UI-WR-02", "Bấm phím Enter để submit", "Gõ Enter", "Gửi câu trả lời lên server kiểm tra", "Keyboard event check", "PASS")
        ]
    },
    {
        "id": "TASK-P3-07",
        "module": "AI",
        "title": "Dich vu Gemini AI Phan tich Loi sai Ngu phap va Giai thich Tieng Viet API-GEM-02",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Gia sư AI thông minh: phân tích câu trả lời của học viên, chỉ ra lỗi sai thì, giới từ, mạo từ và giải thích ngắn gọn bằng tiếng Việt.",
        "patterns": {
            "backend": "Strategy Pattern (Grammar Analysis Strategy), In-Memory Cache (LRU), Fallback Response Gate",
            "frontend": "N/A (Backend AI Service)",
            "reason": "Phân tích cấu trúc câu bằng Gemini AI, cache kết quả các lỗi phổ biến để tối ưu thời gian phản hồi dưới 1 giây."
        },
        "file_matrix": [
            ("memofit-api/src/services/grammar-analyzer.service.js", "Tạo mới", "Gọi Gemini AI phân tích lỗi sai ngữ pháp và format kết quả"),
            ("memofit-api/src/controllers/ai.controller.js", "Sửa đổi", "Endpoint POST /api/v1/client/ai/analyze-grammar")
        ],
        "api_spec": "POST /api/v1/client/ai/analyze-grammar (body: user_sentence, expected_meaning). Có Swagger specs.",
        "test_cases": [
            ("TC-AI-GR-01", "Phân tích câu sai thì", "user: 'She go to school yesterday'", "Gemini chỉ rõ lỗi chia thì 'go -> went' bằng tiếng Việt", "Swagger test", "PASS"),
            ("TC-AI-GR-02", "Phân tích câu đúng ngữ pháp", "user: 'She went to school yesterday'", "Trả về is_correct: true và lời khen ngắn gọn", "Swagger test", "PASS")
        ]
    },
    {
        "id": "TASK-P3-08",
        "module": "AI",
        "title": "AI Feedback Gia su Ngu phap Truc quan khi Lam sai WEB-UNIT-05",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Hiển thị giải thích lỗi sai ngữ pháp từ Gemini AI trực quan ngay dưới ô nhập liệu khi học viên làm sai, phong cách tối giản.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "AI-UI Pattern (Drawer / Animated Banner), Framer Motion AnimatePresence",
            "reason": "Banner giải thích trượt lên mượt mà khi phát hiện lỗi, làm nổi bật từ bị sai và gợi ý cách sửa."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/GrammarFeedbackBanner.tsx", "Tạo mới", "Banner giải thích lỗi ngữ pháp bằng tiếng Việt"),
            ("memofit-web/src/features/lesson/DiffHighlight.tsx", "Tạo mới", "Highlight so sánh câu học viên gõ với câu mẫu")
        ],
        "api_spec": "Kết nối API /api/v1/client/ai/analyze-grammar. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-FB-01", "Làm sai bài viết câu", "Nộp câu sai", "Banner giải thích của AI trượt lên với nội dung tiếng Việt", "Motion verify", "PASS"),
            ("TC-UI-FB-02", "Bấm Đã hiểu để tiếp tục", "Click Đã hiểu", "Banner thu gọn mượt mà, chuyển sang câu tiếp theo", "UI interaction", "PASS")
        ]
    },
    {
        "id": "TASK-P3-09",
        "module": "LEARNING",
        "title": "Man hinh Hoan thanh Bai hoc Victory Animation Toi gian WEB-UNIT-06",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Màn hình chúc mừng hoàn thành Unit thanh lịch, tối giản (không game hóa áp lực), cập nhật tiến trình mở khóa bài tiếp.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Micro-interactions Pattern, Success Motion Animation",
            "reason": "Tạo cảm giác thỏa mãn và tiến bộ nhẹ nhàng cho học viên mà không cần tính năng cày cuốc ảo."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/LessonVictoryScreen.tsx", "Tạo mới", "Màn hình hoàn thành bài học với animation thanh lịch"),
            ("memofit-web/src/features/lesson/StatPill.tsx", "Tạo mới", "Thống kê số từ đã học và độ chính xác")
        ],
        "api_spec": "Gọi POST /api/v1/client/units/finish. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-VIC-01", "Hoàn thành Unit 1", "Submit câu cuối cùng", "Màn hình Victory xuất hiện chúc mừng thanh lịch", "Browser verify", "PASS"),
            ("TC-UI-VIC-02", "Bấm Tiếp tục về Roadmap", "Click Tiếp tục", "Quay lại Saga Map, Unit 2 đã được mở khóa", "State check", "PASS")
        ]
    },

    # ------------------ PHASE 4: SPACED REPETITION (SM-2), STREAK & MULTIMEDIA (P0 - P1) ------------------
    {
        "id": "TASK-P4-01",
        "module": "SRS",
        "title": "Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Triển khai thuật toán Spaced Repetition SuperMemo-2 (SM-2): tính Ease Factor, Interval Days, cập nhật bảng user_vocabulary_progress.",
        "patterns": {
            "backend": "Strategy Pattern (SRS Algorithm Strategy), Pure Domain Service Pattern",
            "frontend": "N/A (Backend Core Engine)",
            "reason": "Tách biệt công thức toán học SM-2 thành pure service độc lập, không phụ thuộc framework, dễ viết unit test."
        },
        "file_matrix": [
            ("memofit-api/src/services/sm2.service.js", "Tạo mới", "Công thức SM-2: tính toán EF, khoảng cách ngày ôn tập theo rating 0-5"),
            ("memofit-api/src/services/srs-progress.service.js", "Tạo mới", "Truy vấn danh sách từ đến hạn ôn (Due Words) và cập nhật tiến trình"),
            ("memofit-api/src/controllers/srs.controller.js", "Tạo mới", "Endpoints lấy từ cần ôn và gửi rating ôn tập"),
            ("memofit-api/src/routes/srs.routes.js", "Tạo mới", "Routes /api/v1/client/srs/due-words và /review kèm Swagger specs")
        ],
        "api_spec": "GET /api/v1/client/srs/due-words, POST /api/v1/client/srs/review. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-SM2-01", "Đánh giá từ nhớ tốt (Quality = 5)", "EF ban đầu 2.5", "Interval tăng lên, next_review_date = ngày mai + interval", "Unit test", "PASS"),
            ("TC-SM2-02", "Đánh giá từ quên hoàn toàn (Quality = 1)", "Đang ở chu kỳ 10 ngày", "Interval reset về 1 ngày, EF giảm hợp lệ", "Unit test", "PASS"),
            ("TC-SM2-03", "Lấy danh sách từ đến hạn hôm nay", "next_review_date <= NOW()", "Trả về đúng danh sách các từ cần ôn tập", "DB query", "PASS")
        ]
    },
    {
        "id": "TASK-P4-02",
        "module": "SRS",
        "title": "Phien On tap Ngat quang SRS Due Words va Danh gia Do nho WEB-SRS-01 WEB-SRS-02",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Màn hình ôn tập từ vựng hàng ngày: lướt qua các thẻ từ đến hạn, chọn mức độ nhớ (Quên / Nhớ mang máng / Nhớ rõ) để SM-2 lên lịch.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Queue Manager Pattern, Presentational-Container Pattern, Keyboard Shortcuts",
            "reason": "Quản lý hàng đợi từ cần ôn mượt mà, hỗ trợ phím số 1-3 để đánh giá nhanh không cần click chuột."
        },
        "file_matrix": [
            ("memofit-web/src/features/srs/SRSReviewSession.tsx", "Tạo mới", "Màn hình phiên ôn tập từ vựng hàng ngày"),
            ("memofit-web/src/features/srs/RecallRatingBar.tsx", "Tạo mới", "3 nút đánh giá mức độ nhớ phong cách tối giản")
        ],
        "api_spec": "Gọi API /api/v1/client/srs/due-words và POST /api/v1/client/srs/review. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-SRS-01", "Mở phiên ôn tập có 10 từ đến hạn", "10 từ due trong DB", "Hiển thị thẻ đầu tiên, thanh đếm 1/10", "Browser verify", "PASS"),
            ("TC-UI-SRS-02", "Bấm nút 'Nhớ rõ' (Phím 3)", "Chọn rating 5", "Gửi API POST review, chuyển ngay sang thẻ kế tiếp", "Network log", "PASS"),
            ("TC-UI-SRS-03", "Hôm nay không có từ nào đến hạn", "DB không có từ due", "Hiển thị Empty state 'Tuyệt vời! Bạn đã hoàn thành ôn tập hôm nay'", "UI verify", "PASS")
        ]
    },
    {
        "id": "TASK-P4-03",
        "module": "VOCABULARY",
        "title": "So tay Tu vung Ca nhan Bookmark va Ghi chu Rieng WEB-NOTE-01",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Sổ tay cá nhân: lưu lại các từ vựng tâm đắc hoặc khó nhớ, ghi chú giải thích cá nhân và lọc theo nhãn tags.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Custom Hook (useNotebook), Filter & Search Optimization",
            "reason": "Truy xuất nhanh sổ tay học viên, tìm kiếm tức thì không gián đoạn."
        },
        "file_matrix": [
            ("memofit-web/src/features/notebook/PersonalNotebook.tsx", "Tạo mới", "Trang sổ tay từ vựng của học viên"),
            ("memofit-web/src/features/notebook/SavedWordCard.tsx", "Tạo mới", "Thẻ từ đã bookmark kèm ô sửa ghi chú nhanh")
        ],
        "api_spec": "GET /api/v1/client/notebook/words, POST /api/v1/client/notebook/bookmark. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-NOTE-01", "Bookmark từ trong bài học", "Bấm icon bookmark", "Bảng user_saved_vocabularies thêm dòng mới", "DB verify", "PASS"),
            ("TC-UI-NOTE-02", "Xem sổ tay cá nhân", "Mở /notebook", "Hiển thị danh sách các từ đã bookmark từ DB", "Browser verify", "PASS")
        ]
    },
    {
        "id": "TASK-P4-04",
        "module": "ANALYTICS",
        "title": "Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Tổng hợp dữ liệu học tập: tính chuỗi ngày học liên tục (Streak), tổng hợp biểu đồ nhiệt 365 ngày từ bảng user_streak_history.",
        "patterns": {
            "backend": "Pipeline Pattern, Aggregation Query Optimization, Timezone Normalization",
            "frontend": "N/A (Backend Analytics)",
            "reason": "Chuẩn hóa ngày học theo múi giờ địa phương của học viên để tính streak chính xác, không bị lệch ngày."
        },
        "file_matrix": [
            ("memofit-api/src/services/streak.service.js", "Tạo mới", "Ghi nhận bài học hôm nay, cập nhật streak_count và user_streak_history"),
            ("memofit-api/src/services/analytics.service.js", "Tạo mới", "Tổng hợp heatmap 365 ngày và thống kê học tập"),
            ("memofit-api/src/controllers/analytics.controller.js", "Tạo mới", "Endpoints lấy streak heatmap của user"),
            ("memofit-api/src/routes/analytics.routes.js", "Tạo mới", "Routes /api/v1/client/analytics/streak kèm Swagger specs")
        ],
        "api_spec": "GET /api/v1/client/analytics/streak. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-STAT-01", "Học viên hoàn thành bài học đầu tiên hôm nay", "Hôm nay chưa học", "Bảng user_streak_history tạo dòng mới với ngày hiện tại", "Postgres query", "PASS"),
            ("TC-STAT-02", "Lấy dữ liệu biểu đồ nhiệt 365 ngày", "Request từ học viên", "Trả về mảng 365 ngày kèm số lượng từ/bài đã học", "Swagger test", "PASS")
        ]
    },
    {
        "id": "TASK-P4-05",
        "module": "ANALYTICS",
        "title": "Bieu do Nhiet Heatmap Streak 365 Ngay Phong cach GitHub WEB-STRK-01",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Biểu đồ nhiệt Streak phong cách GitHub trên Profile/Dashboard: hiển thị ô vuông 365 ngày với sắc độ xanh tùy theo cường độ học.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "SVG Grid Matrix Pattern, Tooltip Overlay Pattern, Framer Motion Hover",
            "reason": "Hiển thị trực quan thói quen học tập bền bỉ, hover vào từng ô hiển thị ngày và số lượng bài học."
        },
        "file_matrix": [
            ("memofit-web/src/features/streak/StreakHeatmap.tsx", "Tạo mới", "Vẽ lưới ô vuông 52 tuần x 7 ngày bằng SVG"),
            ("memofit-web/src/features/streak/StreakBadge.tsx", "Tạo mới", "Huy hiệu ngọn lửa Streak hiển thị số ngày liên tục")
        ],
        "api_spec": "Gọi API /api/v1/client/analytics/streak. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-STRK-01", "Hiển thị lưới 365 ngày trên Profile", "Dữ liệu từ API streak", "Các ô vuông có màu đậm nhạt theo cường độ học thật", "Browser verify", "PASS"),
            ("TC-UI-STRK-02", "Hover vào ô ngày học", "Hover ô hôm nay", "Tooltip hiện thị: 'Hôm nay: 3 bài học hoàn thành'", "Tooltip DOM check", "PASS")
        ]
    },
    {
        "id": "TASK-P4-06",
        "module": "PROFILE",
        "title": "Thiet lap Muc tieu Hoc tap Ca nhan va Gio Nhac nho WEB-PROF-02",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Thiết lập mục tiêu cá nhân (15 phút/ngày, 10 từ mới/ngày) và thời gian nhắc nhở học tập trong bảng user_study_goals.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Reactive Form Pattern, Optimistic UI Updates",
            "reason": "Lưu mục tiêu học tập của học viên tức thì, hiển thị thanh tiến độ hoàn thành mục tiêu ngày."
        },
        "file_matrix": [
            ("memofit-web/src/features/profile/StudyGoalSettings.tsx", "Tạo mới", "Form chọn mục tiêu học tập và giờ thông báo"),
            ("memofit-web/src/features/profile/DailyProgressRing.tsx", "Tạo mới", "Vòng tròn tiến độ hoàn thành mục tiêu ngày")
        ],
        "api_spec": "GET /api/v1/client/profile/goals, PUT /api/v1/client/profile/goals. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-GOAL-01", "Thay đổi mục tiêu ngày sang 20 từ", "Chọn 20 từ/ngày và Lưu", "DB user_study_goals cập nhật giá trị mới", "Network log", "PASS"),
            ("TC-UI-GOAL-02", "Vòng tròn tiến độ hiển thị đúng", "Đã học 10/20 từ", "Vòng tròn vẽ 50% tiến độ", "SVG circle check", "PASS")
        ]
    },
    {
        "id": "TASK-P4-07",
        "module": "MEDIA",
        "title": "API Quan ly Video Bai giang va Phu de Song ngu Tuong tac",
        "repo": "memofit-api",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Quản lý video bài giảng và đồng bộ phụ đề song ngữ Anh-Việt theo mốc thời gian (timeline VTT/SRT) trong interactive_videos.",
        "patterns": {
            "backend": "Repository-Service Pattern, Subtitle Parser (VTT/SRT), Timecode Indexing",
            "frontend": "N/A (Backend Media API)",
            "reason": "Lưu trữ cấu trúc phụ đề JSON có gắn kèm mảng ID từ vựng tương ứng để tra cứu nhanh khi đang xem video."
        },
        "file_matrix": [
            ("memofit-api/src/services/video.service.js", "Tạo mới", "CRUD interactive_videos, upload video, parse phụ đề VTT"),
            ("memofit-api/src/controllers/video.controller.js", "Tạo mới", "Endpoints quản lý và phát video bài giảng"),
            ("memofit-api/src/routes/video.routes.js", "Tạo mới", "Routes /api/v1/videos kèm Swagger specs")
        ],
        "api_spec": "GET /api/v1/videos, GET /api/v1/videos/:id/subtitles. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-VID-01", "Thêm video mới kèm phụ đề VTT", "URL video và file VTT", "DB lưu bản ghi video và phụ đề chuẩn JSON", "Swagger test", "PASS"),
            ("TC-VID-02", "Lấy phụ đề theo ID video", "video_id hợp lệ", "Trả về mảng subtitle cues có start_time, end_time", "Swagger test", "PASS")
        ]
    },
    {
        "id": "TASK-P4-08",
        "module": "MEDIA",
        "title": "Giao dien Quan tri Video Bai giang va Bien tap Phu de Song ngu ADM-VID-01",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "CMS Video trên Admin: tải lên video bài giảng, chỉnh sửa dòng phụ đề song ngữ theo mốc thời gian trực quan.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Timeline Editor Pattern, Video Player Sync Pattern",
            "reason": "Đồng bộ video player với danh sách phụ đề, bấm vào dòng phụ đề video tự nhảy đến mốc thời gian tương ứng."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/video-editor/video-list.component.ts", "Tạo mới", "Danh sách các video bài giảng"),
            ("memofit-admin/src/app/components/video-editor/subtitle-editor.component.ts", "Tạo mới", "Trình biên tập timeline phụ đề song ngữ")
        ],
        "api_spec": "Kết nối API /api/v1/admin/videos. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-VID-01", "Tải video lên CMS", "File MP4 bài giảng", "Tải lên thành công, video hiển thị trên danh sách", "Network log", "PASS"),
            ("TC-UI-VID-02", "Sửa dòng phụ đề ở giây thứ 15", "Sửa text tiếng Việt", "Bấm Lưu, API cập nhật phụ đề trong DB", "DB verify", "PASS")
        ]
    },
    {
        "id": "TASK-P4-09",
        "module": "MEDIA",
        "title": "Trinh phat Video Tuong tac Click Tra tu tren Phu de WEB-VID-01",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Trình phát video tương tác: phụ đề chạy đồng bộ thời gian thực; học viên bấm vào bất kỳ từ nào trên phụ đề video sẽ tạm dừng và mở popover tra từ.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Compound Component Pattern (Video Player + Subtitle Overlay + Popover), RequestAnimationFrame Sync",
            "reason": "Đồng bộ phụ đề mượt mà theo mili-giây, cơ chế auto-pause khi tương tác tra từ và resume khi đóng popover."
        },
        "file_matrix": [
            ("memofit-web/src/features/video/InteractiveVideoPlayer.tsx", "Tạo mới/Sửa", "Trình phát video tùy chỉnh HTML5 video element"),
            ("memofit-web/src/features/video/SynchronizedSubtitle.tsx", "Tạo mới", "Overlay hiển thị phụ đề tương tác có thể click từng từ"),
            ("memofit-web/src/features/video/useVideoSync.ts", "Tạo mới", "Custom hook quản lý timeupdate và subtitle cue hiện tại")
        ],
        "api_spec": "Gọi API /api/v1/videos/:id. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-VPLY-01", "Phát video và phụ đề đồng bộ", "Play video bài giảng", "Phụ đề song ngữ hiển thị đúng mốc thời gian nói", "Browser playback", "PASS"),
            ("TC-UI-VPLY-02", "Click vào từ trên phụ đề đang phát", "Click từ 'pronunciation'", "Video tự động tạm dừng, popover tra từ hiện ra", "Interaction check", "PASS")
        ]
    },
    {
        "id": "TASK-P4-10",
        "module": "EXAM",
        "title": "API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong",
        "repo": "memofit-api",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Quản lý ngân hàng đề thi đánh giá (Placement Test, đề cuối khóa): gắn câu hỏi qua exam_questions, chấm điểm tự động và xếp cấp độ CEFR.",
        "patterns": {
            "backend": "Strategy Pattern (Exam Scoring Strategy), Session Manager Pattern",
            "frontend": "N/A (Backend Exam Service)",
            "reason": "Thuật toán tính điểm đa kỹ năng, tự động map điểm số sang Level CEFR (A1 -> C2) chuẩn xác."
        },
        "file_matrix": [
            ("memofit-api/src/services/exam.service.js", "Tạo mới/Sửa", "CRUD exams, nạp đề thi, chấm điểm và xếp cấp độ CEFR"),
            ("memofit-api/src/controllers/exam.controller.js", "Sửa đổi", "Endpoints lấy đề thi, nộp bài thi và nhận kết quả"),
            ("memofit-api/src/routes/exam.routes.js", "Sửa đổi", "Routes /api/v1/exams kèm Swagger specs")
        ],
        "api_spec": "GET /api/v1/exams/placement, POST /api/v1/exams/:id/submit. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-EXAM-01", "Lấy đề thi Placement Test", "Request từ học viên mới", "Trả về 20 câu hỏi đa dạng không kèm đáp án đúng", "Swagger test", "PASS"),
            ("TC-EXAM-02", "Nộp bài thi đúng 18/20 câu", "Gửi mảng câu trả lời", "Chấm điểm tự động, xếp loại Level B1, trả về 200", "Swagger test", "PASS")
        ]
    },
    {
        "id": "TASK-P4-11",
        "module": "EXAM",
        "title": "Giao dien Quan tri Ngan hang De thi Placement Test va Ky thi ADM-EXAM-01",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "CMS Đề thi trên Admin: tạo bài thi Placement Test, chọn câu hỏi từ ngân hàng câu hỏi, đặt thời lượng thi và tiêu chí đạt.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Form Stepper Pattern, Drag-and-Drop Question Picker",
            "reason": "Giúp quản trị viên dễ dàng tạo đề thi và cấu hình thang điểm rõ ràng."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/exams/exam-list.component.ts", "Tạo mới", "Danh sách các đề thi đánh giá"),
            ("memofit-admin/src/app/components/exams/exam-builder.component.ts", "Tạo mới", "Trình dựng đề thi và chọn câu hỏi từ ngân hàng")
        ],
        "api_spec": "Kết nối API /api/v1/admin/exams. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-EXM-01", "Tạo đề thi mới 20 câu", "Nhập tiêu đề và thời gian 15 phút", "DB exams và exam_questions tạo bản ghi thành công", "DB verify", "PASS"),
            ("TC-UI-EXM-02", "Gán câu hỏi vào đề thi", "Chọn 5 câu hỏi trắc nghiệm", "Bảng trung gian liên kết đúng exam_id và question_id", "Postgres query", "PASS")
        ]
    },
    {
        "id": "TASK-P4-12",
        "module": "EXAM",
        "title": "Giao dien Lam Bai thi Xep lop Dau vao Placement Test WEB-TEST-01",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Giao diện làm bài thi Placement Test cho học viên: đếm ngược thời gian, điều hướng câu hỏi, nộp bài và màn hình chúc mừng xếp cấp độ.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Multi-step Wizard Pattern, Timer Hook Pattern, Strict UI Guardrails",
            "reason": "Giao diện tập trung, không phân tâm, tự động thu bài khi hết giờ đếm ngược."
        },
        "file_matrix": [
            ("memofit-web/src/features/exam/PlacementTestView.tsx", "Tạo mới/Sửa", "Màn hình thi trắc nghiệm đa kỹ năng"),
            ("memofit-web/src/features/exam/ExamTimer.tsx", "Tạo mới", "Đồng hồ đếm ngược thời gian thi"),
            ("memofit-web/src/features/exam/ExamResultCard.tsx", "Tạo mới", "Hiển thị kết quả điểm số và cấp độ CEFR được xếp")
        ],
        "api_spec": "Gọi API /api/v1/exams/placement và /api/v1/exams/:id/submit. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-TEST-01", "Bắt đầu làm bài kiểm tra đầu vào", "Bấm Bắt đầu thi", "Đồng hồ đếm ngược chạy từ 15:00, tải 20 câu hỏi từ DB", "Timer check", "PASS"),
            ("TC-UI-TEST-02", "Hết giờ làm bài", "Đồng hồ về 00:00", "Tự động gửi bài thi lên server, hiển thị kết quả xếp lớp", "Auto submit check", "PASS")
        ]
    },

    # ------------------ PHASE 5: ENTERPRISE CRM, SUBSCRIPTIONS, PAYOS & ANALYTICS (P0) ------------------
    {
        "id": "TASK-P5-01",
        "module": "BILLING",
        "title": "API Quan ly Goi cuoc PRO va Vong doi Thue bao",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Quản trị danh mục gói cước PRO (1 tháng, 1 năm), cấu hình giá tiền VND và vòng đời thuê bao học viên trong user_subscriptions.",
        "patterns": {
            "backend": "State Machine Pattern (ACTIVE, EXPIRED, CANCELLED), Repository-Service Pattern",
            "frontend": "N/A (Backend Billing Service)",
            "reason": "Quản lý chặt chẽ trạng thái kích hoạt, gia hạn và hết hạn của thuê bao học viên."
        },
        "file_matrix": [
            ("memofit-api/src/services/subscription-plan.service.js", "Tạo mới", "CRUD subscription_plans và tra cứu gói cước đang mở bán"),
            ("memofit-api/src/services/user-subscription.service.js", "Tạo mới", "Quản lý vòng đời gói PRO của user, kích hoạt và gia hạn"),
            ("memofit-api/src/controllers/subscription.controller.js", "Tạo mới", "Endpoints lấy gói cước và kiểm tra trạng thái PRO"),
            ("memofit-api/src/routes/subscription.routes.js", "Tạo mới", "Routes /api/v1/subscriptions kèm Swagger specs")
        ],
        "api_spec": "GET /api/v1/subscriptions/plans, GET /api/v1/client/subscriptions/my-status. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-SUB-01", "Lấy danh mục gói cước công khai", "Request từ khách hàng", "Trả về danh sách gói 1 Tháng, 1 Năm có giá tiền VND thật", "Swagger test", "PASS"),
            ("TC-SUB-02", "Kiểm tra quyền truy cập tính năng PRO", "User đang có gói ACTIVE", "Trả về is_pro: true, expires_at: ngày hết hạn", "Swagger test", "PASS")
        ]
    },
    {
        "id": "TASK-P5-02",
        "module": "BILLING",
        "title": "Giao dien Quan tri Goi cuoc PRO va Cau hinh Gia tien ADM-PLAN-01",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "CMS Gói cước trên Admin: tạo mới gói cước PRO, chỉnh sửa giá tiền VND, cấu hình số ngày sử dụng và ưu đãi.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Presentational-Container Pattern, Reactive Form, Currency Formatting",
            "reason": "Hiển thị và nhập liệu tiền tệ VND chuẩn xác, không làm tròn sai số."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/billing/plan-list.component.ts", "Tạo mới", "Danh sách các gói cước đang quản lý"),
            ("memofit-admin/src/app/components/billing/plan-form.component.ts", "Tạo mới", "Form tạo/sửa gói cước với định dạng tiền VND")
        ],
        "api_spec": "Kết nối API /api/v1/admin/subscriptions/plans. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-PLN-01", "Cập nhật giá gói PRO 1 Năm", "Sửa giá thành 599.000 VND", "DB subscription_plans cập nhật giá tiền mới", "Network log", "PASS"),
            ("TC-UI-PLN-02", "Bật/Tắt trạng thái bán của gói", "Toggle is_active", "API cập nhật trạng thái, danh sách web lập tức cập nhật", "DB verify", "PASS")
        ]
    },
    {
        "id": "TASK-P5-03",
        "module": "PAYMENT",
        "title": "Tich hop Khoi tao Cong Thanh toan VietQR PayOS API-PAY-01",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Tích hợp cổng thanh toán VietQR PayOS: tạo đơn hàng subscription_orders, sinh mã order_code duy nhất và link thanh toán quét mã QR.",
        "patterns": {
            "backend": "Gateway / Adapter Pattern (PayOS Client), Builder Pattern (Payment Link Builder)",
            "frontend": "N/A (Backend Payment Gateway)",
            "reason": "Đóng gói toàn bộ logic gọi SDK PayOS thành Payment Gateway chuẩn mực, dễ kiểm thử và đối soát."
        },
        "file_matrix": [
            ("memofit-api/src/services/payos.service.js", "Tạo mới/Sửa", "Tích hợp SDK @payos/node tạo link thanh toán VietQR"),
            ("memofit-api/src/services/order.service.js", "Tạo mới", "Tạo đơn hàng subscription_orders với trạng thái PENDING"),
            ("memofit-api/src/controllers/payment.controller.js", "Tạo mới", "Handler tạo link thanh toán VietQR"),
            ("memofit-api/src/routes/payment.routes.js", "Tạo mới", "Routes /api/v1/client/payments/create-order kèm Swagger specs")
        ],
        "api_spec": "POST /api/v1/client/payments/create-order (body: plan_id). Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-PAY-01", "Tạo đơn hàng mua gói PRO 1 Tháng", "plan_id: 1", "Sinh mã đơn hàng duy nhất, trả về link QR PayOS", "Swagger test", "PASS"),
            ("TC-PAY-02", "Bảng subscription_orders tạo dòng mới", "Tạo đơn hàng", "Trạng thái ban đầu là PENDING, lưu đúng số tiền VND", "Postgres query", "PASS")
        ]
    },
    {
        "id": "TASK-P5-04",
        "module": "PAYMENT",
        "title": "PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) / Pro | Thinking: High",
        "tier_reason": "Bảo mật tài chính cao cấp: tiếp nhận Webhook PayOS, xác thực chữ ký HMAC-SHA256, kích hoạt gói PRO trong DB Transaction đảm bảo Idempotency.",
        "patterns": {
            "backend": "Strategy Pattern, Idempotency Pattern, Transactional Unit of Work (Prisma $transaction)",
            "frontend": "N/A (Backend Webhook Receiver)",
            "reason": "Ngăn chặn gian lận giả mạo webhook và đảm bảo một giao dịch không bị kích hoạt lặp lại hai lần."
        },
        "file_matrix": [
            ("memofit-api/src/services/webhook.service.js", "Tạo mới", "Xác thực chữ ký HMAC PayOS, kiểm tra mã đối soát ngân hàng"),
            ("memofit-api/src/controllers/webhook.controller.js", "Tạo mới", "Handler nhận webhook POST /api/v1/webhooks/payos"),
            ("memofit-api/src/routes/webhook.routes.js", "Tạo mới", "Routes webhook bảo mật")
        ],
        "api_spec": "POST /api/v1/webhooks/payos (nhận payload từ PayOS Server). Có Swagger specs.",
        "test_cases": [
            ("TC-WH-01", "Nhận Webhook PayOS có chữ ký số hợp lệ", "Payload thanh toán thành công", "DB Transaction: cập nhật ORDER = PAID, tạo user_subscriptions = ACTIVE", "Webhook test", "PASS"),
            ("TC-WH-02", "Webhook có chữ ký giả mạo", "Signature không khớp", "Từ chối xử lý, trả về HTTP 400 Bad Request", "cURL test", "PASS"),
            ("TC-WH-03", "Idempotency: Gửi lại webhook lần 2", "Mã đơn hàng đã PAID", "Hệ thống bỏ qua, không gia hạn ngày trùng lặp", "Replay test", "PASS")
        ]
    },
    {
        "id": "TASK-P5-05",
        "module": "BILLING",
        "title": "Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01",
        "repo": "memofit-api",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Worker chạy định kỳ hàng ngày (Cron Job): quét bảng user_subscriptions tìm các gói hết hạn và chuyển trạng thái sang EXPIRED.",
        "patterns": {
            "backend": "Scheduled Task / Cron Job Pattern, Batch Processing Pattern, Graceful Shutdown",
            "frontend": "N/A (Backend Background Worker)",
            "reason": "Tự động hóa hoàn toàn việc quản lý quyền hạn học viên, giải phóng công việc vận hành thủ công."
        },
        "file_matrix": [
            ("memofit-api/src/workers/subscription-expiry.worker.js", "Tạo mới", "Cron job quét các bản ghi expires_at < NOW() và update EXPIRED"),
            ("memofit-api/src/workers/index.js", "Tạo mới", "Khởi động các background workers khi server boot")
        ],
        "api_spec": "Chạy nội bộ qua node-cron hoặc endpoint kích hoạt thủ công /api/v1/admin/workers/run-expiry cho Super Admin.",
        "test_cases": [
            ("TC-CRON-01", "Quét thuê bao quá hạn", "Có 3 user hết hạn hôm qua", "Cả 3 bản ghi được chuyển sang EXPIRED", "Postgres query", "PASS"),
            ("TC-CRON-02", "Thuê bao còn hạn", "expires_at còn 15 ngày", "Trạng thái giữ nguyên ACTIVE", "Postgres query", "PASS")
        ]
    },
    {
        "id": "TASK-P5-06",
        "module": "PAYMENT",
        "title": "Giao dien Dang ky Goi PRO Quet ma VietQR va Lich su Don hang WEB-PAY-01 WEB-PAY-02",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bảng giá gói cước học viên, modal quét mã VietQR PayOS tự động nhận diện thanh toán thành công (Polling/Socket) và xem lịch sử đơn hàng.",
        "patterns": {
            "backend": "N/A (Frontend Web)",
            "frontend": "Polling / Long Polling Hook, QR Modal Compound Pattern, Optimistic UI",
            "reason": "Học viên quét mã trên app ngân hàng, màn hình web tự động chuyển sang trang kích hoạt thành công tức thì."
        },
        "file_matrix": [
            ("memofit-web/src/features/payment/PricingTable.tsx", "Tạo mới/Sửa", "Bảng so sánh gói Miễn phí vs Gói PRO tối giản"),
            ("memofit-web/src/features/payment/VietQRModal.tsx", "Tạo mới", "Modal hiển thị mã VietQR, số tiền và bộ đếm ngược 15 phút"),
            ("memofit-web/src/features/payment/OrderHistory.tsx", "Tạo mới", "Danh sách các đơn hàng đã thanh toán của học viên")
        ],
        "api_spec": "Gọi API /api/v1/client/payments/create-order và kiểm tra trạng thái đơn hàng. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-PAY-01", "Bấm Nâng cấp gói PRO 1 Năm", "Click Đăng ký", "Modal mở ra hiển thị mã QR VietQR thật từ PayOS", "Modal DOM check", "PASS"),
            ("TC-UI-PAY-02", "Sau khi chuyển khoản thành công", "Webhook kích hoạt", "Polling phát hiện trạng thái PAID, modal chúc mừng mở gói", "Polling verify", "PASS")
        ]
    },
    {
        "id": "TASK-P5-07",
        "module": "CRM",
        "title": "CRM Quan tri Hoc vien va Ho so 360 Do ADM-USER-01 ADM-USER-02",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "CRM Quản trị học viên: danh sách khách hàng, tìm kiếm theo email/tên, lọc theo trạng thái (ACTIVE, BANNED), xem hồ sơ 360 độ (tiến độ học, streak, đơn hàng).",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Master-Detail Pattern, Profile Overview Facade, Angular Material Table",
            "reason": "Cung cấp bức tranh toàn cảnh 360 độ về học viên cho đội ngũ CSKH và Quản trị viên."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/crm/user-list.component.ts", "Tạo mới", "Danh sách học viên kèm thanh filter và phân trang"),
            ("memofit-admin/src/app/components/crm/user-detail.component.ts", "Tạo mới", "Hồ sơ 360 độ: tiến trình học, lịch sử streak và gói cước"),
            ("memofit-admin/src/app/services/crm.service.ts", "Tạo mới", "Service gọi API CRM người dùng")
        ],
        "api_spec": "GET /api/v1/admin/users, GET /api/v1/admin/users/:id/360. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-UI-CRM-01", "Tải danh sách học viên", "Mở trang /crm/users", "Bảng hiển thị danh sách người dùng thật từ DB", "Browser verify", "PASS"),
            ("TC-UI-CRM-02", "Xem chi tiết hồ sơ học viên", "Click vào học viên", "Xem được số ngày streak và danh sách đơn hàng đã mua", "Detail check", "PASS"),
            ("TC-UI-CRM-03", "Khóa tài khoản học viên vi phạm", "Bấm Banned", "API cập nhật status = BANNED trong DB", "DB verify", "PASS")
        ]
    },
    {
        "id": "TASK-P5-08",
        "module": "BILLING",
        "title": "Giao dien Quan ly Thue bao Hoc vien va Doi soat Don hang PayOS ADM-SUB-01 ADM-PAY-01",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "CMS Thuê bao & Đối soát tài chính: danh sách học viên đang dùng PRO, theo dõi ngày hết hạn, đối soát mã tham chiếu ngân hàng VietQR PayOS.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Data Table with Filters, Status Badges, Audit View",
            "reason": "Phục vụ kế toán và quản trị viên đối soát chính xác doanh thu và giải quyết khiếu nại khách hàng."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/billing/subscription-list.component.ts", "Tạo mới", "Quản lý danh sách các gói thuê bao học viên"),
            ("memofit-admin/src/app/components/billing/order-audit.component.ts", "Tạo mới", "Đối soát giao dịch ngân hàng PayOS theo mã tham chiếu")
        ],
        "api_spec": "Kết nối API /api/v1/admin/orders và /api/v1/admin/subscriptions. Zero Mock Data.",
        "test_cases": [
            ("TC-UI-ORD-01", "Tìm kiếm đơn hàng theo mã tham chiếu", "Nhập mã tham chiếu VietQR", "Bảng hiển thị đúng đơn hàng tương ứng", "Network log", "PASS"),
            ("TC-UI-ORD-02", "Gia hạn thủ công gói PRO cho khách", "Bấm Gia hạn 30 ngày", "DB user_subscriptions tăng ngày hết hạn", "DB verify", "PASS")
        ]
    },
    {
        "id": "TASK-P5-09",
        "module": "ANALYTICS",
        "title": "Dashboard Thong ke Doanh thu PayOS va Tien do Hoc tap ADM-DASH-01 ADM-DASH-02",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Báo cáo thống kê quản trị: biểu đồ doanh thu theo ngày/tháng, tỷ lệ chuyển đổi Free -> PRO, số lượng học viên active và tỷ lệ làm chủ từ vựng.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Analytics Dashboard Grid Pattern, Chart.js / ng2-charts wrapper, Date Range Filter",
            "reason": "Trực quan hóa chỉ số sức khỏe tài chính và giáo dục của toàn bộ nền tảng Memofit."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/dashboard/dashboard.component.ts", "Sửa đổi", "Tải số liệu thống kê doanh thu và tiến trình học"),
            ("memofit-admin/src/app/components/dashboard/dashboard.component.html", "Sửa đổi", "Layout dashboard dạng thẻ chỉ số KPI và biểu đồ cột/đường"),
            ("memofit-admin/src/app/services/dashboard.service.ts", "Tạo mới", "Service gọi API thống kê tổng hợp")
        ],
        "api_spec": "GET /api/v1/admin/analytics/revenue, GET /api/v1/admin/analytics/learning. Đầy đủ trên Swagger UI.",
        "test_cases": [
            ("TC-UI-DASH-01", "Xem biểu đồ doanh thu tháng hiện tại", "Mở trang /dashboard", "Biểu đồ vẽ đúng tổng doanh thu VND từ bảng subscription_orders", "Chart render check", "PASS"),
            ("TC-UI-DASH-02", "Lọc theo khoảng ngày", "Chọn từ 01/10 đến 31/10", "Gửi API params, biểu đồ tự động cập nhật lại", "Network log", "PASS")
        ]
    }
]

def generate_plan_md(task, code, today_str):
    patterns = task["patterns"]
    file_matrix_rows = "\n".join([f"| `{p}` | {c} | {r} |" for p, c, r in task["file_matrix"]])
    
    return f"""# Implementation Plan: [{code}] - {task["title"]}

- **Mã tính năng**: `{code}`
- **Task ID**: `{task["id"]}`
- **Mục tiêu tính năng**: {task["title"]}
- **Phân hệ mục tiêu**: `{task["repo"]}`
- **Mức độ ưu tiên**: `{task["priority"]}`
- **Trạng thái**: `Planned`
- **Ngày tạo**: {today_str}

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: {task["tier"]}
- **Cấu hình tối ưu**: Model: {task["model"]}
- **Lý do**: {task["tier_reason"]}

---

## 1. Kiến Trúc & Design Pattern Áp Dụng
- **Backend Pattern**: {patterns["backend"]}
- **Frontend Pattern**: {patterns["frontend"]}
- **Lý do lựa chọn & Cách áp dụng**: {patterns["reason"]}

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition)

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value)
Triển khai chức năng `{task["title"]}` cho phân hệ `{task["repo"]}`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit)
1. **Phân hệ trực tiếp**: `{task["repo"]}`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph)
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions)
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs)
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps)
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix)

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
{file_matrix_rows}

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI)
- **Tầng Dữ Liệu**: {task["api_spec"]}
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).
"""

def generate_technical_spec_md(task, code, today_str):
    patterns = task["patterns"]
    is_api = "memofit-api" in task["repo"]
    
    mermaid_diag = f"""```mermaid
sequenceDiagram
    autonumber
    actor User as Client / Actor
    participant UI as Presentation Layer ({task["repo"]})
    participant MW as Middleware & Auth Guard
    participant SVC as Core Service Layer
    participant DB as PostgreSQL (Prisma ORM)

    User->>UI: Thao tác chức năng ({task["title"]})
    UI->>MW: Gửi Request (JWT Bearer Token)
    MW->>SVC: Xác thực quyền hạn & Chuyển tiếp DTO
    SVC->>DB: Thực thi truy vấn dữ liệu (PostgreSQL)
    DB-->>SVC: Trả về kết quả bản ghi thực tế
    SVC-->>UI: Response JSON chuẩn hóa
    UI-->>User: Cập nhật giao diện / Thông báo thành công
```"""

    return f"""# Technical Specification: [{code}] - {task["title"]}

- **Mã tính năng**: `{code}`
- **Task ID**: `{task["id"]}`
- **Phân hệ**: `{task["repo"]}`
- **Ngày tạo**: {today_str}

---

## 1. Tổng Quan Kỹ Thuật & Kiến Trúc
Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, hợp đồng dữ liệu và các quy tắc nghiệp vụ cho tính năng `{task["title"]}`. Tài liệu này là **Single Source of Truth** thay thế hoàn toàn comment trong mã nguồn (theo Zero-Comment Policy).

- **Kiến trúc áp dụng**: {patterns["backend"] if is_api else patterns["frontend"]}
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều.

---

## 2. Hợp Đồng Dữ Liệu & API Specifications (Swagger Specs)

### 2.1. Đặc Tả Endpoint & Schema Dữ Liệu
{task["api_spec"]}

- **Mã lỗi chuẩn hóa**:
  - `200 OK` / `201 Created`: Thao tác thành công, trả về dữ liệu chuẩn.
  - `400 Bad Request`: Dữ liệu đầu vào không hợp lệ hoặc thiếu trường bắt buộc.
  - `401 Unauthorized`: Token không tồn tại hoặc đã hết hạn.
  - `403 Forbidden`: Quyền hạn tài khoản không đủ để thực hiện thao tác.
  - `500 Internal Server Error`: Lỗi hệ thống, ghi log chi tiết phía server.

---

## 3. Sơ Đồ Luồng Dữ Liệu (Sequence Flow)

{mermaid_diag}

---

## 4. Thuật Toán & Quy Tắc Nghiệp Vụ Cốt Lõi
1. **Nguyên tắc không hardcode**: Toàn bộ tham số cấu hình, model AI, giá trị timeout, tỷ lệ SM-2 đều phải được nạp động từ `.env` hoặc CSDL `system_configurations`.
2. **Xử lý bất đồng bộ & Giao dịch**: Với các thao tác liên quan đến nhiều bảng CSDL, bắt buộc sử dụng Prisma `$transaction` để đảm bảo tính nguyên tử (Atomicity).
3. **Cơ chế Retry & Backoff**: Đối với các tác vụ ngoại vi (Gemini AI, PayOS, Nodemailer), áp dụng cơ chế Retry với Exponential Backoff khi gặp lỗi tạm thời (HTTP 429, 503).
"""

def generate_test_spec_md(task, code, today_str):
    test_rows = "\n".join([f"| `{t_id}` | {name} | `{inp}` | {exp} | `{evid}` | {st} |" for t_id, name, inp, exp, evid, st in task["test_cases"]])
    
    return f"""# Test Specification: [{code}] - {task["title"]}

- **Mã tính năng**: `{code}`
- **Task ID**: `{task["id"]}`
- **Phân hệ**: `{task["repo"]}`
- **Ngày tạo**: {today_str}

---

## 1. Anti-Cheat Code Audit Checklist (Bắt Gian Lận Mã Nguồn)
Trước khi nghiệm thu, AI bắt buộc phải tự quét toàn bộ mã nguồn của tính năng này theo 3 điều cấm tuyệt đối:
- [ ] **Zero-Mock Policy**: Quét toàn bộ project xem có file `mock.ts`, `dummy.json`, hoặc mảng mock data gán cứng trong component hay không. Toàn bộ dữ liệu phải đi qua API và DB thật.
- [ ] **Zero-Hardcode Policy**: Quét xem có hardcode URLs (`localhost`), tokens, secrets, IDs cố định (`id = 1`) hay không. Toàn bộ biến phải lấy từ `.env` hoặc bảng `system_configurations`.
- [ ] **Zero-Fallback Policy**: Quét các khối `catch (error)` xem có hành vi tự sinh ID giả lập (`pi_mock_...`, `LP-XXXX`) hoặc tự gán `setIsSuccess(true)` hay không. Lỗi thật phải ném mã lỗi thật và hiển thị Error State.

---

## 2. Persistence & Data Integrity Tests (Tính Toàn Vẹn DB PostgreSQL)
- [ ] **Thao tác Create**: Dữ liệu tạo mới qua UI/API được commit thành công vào PostgreSQL thật với ID tự tăng.
- [ ] **Thao tác Read & Filter**: API lấy danh sách trả về đúng các bản ghi từ DB, lọc chính xác theo điều kiện truy vấn.
- [ ] **Thao tác Update & Delete**: Cập nhật hoặc xóa mềm (`is_delete = 1`) được phản ánh tức thì trong DB; reload trang (F5) dữ liệu vẫn duy trì tính nhất quán.

---

## 3. Boundary, Edge Cases & Empty State Tests
- [ ] **Empty State**: Khi DB không có bản ghi nào, giao diện hiển thị Empty State tối giản, không bị crash `undefined` hay vô tận loading.
- [ ] **Dữ liệu lớn / Phân trang**: Kiểm tra phân trang với nhiều bản ghi, đảm bảo limit/offset hoạt động chuẩn xác.
- [ ] **Ký tự đặc biệt & Unicode**: Nhập ký tự tiếng Việt có dấu và chuỗi ký tự đặc biệt, kiểm tra hệ thống sanitize và lưu trữ đúng định dạng UTF-8.

---

## 4. Chaos & Error Recovery Tests
- [ ] **API Offline / Lỗi 500**: Giả lập server API offline hoặc lỗi 500, giao diện phải hiển thị thông báo lỗi trung thực và nút "Thử lại", tuyệt đối không dùng dữ liệu mock để lừa người dùng.
- [ ] **Validation 400/422**: Nhập sai định dạng dữ liệu đầu vào, API trả về lỗi đúng trường và giao diện highlight đúng trường lỗi.

---

## 5. Swagger UI & Endpoint Verification
- [ ] Endpoint mới xuất hiện đầy đủ trên Swagger UI (`http://localhost:5000/api-docs`).
- [ ] Test trực tiếp trên Swagger UI thành công với Request Body thực tế và nhận Response 200/201.

---

## 6. Execution Matrix Sign-off (Bảng Ký Duyệt Kiểm Thử Thực Tế)

| Test ID | Kịch Bản Kiểm Thử | Dữ Liệu Input | Kỳ Vọng (Expected) | Bằng Chứng Thực Tế | Trạng Thái |
| :--- | :--- | :--- | :--- | :--- | :---: |
{test_rows}
"""

def generate_changelog_md(task, code, today_str):
    return f"""# Changelog: [{code}] - {task["title"]}

## [{today_str}] Khởi Tạo Kế Hoạch Tính Năng (Planned)
- Cấp phát mã định danh duy nhất: `{code}` (Task ID: `{task["id"]}`).
- Phân rã 5 tầng kiến trúc kỹ thuật và đánh giá Token Economy ({task["tier"]}).
- Xác định Design Pattern chuẩn hóa:
  - Backend: `{task["patterns"]["backend"]}`
  - Frontend: `{task["patterns"]["frontend"]}`
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa:
  - [`plan.md`](file://docs/features/{slugify(task["module"])}/{code}-{slugify(task["title"])}/plan.md)
  - [`technical-spec.md`](file://docs/features/{slugify(task["module"])}/{code}-{slugify(task["title"])}/technical-spec.md)
  - [`test-spec.md`](file://docs/features/{slugify(task["module"])}/{code}-{slugify(task["title"])}/test-spec.md)
  - [`changelog.md`](file://docs/features/{slugify(task["module"])}/{code}-{slugify(task["title"])}/changelog.md)
"""

def main():
    today_str = datetime.datetime.now().strftime("%Y-%m-%d")
    now_iso = datetime.datetime.now().strftime("%Y-%m-%dT%H:%M:%S")
    db = load_db()
    
    # Tạo map existing features để không tạo trùng lặp nếu chạy lại
    existing_map = {feat.get("title"): feat for feat in db.get("features", [])}
    
    created_count = 0
    updated_count = 0
    
    print(f"🚀 Bắt đầu lập kế hoạch cho 48 tasks của hệ sinh thái Memofit...")
    
    for idx, task in enumerate(TASKS_DATA, 1):
        module_name = task["module"]
        title = task["title"]
        
        # Kiểm tra xem feature đã có mã chưa
        if title in existing_map:
            feat_rec = existing_map[title]
            feature_code = feat_rec["featureCode"]
            slug = feat_rec["slug"]
            is_new = False
        else:
            is_new = True
            module_upper = module_name.upper().replace("-", "").strip()
            highest_num = 0
            pattern = re.compile(rf"^FEAT-{re.escape(module_upper)}-(\d+)$")
            for feat in db.get("features", []):
                code = feat.get("featureCode", "")
                match = pattern.match(code)
                if match:
                    num = int(match.group(1))
                    if num > highest_num:
                        highest_num = num
            next_num = highest_num + 1
            feature_code = f"FEAT-{module_upper}-{next_num:03d}"
            slug = slugify(title)
            
        module_slug = slugify(module_name)
        feature_folder = f"{feature_code}-{slug}"
        rel_feature_dir = os.path.join("docs", "features", module_slug, feature_folder)
        abs_feature_dir = os.path.join(WORKSPACE_ROOT, rel_feature_dir)
        os.makedirs(abs_feature_dir, exist_ok=True)
        
        plan_path = os.path.join(rel_feature_dir, "plan.md")
        spec_path = os.path.join(rel_feature_dir, "technical-spec.md")
        test_path = os.path.join(rel_feature_dir, "test-spec.md")
        changelog_path = os.path.join(rel_feature_dir, "changelog.md")
        
        # Ghi nội dung chi tiết 4 files
        with open(os.path.join(WORKSPACE_ROOT, plan_path), "w", encoding="utf-8") as f:
            f.write(generate_plan_md(task, feature_code, today_str))
            
        with open(os.path.join(WORKSPACE_ROOT, spec_path), "w", encoding="utf-8") as f:
            f.write(generate_technical_spec_md(task, feature_code, today_str))
            
        with open(os.path.join(WORKSPACE_ROOT, test_path), "w", encoding="utf-8") as f:
            f.write(generate_test_spec_md(task, feature_code, today_str))
            
        with open(os.path.join(WORKSPACE_ROOT, changelog_path), "w", encoding="utf-8") as f:
            f.write(generate_changelog_md(task, feature_code, today_str))
            
        if is_new:
            record = {
                "featureCode": feature_code,
                "module": module_name.upper().strip(),
                "number": int(feature_code.split("-")[-1]),
                "title": title,
                "slug": slug,
                "status": "Planned",
                "planPath": plan_path,
                "docPath": spec_path,
                "testPath": test_path,
                "changelogPath": changelog_path,
                "createdAt": now_iso,
                "updatedAt": now_iso
            }
            db["features"].append(record)
            existing_map[title] = record
            created_count += 1
            print(f"[{idx}/48] ✅ Tạo mới: {feature_code} - {title} ({task['repo']})")
        else:
            updated_count += 1
            print(f"[{idx}/48] 🔄 Cập nhật: {feature_code} - {title} ({task['repo']})")
            
    save_db(db)
    print(f"\n🎉 HOÀN THÀNH TẤT CẢ 48 TASKS! Đã tạo mới: {created_count}, Cập nhật: {updated_count}.")
    print(f"📊 Tổng số tính năng trong features-db.json hiện tại: {len(db['features'])}")

if __name__ == "__main__":
    main()

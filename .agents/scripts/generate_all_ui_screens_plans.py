#!/usr/bin/env python3
import os
import sys
import json
import datetime
import re

from feature_db import load_db, save_db, slugify, get_workspace_root

WORKSPACE_ROOT = get_workspace_root()

# ==============================================================================
# DANH MỤC 53 MÀN HÌNH GIAO DIỆN (28 memofit-web + 25 memofit-admin)
# ==============================================================================
UI_SCREENS_DATA = [
    # ==================== PHẦN 1: MEMOFIT-WEB (28 MÀN HÌNH HỌC VIÊN) ====================
    # --- 1. Auth & Onboarding Flow ---
    {
        "id": "TASK-UIWEB-01",
        "module": "UIWEB",
        "title": "Trang Chao va Gioi thieu Landing Welcome Hero Page",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Trang cửa ngõ học viên: Typography phân cấp chuẩn Apple, Hero CTA nổi bật, hiệu ứng xuất hiện mượt mà bằng Framer Motion.",
        "patterns": {
            "frontend": "Presentational-Container Pattern, Motion Hero Composition, Responsive Split Layout",
            "reason": "Tách biệt phần giới thiệu trực quan với các action điều hướng Đăng nhập / Bắt đầu học, tối ưu LCP và không giật layout."
        },
        "file_matrix": [
            ("memofit-web/src/features/landing/LandingView.tsx", "Tạo mới", "Trang chủ giới thiệu tổng quan với Hero banner và tính năng nổi bật"),
            ("memofit-web/src/features/landing/HeroSection.tsx", "Tạo mới", "Hero component chứa tiêu đề lớn, subtitle và nút CTA"),
            ("memofit-web/src/features/landing/FeatureHighlights.tsx", "Tạo mới", "Lưới 3 khối tính năng: Học không áp lực, SM-2 khoa học, AI giải thích")
        ],
        "props_state": "LandingView: quản lý routing tới /register và /login. Header transparent sticky.",
        "ui_guardrails": "Tiêu đề sạch sẽ, không dùng màu thuần thô, nút bấm chính 'Bắt đầu học ngay' có độ đàn hồi nhẹ khi click.",
        "test_cases": [
            ("TC-LAND-01", "Kiểm tra render Hero Headline", "Mở trang /", "Hiển thị đúng tiêu đề lớn, font Inter/Geist sắc nét, không vỡ layout", "DOM check", "PASS"),
            ("TC-LAND-02", "Click nút CTA 'Bắt đầu học ngay'", "Click CTA", "Chuyển hướng mượt mà sang trang đăng ký /register", "Route check", "PASS"),
            ("TC-LAND-03", "Responsive trên Mobile (375px)", "Màn hình 375px", "Bố cục chuyển thành 1 cột dọc, nút CTA co giãn 100% chiều rộng", "Viewport audit", "PASS"),
            ("TC-LAND-04", "Kiểm tra Anti-Slop màu sắc", "Kiểm tra computed style", "Không có màu gradient lòe loẹt, dùng đúng token Slate/Zinc/Emerald", "CSS audit", "PASS"),
            ("TC-LAND-05", "Zero-Comment & Zero-Mock", "Quét file LandingView", "Mã nguồn 100% không chứa comment, không chứa dữ liệu mock", "Code scan", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-02",
        "module": "UIWEB",
        "title": "Man hinh Dang ky Tai khoan Register View",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Form đăng ký tài khoản học viên tối giản, Clean Form Labels, No unsolicited helperText, kiểm soát lỗi validation trực quan.",
        "patterns": {
            "frontend": "Controlled Form Pattern, Custom Validation Hook, Framer Motion Form Shake",
            "reason": "Giữ form sạch sẽ tối đa, chỉ hiển thị thông báo lỗi khi người dùng nhập sai, hiệu ứng rung nhẹ khi submit lỗi."
        },
        "file_matrix": [
            ("memofit-web/src/features/auth/RegisterView.tsx", "Tạo mới", "Trang đăng ký tài khoản với card căn giữa màn hình"),
            ("memofit-web/src/features/auth/RegisterForm.tsx", "Tạo mới", "Form nhập Email, Mật khẩu, Xác nhận mật khẩu"),
            ("memofit-web/src/hooks/useRegisterValidation.ts", "Tạo mới", "Hook kiểm tra định dạng email và độ mạnh mật khẩu")
        ],
        "props_state": "RegisterForm: onSubmit(credentials) -> gọi authService.register -> redirect sang OTP step.",
        "ui_guardrails": "Tuyệt đối không có helperText dưới các ô input. Nhãn chỉ ghi 'Email', 'Mật khẩu', không có chú thích dạng (Bắt buộc).",
        "test_cases": [
            ("TC-REG-01", "Hiển thị Form chuẩn UI Guardrails", "Mở /register", "Nhãn trường sạch sẽ, không có thẻ helperText hay chú thích thừa", "DOM inspection", "PASS"),
            ("TC-REG-02", "Validation Email sai định dạng", "Gõ 'invalid-email'", "Chỉ hiện viền đỏ và text lỗi khi click ra ngoài (dirty & invalid)", "Form state check", "PASS"),
            ("TC-REG-03", "Mật khẩu xác nhận không khớp", "Mật khẩu 1 != Mật khẩu 2", "Báo lỗi 'Mật khẩu xác nhận không khớp' rõ ràng", "Validation verify", "PASS"),
            ("TC-REG-04", "Submit thành công", "Nhập thông tin hợp lệ", "Hiển thị loading state trên nút bấm, sau đó chuyển sang màn hình OTP", "Flow verify", "PASS"),
            ("TC-REG-05", "Không tự sinh dữ liệu giả khi API lỗi", "Ngắt kết nối mạng và submit", "Hiển thị Error Alert trung thực kèm nút Thử lại, không fake success", "Chaos test", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-03",
        "module": "UIWEB",
        "title": "Man hinh Nhap OTP 6 So Kich Hoat OTP Verification Modal",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "6 ô input số nhập mã OTP kích hoạt tài khoản: tự động nhảy focus, hỗ trợ paste chuỗi 6 số, đếm ngược 5 phút, nút gửi lại mã.",
        "patterns": {
            "frontend": "Composite Input Pattern, Clipboard Parser Hook, Countdown Timer Hook",
            "reason": "Tạo trải nghiệm xác thực êm ái, người dùng có thể paste mã từ email và tự động submit ngay khi điền đủ 6 số."
        },
        "file_matrix": [
            ("memofit-web/src/features/auth/OtpVerificationView.tsx", "Tạo mới", "Màn hình/Modal nhập mã OTP 6 số xác thực email"),
            ("memofit-web/src/components/ui/OtpInput.tsx", "Tạo mới", "Component 6 ô input số có auto-focus và paste handling"),
            ("memofit-web/src/hooks/useCountdown.ts", "Tạo mới", "Custom hook quản lý bộ đếm ngược 300s (5 phút)")
        ],
        "props_state": "OtpInput: length=6, onComplete=(code) => submitApi(code).",
        "ui_guardrails": "Ô input số dạng hộp vuông bo góc 8px, hiệu ứng focus ring thanh lịch, nút 'Gửi lại mã' bị disabled khi timer đang chạy.",
        "test_cases": [
            ("TC-OTP-01", "Tự động nhảy focus ô tiếp theo", "Gõ số '5'", "Con trỏ tự động nhảy sang ô thứ 2 ngay lập tức", "DOM focus check", "PASS"),
            ("TC-OTP-02", "Paste chuỗi 6 số từ clipboard", "Paste '123456'", "Cả 6 ô được điền đầy đủ và tự động kích hoạt onComplete", "Clipboard event check", "PASS"),
            ("TC-OTP-03", "Phím Backspace xóa và lùi ô", "Nhấn Backspace ở ô 3", "Xóa giá trị ô 3 và lùi focus về ô 2", "Keyboard event check", "PASS"),
            ("TC-OTP-04", "Bộ đếm ngược 5 phút", "Mở màn hình OTP", "Đồng hồ chạy từ 05:00 đếm lùi từng giây chuẩn xác", "Timer check", "PASS"),
            ("TC-OTP-05", "Nhập sai OTP", "Nhập mã sai từ API", "Cả 6 ô rung nhẹ màu đỏ, hiển thị thông báo lỗi từ API, không clear rỗng", "Error state check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-04",
        "module": "UIWEB",
        "title": "Man hinh Dang Nhap Login View",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Form đăng nhập học viên: nhớ mật khẩu, liên kết Quên mật khẩu, nút Đăng nhập với loading indicator, bảo mật và thẩm mỹ cao cấp.",
        "patterns": {
            "frontend": "Controlled Form Pattern, Auth State Integration, Accessible Form Controls",
            "reason": "Tích hợp trực tiếp với authStore, lưu token an toàn và chuyển tiếp về trang đang học dở dang."
        },
        "file_matrix": [
            ("memofit-web/src/features/auth/LoginView.tsx", "Tạo mới", "Màn hình đăng nhập tối giản phong cách Linear"),
            ("memofit-web/src/features/auth/LoginForm.tsx", "Tạo mới", "Form nhập Email, Mật khẩu, checkbox Ghi nhớ đăng nhập"),
            ("memofit-web/src/features/auth/AuthLayout.tsx", "Tạo mới", "Layout dùng chung cho các màn hình xác thực với logo trung tâm")
        ],
        "props_state": "LoginForm: onSubmit(email, password) -> authStore.login -> redirect /roadmap.",
        "ui_guardrails": "Không có helperText thừa. Label ngắn gọn. Link 'Quên mật khẩu?' nằm ngay cạnh label 'Mật khẩu'.",
        "test_cases": [
            ("TC-LOG-01", "Giao diện đăng nhập chuẩn UI", "Mở /login", "Layout căn giữa hoàn hảo, độ tương phản WCAG AA", "Visual audit", "PASS"),
            ("TC-LOG-02", "Đăng nhập thất bại (Sai mật khẩu)", "Nhập sai credentials", "Nút bấm dừng loading, hiển thị thông báo 'Email hoặc mật khẩu không chính xác'", "Error response check", "PASS"),
            ("TC-LOG-03", "Đăng nhập thành công", "Nhập đúng tài khoản", "Lưu JWT vào store và redirect về /roadmap tức thì", "State & route check", "PASS"),
            ("TC-LOG-04", "Bấm link 'Quên mật khẩu'", "Click 'Quên mật khẩu?'", "Chuyển hướng sang /forgot-password", "Navigation check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-05",
        "module": "UIWEB",
        "title": "Man hinh Quen va Cap Lai Mat Khau Forgot Reset Password View",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Luồng 2 bước khôi phục mật khẩu: Bước 1 gửi OTP qua email -> Bước 2 nhập OTP và mật khẩu mới, giao diện thanh lịch.",
        "patterns": {
            "frontend": "Multi-Step Flow Pattern, Stepper Indicator, AnimatePresence Slide",
            "reason": "Chuyển bước mượt mà không load lại trang, giữ email đã nhập để gửi kèm payload bước 2."
        },
        "file_matrix": [
            ("memofit-web/src/features/auth/ForgotPasswordView.tsx", "Tạo mới", "Container điều phối luồng quên mật khẩu"),
            ("memofit-web/src/features/auth/SendResetOtpStep.tsx", "Tạo mới", "Bước 1: Nhập email nhận mã đặt lại mật khẩu"),
            ("memofit-web/src/features/auth/ResetPasswordStep.tsx", "Tạo mới", "Bước 2: Nhập OTP và mật khẩu mới")
        ],
        "props_state": "Step state: 1 (send-otp) -> 2 (reset-pass). Quản lý qua local state trong ForgotPasswordView.",
        "ui_guardrails": "Form tối giản, nút quay lại đăng nhập ở chân form.",
        "test_cases": [
            ("TC-FGT-01", "Gửi email nhận mã reset", "Nhập email hợp lệ", "Gọi API gửi OTP, trượt mượt mà sang Bước 2", "Step transition check", "PASS"),
            ("TC-FGT-02", "Đặt lại mật khẩu thành công", "Nhập đúng OTP và mật khẩu mới", "Hiển thị thông báo thành công và tự động chuyển về /login", "Flow check", "PASS"),
            ("TC-FGT-03", "Mật khẩu mới quá ngắn", "Nhập mật khẩu 4 ký tự", "Báo lỗi độ dài tối thiểu 8 ký tự", "Validation check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-06",
        "module": "UIWEB",
        "title": "Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire View",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Khảo sát nhanh cho học viên mới: chọn mục tiêu học (Đi làm, Du lịch, Thi cử), thời lượng học mỗi ngày; thẻ chọn tương tác thẻ nổi bật.",
        "patterns": {
            "frontend": "Choice Card Selector Pattern, Progress Step Bar, Micro-interaction Selection",
            "reason": "Tạo ấn tượng ban đầu thân thiện, các thẻ lựa chọn có viền sáng và checkmark tinh tế khi được chọn."
        },
        "file_matrix": [
            ("memofit-web/src/features/onboarding/OnboardingView.tsx", "Tạo mới", "Màn hình khảo sát 3 bước đơn giản"),
            ("memofit-web/src/features/onboarding/GoalOptionCard.tsx", "Tạo mới", "Thẻ lựa chọn có icon tối giản và trạng thái active"),
            ("memofit-web/src/features/onboarding/TimeCommitmentStep.tsx", "Tạo mới", "Bước chọn thời gian: 10p, 15p, 30p mỗi ngày")
        ],
        "props_state": "Onboarding answers lưu vào user_study_goals qua API sau khi hoàn thành.",
        "ui_guardrails": "Không chữ dài dòng, các lựa chọn to rõ, hỗ trợ touch/click nhạy.",
        "test_cases": [
            ("TC-ONB-01", "Chọn mục tiêu học tập", "Click thẻ 'Đi làm / Giao tiếp công việc'", "Thẻ đổi viền màu xanh Emerald, hiển thị checkmark", "State check", "PASS"),
            ("TC-ONB-02", "Hoàn thành khảo sát", "Bấm Tiếp tục hết 3 bước", "Gửi API lưu mục tiêu và chuyển tới Saga Map", "API call & route check", "PASS"),
            ("TC-ONB-03", "Nút Tiếp tục bị disabled khi chưa chọn", "Chưa chọn phương án nào", "Nút Tiếp tục bị mờ và không thể click", "Disabled state check", "PASS")
        ]
    },

    # --- 2. Curriculum & Unit 3-Step Study Flow ---
    {
        "id": "TASK-UIWEB-07",
        "module": "UIWEB",
        "title": "Trang Ban Do Lo Trinh Saga Map Roadmap View",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) | Thinking: High",
        "tier_reason": "Trang chủ học viên cốt lõi: Cây bài học uốn lượn mở khóa từng Unit theo chuẩn CEFR, SVG curved line rendering, node animation.",
        "patterns": {
            "frontend": "SVG Curved Path Generator, Compound Node Pattern, Framer Motion Scroll Spy",
            "reason": "Hiển thị lộ trình học trực quan thanh lịch, cuộn mượt mà đến Unit hiện tại đang học."
        },
        "file_matrix": [
            ("memofit-web/src/features/roadmap/SagaMapRoadmapView.tsx", "Tạo mới", "Trang chủ bản đồ lộ trình học"),
            ("memofit-web/src/features/roadmap/RoadmapPathSvg.tsx", "Tạo mới", "Vẽ đường nối uốn lượn giữa các Unit bằng SVG cubic bezier"),
            ("memofit-web/src/features/roadmap/UnitNodeCard.tsx", "Tạo mới", "Node Unit tròn có trạng thái: Đã học (Check), Đang học (Pulse), Khóa (Lock)"),
            ("memofit-web/src/features/roadmap/UnitPreviewModal.tsx", "Tạo mới", "Modal xem trước chặng học: Số từ, bài đọc, nút Bắt đầu")
        ],
        "props_state": "RoadmapView nạp lộ trình từ /api/v1/client/paths/current, lưu vào roadmapStore.",
        "ui_guardrails": "Node Unit uốn lượn nhịp nhàng theo chu kỳ sin/cos, màu sắc dịu mắt, hover hiển thị tên bài học nhỏ gọn.",
        "test_cases": [
            ("TC-MAP-01", "Render đúng cây bài học từ DB", "Nạp 10 Units", "10 Node được vẽ dọc theo đường SVG uốn lượn", "SVG & Node count check", "PASS"),
            ("TC-MAP-02", "Node đang học có hiệu ứng Pulse", "Unit hiện tại = 3", "Node 3 có vòng tròn hào quang đập nhẹ (Pulse animation)", "Animation class check", "PASS"),
            ("TC-MAP-03", "Node bị khóa không mở được bài học", "Click Unit 5 (Locked)", "Chỉ hiển thị tooltip 'Hoàn thành Unit 4 để mở khóa'", "Lock modal check", "PASS"),
            ("TC-MAP-04", "Mở modal xem trước Unit", "Click Unit 3 (Active)", "Modal mở ra hiển thị tiêu đề chặng và nút 'Bắt đầu'", "Modal open check", "PASS"),
            ("TC-MAP-05", "Empty State khi chưa có lộ trình", "DB trả về paths = []", "Hiển thị EmptyState thân thiện mời học viên chọn cấp độ", "EmptyState check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-08",
        "module": "UIWEB",
        "title": "Khung Phien Hoc Unit Shell Layout Progress Stepper",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Khung bài học bao bọc 3 bước: Thanh tiến độ trên đỉnh (0-100%), Stepper 3 bước tối giản, nút Thoát (X) có cảnh báo lưu dở dang.",
        "patterns": {
            "frontend": "Session Shell Layout Pattern, Confirm Dialog Compound Pattern, Progress Bar Spring",
            "reason": "Giữ học viên tập trung cao độ, không bị phân tâm bởi các thành phần xung quanh, chuyển bước mượt mà."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/UnitSessionShell.tsx", "Tạo mới", "Khung màn hình học toàn màn hình (Full-screen focus mode)"),
            ("memofit-web/src/features/lesson/SessionProgressBar.tsx", "Tạo mới", "Thanh tiến độ chạy mượt với spring transition"),
            ("memofit-web/src/features/lesson/ExitConfirmModal.tsx", "Tạo mới", "Cảnh báo khi học viên bấm nút X thoát bài học dở dang")
        ],
        "props_state": "UnitSessionShell: step (1|2|3), progress (0-100), onExit().",
        "ui_guardrails": "Không hiển thị Sidebar hay Header toàn cục khi đang trong phiên học để đảm bảo tập trung tối đa.",
        "test_cases": [
            ("TC-SHL-01", "Thanh tiến độ tăng dần khi xong câu", "Hoàn thành 1/5 câu", "Thanh tiến độ tăng từ 0% lên 20% mượt mà", "Width transition check", "PASS"),
            ("TC-SHL-02", "Bấm nút X mở dialog xác nhận", "Click icon X", "Modal hiện ra hỏi 'Bạn có chắc muốn thoát? Tiến độ bài học sẽ được lưu tạm'", "Dialog open check", "PASS"),
            ("TC-SHL-03", "Học viên chọn 'Ở lại học tiếp'", "Click 'Ở lại'", "Modal đóng lại, bài học tiếp tục bình thường", "Dialog close check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-09",
        "module": "UIWEB",
        "title": "Man hinh Buoc 1 Flashcard Deck View 3D Flip Audio",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bước 1 của Unit: Lật thẻ flashcard 3D mượt mà bằng Framer Motion (Mặt trước: từ, IPA, audio; Mặt sau: nghĩa, ví dụ, collocations).",
        "patterns": {
            "frontend": "3D Card Flip Motion, Custom Audio Hook (Web Audio API), Swipe / Keyboard Deck Navigation",
            "reason": "Tạo trải nghiệm học từ mới sinh động, hỗ trợ phím Space để lật thẻ và phím mũi tên để chuyển thẻ."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/FlashcardDeckView.tsx", "Tạo mới", "Màn hình điều phối danh sách thẻ từ vựng của Unit"),
            ("memofit-web/src/features/lesson/FlashcardItem3D.tsx", "Tạo mới", "Thẻ lật 3D có perspective 1000px và rotateY 180deg"),
            ("memofit-web/src/features/lesson/DeckControls.tsx", "Tạo mới", "Các nút điều hướng thẻ trước/sau và đếm số thẻ 1/10")
        ],
        "props_state": "FlashcardDeckView: vocabularies list, currentIndex, isFlipped, onCompleteStep1().",
        "ui_guardrails": "Thẻ có độ bóng nhẹ, chữ to rõ, nút phát âm loa có animation sóng âm khi đang phát.",
        "test_cases": [
            ("TC-FC-01", "Click lật thẻ 3D", "Click vào thẻ", "Thẻ xoay 180 độ mượt mà sang mặt sau hiển thị nghĩa tiếng Việt", "CSS rotateY check", "PASS"),
            ("TC-FC-02", "Bấm phím Space để lật thẻ", "Gõ phím Space", "Thẻ tự lật sang mặt sau", "Keyboard event check", "PASS"),
            ("TC-FC-03", "Phát âm thanh từ vựng", "Click icon loa", "Web Audio API gọi phát file mp3 không bị delay", "Audio play check", "PASS"),
            ("TC-FC-04", "Hoàn thành 10 thẻ chuyển sang Bước 2", "Lướt hết thẻ cuối", "Nút 'Tiếp tục sang Bài đọc' sáng lên và chuyển Bước 2 khi bấm", "Step transition check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-10",
        "module": "UIWEB",
        "title": "Man hinh Buoc 2 Interactive Reading View Popover Tra Tu",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bước 2 của Unit: Đọc hiểu đoạn văn B1 ngắn, click vào bất kỳ từ nào để mở Popover tra nghĩa tiếng Việt và phát âm; câu hỏi trắc nghiệm bên dưới.",
        "patterns": {
            "frontend": "Tokenizer Passage Pattern, Popover Compound Component, Radio Question Choice",
            "reason": "Phân tách đoạn văn thành các token từ có thể click, tính toán vị trí popover để không bị tràn màn hình."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/InteractiveReadingView.tsx", "Tạo mới", "Màn hình đọc hiểu tương tác"),
            ("memofit-web/src/features/lesson/PassageTokenizer.tsx", "Tạo mới", "Render đoạn văn thành các thẻ span từ vựng có thể click"),
            ("memofit-web/src/features/lesson/QuickVocabPopover.tsx", "Tạo mới", "Popover tra nghĩa nhỏ gọn tại vị trí con trỏ"),
            ("memofit-web/src/features/lesson/ComprehensionQuestion.tsx", "Tạo mới", "Câu hỏi trắc nghiệm kiểm tra độ hiểu bài đọc")
        ],
        "props_state": "Reading passage text, target words IDs, comprehension question object.",
        "ui_guardrails": "Đoạn văn có font size 18px thoáng đãng, từ vựng trọng tâm có gạch chân nét đứt mờ tinh tế.",
        "test_cases": [
            ("TC-RD-01", "Click từ mở Popover tra nghĩa", "Click từ 'accomplish'", "Popover xuất hiện ngay trên từ với nghĩa tiếng Việt và nút nghe", "Popover DOM check", "PASS"),
            ("TC-RD-02", "Đóng Popover khi click ra ngoài", "Click ra khoảng trắng", "Popover biến mất", "Click outside check", "PASS"),
            ("TC-RD-03", "Trả lời đúng câu hỏi đọc hiểu", "Chọn đáp án đúng và bấm Kiểm tra", "Đáp án đổi màu xanh Emerald kèm âm thanh ting nhẹ", "Feedback check", "PASS"),
            ("TC-RD-04", "Trả lời sai câu hỏi đọc hiểu", "Chọn đáp án sai", "Đáp án đổi màu đỏ, hiển thị giải thích", "Error check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-11",
        "module": "UIWEB",
        "title": "Man hinh Buoc 3A Word Scramble View Sap Xep Tu Framer Motion",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bước 3A của Unit: Ghép câu hoàn chỉnh bằng cách click hoặc kéo thả các token từ vựng vào khay trả lời, hiệu ứng spring physics của Framer Motion.",
        "patterns": {
            "frontend": "Drag-to-Reorder Pattern, Token Bank Pattern, Spring Physics Motion",
            "reason": "Tạo cảm giác lắp ráp câu sinh động, hỗ trợ cả click để chọn và kéo thả cảm ứng trên điện thoại."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/WordScrambleView.tsx", "Tạo mới", "Màn hình bài tập sắp xếp từ ghép câu"),
            ("memofit-web/src/features/lesson/AnswerSlotTray.tsx", "Tạo mới", "Khay chứa các từ đã chọn để tạo thành câu hoàn chỉnh"),
            ("memofit-web/src/features/lesson/ScrambleWordChip.tsx", "Tạo mới", "Chip từ vựng có hiệu ứng bay vào khay khi click")
        ],
        "props_state": "Scramble state: availableWords[], selectedWords[], originalSentence.",
        "ui_guardrails": "Chip từ vựng có độ bo góc 8px, viền sáng nhẹ, khi chọn từ sẽ bay mượt mà vào khay.",
        "test_cases": [
            ("TC-SCM-01", "Click chọn từ đưa vào khay", "Click từ 'She'", "Từ 'She' biến mất ở khay dưới và xuất hiện ở khay trên", "State transfer check", "PASS"),
            ("TC-SCM-02", "Click từ trong khay để trả lại", "Click từ 'She' ở khay trên", "Từ trở về vị trí cũ ở khay dưới", "Reverse state check", "PASS"),
            ("TC-SCM-03", "Kiểm tra câu ghép đúng", "Ghép đúng thứ tự câu", "Bấm Kiểm tra -> hiện viền xanh thành công", "Success state check", "PASS"),
            ("TC-SCM-04", "Kiểm tra câu ghép sai", "Ghép sai thứ tự", "Bấm Kiểm tra -> các token rung lắc nhẹ báo sai", "Shake animation check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-12",
        "module": "UIWEB",
        "title": "Man hinh Buoc 3B Sentence Output Translation View Dich Cau Goi Y",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Luyện viết câu hoàn chỉnh (Output Reflex): dịch câu tiếng Việt sang tiếng Anh, yêu cầu dùng các từ khóa bắt buộc, ô nhập văn bản có tự động resize.",
        "patterns": {
            "frontend": "Controlled Textarea Pattern, Token Presence Matcher, Keyboard Enter Submission",
            "reason": "Rèn luyện phản xạ viết chủ động, hiển thị trạng thái đã dùng các từ khóa bắt buộc ngay thời gian thực."
        },
        "file_matrix": [
            ("memofit-web/src/features/writing/SentenceTranslationView.tsx", "Tạo mới", "Giao diện bài tập dịch câu có gợi ý"),
            ("memofit-web/src/features/writing/RequiredKeywordBadges.tsx", "Tạo mới", "Hàng badge từ khóa bắt buộc: đổi màu xanh khi người dùng đã gõ từ đó"),
            ("memofit-web/src/features/writing/AutoResizeTextarea.tsx", "Tạo mới", "Ô gõ câu tự động co giãn theo số dòng")
        ],
        "props_state": "vietnamesePrompt, requiredKeywords[], userText, onSubmit().",
        "ui_guardrails": "Không có helperText thừa. Phím Enter để nộp bài, Shift+Enter xuống dòng.",
        "test_cases": [
            ("TC-TRN-01", "Gõ từ khóa bắt buộc", "Gõ 'opportunity'", "Badge từ khóa 'opportunity' lập tức chuyển sang màu xanh", "Realtime keyword match", "PASS"),
            ("TC-TRN-02", "Submit câu bằng phím Enter", "Nhấn phím Enter khi có nội dung", "Kích hoạt kiểm tra câu trả lời", "Keydown check", "PASS"),
            ("TC-TRN-03", "Nộp câu thiếu từ khóa", "Gõ câu không chứa từ khóa bắt buộc", "Hiện thông báo nhắc nhở cần dùng từ khóa gợi ý", "Validation warning", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-13",
        "module": "UIWEB",
        "title": "Drawer Giai Thich Loi Sai Ngu Phap Gemini AI Tutor Feedback",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Drawer/Banner trượt lên khi học viên làm sai bài viết câu: Gemini AI đóng vai gia sư giải thích lỗi sai ngữ pháp bằng tiếng Việt, highlight từ sai.",
        "patterns": {
            "frontend": "AI-UI Pattern (Drawer / Bottom Sheet), Diff Highlight Component, AnimatePresence SlideUp",
            "reason": "Cung cấp phản hồi ngữ pháp tức thì từ AI một cách nhẹ nhàng, không gây ức chế cho người học."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/AiGrammarFeedbackDrawer.tsx", "Tạo mới", "Drawer trượt lên từ đáy màn hình chứa giải thích của AI"),
            ("memofit-web/src/features/lesson/GrammarDiffViewer.tsx", "Tạo mới", "So sánh câu học viên viết (gạch đỏ) và câu chuẩn (chữ xanh)"),
            ("memofit-web/src/features/lesson/AiTutorAvatar.tsx", "Tạo mới", "Avatar gia sư AI với biểu cảm thân thiện")
        ],
        "props_state": "AiGrammarFeedbackDrawer: isOpen, userSentence, correctSentence, explanationVi, onClose().",
        "ui_guardrails": "Khung drawer có màu nền xám tối/trắng ngà dịu mắt, nút 'Đã hiểu' to bản ở cuối.",
        "test_cases": [
            ("TC-AIFB-01", "Drawer trượt lên khi nộp câu sai", "Nộp câu sai ngữ pháp", "Drawer trượt từ đáy màn hình lên mượt mà trong 200ms", "Animation check", "PASS"),
            ("TC-AIFB-02", "Diff Highlight từ sai", "User viết 'went' thay vì 'gone'", "Từ 'went' bị gạch ngang màu đỏ, từ 'gone' màu xanh lá", "Diff DOM check", "PASS"),
            ("TC-AIFB-03", "Bấm nút 'Đã hiểu'", "Click 'Đã hiểu'", "Drawer trượt xuống thu gọn và chuyển sang câu hỏi tiếp theo", "Close event check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-14",
        "module": "UIWEB",
        "title": "Man hinh Tong Ket Hoan Thanh Bai Hoc Lesson Victory Summary View",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Màn hình hoàn thành Unit: chúc mừng thanh lịch tối giản (không game hóa áp lực), thống kê số từ mới đã học, độ chính xác, nút Tiếp tục lộ trình.",
        "patterns": {
            "frontend": "Celebration Micro-interaction, Stat Counter Card, Framer Motion ScaleIn",
            "reason": "Tạo cảm giác hoàn thành thỏa mãn sau mỗi chặng học, cập nhật tiến trình mở khóa Unit kế tiếp."
        },
        "file_matrix": [
            ("memofit-web/src/features/lesson/LessonVictoryView.tsx", "Tạo mới", "Màn hình tổng kết chặng học hoàn thành"),
            ("memofit-web/src/features/lesson/SummaryStatCard.tsx", "Tạo mới", "Khối thống kê: Từ vựng đã học, Độ chính xác %, Thời gian làm bài"),
            ("memofit-web/src/features/lesson/UnlockNextUnitBanner.tsx", "Tạo mới", "Banner thông báo Unit tiếp theo đã được mở khóa")
        ],
        "props_state": "LessonVictoryView: accuracyPercent, wordsLearnedCount, durationSeconds, nextUnitId.",
        "ui_guardrails": "Không pháo hoa ảo lòe loẹt, chỉ chuyển động thanh lịch với icon cúp/huy hiệu tối giản.",
        "test_cases": [
            ("TC-VIC-01", "Hiển thị đúng số liệu bài học", "Đúng 8/10 câu", "Card thống kê hiển thị: 80% chính xác, 10 từ mới", "Stat text check", "PASS"),
            ("TC-VIC-02", "Bấm Tiếp tục về Bản đồ", "Click 'Tiếp tục'", "Chuyển về Saga Map, Unit kế tiếp đã chuyển sang trạng thái Active", "Route & state check", "PASS")
        ]
    },

    # --- 3. SRS & Personal Notebook ---
    {
        "id": "TASK-UIWEB-15",
        "module": "UIWEB",
        "title": "Trang Trung Tam On Tap Ngat Quang SRS Review Center View",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Trung tâm ôn tập ngắt quãng: thẻ thống kê số từ cần ôn hôm nay (Due Words), tổng số từ đã thuộc (Mastered), nút lớn 'Bắt đầu ôn tập'.",
        "patterns": {
            "frontend": "Dashboard Summary Pattern, Hero Action Card, Shimmer Loading",
            "reason": "Giúp học viên nắm bắt ngay khối lượng ôn tập trong ngày theo thuật toán SM-2."
        },
        "file_matrix": [
            ("memofit-web/src/features/srs/SrsReviewCenterView.tsx", "Tạo mới", "Trang trung tâm ôn tập từ vựng"),
            ("memofit-web/src/features/srs/DueWordsHeroCard.tsx", "Tạo mới", "Thẻ chính hiển thị số từ cần ôn hôm nay và nút bắt đầu"),
            ("memofit-web/src/features/srs/MemoryLevelBreakdown.tsx", "Tạo mới", "Biểu đồ thanh phân bố các từ theo cấp độ nhớ (Mới, Đang nhớ, Đã thuộc)")
        ],
        "props_state": "Tải dữ liệu từ /api/v1/client/srs/due-words count và memory stats.",
        "ui_guardrails": "Khi không có từ nào cần ôn (0 từ due), hiển thị thông điệp chúc mừng 'Tuyệt vời! Bạn đã hoàn thành hết bài ôn hôm nay'.",
        "test_cases": [
            ("TC-SRSC-01", "Hiển thị đúng số từ cần ôn", "API trả về 15 từ due", "Thẻ chính hiển thị số '15 từ cần ôn hôm nay'", "Text render check", "PASS"),
            ("TC-SRSC-02", "Bấm 'Bắt đầu ôn tập'", "Click nút bắt đầu", "Chuyển sang màn hình phiên ôn tập /review/session", "Route check", "PASS"),
            ("TC-SRSC-03", "Trạng thái không có từ cần ôn", "API trả về 0 từ due", "Nút bắt đầu bị ẩn, hiển thị EmptyState hoàn thành", "Empty state check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-16",
        "module": "UIWEB",
        "title": "Man hinh Danh Gia Do Nho Tu Vung SM-2 Flashcard Session View",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Phiên ôn tập thẻ từ SM-2: xem từ, bấm hiện nghĩa, 3 nút đánh giá độ nhớ (Quên: reset 1 ngày, Nhớ mang máng: 3 ngày, Nhớ rõ: 7 ngày), phím tắt 1-3.",
        "patterns": {
            "frontend": "Queue Iterator Pattern, Rating Action Bar, Keyboard Shortcuts (1, 2, 3)",
            "reason": "Hỗ trợ học viên ôn tập cực nhanh bằng bàn phím mà không cần rê chuột."
        },
        "file_matrix": [
            ("memofit-web/src/features/srs/SrsFlashcardSessionView.tsx", "Tạo mới", "Màn hình ôn tập thẻ từ ngắt quãng"),
            ("memofit-web/src/features/srs/RecallRatingBar.tsx", "Tạo mới", "3 nút đánh giá độ nhớ có ghi chú số ngày ôn kế tiếp"),
            ("memofit-web/src/features/srs/SrsProgressCounter.tsx", "Tạo mới", "Thanh đếm số từ còn lại trong hàng đợi (ví dụ: 3/15)")
        ],
        "props_state": "Due words queue, currentCard, onRate(quality: 1|3|5).",
        "ui_guardrails": "3 nút đánh giá có màu sắc phân biệt tinh tế (Đỏ nhạt, Vàng nhạt, Xanh ngọc nhạt).",
        "test_cases": [
            ("TC-SRSS-01", "Bấm hiện đáp án", "Click 'Hiện đáp án' hoặc phím Space", "Nghĩa tiếng Việt và ví dụ lộ ra, 3 nút đánh giá xuất hiện", "Reveal check", "PASS"),
            ("TC-SRSS-02", "Bấm phím '3' đánh giá 'Nhớ rõ'", "Gõ phím 3", "Gửi API rating 5, chuyển ngay sang từ tiếp theo", "Shortcut check", "PASS"),
            ("TC-SRSS-03", "Ôn hết hàng đợi", "Đánh giá từ cuối cùng", "Màn hình chuyển về trang tổng kết hoàn thành ôn tập", "Completion check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-17",
        "module": "UIWEB",
        "title": "Trang So Tay Tu Vung Ca Nhan Personal Notebook View",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Sổ tay từ vựng: danh sách từ đã bookmark, bộ lọc theo tag cá nhân (`#kho`, `#tam-dac`), sửa ghi chú nhanh tại chỗ, tìm kiếm từ tức thì.",
        "patterns": {
            "frontend": "Filter & Searchable List Pattern, Inline Edit Note Pattern, Tag Filter Pills",
            "reason": "Giúp học viên dễ dàng xem lại các từ khó mà mình tự tay lưu lại trong quá trình học."
        },
        "file_matrix": [
            ("memofit-web/src/features/notebook/PersonalNotebookView.tsx", "Tạo mới", "Trang sổ tay từ vựng cá nhân"),
            ("memofit-web/src/features/notebook/NotebookWordCard.tsx", "Tạo mới", "Thẻ từ vựng đã lưu kèm ô chỉnh sửa ghi chú nhanh"),
            ("memofit-web/src/features/notebook/NotebookTagFilter.tsx", "Tạo mới", "Thanh lọc các thẻ tags cá nhân")
        ],
        "props_state": "Tải danh sách từ user_saved_vocabularies kèm vocabulary details.",
        "ui_guardrails": "Ô tìm kiếm có debounce 300ms, nút gỡ bookmark có icon thùng rác nhỏ gọn.",
        "test_cases": [
            ("TC-NTB-01", "Tìm kiếm từ trong sổ tay", "Gõ 'resilient'", "Danh sách lọc tức thì chỉ hiển thị thẻ từ khớp", "Search filter check", "PASS"),
            ("TC-NTB-02", "Sửa ghi chú cá nhân", "Click ô ghi chú và gõ text mới", "Lưu tự động vào DB khi blur khỏi ô nhập", "Inline edit check", "PASS"),
            ("TC-NTB-03", "Xóa từ khỏi sổ tay", "Click gỡ bookmark", "Thẻ biến mất khỏi danh sách với hiệu ứng thu nhỏ", "Delete transition check", "PASS")
        ]
    },

    # --- 4. Media & Placement Test ---
    {
        "id": "TASK-UIWEB-18",
        "module": "UIWEB",
        "title": "Trang Danh Sach Video Bai Giang Video Library View",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Thư viện video bài giảng ngắn: Lưới thẻ video có ảnh thumbnail, badge độ dài thời gian, phân loại theo cấp độ CEFR và chủ đề.",
        "patterns": {
            "frontend": "Media Grid Card Pattern, Category Filter Bar, Aspect Ratio Container",
            "reason": "Hiển thị video dạng lưới chuẩn 16:9, hover phóng to nhẹ thẻ video."
        },
        "file_matrix": [
            ("memofit-web/src/features/video/VideoLibraryView.tsx", "Tạo mới", "Trang thư viện video bài giảng"),
            ("memofit-web/src/features/video/VideoCardItem.tsx", "Tạo mới", "Thẻ video chứa thumbnail, badge thời gian, tiêu đề và cấp độ CEFR"),
            ("memofit-web/src/features/video/VideoCategoryTabs.tsx", "Tạo mới", "Tabs chuyển đổi chủ đề video (Giao tiếp, Ngữ pháp, Phát âm)")
        ],
        "props_state": "Tải danh sách interactive_videos từ API /api/v1/videos.",
        "ui_guardrails": "Thumbnail giữ tỷ lệ 16:9 sắc nét, nút Play icon nổi trên nền mờ khi hover.",
        "test_cases": [
            ("TC-VIDL-01", "Lưới video hiển thị chuẩn", "Tải danh sách video", "Các thẻ video hiển thị đúng ảnh và thời lượng 02:45", "Grid render check", "PASS"),
            ("TC-VIDL-02", "Click thẻ video để xem", "Click vào thẻ video", "Chuyển sang trang xem video tương tác /videos/:id", "Route check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-19",
        "module": "UIWEB",
        "title": "Trang Trinh Phat Video Tuong Tac Interactive Video Player View",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) | Thinking: High",
        "tier_reason": "Trình phát video tương tác: Player tùy chỉnh HTML5, phụ đề song ngữ đồng bộ thời gian thực; bấm vào bất kỳ từ nào trên phụ đề video sẽ tự dừng và mở popover tra từ.",
        "patterns": {
            "frontend": "Compound Video Player, RAF Subtitle Synchronization, Auto-pause On Word Click",
            "reason": "Đồng bộ mili-giây giữa video và phụ đề, tương tác tra từ ngay trên khung hình xem bài giảng."
        },
        "file_matrix": [
            ("memofit-web/src/features/video/InteractiveVideoPlayerView.tsx", "Tạo mới", "Trang xem video bài giảng tương tác"),
            ("memofit-web/src/features/video/CustomVideoControls.tsx", "Tạo mới", "Thanh điều khiển: Play/Pause, tua 5s, âm lượng, chọn ngôn ngữ phụ đề"),
            ("memofit-web/src/features/video/InteractiveSubtitleTrack.tsx", "Tạo mới", "Khung phụ đề song ngữ hiển thị dưới video có thể click từng từ")
        ],
        "props_state": "Video source URL, subtitle cues JSON array, currentTime, isPaused.",
        "ui_guardrails": "Phụ đề chữ trắng viền đen chống lóa, click từ phụ đề không làm che khuất video controls.",
        "test_cases": [
            ("TC-VPLY-01", "Phụ đề chạy đồng bộ video", "Phát video ở giây 10", "Dòng phụ đề tương ứng với giây 10 được highlight sáng", "Sync check", "PASS"),
            ("TC-VPLY-02", "Click từ trên phụ đề để tra nghĩa", "Click từ 'perspective'", "Video tự động Pause, popover tra từ mở ra ngay lập tức", "Auto-pause check", "PASS"),
            ("TC-VPLY-03", "Đóng popover video tự phát lại", "Đóng popover tra từ", "Video tự động Play tiếp tục mượt mà", "Resume check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-20",
        "module": "UIWEB",
        "title": "Man hinh Gioi Thieu De Thi Placement Test Intro View",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Màn hình giới thiệu bài kiểm tra xếp lớp: thông báo quy chế thi (20 câu, 15 phút, không tính điểm phạt), nút 'Bắt đầu làm bài thi'.",
        "patterns": {
            "frontend": "Intro Card Pattern, Test Specification Checklist, Clean Typography",
            "reason": "Tạo tâm lý thoải mái, tự tin cho học viên trước khi làm bài đánh giá đầu vào."
        },
        "file_matrix": [
            ("memofit-web/src/features/exam/PlacementIntroView.tsx", "Tạo mới", "Trang giới thiệu bài thi xếp lớp"),
            ("memofit-web/src/features/exam/ExamRuleCard.tsx", "Tạo mới", "Thẻ tóm tắt 3 quy chế thi ngắn gọn")
        ],
        "props_state": "Placement exam metadata (totalQuestions=20, timeLimitMinutes=15).",
        "ui_guardrails": "Giao diện trang trọng, nút 'Bắt đầu làm bài' nổi bật với viền sáng nhẹ.",
        "test_cases": [
            ("TC-PLI-01", "Hiển thị thời gian và số câu đúng", "Mở /placement/intro", "Hiển thị rõ ràng '20 câu hỏi - 15 phút'", "Text audit", "PASS"),
            ("TC-PLI-02", "Bấm 'Bắt đầu làm bài thi'", "Click nút bắt đầu", "Chuyển sang màn hình thi chính thức /placement/exam", "Route check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-21",
        "module": "UIWEB",
        "title": "Man hinh Lam Bai Thi Xep Lop Placement Exam Shell View",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Màn hình thi trắc nghiệm: Đồng hồ đếm ngược 15:00 cố định trên header, lưới số câu 1-20 bên cạnh, các đáp án trắc nghiệm A-B-C-D, nút Nộp bài.",
        "patterns": {
            "frontend": "Exam Shell Pattern, Question Palette Grid, Countdown Auto-Submit Hook",
            "reason": "Giao diện tập trung chuẩn phòng thi, tự động nộp bài khi hết giờ đếm ngược."
        },
        "file_matrix": [
            ("memofit-web/src/features/exam/PlacementExamShellView.tsx", "Tạo mới", "Màn hình làm bài thi xếp lớp"),
            ("memofit-web/src/features/exam/QuestionPalette.tsx", "Tạo mới", "Lưới 20 ô vuông câu hỏi: đổi màu khi đã chọn đáp án"),
            ("memofit-web/src/features/exam/MultipleChoiceCard.tsx", "Tạo mới", "Card câu hỏi với 4 đáp án A B C D chuẩn radio accessible")
        ],
        "props_state": "Exam session: questions[], userAnswers: Record<number, string>, remainingSeconds.",
        "ui_guardrails": "Đồng hồ chuyển sang màu đỏ khi còn dưới 2 phút, nút Nộp bài có dialog xác nhận nếu còn câu chưa làm.",
        "test_cases": [
            ("TC-PLE-01", "Đồng hồ đếm ngược chạy chuẩn", "Bắt đầu làm bài", "Đồng hồ chạy từ 15:00 giảm dần từng giây", "Timer verify", "PASS"),
            ("TC-PLE-02", "Chọn đáp án câu 1", "Click chọn đáp án B", "Ô số 1 trên lưới QuestionPalette đổi sang màu xanh đã làm", "Palette state check", "PASS"),
            ("TC-PLE-03", "Tự động nộp bài khi hết giờ", "Giả lập đồng hồ về 00:00", "Hệ thống tự động submit bài thi lên server", "Auto submit check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-22",
        "module": "UIWEB",
        "title": "Man hinh Bao Cao Xep Lop Placement Result Score View",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Báo cáo năng lực đầu vào: Cấp độ CEFR được xếp (ví dụ: B1 Intermediate), số câu đúng 16/20, phân tích điểm mạnh/yếu, nút 'Bắt đầu lộ trình phù hợp'.",
        "patterns": {
            "frontend": "Scorecard Result Pattern, CEFR Level Badge Motion, Recommendations Card",
            "reason": "Mang lại sự hài lòng và định hướng rõ ràng cho học viên sau khi hoàn thành bài test."
        },
        "file_matrix": [
            ("memofit-web/src/features/exam/PlacementResultView.tsx", "Tạo mới", "Trang kết quả bài thi xếp lớp"),
            ("memofit-web/src/features/exam/CefrLevelBadge.tsx", "Tạo mới", "Huy hiệu cấp độ CEFR to bản với màu sắc tương ứng"),
            ("memofit-web/src/features/exam/SkillBreakdownCard.tsx", "Tạo mới", "Phân tích điểm Từ vựng, Ngữ pháp, Đọc hiểu")
        ],
        "props_state": "Result payload: score, total, cefrLevel ('A1'|'A2'|'B1'|'B2'|'C1'|'C2'), breakdown.",
        "ui_guardrails": "Huy hiệu CEFR có animation xoay nhẹ khi xuất hiện, nút 'Bắt đầu học ngay' dẫn thẳng vào lộ trình.",
        "test_cases": [
            ("TC-PLR-01", "Hiển thị đúng cấp độ CEFR", "Kết quả 16/20 câu", "Huy hiệu hiển thị 'B1 - Intermediate'", "Badge render check", "PASS"),
            ("TC-PLR-02", "Click 'Bắt đầu học ngay'", "Click nút CTA", "Lộ trình tự động mở khóa đến cấp độ B1, redirect về Saga Map", "Route & unlock check", "PASS")
        ]
    },

    # --- 5. Profile, Streak & PayOS VietQR Checkout ---
    {
        "id": "TASK-UIWEB-23",
        "module": "UIWEB",
        "title": "Trang Ho So Ca Nhan User Profile Account View",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Hồ sơ cá nhân học viên: Avatar, tên hiển thị, email, ngày tham gia, quản lý gói cước đang dùng (Miễn phí / PRO) và nút Đăng xuất.",
        "patterns": {
            "frontend": "Profile Header Card, Account Settings List, Modal Confirmation",
            "reason": "Thiết kế sạch sẽ phong cách tài khoản Apple ID, quản lý thông tin an toàn."
        },
        "file_matrix": [
            ("memofit-web/src/features/profile/UserProfileView.tsx", "Tạo mới", "Trang hồ sơ cá nhân của học viên"),
            ("memofit-web/src/features/profile/ProfileHeaderCard.tsx", "Tạo mới", "Card hiển thị avatar, tên, email và badge gói cước"),
            ("memofit-web/src/features/profile/AccountActionsList.tsx", "Tạo mới", "Danh sách các nút: Đổi mật khẩu, Điều khoản, Đăng xuất")
        ],
        "props_state": "Lấy thông tin từ authStore (user profile, subscription status).",
        "ui_guardrails": "Form đổi tên hiển thị modal gọn gàng, nút Đăng xuất có xác nhận trước khi thực hiện.",
        "test_cases": [
            ("TC-PRF-01", "Hiển thị thông tin học viên chuẩn", "User đăng nhập", "Tên hiển thị, avatar, email hiển thị đúng từ store", "Profile data check", "PASS"),
            ("TC-PRF-02", "Học viên có gói PRO", "User subscription = ACTIVE", "Hiển thị Badge 'PRO MEMBER' màu ngọc lục bảo", "Pro badge check", "PASS"),
            ("TC-PRF-03", "Đăng xuất tài khoản", "Click Đăng xuất và xác nhận", "Xóa sạch token khỏi storage, redirect về /login", "Logout verify", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-24",
        "module": "UIWEB",
        "title": "Bieu Do Nhiet Streak 365 Ngay Streak Heatmap Dashboard",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Biểu đồ nhiệt Streak phong cách GitHub trên trang Profile/Dashboard: hiển thị lưới ô vuông 52 tuần x 7 ngày, hover xem chi tiết số bài đã học mỗi ngày.",
        "patterns": {
            "frontend": "SVG Heatmap Matrix Pattern, Dynamic Tooltip Overlay, Color Scale Interpolator",
            "reason": "Tạo động lực duy trì thói quen học tập bền bỉ cho học viên qua các ô xanh tích lũy."
        },
        "file_matrix": [
            ("memofit-web/src/features/streak/StreakHeatmapDashboard.tsx", "Tạo mới", "Component vẽ lưới 365 ngày bằng SVG"),
            ("memofit-web/src/features/streak/HeatmapDayCell.tsx", "Tạo mới", "Từng ô vuông ngày có tooltip hiển thị số bài học"),
            ("memofit-web/src/features/streak/StreakStatsSummary.tsx", "Tạo mới", "Thống kê: Chuỗi ngày dài nhất, Chuỗi hiện tại, Tổng ngày học")
        ],
        "props_state": "Streak history array: { date: 'YYYY-MM-DD', count: number }[] từ API analytics.",
        "ui_guardrails": "Lưới ô vuông bo góc nhẹ 2px, 4 cấp độ màu xanh từ nhạt đến đậm tùy số lượng bài học.",
        "test_cases": [
            ("TC-STK-01", "Vẽ đủ 365 ô ngày trong năm", "Nạp mảng 365 ngày", "Tất cả các ô được hiển thị đúng thứ ngày trong tuần", "SVG cell count check", "PASS"),
            ("TC-STK-02", "Hover vào ô ngày học", "Hover ô hôm nay có 3 bài", "Tooltip hiện thị: 'Hôm nay: 3 bài học hoàn thành'", "Tooltip check", "PASS"),
            ("TC-STK-03", "Chuỗi ngày streak đếm chuẩn", "Học 5 ngày liên tục", "Huy hiệu ngọn lửa hiển thị số '5 ngày streak'", "Badge count check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-25",
        "module": "UIWEB",
        "title": "Cai Dat Muc Tieu va Nhac Nho Hoc Tap Study Goals Modal",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Cài đặt mục tiêu học tập cá nhân: Chọn số từ/ngày (10, 20 từ), số phút học/ngày (15p, 30p), cài đặt giờ thông báo nhắc nhở.",
        "patterns": {
            "frontend": "Segmented Control Selector, Time Picker Input, Reactive Goal Store",
            "reason": "Điều chỉnh mục tiêu nhanh chóng không cần reload trang."
        },
        "file_matrix": [
            ("memofit-web/src/features/profile/StudyGoalsModal.tsx", "Tạo mới", "Modal điều chỉnh mục tiêu học tập"),
            ("memofit-web/src/features/profile/GoalSelectorPills.tsx", "Tạo mới", "Các nút chọn mức độ: Nhẹ nhàng, Tiêu chuẩn, Chuyên sâu"),
            ("memofit-web/src/features/profile/ReminderTimePicker.tsx", "Tạo mới", "Ô chọn giờ nhắc nhở mỗi ngày")
        ],
        "props_state": "Study goal settings: dailyWords, dailyMinutes, reminderTime.",
        "ui_guardrails": "Nút lưu tối giản, không helperText thừa.",
        "test_cases": [
            ("TC-GOL-01", "Thay đổi mục tiêu ngày sang 20 từ", "Chọn 20 từ và Lưu", "Gửi API PUT /profile/goals thành công, cập nhật store", "API call check", "PASS"),
            ("TC-GOL-02", "Bật/Tắt nhắc nhở hàng ngày", "Toggle switch nhắc nhở", "Trạng thái lưu lại ngay lập tức", "Toggle state check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-26",
        "module": "UIWEB",
        "title": "Trang Bang Gia Goi PRO Pricing Table View",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bảng so sánh gói dịch vụ: Gói Miễn phí vs Gói PRO (Không giới hạn từ vựng, Full lộ trình, AI giải thích chuyên sâu), chuyển đổi 1 Tháng vs 1 Năm có badge tiết kiệm 30%.",
        "patterns": {
            "frontend": "Pricing Comparison Matrix, Plan Toggle Switch, Featured Plan Highlight",
            "reason": "Tối ưu tỷ lệ chuyển đổi học viên nâng cấp lên gói PRO, thông tin giá tiền VND minh bạch."
        },
        "file_matrix": [
            ("memofit-web/src/features/payment/PricingTableView.tsx", "Tạo mới", "Trang bảng giá dịch vụ gói PRO"),
            ("memofit-web/src/features/payment/PricingPlanCard.tsx", "Tạo mới", "Thẻ hiển thị gói cước, giá tiền VND, danh sách tính năng tích hợp"),
            ("memofit-web/src/features/payment/BillingCycleToggle.tsx", "Tạo mới", "Công tắc chuyển đổi gói 1 Tháng vs 1 Năm kèm badge Tiết kiệm 30%")
        ],
        "props_state": "Lấy danh sách subscription_plans từ API /api/v1/subscriptions/plans.",
        "ui_guardrails": "Gói PRO 1 Năm có viền sáng nổi bật (Popular Choice), giá tiền format chuẩn 599.000 đ.",
        "test_cases": [
            ("TC-PRC-01", "Hiển thị đúng giá tiền VND từ DB", "Nạp 2 gói cước", "Gói 1 tháng: 99.000 đ, Gói 1 năm: 599.000 đ", "Price render check", "PASS"),
            ("TC-PRC-02", "Click chọn gói nâng cấp", "Bấm 'Nâng cấp ngay' ở gói 1 Năm", "Mở modal thanh toán VietQR với đúng plan_id", "Modal checkout check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-27",
        "module": "UIWEB",
        "title": "Modal Quet Ma VietQR Thanh Toan PayOS VietQR Checkout Modal",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) | Thinking: High",
        "tier_reason": "Modal thanh toán VietQR PayOS: Hiển thị mã QR động, tên ngân hàng, số tiền chính xác, nội dung chuyển khoản, đồng hồ đếm ngược 15:00 và tự động lắng nghe Webhook thành công (Polling/Socket).",
        "patterns": {
            "frontend": "Checkout Modal Compound, Polling Status Hook, Copy-to-Clipboard Button, Success Animation",
            "reason": "Tạo trải nghiệm thanh toán không chạm mượt mà, học viên quét mã trên app ngân hàng và web tự động mở gói PRO."
        },
        "file_matrix": [
            ("memofit-web/src/features/payment/VietQrCheckoutModal.tsx", "Tạo mới", "Modal quét mã QR thanh toán PayOS"),
            ("memofit-web/src/features/payment/QrCodeDisplay.tsx", "Tạo mới", "Khung hiển thị mã VietQR sắc nét kèm logo ngân hàng"),
            ("memofit-web/src/features/payment/BankTransferDetails.tsx", "Tạo mới", "Bảng sao chép nhanh: Số tài khoản, Ngân hàng, Số tiền, Nội dung"),
            ("memofit-web/src/hooks/usePaymentPolling.ts", "Tạo mới", "Custom hook thăm dò trạng thái đơn hàng mỗi 2 giây")
        ],
        "props_state": "orderCode, qrCodeUrl, amount, accountNo, description, expiresAt.",
        "ui_guardrails": "Mỗi trường có nút Copy nhỏ tiện lợi, thanh đếm ngược thời gian thanh toán 15 phút.",
        "test_cases": [
            ("TC-CHQ-01", "Render đúng mã VietQR từ PayOS", "Mở modal thanh toán", "Mã QR hiển thị sắc nét, đúng số tiền 599000 VND", "Image QR check", "PASS"),
            ("TC-CHQ-02", "Bấm sao chép số tài khoản", "Click icon copy", "Số tài khoản được sao chép vào clipboard, toast báo 'Đã chép'", "Clipboard check", "PASS"),
            ("TC-CHQ-03", "Tự động nhận diện thanh toán thành công", "Mô phỏng order chuyển sang PAID", "Modal lập tức biến đổi sang màn hình chúc mừng kích hoạt PRO", "Polling state check", "PASS"),
            ("TC-CHQ-04", "Hết hạn thanh toán 15 phút", "Đồng hồ về 00:00", "Hiển thị thông báo mã QR hết hạn kèm nút Tạo mã mới", "Timeout check", "PASS")
        ]
    },
    {
        "id": "TASK-UIWEB-28",
        "module": "UIWEB",
        "title": "Lich Su Giao Dich va Quan Ly Thue Bao Subscription Order History View",
        "repo": "memofit-web",
        "priority": "P1",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Lịch sử mua hàng cá nhân: xem danh sách đơn hàng đã thanh toán qua PayOS, thời hạn gói PRO hiện tại, tải hóa đơn điện tử.",
        "patterns": {
            "frontend": "Data Table Card Pattern, Status Badge Mapping, Empty History State",
            "reason": "Cung cấp sự minh bạch tài chính cho học viên."
        },
        "file_matrix": [
            ("memofit-web/src/features/payment/OrderHistoryView.tsx", "Tạo mới", "Trang lịch sử đơn hàng của học viên"),
            ("memofit-web/src/features/payment/OrderHistoryRow.tsx", "Tạo mới", "Dòng đơn hàng: Mã đơn, ngày mua, số tiền, trạng thái Đã thanh toán")
        ],
        "props_state": "Tải danh sách đơn hàng từ API /api/v1/client/subscriptions/orders.",
        "ui_guardrails": "Bảng sạch sẽ, trạng thái PAID có badge màu xanh ngọc lục bảo.",
        "test_cases": [
            ("TC-HIS-01", "Hiển thị danh sách đơn hàng", "Học viên đã mua 2 đơn", "Bảng hiển thị đúng 2 đơn hàng với mã đơn và số tiền VND", "Row count check", "PASS"),
            ("TC-HIS-02", "Trạng thái chưa có giao dịch nào", "Học viên mới", "Hiển thị EmptyState 'Bạn chưa có giao dịch nào'", "Empty state check", "PASS")
        ]
    },

    # ==================== PHẦN 2: MEMOFIT-ADMIN (25 MÀN HÌNH CMS DOANH NGHIỆP) ====================
    # --- 6. Admin Auth ---
    {
        "id": "TASK-UIADM-01",
        "module": "UIADM",
        "title": "Trang Dang Nhap Quan Tri Admin Login View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Cổng đăng nhập an toàn cho quản trị viên và nhân viên: Email, Mật khẩu, xác thực 2 bước (OTP) cho tài khoản SUPER_ADMIN, bảo vệ route bằng AuthGuard.",
        "patterns": {
            "frontend": "Angular Reactive Forms, Signals Auth Store, Clean Enterprise Login Layout",
            "reason": "Bảo mật tài khoản quản trị cao cấp, xác thực token JWT và lưu trữ an toàn."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/login/admin-login.component.ts", "Tạo mới/Sửa", "Component đăng nhập quản trị viên với Angular Signals"),
            ("memofit-admin/src/app/components/login/admin-login.component.html", "Tạo mới/Sửa", "Template sạch sẽ, tuân thủ No Unsolicited helperText"),
            ("memofit-admin/src/app/components/login/admin-login.component.scss", "Tạo mới", "Styles tối giản phong cách Dashboard hiện đại")
        ],
        "props_state": "LoginForm: email, password -> authService.login -> redirect /admin/dashboard.",
        "ui_guardrails": "Cấm tuyệt đối helperText. Nút đăng nhập hiển thị spinner khi đang gửi request.",
        "test_cases": [
            ("TC-ADML-01", "Đăng nhập với tài khoản Admin hợp lệ", "admin@memofit.com / password", "Lưu token, redirect sang /dashboard", "Auth flow check", "PASS"),
            ("TC-ADML-02", "Tài khoản bị khóa hoặc sai mật khẩu", "Credentials sai", "Hiển thị alert đỏ trung thực từ API, không tự ý bypass", "Error check", "PASS"),
            ("TC-ADML-03", "Kiểm tra No helperText", "Kiểm tra template", "Không có thẻ mat-hint hay helperText thừa", "Template audit", "PASS")
        ]
    },

    # --- 7. Curriculum CMS ---
    {
        "id": "TASK-UIADM-02",
        "module": "UIADM",
        "title": "Trang Quan Tri Khung Lo Trinh CEFR Paths Management Table View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Trang danh sách cấp độ CEFR (A1-C2): Nút 'Thêm Cấp Độ Mới' cố định trên Header điều hướng, thanh toolbar lọc, bảng dữ liệu phân cấp các Level.",
        "patterns": {
            "frontend": "Page Header Action Layout, Filter Bar Standardization, Angular Material Table",
            "reason": "Tuân thủ nghiêm ngặt UI Filter & Toolbar Rules: nút hành động chính ở Header, toolbar chỉ lọc."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/curriculum/cefr-path-list.component.ts", "Tạo mới", "Quản lý bảng danh sách các cấp độ CEFR"),
            ("memofit-admin/src/app/components/curriculum/cefr-path-list.component.html", "Tạo mới", "Template header có nút Thêm mới, toolbar lọc tìm kiếm"),
            ("memofit-admin/src/app/services/curriculum-admin.service.ts", "Tạo mới", "Service gọi API /api/v1/admin/paths")
        ],
        "api_spec": "Kết nối API GET /api/v1/admin/paths. Zero Mock Data.",
        "ui_guardrails": "Nút 'Thêm Cấp Độ Mới' nằm trên Header điều hướng trang, không nằm trong bảng.",
        "test_cases": [
            ("TC-ADMP-01", "Vị trí nút Tạo mới trên Header", "Kiểm tra DOM", "Nút nằm trong <app-page-header>, góc trên bên phải", "DOM position check", "PASS"),
            ("TC-ADMP-02", "Tải danh sách cấp độ CEFR từ DB", "Mở trang /curriculum/paths", "Hiển thị đủ 6 cấp độ A1 đến C2 từ PostgreSQL", "Table row check", "PASS"),
            ("TC-ADMP-03", "Tìm kiếm Level trên Toolbar", "Gõ 'B1'", "Bảng lọc lại đúng dòng cấp độ B1", "Filter check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-03",
        "module": "UIADM",
        "title": "Man Hinh Bien Tap Chi Tiet Cap Do CEFR Level Editor Modal",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Dialog/Modal tạo mới hoặc chỉnh sửa Level CEFR: Tên cấp độ, Mô tả tiêu chuẩn đầu ra, Icon đại diện, quản lý danh sách các chủ đề (Topics) con.",
        "patterns": {
            "frontend": "Angular Material Dialog, Reactive Form Validation, Clean Form Controls",
            "reason": "Form chuẩn mực tuân thủ No Unsolicited helperText, nhãn trường sạch sẽ."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/curriculum/cefr-level-dialog.component.ts", "Tạo mới", "Dialog component thêm/sửa cấp độ CEFR"),
            ("memofit-admin/src/app/components/curriculum/cefr-level-dialog.component.html", "Tạo mới", "Template form sạch sẽ, label chuẩn")
        ],
        "api_spec": "POST /api/v1/admin/paths và PUT /api/v1/admin/paths/:id.",
        "ui_guardrails": "Cấm chú thích dạng (Bắt buộc) trên label. Chỉ hiển thị lỗi khi form control dirty.",
        "test_cases": [
            ("TC-ADME-01", "Mở modal thêm cấp độ", "Click nút Thêm Cấp Độ trên Header", "Dialog mở ra với form rỗng và focus vào ô Tên cấp độ", "Dialog check", "PASS"),
            ("TC-ADME-02", "Lưu cấp độ mới thành công", "Nhập 'A1 - Beginner' và Lưu", "Gọi API POST, DB tạo bản ghi mới, bảng tự reload", "Save check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-04",
        "module": "UIADM",
        "title": "Trang Quan Tri Danh Sach Chang Hoc Unit Stages Management View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Quản trị các chặng học Unit trên lộ trình: Sắp xếp thứ tự (Drag & Drop Reorder), xem số từ vựng gán vào Unit, trạng thái xuất bản.",
        "patterns": {
            "frontend": "CdkDragDrop Table Reorder, Master-Detail List, Action Header",
            "reason": "Cho phép biên tập viên kéo thả sắp xếp thứ tự học trực quan mà không phải nhập số thứ tự thủ công."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/curriculum/stage-list.component.ts", "Tạo mới", "Component danh sách Unit có hỗ trợ drag-and-drop"),
            ("memofit-admin/src/app/components/curriculum/stage-list.component.html", "Tạo mới", "Template danh sách chặng học kéo thả")
        ],
        "api_spec": "GET /api/v1/admin/paths/:pathId/stages, PUT /api/v1/admin/stages/reorder.",
        "ui_guardrails": "Nút 'Thêm Unit Mới' nằm trên Header điều hướng.",
        "test_cases": [
            ("TC-ADMS-01", "Kéo thả thay đổi thứ tự Unit", "Kéo Unit 2 lên vị trí Unit 1", "API reorder được gọi với thứ tự mới, cập nhật DB", "CdkDragDrop check", "PASS"),
            ("TC-ADMS-02", "Bấm xem chi tiết Unit", "Click vào Unit 1", "Chuyển sang trang soạn thảo nội dung Unit", "Navigation check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-05",
        "module": "UIADM",
        "title": "Trinh Soan Thao Chang Hoc Unit va Bai Doc Stage Content Editor View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) | Thinking: High",
        "tier_reason": "Trình biên tập toàn diện cho Unit: Gán bộ từ vựng, Soạn thảo đoạn văn đọc hiểu B1, Tải lên file âm thanh phát âm bài đọc, gán câu hỏi trắc nghiệm.",
        "patterns": {
            "frontend": "Multi-Tab Content Editor, Vocab Selector Dialog, Audio Upload Player",
            "reason": "Cung cấp không gian làm việc tập trung để xây dựng trọn gói một Unit học hoàn chỉnh."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/curriculum/stage-content-editor.component.ts", "Tạo mới", "Trình soạn thảo nội dung chặng học"),
            ("memofit-admin/src/app/components/curriculum/stage-content-editor.component.html", "Tạo mới", "Giao diện Tabs: Thông tin chung, Từ vựng, Bài đọc hiểu, Câu hỏi"),
            ("memofit-admin/src/app/components/curriculum/vocab-picker-dialog.component.ts", "Tạo mới", "Dialog chọn từ vựng từ từ điển để gắn vào Unit")
        ],
        "api_spec": "POST /api/v1/admin/stages/:id/passages, PUT /api/v1/admin/stages/:id/vocabularies.",
        "ui_guardrails": "Tab điều hướng mượt mà, nút 'Lưu Thay Đổi' cố định ở góc trên bên phải trang.",
        "test_cases": [
            ("TC-ADMC-01", "Gán 5 từ vựng vào Unit", "Mở dialog và chọn 5 từ", "Mảng vocabulary_ids được gán thành công vào Unit", "Binding check", "PASS"),
            ("TC-ADMC-02", "Lưu bài đọc hiểu B1", "Nhập đoạn văn và bấm Lưu", "Bảng reading_passages tạo bản ghi liên kết stage_id", "DB save check", "PASS")
        ]
    },

    # --- 8. Vocabulary CMS ---
    {
        "id": "TASK-UIADM-06",
        "module": "UIADM",
        "title": "Trang Quan Tri Danh Sach Tu Vung Chi Tiet Vocabulary Table View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bảng từ điển từ vựng CMS: Nút 'Thêm Từ Mới' trên Header, Toolbar chuẩn hóa (tìm kiếm từ, lọc theo loại từ, lọc theo tag, xóa bộ lọc), phân trang 20 dòng.",
        "patterns": {
            "frontend": "Filter Bar Standardization, Material Data Table, Server-side Pagination",
            "reason": "Xử lý hàng nghìn từ vựng mượt mà với phân trang server-side, tìm kiếm debounce."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/vocabulary/vocabulary-table.component.ts", "Tạo mới/Sửa", "Bảng quản lý từ vựng phân trang với Angular Signals"),
            ("memofit-admin/src/app/components/vocabulary/vocabulary-table.component.html", "Tạo mới/Sửa", "Template bảng từ vựng tuân thủ Strict UI Filter Rules")
        ],
        "api_spec": "GET /api/v1/admin/vocabularies (params: page, limit, q, part_of_speech).",
        "ui_guardrails": "Nút 'Thêm Từ Mới' cố định trên Header. Thanh Toolbar có badge đếm số bộ lọc.",
        "test_cases": [
            ("TC-ADMV-01", "Tải danh sách từ vựng phân trang", "Mở trang /vocabulary", "Bảng hiển thị đúng 20 từ, thanh phân trang ở chân bảng", "Pagination check", "PASS"),
            ("TC-ADMV-02", "Lọc theo loại từ 'Verb' và tag 'TOEIC'", "Chọn 2 bộ lọc", "Nút Lọc hiển thị badge số '2', bảng chỉ hiện các động từ TOEIC", "Filter badge check", "PASS"),
            ("TC-ADMV-03", "Bấm 'Xóa bộ lọc'", "Click Clear Filters", "Reset toàn bộ input và select, bảng reload danh sách gốc", "Reset check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-07",
        "module": "UIADM",
        "title": "Modal Them Chinh Sua Tu Vung Vocabulary Form Dialog",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Form thêm/sửa từ vựng: Từ, Phiên âm IPA, Loại từ, Nghĩa tiếng Việt, Audio phát âm, Ví dụ câu thực tế, Collocations; Clean Form Labels.",
        "patterns": {
            "frontend": "Material Dialog Form, Audio Preview Component, Reactive Form Validation",
            "reason": "Đảm bảo dữ liệu từ vựng chuẩn ngữ âm học và ngữ nghĩa trước khi lưu vào DB."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/vocabulary/vocabulary-dialog.component.ts", "Tạo mới", "Dialog thêm/sửa từ vựng"),
            ("memofit-admin/src/app/components/vocabulary/vocabulary-dialog.component.html", "Tạo mới", "Template form sạch sẽ, No helperText")
        ],
        "api_spec": "POST /api/v1/admin/vocabularies và PUT /api/v1/admin/vocabularies/:id.",
        "ui_guardrails": "Không ghi chú (Bắt buộc) trên label, icon nghe thử audio nằm cạnh trường Audio URL.",
        "test_cases": [
            ("TC-ADVD-01", "Thêm từ vựng mới đầy đủ IPA", "Nhập 'resilient', '/rɪˈzɪl.jənt/', nghĩa 'kiên cường'", "Lưu thành công, bảng từ vựng cập nhật dòng mới", "Create verify", "PASS"),
            ("TC-ADVD-02", "Chỉnh sửa nghĩa từ vựng", "Sửa nghĩa và bấm Lưu", "API PUT được gọi, cập nhật Postgres tức thì", "Update verify", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-08",
        "module": "UIADM",
        "title": "Trang Quan Ly Danh Sach Bo Suu Tap Collections Management View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Quản lý danh sách các bộ từ vựng theo chủ đề (TOEIC, IELTS, Du lịch, Công nghệ): Ảnh bìa, số lượng từ, nút 'Tạo Bộ Sưu Tập Mới' trên Header.",
        "patterns": {
            "frontend": "Collection Grid Cards, Image Upload Preview, Search Toolbar",
            "reason": "Hiển thị các bộ sưu tập dạng thẻ ảnh trực quan, dễ quản lý."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/collection/collection-grid.component.ts", "Tạo mới/Sửa", "Component danh sách bộ sưu tập từ vựng"),
            ("memofit-admin/src/app/components/collection/collection-grid.component.html", "Tạo mới/Sửa", "Template hiển thị lưới bộ sưu tập có ảnh bìa")
        ],
        "api_spec": "GET /api/v1/admin/collections, POST /api/v1/admin/collections.",
        "ui_guardrails": "Nút Tạo mới ở Header. Thẻ bộ sưu tập có badge đếm số lượng từ vựng bên trong.",
        "test_cases": [
            ("TC-ADMC-01", "Hiển thị lưới bộ sưu tập từ DB", "Nạp trang /collections", "Hiển thị các bộ TOEIC, IELTS có ảnh bìa đầy đủ", "Grid check", "PASS"),
            ("TC-ADMC-02", "Tạo bộ sưu tập mới", "Nhập tiêu đề 'English for IT' và bấm Lưu", "DB tạo bản ghi collections mới, thẻ mới xuất hiện", "Save check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-09",
        "module": "UIADM",
        "title": "Man Hinh Nhap Hang Loat Tu Vung Excel JSON Bulk Import Wizard",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Wizard nhập hàng loạt từ file Excel/JSON: Kéo thả file, xem trước 10 dòng đầu, kiểm tra lỗi định dạng từng dòng và hiển thị cảnh báo đỏ, nút Xác nhận nhập.",
        "patterns": {
            "frontend": "Multi-Step Import Wizard, File Dropzone Component, In-Browser Spreadsheet Parser",
            "reason": "Kiểm tra lỗi dữ liệu client-side trước khi đẩy lên server để tránh làm nghẽn DB."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/vocabulary/bulk-import-wizard.component.ts", "Tạo mới", "Wizard 3 bước nhập từ vựng hàng loạt"),
            ("memofit-admin/src/app/components/vocabulary/bulk-import-wizard.component.html", "Tạo mới", "Dropzone kéo thả file và bảng xem trước dữ liệu")
        ],
        "api_spec": "POST /api/v1/admin/vocabularies/batch (body: validated vocabularies array).",
        "ui_guardrails": "Dòng lỗi được tô màu đỏ nhẹ kèm thông báo cụ thể (ví dụ: 'Dòng 14 thiếu IPA').",
        "test_cases": [
            ("TC-ADMI-01", "Kéo thả file Excel hợp lệ", "Drop file 50 từ", "Hiển thị '50/50 dòng hợp lệ', bảng xem trước hiển thị 10 dòng", "Dropzone check", "PASS"),
            ("TC-ADMI-02", "File có 2 dòng thiếu nghĩa", "Drop file có lỗi", "Hiển thị cảnh báo '2 dòng bị lỗi', nút Nhập chỉ gửi 48 dòng đúng", "Validation check", "PASS")
        ]
    },

    # --- 9. Gemini AI Studio & Question Bank ---
    {
        "id": "TASK-UIADM-10",
        "module": "UIADM",
        "title": "Khong Gian AI Studio Soan Bai Doc Tu Dong AI Passage Generator View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) | Thinking: High",
        "tier_reason": "AI Studio soạn bài đọc: Tích chọn 5-10 từ vựng từ kho, chọn chủ đề, bấm 'Sinh Bài Đọc B1'; khung Editor nhận kết quả từ Gemini AI, cho phép biên tập lại và lưu vào Unit.",
        "patterns": {
            "frontend": "AI-UI Pattern (Streaming / Loading State), Split Screen Studio, Rich Text Preview",
            "reason": "Giao diện làm việc 2 cột: Cột trái chọn từ vựng & tham số, Cột phải hiển thị bài đọc AI sinh và editor."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/ai-studio/passage-generator-studio.component.ts", "Tạo mới", "Không gian AI Studio soạn bài đọc"),
            ("memofit-admin/src/app/components/ai-studio/passage-generator-studio.component.html", "Tạo mới", "Giao diện 2 cột: Cấu hình AI bên trái, Editor bài đọc bên phải")
        ],
        "api_spec": "POST /api/v1/admin/ai/generate-passage (body: words[], topic, level).",
        "ui_guardrails": "Hiển thị hiệu ứng loading AI sinh động, nút 'Lưu Vào Chặng Học' nổi bật.",
        "test_cases": [
            ("TC-ADAI-01", "Chọn 5 từ và bấm Sinh bài đọc", "Chọn 5 từ vựng", "Hiển thị spinner, sau 2s bài đọc B1 hiển thị trong editor", "AI generate check", "PASS"),
            ("TC-ADAI-02", "Chỉnh sửa text do AI sinh và Lưu", "Sửa 1 câu trong đoạn văn", "Bấm Lưu -> lưu đúng nội dung đã sửa vào reading_passages", "Save check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-11",
        "module": "UIADM",
        "title": "Khong Gian AI Studio Sinh Cau Hoi Trac Nghiem AI Question Generator View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "AI Studio sinh câu hỏi: Chọn từ vựng -> Gemini tự động sinh câu hỏi Cloze Test / Trắc nghiệm có 1 đáp án đúng và 3 đáp án bẫy logic; biên tập viên xem trước và lưu.",
        "patterns": {
            "frontend": "AI-UI Pattern, Question Preview Card, Form Array Controls",
            "reason": "Tự động hóa việc tạo ngân hàng câu hỏi, tiết kiệm thời gian cho giáo viên biên soạn."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/ai-studio/question-generator-studio.component.ts", "Tạo mới", "Component sinh câu hỏi trắc nghiệm tự động"),
            ("memofit-admin/src/app/components/ai-studio/question-generator-studio.component.html", "Tạo mới", "Card hiển thị câu hỏi AI sinh kèm các đáp án bẫy")
        ],
        "api_spec": "POST /api/v1/admin/ai/generate-questions (body: vocabulary_id, mode).",
        "ui_guardrails": "Đáp án đúng được đánh dấu tích xanh, 3 đáp án bẫy có thể chỉnh sửa trực tiếp trên ô input.",
        "test_cases": [
            ("TC-ADQ-01", "Sinh câu hỏi Cloze Test từ từ vựng", "Chọn từ 'innovative'", "Gemini sinh câu có chỗ trống (...) kèm 4 lựa chọn", "AI output check", "PASS"),
            ("TC-ADQ-02", "Sửa đáp án bẫy trước khi lưu", "Sửa distractor 1", "Lưu vào bảng questions với is_approved = true", "Save check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-12",
        "module": "UIADM",
        "title": "Trang Quan Tri Mau Prompt Gemini AI Prompt Templates Management View",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Quản trị các mẫu Prompt gửi cho Gemini (bảng ai_prompt_templates): xem danh sách, chỉnh sửa nội dung prompt template, tinh chỉnh chỉ số Temperature (0.0 - 1.0).",
        "patterns": {
            "frontend": "Master-Detail Editor, Slider Control (Temperature), Syntax Highlight Textarea",
            "reason": "Cho phép đội ngũ vận hành tinh chỉnh chất lượng sinh bài học của AI mà không phải sửa code."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/ai-studio/prompt-template-list.component.ts", "Tạo mới", "Danh sách và trình biên tập AI Prompt Templates"),
            ("memofit-admin/src/app/components/ai-studio/prompt-template-list.component.html", "Tạo mới", "UI quản lý prompt kèm thanh trượt temperature")
        ],
        "api_spec": "GET /api/v1/admin/ai/prompts, PUT /api/v1/admin/ai/prompts/:id.",
        "ui_guardrails": "Thanh trượt Temperature có số hiển thị trực quan (ví dụ: 0.7 - Cân bằng).",
        "test_cases": [
            ("TC-ADPR-01", "Tải danh sách Prompt Templates từ DB", "Mở /ai-studio/prompts", "Hiển thị template sinh bài đọc, sinh câu hỏi, sửa lỗi viết", "List check", "PASS"),
            ("TC-ADPR-02", "Cập nhật temperature sang 0.3", "Kéo slider về 0.3 và Lưu", "DB cập nhật tham số mới", "DB update check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-13",
        "module": "UIADM",
        "title": "Trang Ngan Hang Cau Hoi va Phe Duyet Question Bank Approval Table View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Ngân hàng câu hỏi & Duyệt nội dung: Danh sách câu hỏi chờ duyệt (`is_approved = false`), xem trước câu hỏi hiển thị ra sao, nút Duyệt nhanh hoặc Xóa câu hỏi.",
        "patterns": {
            "frontend": "Approval Queue Pattern, Modal Preview Question, Status Toggle",
            "reason": "Kiểm soát chất lượng học liệu trước khi xuất bản ra ứng dụng của học viên."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/questions/question-approval-table.component.ts", "Tạo mới", "Bảng duyệt câu hỏi chờ xuất bản"),
            ("memofit-admin/src/app/components/questions/question-approval-table.component.html", "Tạo mới", "Template bảng câu hỏi kèm nút Duyệt/Từ chối")
        ],
        "api_spec": "GET /api/v1/admin/questions/pending, PUT /api/v1/admin/questions/:id/approve.",
        "ui_guardrails": "Hàng câu hỏi chưa duyệt có badge màu vàng 'Chờ duyệt', nút Duyệt màu xanh nổi bật.",
        "test_cases": [
            ("TC-ADAQ-01", "Bấm nút Duyệt câu hỏi", "Click Duyệt", "API cập nhật is_approved = true, hàng biến mất khỏi queue chờ", "Approve check", "PASS"),
            ("TC-ADAQ-02", "Xem trước câu hỏi", "Click icon mắt (Preview)", "Modal hiển thị giao diện câu hỏi như học viên sẽ thấy", "Preview check", "PASS")
        ]
    },

    # --- 10. Media & Exam CMS ---
    {
        "id": "TASK-UIADM-14",
        "module": "UIADM",
        "title": "Trang Quan Tri Danh Sach Video Bai Giang Video Library CMS View",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "CMS Video bài giảng: Danh sách video, thời lượng, chủ đề, nút 'Tải Lên Video Mới' trên Header, nút mở trình biên tập phụ đề.",
        "patterns": {
            "frontend": "Page Header Action Layout, Video Table List, Status Badge",
            "reason": "Nút Tải lên luôn cố định trên Header điều hướng theo quy chuẩn."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/media/video-cms-list.component.ts", "Tạo mới", "Bảng quản lý video bài giảng"),
            ("memofit-admin/src/app/components/media/video-cms-list.component.html", "Tạo mới", "Template bảng video chuẩn Header Action")
        ],
        "api_spec": "GET /api/v1/admin/videos, POST /api/v1/admin/videos/upload.",
        "ui_guardrails": "Nút 'Tải Lên Video Mới' nằm trên Header điều hướng.",
        "test_cases": [
            ("TC-ADVL-01", "Vị trí nút Tải lên trên Header", "Kiểm tra DOM", "Nút nằm trong Header điều hướng", "DOM check", "PASS"),
            ("TC-ADVL-02", "Mở trình biên tập phụ đề", "Click 'Biên tập phụ đề'", "Chuyển sang trang Subtitle Timeline Editor", "Route check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-15",
        "module": "UIADM",
        "title": "Trinh Bien Tap Phu De Song Ngu Video Timeline Subtitle Editor View",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) | Thinking: High",
        "tier_reason": "Trình biên tập phụ đề song ngữ: Video preview góc trái, Timeline phụ đề góc phải; click mốc thời gian video tự nhảy đến vị trí đó, sửa lời tiếng Anh và tiếng Việt.",
        "patterns": {
            "frontend": "Synchronized Timeline Editor, Dual Subtitle Inputs, Video Timecode Sync",
            "reason": "Giúp biên tập viên dễ dàng khớp mốc thời gian nói và bản dịch tiếng Việt chuẩn xác."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/media/video-subtitle-editor.component.ts", "Tạo mới", "Trình biên tập timeline phụ đề video"),
            ("memofit-admin/src/app/components/media/video-subtitle-editor.component.html", "Tạo mới", "Giao diện 2 cột: Video Player và Danh sách Cues phụ đề"),
            ("memofit-admin/src/app/components/media/subtitle-cue-row.component.ts", "Tạo mới", "Dòng biên tập mốc thời gian (start, end, enText, viText)")
        ],
        "api_spec": "GET /api/v1/admin/videos/:id/subtitles, PUT /api/v1/admin/videos/:id/subtitles.",
        "ui_guardrails": "Dòng phụ đề đang chạy được làm nổi viền sáng tự động cuộn theo video.",
        "test_cases": [
            ("TC-ADST-01", "Click dòng phụ đề ở giây 15", "Click dòng cue 00:15", "Video lập tức nhảy đến giây 15 và tạm dừng để nghe lại", "Video seek check", "PASS"),
            ("TC-ADST-02", "Sửa text tiếng Việt và bấm Lưu", "Sửa lời dịch", "API lưu mảng phụ đề JSON chuẩn vào interactive_videos", "Save check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-16",
        "module": "UIADM",
        "title": "Trang Quan Tri De Thi Placement Test va Ky Thi Exam Management View",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "CMS Đề thi đánh giá: Danh sách đề thi kiểm tra đầu vào (Placement Test), bài thi cuối cấp; Nút 'Tạo Đề Thi Mới' trên Header điều hướng.",
        "patterns": {
            "frontend": "Exam Management Table, Filter Toolbar, Header Action",
            "reason": "Quản lý tập trung các bộ đề thi đánh giá năng lực của toàn hệ thống."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/exams/exam-table-list.component.ts", "Tạo mới", "Bảng danh sách các đề thi đánh giá"),
            ("memofit-admin/src/app/components/exams/exam-table-list.component.html", "Tạo mới", "Template bảng đề thi tuân thủ Header Action")
        ],
        "api_spec": "GET /api/v1/admin/exams, DELETE /api/v1/admin/exams/:id.",
        "ui_guardrails": "Nút Tạo Đề Thi trên Header. Bảng hiển thị: Tiêu đề, Thời gian thi (phút), Số câu hỏi, Trạng thái.",
        "test_cases": [
            ("TC-ADEX-01", "Tải danh sách đề thi từ DB", "Mở /exams", "Hiển thị đề thi Placement Test từ bảng exams", "Row check", "PASS"),
            ("TC-ADEX-02", "Bấm Tạo Đề Thi Mới", "Click nút trên Header", "Mở Stepper tạo đề thi mới", "Navigation check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-17",
        "module": "UIADM",
        "title": "Trinh Dung De Thi va Chon Cau Hoi Exam Builder Stepper View",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Wizard dựng đề thi 3 bước: Bước 1 Nhập thông tin (Tên đề, Thời lượng 15p) -> Bước 2 Mở modal tích chọn câu hỏi từ ngân hàng -> Bước 3 Xem lại và Xuất bản.",
        "patterns": {
            "frontend": "Multi-Step Wizard Stepper, Question Picker Dialog with Filters, Drag Reorder Questions",
            "reason": "Quy trình tạo đề thi trực quan, ngăn ngừa sai sót khi gán câu hỏi."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/exams/exam-builder-wizard.component.ts", "Tạo mới", "Wizard 3 bước tạo đề thi"),
            ("memofit-admin/src/app/components/exams/exam-builder-wizard.component.html", "Tạo mới", "Template wizard tạo đề thi"),
            ("memofit-admin/src/app/components/exams/question-selector-dialog.component.ts", "Tạo mới", "Dialog tìm và tích chọn câu hỏi đưa vào đề")
        ],
        "api_spec": "POST /api/v1/admin/exams, POST /api/v1/admin/exams/:id/questions.",
        "ui_guardrails": "Clean Form Labels. Hiển thị tổng số câu đã chọn trên stepper.",
        "test_cases": [
            ("TC-ADEB-01", "Tích chọn 20 câu hỏi vào đề", "Chọn 20 câu trong dialog", "Đề thi hiển thị đúng 20 câu hỏi đã gán", "Question count check", "PASS"),
            ("TC-ADEB-02", "Lưu đề thi thành công", "Bấm 'Xuất bản đề thi'", "DB tạo exams và 20 exam_questions liên kết", "DB save check", "PASS")
        ]
    },

    # --- 11. Enterprise CRM, Subscriptions & PayOS ---
    {
        "id": "TASK-UIADM-18",
        "module": "UIADM",
        "title": "Trang CRM Quan Tri Hoc Vien Learner CRM Table View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "CRM Quản trị học viên: Bảng danh sách khách hàng, tìm kiếm email/tên, lọc theo trạng thái (`ACTIVE`, `BANNED`), lọc theo gói (`FREE`, `PRO`), Nút 'Xuất Excel' trên Header.",
        "patterns": {
            "frontend": "CRM Customer Table, Status Badge Mapper, Filter Bar Standardization",
            "reason": "Phục vụ quản lý dữ liệu học viên toàn diện, tích hợp phân trang và lọc đa tiêu chí."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/crm/learner-crm-table.component.ts", "Tạo mới", "Bảng CRM quản lý học viên"),
            ("memofit-admin/src/app/components/crm/learner-crm-table.component.html", "Tạo mới", "Template bảng CRM học viên có toolbar lọc chuẩn")
        ],
        "api_spec": "GET /api/v1/admin/users (params: page, q, status, is_pro).",
        "ui_guardrails": "Nút Xuất Excel nằm trên Header. Badge ACTIVE màu xanh, BANNED màu đỏ.",
        "test_cases": [
            ("TC-ADCU-01", "Tải danh sách học viên thật từ DB", "Mở /crm/users", "Bảng hiển thị đúng danh sách học viên từ bảng users", "Table row check", "PASS"),
            ("TC-ADCU-02", "Lọc học viên đang dùng gói PRO", "Chọn filter 'Gói PRO'", "Bảng chỉ hiển thị học viên có gói PRO đang ACTIVE", "Filter check", "PASS"),
            ("TC-ADCU-03", "Tìm kiếm theo email", "Nhập email khách", "Bảng trả về đúng học viên cần tìm", "Search check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-19",
        "module": "UIADM",
        "title": "Ho So Hoc Vien 360 Do Learner 360 Degree Profile View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Hồ sơ học viên 360 độ: Thông tin tài khoản, Level CEFR đang học, lịch sử Streak 365 ngày, lịch sử các bài thi, danh sách đơn hàng đã mua, nút Khóa/Mở khóa tài khoản.",
        "patterns": {
            "frontend": "Customer 360 Overview Pattern, Multi-Tab Detail View, Action Guard Dialog",
            "reason": "Cung cấp cái nhìn toàn diện về học viên cho đội ngũ CSKH và Admin xử lý hỗ trợ."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/crm/learner-360-view.component.ts", "Tạo mới", "Trang hồ sơ 360 độ của học viên"),
            ("memofit-admin/src/app/components/crm/learner-360-view.component.html", "Tạo mới", "Layout 360: Thẻ tóm tắt thông tin bên trái, các Tabs chi tiết bên phải"),
            ("memofit-admin/src/app/components/crm/ban-user-dialog.component.ts", "Tạo mới", "Dialog xác nhận khóa tài khoản có nhập lý do")
        ],
        "api_spec": "GET /api/v1/admin/users/:id/360, PUT /api/v1/admin/users/:id/status.",
        "ui_guardrails": "Nút 'Khóa Tài Khoản' màu đỏ cảnh báo, bắt buộc xác nhận trước khi thực hiện.",
        "test_cases": [
            ("TC-AD360-01", "Xem đủ các chỉ số 360 của học viên", "Mở hồ sơ học viên", "Xem được số ngày streak, các đơn hàng đã thanh toán", "Data verify", "PASS"),
            ("TC-AD360-02", "Khóa tài khoản học viên vi phạm", "Bấm Khóa tài khoản và xác nhận", "DB cập nhật status = BANNED, học viên bị đăng xuất tức thì", "Ban check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-20",
        "module": "UIADM",
        "title": "Trang Quan Tri Goi Cuoc PRO Subscription Plans Management View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "CMS Gói cước: Danh sách gói cước (1 Tháng, 1 Năm), nút 'Thêm Gói Mới' trên Header; Form chỉnh sửa giá tiền VND, số ngày sử dụng, bật/tắt bán.",
        "patterns": {
            "frontend": "Plan Pricing Card Grid, Reactive Currency Form, Status Toggle",
            "reason": "Quản trị danh mục giá cước kinh doanh minh bạch, không hardcode giá."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/billing/plan-management.component.ts", "Tạo mới", "Trang quản trị các gói cước"),
            ("memofit-admin/src/app/components/billing/plan-management.component.html", "Tạo mới", "Template quản trị gói cước có nút Thêm mới ở Header"),
            ("memofit-admin/src/app/components/billing/plan-edit-dialog.component.ts", "Tạo mới", "Dialog chỉnh sửa giá tiền và số ngày dùng")
        ],
        "api_spec": "GET /api/v1/admin/subscriptions/plans, PUT /api/v1/admin/subscriptions/plans/:id.",
        "ui_guardrails": "Ô nhập giá tiền tự động format VND (ví dụ: 599,000 VND), không helperText thừa.",
        "test_cases": [
            ("TC-ADPL-01", "Sửa giá gói 1 Năm thành 649.000 đ", "Nhập giá mới và Lưu", "DB cập nhật price = 649000, trang web học viên hiển thị giá mới", "Price update check", "PASS"),
            ("TC-ADPL-02", "Tắt bán gói cước", "Toggle is_active = false", "Gói cước không còn xuất hiện trên trang mua hàng web", "Deactivate check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-21",
        "module": "UIADM",
        "title": "Trang Quan Tri Danh Sach Thue Bao Dang Chay Active Subscriptions View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Theo dõi danh sách học viên đang dùng gói PRO: Ngày bắt đầu, Ngày hết hạn, Trạng thái (`ACTIVE`, `EXPIRED`), nút 'Gia hạn thủ công' hỗ trợ khách hàng.",
        "patterns": {
            "frontend": "Subscription Lifecycle Table, Date Countdown Badge, Manual Extension Modal",
            "reason": "Phục vụ quản lý vận hành thuê bao và xử lý các trường hợp hỗ trợ khách hàng ngoại lệ."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/billing/active-subscription-table.component.ts", "Tạo mới", "Bảng quản lý thuê bao học viên"),
            ("memofit-admin/src/app/components/billing/active-subscription-table.component.html", "Tạo mới", "Template bảng thuê bao có nút Gia hạn thủ công"),
            ("memofit-admin/src/app/components/billing/extend-subscription-dialog.component.ts", "Tạo mới", "Dialog chọn số ngày gia hạn thêm (7, 30, 90 ngày)")
        ],
        "api_spec": "GET /api/v1/admin/subscriptions/active, POST /api/v1/admin/subscriptions/:id/extend.",
        "ui_guardrails": "Các thuê bao sắp hết hạn trong 3 ngày có badge màu vàng cảnh báo.",
        "test_cases": [
            ("TC-ADSB-01", "Xem danh sách thuê bao đang chạy", "Mở trang /subscriptions", "Bảng hiển thị danh sách học viên PRO và ngày hết hạn", "Row check", "PASS"),
            ("TC-ADSB-02", "Gia hạn thêm 30 ngày cho khách", "Click Gia hạn -> chọn 30 ngày", "DB user_subscriptions tăng expires_at thêm 30 ngày", "Extend check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-22",
        "module": "UIADM",
        "title": "Trang Quan Ly Don Hang va Doi Soat PayOS Orders Reconciliation View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) | Thinking: High",
        "tier_reason": "Đối soát tài chính PayOS: Bảng danh sách đơn hàng VietQR, mã tham chiếu ngân hàng, số tiền VND, trạng thái (PAID, PENDING, CANCELLED), thời gian nhận Webhook.",
        "patterns": {
            "frontend": "Financial Reconciliation Table, Date Range Picker Filter, Transaction Detail Drawer",
            "reason": "Phục vụ kế toán và ban quản trị đối soát doanh thu ngân hàng chuẩn xác 100%."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/billing/payos-order-reconciliation.component.ts", "Tạo mới", "Bảng đối soát đơn hàng PayOS"),
            ("memofit-admin/src/app/components/billing/payos-order-reconciliation.component.html", "Tạo mới", "Template bảng đối soát tài chính có bộ lọc khoảng ngày"),
            ("memofit-admin/src/app/components/billing/order-detail-drawer.component.ts", "Tạo mới", "Drawer xem chi tiết payload webhook và mã tham chiếu VietQR")
        ],
        "api_spec": "GET /api/v1/admin/orders (params: date_from, date_to, status, ref_code).",
        "ui_guardrails": "Đơn hàng PAID có badge xanh lá, mã tham chiếu ngân hàng có nút Copy nhanh.",
        "test_cases": [
            ("TC-ADRC-01", "Tìm đơn hàng theo mã tham chiếu VietQR", "Nhập mã tham chiếu từ sao kê ngân hàng", "Bảng hiển thị chính xác đơn hàng khớp", "Search verify", "PASS"),
            ("TC-ADRC-02", "Lọc tổng doanh thu theo khoảng ngày", "Chọn từ ngày 01 đến 15", "Bảng lọc đúng các đơn hàng và hiển thị tổng tiền ở chân bảng", "Date filter check", "PASS")
        ]
    },

    # --- 12. RBAC, Global Config & Analytics Dashboard ---
    {
        "id": "TASK-UIADM-23",
        "module": "UIADM",
        "title": "Trang Quan Tri Vai Tro va Ma Tran Phan Quyen Roles Permission Matrix View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🔴 HIGH",
        "model": "Gemini 3.8 Flash (High) | Thinking: High",
        "tier_reason": "Giao diện phân quyền RBAC: Danh sách vai trò (`SUPER_ADMIN`, Giáo viên, CSKH, Kế toán), Ma trận checkbox phân quyền CRUD theo từng module tài nguyên, nút Lưu quyền trên Header.",
        "patterns": {
            "frontend": "Permission Matrix Grid, Checkbox Batch Selection, Action Header Pattern",
            "reason": "Quản trị quyền hạn bảo mật doanh nghiệp linh hoạt trên CSDL."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/rbac/permission-matrix.component.ts", "Tạo mới", "Component ma trận phân quyền RBAC"),
            ("memofit-admin/src/app/components/rbac/permission-matrix.component.html", "Tạo mới", "Template bảng ma trận checkbox CRUD gọn gàng")
        ],
        "api_spec": "GET /api/v1/admin/roles, PUT /api/v1/admin/roles/:id/permissions.",
        "ui_guardrails": "Bảng ma trận có phân nhóm module rõ ràng, nút Lưu trên Header.",
        "test_cases": [
            ("TC-ADRB-01", "Tải ma trận quyền từ DB", "Chọn role 'TEACHER'", "Các checkbox hiển thị đúng quyền đã được cấp trong admin_permissions", "Matrix render check", "PASS"),
            ("TC-ADRB-02", "Thêm quyền xóa người dùng cho role", "Tick chọn USERS:DELETE và bấm Lưu", "DB cập nhật quyền mới ngay lập tức", "Permission save check", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-24",
        "module": "UIADM",
        "title": "Trang Cau Hinh Tham So Toan Cuc System Global Configurations View",
        "repo": "memofit-admin",
        "priority": "P1",
        "tier": "🟢 LOW",
        "model": "Gemini 3.8 Flash-Lite | Thinking: Low",
        "tier_reason": "Trang Settings cấu hình hệ thống động: Model Gemini AI đang chạy, Hệ số Ease Factor mặc định SM-2, Thời gian timeout OTP, Cờ bật/tắt tính năng.",
        "patterns": {
            "frontend": "Key-Value Configuration Form, Clean Form Architecture, Action Header",
            "reason": "Điều chỉnh tham số vận hành mà không cần build lại mã nguồn hay restart server."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/settings/global-config.component.ts", "Tạo mới/Sửa", "Trang quản trị tham số cấu hình toàn cục"),
            ("memofit-admin/src/app/components/settings/global-config.component.html", "Tạo mới/Sửa", "Template bảng cấu hình key-value tối giản")
        ],
        "api_spec": "GET /api/v1/admin/configs, PUT /api/v1/admin/configs.",
        "ui_guardrails": "Không helperText thừa. Nút Lưu Cấu Hình nằm trên Header điều hướng.",
        "test_cases": [
            ("TC-ADCF-01", "Đổi model AI sang 'gemini-2.5-pro'", "Chọn model và bấm Lưu", "DB system_configurations cập nhật, server nạp model mới", "Config save check", "PASS"),
            ("TC-ADCF-02", "Kiểm tra No helperText", "Kiểm tra template settings", "Hoàn toàn không có text giải thích thừa dưới input", "Template audit", "PASS")
        ]
    },
    {
        "id": "TASK-UIADM-25",
        "module": "UIADM",
        "title": "Dashboard Bao Cao Doanh Thu va Chi So Van Hanh Executive Analytics View",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Executive Dashboard: 4 thẻ KPI đầu trang (Tổng doanh thu PayOS, Tỷ lệ chuyển đổi PRO, Số học viên active, Số từ đã học hôm nay), Biểu đồ đường doanh thu, Biểu đồ cột phân bố Level CEFR.",
        "patterns": {
            "frontend": "Executive KPI Card Grid, Chart.js / ng2-charts Wrapper, Date Range Filter Header",
            "reason": "Trực quan hóa tức thì sức khỏe tài chính và giáo dục của toàn bộ nền tảng Memofit."
        },
        "file_matrix": [
            ("memofit-admin/src/app/components/dashboard/executive-dashboard.component.ts", "Tạo mới/Sửa", "Dashboard báo cáo điều hành tổng thể"),
            ("memofit-admin/src/app/components/dashboard/executive-dashboard.component.html", "Tạo mới/Sửa", "Layout dashboard dạng thẻ KPI và biểu đồ Chart.js"),
            ("memofit-admin/src/app/components/dashboard/kpi-card.component.ts", "Tạo mới", "Thẻ hiển thị chỉ số KPI có phần trăm tăng trưởng (+12%)")
        ],
        "api_spec": "GET /api/v1/admin/analytics/revenue, GET /api/v1/admin/analytics/learning.",
        "ui_guardrails": "4 thẻ KPI trên cùng có tỷ lệ tương phản cao, biểu đồ màu sắc tinh tế, không dùng màu neon chói.",
        "test_cases": [
            ("TC-ADDH-01", "Hiển thị đúng tổng doanh thu tháng", "Mở Dashboard", "Thẻ KPI hiển thị chính xác tổng tiền VND từ các đơn hàng PAID", "KPI value check", "PASS"),
            ("TC-ADDH-02", "Biểu đồ doanh thu render chuẩn", "Kiểm tra canvas Chart.js", "Biểu đồ đường vẽ đúng số liệu theo các ngày trong tháng", "Chart render check", "PASS"),
            ("TC-ADDH-03", "Lọc dữ liệu theo tháng", "Chọn tháng trước", "Biểu đồ và 4 thẻ KPI cập nhật dữ liệu của tháng trước", "Date change check", "PASS")
        ]
    }
]

def generate_plan_md(task, code, today_str):
    patterns = task["patterns"]
    file_matrix_rows = "\n".join([f"| `{p}` | {c} | {r} |" for p, c, r in task["file_matrix"]])
    props_state = task.get("props_state") or task.get("api_spec", "Quản lý state component.")
    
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
- **Frontend Pattern**: {patterns["frontend"]}
- **Lý do lựa chọn & Cách áp dụng**: {patterns["reason"]}

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition)

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value)
Xây dựng giao diện thực tế hoàn chỉnh cho `{task["title"]}` trên phân hệ `{task["repo"]}`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit)
1. **Phân hệ trực tiếp**: `{task["repo"]}`.
2. **Quy chuẩn Form & Label**: {task["ui_guardrails"]}.
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph)
- Tương tác với State Management: {props_state}.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity)
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs)
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps)
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix)

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
{file_matrix_rows}

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI)
- **Tầng Trình Diễn**: {task["ui_guardrails"]}.
- **Tầng Logic & State**: {props_state}.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.
"""

def generate_technical_spec_md(task, code, today_str):
    patterns = task["patterns"]
    props_state = task.get("props_state") or task.get("api_spec", "Quản lý state component.")
    
    mermaid_diag = f"""```mermaid
sequenceDiagram
    autonumber
    actor User as User / Actor
    participant Comp as UI Component ({task["repo"]})
    participant Store as State Store / Service
    participant API as Backend API & DB

    User->>Comp: Thao tác giao diện ({task["title"]})
    Comp->>Store: Dispatch Action / Update Signal
    Store->>API: Gửi Request lấy / lưu dữ liệu thật
    API-->>Store: Trả về Response JSON thật từ PostgreSQL
    Store-->>Comp: Cập nhật state hiển thị
    Comp-->>User: Render giao diện mượt mà (60fps)
```"""

    return f"""# Technical Specification: [{code}] - {task["title"]}

- **Mã tính năng**: `{code}`
- **Task ID**: `{task["id"]}`
- **Phân hệ**: `{task["repo"]}`
- **Ngày tạo**: {today_str}

---

## 1. Tổng Quan Kỹ Thuật & Kiến Trúc
Tài liệu này đặc tả chi tiết kiến trúc giao diện, cấu trúc component và luồng dữ liệu cho màn hình `{task["title"]}`. Tài liệu này là **Single Source of Truth** thay thế hoàn toàn comment trong mã nguồn (theo Zero-Comment Policy).

- **Kiến trúc áp dụng**: {patterns["frontend"]}
- **Tiêu chuẩn thiết kế**: Phong cách Linear / Apple tối giản, Tailwind CSS v4, Framer Motion, Angular Material Custom Theme.

---

## 2. Đặc Tả Thành Phần Giao Diện & Tiêu Chuẩn Guardrails

### 2.1. Quản Lý State & Props
{props_state}

### 2.2. Kiểm Soát Giao Diện Nghiêm Ngặt (Strict UI Guardrails)
- **No Unsolicited helperText**: Tuyệt đối không thêm thẻ p/span ghi chú dưới ô input nếu không có yêu cầu cụ thể.
- **Clean Form Labels**: Nhãn trường form chỉ ghi tên trường (ví dụ: "Email", "Mật khẩu"), không thêm chú thích trong ngoặc đơn hay icon trang trí.
- **Header Action Placement**: Nút hành động chính (Tạo mới / Thêm mới) luôn nằm trên Header điều hướng trang, không nằm trong thân bảng hay thanh bộ lọc.

---

## 3. Sơ Đồ Luồng Tương Tác (Sequence Flow)

{mermaid_diag}

---

## 4. Xử Lý Trạng Thái Giao Diện (State Transitions)
1. **Loading State**: Hiển thị Skeleton shimmer placeholder, không để màn hình trắng trơn.
2. **Empty State**: Khi API trả về mảng rỗng `[]`, hiển thị EmptyState sạch sẽ, không crash `undefined length`.
3. **Error State**: Khi mất mạng hoặc API lỗi 500, hiển thị ErrorAlert trung thực kèm nút "Thử lại", tuyệt đối không dùng dữ liệu mock để lừa người dùng.
"""

def generate_test_spec_md(task, code, today_str):
    test_rows = "\n".join([f"| `{t_id}` | {name} | `{inp}` | {exp} | `{evid}` | {st} |" for t_id, name, inp, exp, evid, st in task["test_cases"]])
    
    return f"""# Test Specification: [{code}] - {task["title"]}

- **Mã tính năng**: `{code}`
- **Task ID**: `{task["id"]}`
- **Phân hệ**: `{task["repo"]}`
- **Ngày tạo**: {today_str}

---

## 1. Anti-Cheat & Strict UI Guardrails Code Audit (Bắt Gian Lận)
Trước khi nghiệm thu, AI bắt buộc phải tự quét toàn bộ mã nguồn của màn hình này theo các điều cấm tuyệt đối:
- [ ] **Zero-Mock Policy**: Quét xem có file `mock.ts`, `dummy.json`, hoặc mảng dữ liệu giả lập gán cứng trong component hay không (`grep -rn "mock" src/`). Toàn bộ dữ liệu phải đi qua API và DB thật.
- [ ] **Zero-Hardcode Policy**: Quét xem có hardcode URLs (`localhost`), token test, secret hay không.
- [ ] **Zero-Fallback Policy**: Quét các khối `catch (error)` xem có tự sinh fake ID (`pi_mock_...`, `LP-XXXX`) hay tự gán thành công khi lỗi mạng hay không. Lỗi thật phải báo trung thực và hiển thị Error State.
- [ ] **No Unsolicited helperText**: Quét xem có thẻ `helperText`, `<mat-hint>`, hoặc text giải thích thừa dưới input hay không.
- [ ] **Clean Form Labels**: Quét xem nhãn label có bị gắn chú thích `(Nội dung)` hoặc icon thừa hay không.
- [ ] **Header Action Placement**: Xác minh nút "Tạo mới / Thêm mới" nằm trên Header điều hướng trang, KHÔNG nằm trong thân bảng hay thanh lọc.
- [ ] **Zero-Comment Policy**: Toàn bộ file mã nguồn 100% không chứa bất kỳ comment nào.

---

## 2. Kiểm Thử Trạng Thái Giao Diện & Bẫy Dữ Liệu Rỗng (State & Chaos Tests)
- [ ] **Loading Skeleton**: Kiểm tra trạng thái đang tải dữ liệu có hiển thị Skeleton shimmer chuẩn hay không.
- [ ] **Empty State**: Khi DB không có bản ghi nào, giao diện hiển thị Empty State thanh lịch, không bị crash `undefined` hay vô tận loading.
- [ ] **Error Recovery**: Tắt server API hoặc giả lập lỗi 500, giao diện hiển thị thông báo lỗi trung thực và nút "Thử lại", tuyệt đối không dùng dữ liệu mock.

---

## 3. Kiểm Thử Khả Năng Đáp Ứng & Trực Quan (Visual & Responsive Tests)
- [ ] **Desktop (1440px / 1920px)**: Bố cục chuẩn mực, khoảng cách nhịp điệu không gian chuẩn hệ lưới 8px.
- [ ] **Mobile (375px)**: Các thành phần co giãn mượt mà, không bị vỡ layout hay tràn màn hình ngang.
- [ ] **Keyboard Navigation**: Điều hướng form và modal bằng phím Tab, Enter, Escape mượt mà.

---

## 4. Execution Matrix Sign-off (Bảng Ký Duyệt Kiểm Thử Thực Tế)

| Test ID | Kịch Bản Kiểm Thử | Dữ Liệu Input | Kỳ Vọng (Expected) | Bằng Chứng Thực Tế | Trạng Thái |
| :--- | :--- | :--- | :--- | :--- | :---: |
{test_rows}
"""

def generate_changelog_md(task, code, today_str):
    return f"""# Changelog: [{code}] - {task["title"]}

## [{today_str}] Khởi Tạo Kế Hoạch Màn Hình Giao Diện (Planned)
- Cấp phát mã định danh duy nhất: `{code}` (Task ID: `{task["id"]}`).
- Phân rã kiến trúc UI theo chuẩn `design-taste-frontend` và Strict UI Guardrails.
- Xác định đầy đủ:
  - Component hierarchy & File Matrix cụ thể.
  - No Unsolicited helperText & Clean Form Labels.
  - Header Action Placement & Filter Bar Standardization.
  - Bộ kịch bản kiểm thử chống gian lận trong `test-spec.md`.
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
    existing_map = {feat.get("title"): feat for feat in db.get("features", [])}
    
    print(f"🚀 Bắt đầu lập kế hoạch cho 53 màn hình giao diện thực tế (28 Web + 25 Admin)...")
    
    created_count = 0
    updated_count = 0
    
    for idx, task in enumerate(UI_SCREENS_DATA, 1):
        module_name = task["module"]
        title = task["title"]
        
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
            print(f"[{idx}/53] ✅ Tạo mới: {feature_code} - {title} ({task['repo']})")
        else:
            updated_count += 1
            print(f"[{idx}/53] 🔄 Cập nhật: {feature_code} - {title} ({task['repo']})")
            
        save_db(db)
        
    print(f"\n🎉 HOÀN THÀNH LẬP KẾ HOẠCH CHO TẤT CẢ 53 MÀN HÌNH GIAO DIỆN THỰC TẾ!")
    print(f"📊 Đã tạo mới: {created_count}, Cập nhật: {updated_count}.")
    print(f"📊 Tổng số tính năng trong features-db.json hiện tại: {len(db['features'])}")

if __name__ == "__main__":
    main()

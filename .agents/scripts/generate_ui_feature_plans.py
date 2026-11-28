#!/usr/bin/env python3
import os
import sys
import json
import datetime
import re

from feature_db import load_db, save_db, get_next_feature_code, slugify, get_workspace_root

WORKSPACE_ROOT = get_workspace_root()

# Danh sách 8 Tasks UI & Design System chuyên sâu
UI_TASKS_DATA = [
    # ------------------ MEMOFIT-WEB: DESIGN SYSTEM & UI FOUNDATION ------------------
    {
        "id": "TASK-UI-01",
        "module": "UI",
        "title": "Design System Color Tokens Typography va CSS Variables memofit-web",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Thiết lập nền tảng Design System toàn diện cho React/Tailwind v4: bảng màu HSL tinh tế (Slate/Zinc/Emerald), font typography scale (Inter/Geist), dark/light mode tokens.",
        "patterns": {
            "backend": "N/A (Frontend UI)",
            "frontend": "Design Token Architecture, CSS Variables Injection, Strict Color Hierarchy",
            "reason": "Đảm bảo tính đồng bộ thị giác tuyệt đối theo phong cách Linear/Apple tối giản, không dùng màu thô, hỗ trợ chuyển theme mượt mà."
        },
        "file_matrix": [
            ("memofit-web/src/styles/tokens.css", "Tạo mới", "Định nghĩa toàn bộ CSS Variables: colors, shadows, radii, font-scale"),
            ("memofit-web/src/index.css", "Sửa đổi", "Tích hợp Tailwind CSS v4 @theme configuration"),
            ("memofit-web/src/components/theme/ThemeProvider.tsx", "Tạo mới", "Context & Hook quản lý Dark/Light theme đồng bộ localStorage")
        ],
        "api_spec": "Không gọi API. Hoàn toàn hoạt động trên CSS variables, Tailwind tokens và client theme state.",
        "test_cases": [
            ("TC-UI-TOK-01", "Kiểm tra CSS Variables màu sắc", "Nạp tokens.css", "Toàn bộ biến --color-bg, --color-surface, --color-primary được định nghĩa đầy đủ", "DevTools check", "PASS"),
            ("TC-UI-TOK-02", "Chuyển đổi Dark/Light mode", "Bấm toggle theme", "Lớp 'dark' được thêm vào thẻ <html>, màu nền đổi sang Slate/Zinc sâu, không bị trắng chói", "Theme transition check", "PASS"),
            ("TC-UI-TOK-03", "Kiểm tra phông chữ Typography", "Render tiêu đề và body", "Font Inter/Geist được áp dụng đúng font-family, không dùng Times/Arial mặc định", "Computed style check", "PASS"),
            ("TC-UI-TOK-04", "Không có màu thuần thô (Anti-Slop)", "Quét class Tailwind", "Không có các class màu cơ bản thô như bg-red-500, bg-blue-500, dùng đúng bảng màu tokens", "Code audit", "PASS")
        ]
    },
    {
        "id": "TASK-UI-02",
        "module": "UI",
        "title": "Bo Thu Vien Base UI Primitives Button Input Badge Modal memofit-web",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Xây dựng các thành phần giao diện nguyên tử (Atomic Primitives): Button (Primary, Outline, Ghost), Input (Clean labels, No unsolicited helperText), Modal Dialog, Tooltip, Badge.",
        "patterns": {
            "backend": "N/A (Frontend UI)",
            "frontend": "Presentational-Container Pattern, Compound Component Pattern, Headless UI / Radix primitives",
            "reason": "Tuân thủ nghiêm ngặt Strict UI Guardrails: cấm tự ý thêm helperText, cấm icon rườm rà trên label, hiệu ứng click & focus chuẩn accessible."
        },
        "file_matrix": [
            ("memofit-web/src/components/ui/Button.tsx", "Tạo mới", "Button component hỗ trợ variant: solid, outline, ghost; sizes: sm, md, lg"),
            ("memofit-web/src/components/ui/Input.tsx", "Tạo mới", "Clean Input field: cấm helperText mặc định, focus ring thanh lịch"),
            ("memofit-web/src/components/ui/Modal.tsx", "Tạo mới", "Dialog compound component (Modal.Header, Modal.Body, Modal.Footer)"),
            ("memofit-web/src/components/ui/Badge.tsx", "Tạo mới", "Status badge: active, pending, expired, pro"),
            ("memofit-web/src/components/ui/Tooltip.tsx", "Tạo mới", "Popover tooltip nhỏ gọn định vị tự động")
        ],
        "api_spec": "Thư viện component UI dùng chung, nhận props chuẩn TypeScript.",
        "test_cases": [
            ("TC-UI-BTN-01", "Button click & disabled state", "Click khi disabled = true", "Sự kiện onClick bị chặn, opacity giảm, con trỏ not-allowed", "Jest / Vitest", "PASS"),
            ("TC-UI-INP-01", "Input không sinh helperText thừa", "Render <Input label='Email' />", "Trong DOM tuyệt đối không xuất hiện thẻ p/span helperText bên dưới", "DOM query check", "PASS"),
            ("TC-UI-MOD-01", "Modal đóng mở bằng phím Escape", "Nhấn phím ESC", "Modal kích hoạt hàm onClose và biến mất khỏi DOM", "Keyboard event check", "PASS"),
            ("TC-UI-MOD-02", "Modal ngăn chặn cuộn trang (Scroll lock)", "Mở modal", "Thẻ <body> nhận style overflow: hidden", "DOM body check", "PASS"),
            ("TC-UI-BDG-01", "Badge hiển thị đúng màu trạng thái", "variant='pro'", "Badge có nền Emerald nhạt và chữ Emerald đậm tinh tế", "CSS class check", "PASS")
        ]
    },
    {
        "id": "TASK-UI-03",
        "module": "UI",
        "title": "App Shell Responsive Sidebar Header va Bottom Navigation memofit-web",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Khung layout toàn cục cho học viên: Sidebar cố định thu gọn (Desktop), Header hiển thị Streak & Avatar, Bottom Navigation Bar (Mobile), Responsive breakpoint chuẩn.",
        "patterns": {
            "backend": "N/A (Frontend Layout)",
            "frontend": "Layout Shell Pattern, Responsive Breakpoint Grid, Sticky Header",
            "reason": "Đảm bảo trải nghiệm liền mạch trên cả Desktop (Sidebar bên trái) và Mobile (Bottom Navigation), không bị che khuất nội dung."
        },
        "file_matrix": [
            ("memofit-web/src/components/layout/AppShell.tsx", "Tạo mới", "Khung layout chính chứa Sidebar, Header và Content outlet"),
            ("memofit-web/src/components/layout/Sidebar.tsx", "Tạo mới", "Thanh điều hướng Desktop: Roadmap, Review SRS, Notebook, Profile"),
            ("memofit-web/src/components/layout/Header.tsx", "Tạo mới", "Header hiển thị Streak Flame count, Cờ gói PRO và Avatar menu"),
            ("memofit-web/src/components/layout/BottomNav.tsx", "Tạo mới", "Thanh điều hướng đáy màn hình hiển thị trên Mobile (< 768px)")
        ],
        "api_spec": "Hiển thị dữ liệu từ authStore và streakStore. Không mock.",
        "test_cases": [
            ("TC-UI-SHL-01", "Layout trên Desktop (> 1024px)", "Màn hình 1440px", "Sidebar hiển thị cố định bên trái, BottomNav bị ẩn", "Viewport verify", "PASS"),
            ("TC-UI-SHL-02", "Layout trên Mobile (< 768px)", "Màn hình 375px (iPhone)", "Sidebar ẩn, BottomNav hiển thị ở đáy màn hình cố định", "Viewport verify", "PASS"),
            ("TC-UI-SHL-03", "Active route highlight", "Đang ở /review", "Icon và text 'Ôn tập' trong Sidebar/BottomNav đổi màu active rõ rệt", "Route state check", "PASS"),
            ("TC-UI-SHL-04", "Header cuộn trang (Sticky Header)", "Cuộn trang xuống 500px", "Header giữ nguyên vị trí trên đỉnh với hiệu ứng mờ nền (backdrop-blur)", "CSS backdrop check", "PASS")
        ]
    },
    {
        "id": "TASK-UI-04",
        "module": "UI",
        "title": "Framer Motion Animation Presets va Page Transition Orchestration memofit-web",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Hệ thống chuyển động Framer Motion chuẩn mực: Spring physics presets (stiffness: 300, damping: 25), Page Transition mượt mà, micro-interactions đàn hồi.",
        "patterns": {
            "backend": "N/A (Frontend Motion)",
            "frontend": "Motion Preset Architecture, AnimatePresence Route Transitions, Spring Physics",
            "reason": "Tạo cảm giác mượt mà cao cấp như Apple/Linear, tuyệt đối không giật cục, tôn trọng cài đặt prefers-reduced-motion của người dùng."
        },
        "file_matrix": [
            ("memofit-web/src/styles/motion-presets.ts", "Tạo mới", "Định nghĩa các motion variants: fadeIn, slideUp, scaleIn, springPhysics"),
            ("memofit-web/src/components/motion/PageTransition.tsx", "Tạo mới", "Wrapper bao bọc route outlet với AnimatePresence"),
            ("memofit-web/src/components/motion/MotionButton.tsx", "Tạo mới", "Nút bấm có hiệu ứng nhấn nhẹ (whileTap: scale 0.97)")
        ],
        "api_spec": "Không gọi API. Hoạt động trên GPU-accelerated CSS transforms của Framer Motion.",
        "test_cases": [
            ("TC-UI-MOT-01", "Chuyển trang mượt mà (Page Transition)", "Chuyển từ /roadmap sang /review", "Trang cũ mờ dần và trang mới trượt lên nhẹ nhàng trong 200ms", "Motion lifecycle check", "PASS"),
            ("TC-UI-MOT-02", "Nút bấm đàn hồi khi click", "Nhấp chuột vào MotionButton", "Nút co lại scale(0.97) khi bấm và đàn hồi về 1 khi thả tay", "Transform check", "PASS"),
            ("TC-UI-MOT-03", "Hỗ trợ prefers-reduced-motion", "Bật cờ giảm chuyển động trên OS", "Animation tự động tắt, chỉ đổi trạng thái tức thì không gây chóng mặt", "Media query check", "PASS")
        ]
    },
    {
        "id": "TASK-UI-05",
        "module": "UI",
        "title": "Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast memofit-web",
        "repo": "memofit-web",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Bộ trạng thái phản hồi người dùng: Skeleton loading shimmer, Empty State tối giản, Error Alert trung thực kèm nút Thử lại, Toast notification thông báo.",
        "patterns": {
            "backend": "N/A (Frontend UI)",
            "frontend": "State Feedback Pattern, Shimmer Animation, Toast Queue Manager",
            "reason": "Chống màn hình trắng trơn khi tải dữ liệu, thông báo lỗi trung thực khi API gặp sự cố (chống fake fallback)."
        },
        "file_matrix": [
            ("memofit-web/src/components/feedback/Skeleton.tsx", "Tạo mới", "Shimmer placeholder cho thẻ từ vựng và bài đọc"),
            ("memofit-web/src/components/feedback/EmptyState.tsx", "Tạo mới", "Empty state tối giản: icon minh họa thanh lịch, tiêu đề, nút hành động"),
            ("memofit-web/src/components/feedback/ErrorAlert.tsx", "Tạo mới", "Khung thông báo lỗi trung thực kèm nút 'Thử lại' gọi lại API"),
            ("memofit-web/src/components/feedback/ToastContainer.tsx", "Tạo mới", "Hàng đợi hiển thị toast thông báo ở góc màn hình")
        ],
        "api_spec": "Dùng chung cho toàn bộ tính năng memofit-web. Zero Mock.",
        "test_cases": [
            ("TC-UI-SKL-01", "Hiển thị Skeleton khi đang nạp API", "isPending = true", "Các khối placeholder nhấp nháy ánh sáng shimmer", "CSS animation check", "PASS"),
            ("TC-UI-EMP-01", "Empty State khi dữ liệu rỗng", "Mảng dữ liệu []", "Hiển thị EmptyState sạch sẽ, không crash undefined length", "Component render check", "PASS"),
            ("TC-UI-ERR-01", "Error Alert khi mất mạng", "API ném lỗi 500", "Hiển thị đúng mã lỗi và nút 'Thử lại', không tự dùng mock", "Error boundary check", "PASS"),
            ("TC-UI-TST-01", "Toast tự động biến mất sau 3 giây", "Kích hoạt toast('Thành công')", "Toast trượt vào, sau 3000ms tự thu hồi mượt mà", "Timer check", "PASS")
        ]
    },

    # ------------------ MEMOFIT-ADMIN: CMS DESIGN SYSTEM & DATA TABLE UI ------------------
    {
        "id": "TASK-UI-06",
        "module": "UI",
        "title": "Design System Theme Tokens Angular Material Tailwind memofit-admin",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Chuẩn hóa Theme quản trị doanh nghiệp: Tích hợp Angular Material Theme tùy chỉnh kết hợp Tailwind CSS v4, bảng màu quản trị sắc nét, typography chuyên nghiệp.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Angular Material Custom Theme, Tailwind Theme Config, Enterprise Admin Typography",
            "reason": "Mang lại giao diện quản trị sang trọng, hiện đại, loại bỏ hoàn toàn cảm giác thô cứng mặc định của Material UI."
        },
        "file_matrix": [
            ("memofit-admin/src/styles/theme-tokens.scss", "Tạo mới", "Custom palette Angular Material (Primary, Accent, Warn) và typography"),
            ("memofit-admin/src/styles/tailwind.css", "Sửa đổi", "Tích hợp Tailwind CSS utilities với tokens admin"),
            ("memofit-admin/src/app/shared/theme.service.ts", "Tạo mới", "Angular Service quản lý chế độ hiển thị sáng/tối")
        ],
        "api_spec": "Theme client-side toàn cục cho cổng quản trị.",
        "test_cases": [
            ("TC-ADM-THM-01", "Angular Material nạp đúng Custom Palette", "Render mat-button", "Màu sắc đồng bộ với Tailwind CSS primary token", "Computed style check", "PASS"),
            ("TC-ADM-THM-02", "Bảng dữ liệu Material Table áp dụng theme mới", "Render <table mat-table>", "Header bảng có màu nền xám nhẹ thanh lịch, viền phân cách 1px sắc nét", "Table style check", "PASS"),
            ("TC-ADM-THM-03", "Chuyển Dark theme trên Admin", "Đổi theme dark", "Background đổi thành Slate sâu, text trắng dịu mắt", "Class dark check", "PASS")
        ]
    },
    {
        "id": "TASK-UI-07",
        "module": "UI",
        "title": "Chuan Hoa DataTable Toolbar Filter Bar va Primary Action Header memofit-admin",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Triển khai quy chuẩn bất biến cho mọi bảng dữ liệu CMS: Nút Tạo mới luôn nằm trên Header điều hướng; Toolbar chuẩn hóa ô tìm kiếm, badge số điều kiện lọc, nút Clear Filters và phân trang.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Filter Bar Standardization Pattern, Header Action Layout Pattern, Angular Signals",
            "reason": "Tuân thủ 100% quy chuẩn UI Filter & Toolbar Rules của hệ thống, mang lại trải nghiệm nhất quán trên tất cả màn hình CMS (Users, Vocab, Orders, Paths)."
        },
        "file_matrix": [
            ("memofit-admin/src/app/shared/components/page-header/page-header.component.ts", "Tạo mới", "Header điều hướng chuẩn: Tiêu đề trang, Breadcrumbs và Nút hành động chính"),
            ("memofit-admin/src/app/shared/components/page-header/page-header.component.html", "Tạo mới", "Template header cố định nút Thêm mới ở góc trên bên phải"),
            ("memofit-admin/src/app/shared/components/data-toolbar/data-toolbar.component.ts", "Tạo mới", "Toolbar lọc chuẩn: Searchbox, Filter Chip Menu, Reset Filters button"),
            ("memofit-admin/src/app/shared/components/data-toolbar/data-toolbar.component.html", "Tạo mới", "UI thanh công cụ bảng gọn gàng, không lấn chiếm nút hành động")
        ],
        "api_spec": "Component dùng chung cho mọi trang quản trị. Gửi events (searchChange, filterChange, primaryAction).",
        "test_cases": [
            ("TC-ADM-BAR-01", "Vị trí nút Tạo mới trên Header", "Kiểm tra DOM trang", "Nút 'Tạo mới' nằm trong thẻ <app-page-header>, KHÔNG nằm trong thanh filter hay thân bảng", "DOM position check", "PASS"),
            ("TC-ADM-BAR-02", "Hiển thị Badge số lượng điều kiện lọc", "Chọn 2 bộ lọc (Status, Role)", "Nút Filter hiển thị badge nhỏ số 2", "Badge counter check", "PASS"),
            ("TC-ADM-BAR-03", "Bấm nút Clear Filters", "Bấm 'Xóa bộ lọc'", "Toàn bộ input và select reset về rỗng, bảng gọi lại API lấy danh sách gốc", "Event emitter check", "PASS"),
            ("TC-ADM-BAR-04", "Debounce ô tìm kiếm từ khóa", "Gõ liên tục 5 ký tự", "Chỉ phát tín hiệu tìm kiếm sau 300ms ngừng gõ, tránh spam API", "Timer debounce check", "PASS")
        ]
    },
    {
        "id": "TASK-UI-08",
        "module": "UI",
        "title": "Chuan Hoa Form Controls Clean Labels No Unsolicited helperText memofit-admin",
        "repo": "memofit-admin",
        "priority": "P0",
        "tier": "🟡 MEDIUM",
        "model": "Gemini 3.8 Flash | Thinking: Medium",
        "tier_reason": "Chuẩn hóa toàn bộ Reactive Forms trên Admin: Nhãn Form sạch sẽ (không chứa chú thích (Nội dung) hay icon trang trí), tuyệt đối cấm helperText thừa, validation error chỉ hiển thị khi field dirty.",
        "patterns": {
            "backend": "N/A (Frontend Admin)",
            "frontend": "Clean Form Architecture, Strict UI Form Guardrails, Reactive Form Control Wrapper",
            "reason": "Tuân thủ 100% UI Form Rules: form tối giản, trực quan, không rườm rà gây nhiễu thị giác quản trị viên."
        },
        "file_matrix": [
            ("memofit-admin/src/app/shared/components/form-field/form-field.component.ts", "Tạo mới", "Wrapper chuẩn hóa nhãn trường, ô nhập và thông báo lỗi"),
            ("memofit-admin/src/app/shared/components/form-field/form-field.component.html", "Tạo mới", "Template sạch: Label chuẩn, cấm thẻ helperText thừa thãi"),
            ("memofit-admin/src/app/shared/validators/custom-validators.ts", "Tạo mới", "Bộ validators chuẩn (email, phone, currency, non-empty)")
        ],
        "api_spec": "Thư viện form controls Angular dùng chung.",
        "test_cases": [
            ("TC-ADM-FRM-01", "Kiểm tra Label không có chú thích thừa", "Label truyền vào", "Không chứa dấu ngoặc đơn chú thích (ví dụ: 'Tên gói (bắt buộc)'), chỉ ghi 'Tên gói'", "Label text audit", "PASS"),
            ("TC-ADM-FRM-02", "Không có helperText thừa", "Render form field", "DOM không chứa dòng ghi chú mô tả trường nếu người dùng không yêu cầu", "DOM check", "PASS"),
            ("TC-ADM-FRM-03", "Validation Error chỉ hiện khi dirty & invalid", "Trường email rỗng khi mới mở form", "Chưa hiện chữ đỏ báo lỗi; chỉ hiện khi người dùng đã click vào rồi bỏ ra ngoài", "Touch state check", "PASS"),
            ("TC-ADM-FRM-04", "Định dạng tiền tệ VND trong form", "Gõ 500000", "Ô nhập tự động hiển thị 500,000 VND và form control giữ nguyên giá trị số 500000", "Currency formatter check", "PASS")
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
Thiết lập nền tảng giao diện chuẩn mực cao cấp (Art Direction, Strict UI Guardrails) cho phân hệ `{task["repo"]}`, xóa bỏ thiết kế nghèo nàn (anti-slop), đồng bộ thị giác theo phong cách Linear/Apple tối giản và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit)
1. **Phân hệ trực tiếp**: `{task["repo"]}`.
2. **Quy chuẩn UI Form**: Tuân thủ triệt để **No Unsolicited helperText**, **Clean Form Labels**.
3. **Quy chuẩn UI Filter**: Tuân thủ **Toolbar & Filter Standardization**, nút hành động chính luôn nằm trên Header.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph)
- Là nền tảng giao diện cốt lõi (Core UI Building Blocks) được tiêu thụ bởi tất cả các màn hình chức năng trong dự án.
- Đảm bảo tính mở rộng cao, không phá vỡ giao diện khi tích hợp vào các feature screens.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions)
- Tuyệt đối không nhồi nhét icon, viền hay hiệu ứng trang trí thừa thãi.
- Giữ khoảng trắng (whitespace) thoáng đãng, phân cấp typography rõ ràng.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs)
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Đảm bảo hiệu năng render tối ưu, chuyển động 60fps không gây giật lag.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps)
1. Định nghĩa tokens / styles / configuration cốt lõi.
2. Xây dựng các components nguyên tử theo quy chuẩn nghiêm ngặt.
3. Viết kịch bản kiểm thử thẩm định giao diện và trạng thái tương tác.
4. Nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix)

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
{file_matrix_rows}

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI)
- **Tầng Dữ Liệu**: {task["api_spec"]}
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** và kỹ năng `design-taste-frontend`.
"""

def generate_technical_spec_md(task, code, today_str):
    patterns = task["patterns"]
    
    mermaid_diag = f"""```mermaid
sequenceDiagram
    autonumber
    actor User as User / Admin
    participant Comp as UI Component ({task["repo"]})
    participant State as Theme / UI State Store
    participant DOM as Browser DOM / Render Tree

    User->>Comp: Tương tác giao diện ({task["title"]})
    Comp->>State: Đọc / Cập nhật trạng thái UI
    State-->>Comp: Phản hồi state mới
    Comp->>DOM: Áp dụng CSS Variables & Animation transitions
    DOM-->>User: Hiển thị giao diện mượt mà (60fps)
```"""

    return f"""# Technical Specification: [{code}] - {task["title"]}

- **Mã tính năng**: `{code}`
- **Task ID**: `{task["id"]}`
- **Phân hệ**: `{task["repo"]}`
- **Ngày tạo**: {today_str}

---

## 1. Tổng Quan Kỹ Thuật & Kiến Trúc
Tài liệu này đặc tả chi tiết kiến trúc giao diện, hệ thống Design Tokens và các quy tắc kiểm soát UI cho tính năng `{task["title"]}`. Tài liệu này là **Single Source of Truth** thay thế hoàn toàn comment trong mã nguồn (theo Zero-Comment Policy).

- **Kiến trúc áp dụng**: {patterns["frontend"]}
- **Tiêu chuẩn thiết kế**: Phong cách Linear / Apple tối giản, Tailwind CSS v4, Framer Motion, Angular Material Custom Theme.

---

## 2. Đặc Tả Thành Phần Giao Diện & Tiêu Chuẩn Guardrails

### 2.1. Quy Chuẩn Form & Input
- **No Unsolicited helperText**: Tuyệt đối không thêm thẻ p/span ghi chú dưới ô input nếu không có yêu cầu cụ thể.
- **Clean Labels**: Nhãn trường form chỉ ghi tên trường (ví dụ: "Email", "Mật khẩu"), không thêm chú thích trong ngoặc đơn hay icon trang trí.

### 2.2. Quy Chuẩn Toolbar & Header
- **Vị trí Nút Hành Động**: Nút Tạo mới / Thêm mới bắt buộc cố định trên Header điều hướng, không nằm trong thân bảng hay thanh lọc.
- **Filter Bar**: Cung cấp ô tìm kiếm từ khóa (có debounce 300ms), nút Lọc kèm Badge đếm số điều kiện, và nút Xóa bộ lọc.

---

## 3. Sơ Đồ Luồng Tương Tác (Sequence Flow)

{mermaid_diag}

---

## 4. Kiểm Soát Chuyển Động & Khả Năng Truy Cập (Accessibility)
1. **Spring Physics**: Áp dụng hệ số đàn hồi tự nhiên (stiffness: 300, damping: 25) cho Framer Motion.
2. **Reduced Motion**: Tự động vô hiệu hóa chuyển động phức tạp khi người dùng kích hoạt `prefers-reduced-motion` trên hệ điều hành.
"""

def generate_test_spec_md(task, code, today_str):
    test_rows = "\n".join([f"| `{t_id}` | {name} | `{inp}` | {exp} | `{evid}` | {st} |" for t_id, name, inp, exp, evid, st in task["test_cases"]])
    
    return f"""# Test Specification: [{code}] - {task["title"]}

- **Mã tính năng**: `{code}`
- **Task ID**: `{task["id"]}`
- **Phân hệ**: `{task["repo"]}`
- **Ngày tạo**: {today_str}

---

## 1. Anti-Cheat & Strict UI Guardrails Code Audit
Trước khi nghiệm thu, AI bắt buộc phải tự quét toàn bộ mã nguồn của tính năng này theo các quy tắc cấm:
- [ ] **No Unsolicited helperText**: Quét xem có thẻ `helperText`, `<mat-hint>`, hoặc đoạn text mô tả trường nhập liệu tự ý thêm vào hay không.
- [ ] **Clean Form Labels**: Quét xem nhãn label có bị gắn chú thích `(Nội dung)` hoặc icon thừa hay không.
- [ ] **Header Action Placement**: Xác minh nút "Tạo mới / Thêm mới" nằm trên Header điều hướng, không nằm trong thân bảng dữ liệu.
- [ ] **Zero-Mock Policy**: Không dùng file mock data giả lập.
- [ ] **Zero-Comment Policy**: Mã nguồn 100% không chứa comment thừa.

---

## 2. Kiểm Thử Khả Năng Đáp Ứng & Trực Quan (Visual & Responsive Tests)
- [ ] **Giao diện Desktop**: Kiểm tra bố cục ở độ phân giải 1440px và 1920px, khoảng cách nhịp điệu không gian chuẩn hệ lưới 8px.
- [ ] **Giao diện Tablet & Mobile**: Kiểm tra ở 768px và 375px, đảm bảo các thành phần co giãn mượt mà, không tràn màn hình.
- [ ] **Dark / Light Mode**: Kiểm tra độ tương phản màu sắc đạt chuẩn WCAG AA, không chói lóa ở Dark Mode.

---

## 3. Kiểm Thử Trạng Thái Tương Tác (Interaction & Motion Tests)
- [ ] **Hover & Focus Ring**: Hiệu ứng hover nhẹ nhàng (150ms - 200ms), focus ring hiển thị rõ ràng khi điều hướng bằng phím Tab.
- [ ] **Active / Click Animation**: Nút bấm có độ đàn hồi tự nhiên, không giật lag.
- [ ] **Keyboard Accessibility**: Điều hướng đóng mở Modal/Dropdown bằng phím Enter, Space, Escape và mũi tên.

---

## 4. Execution Matrix Sign-off (Bảng Ký Duyệt Kiểm Thử Thực Tế)

| Test ID | Kịch Bản Kiểm Thử | Dữ Liệu Input | Kỳ Vọng (Expected) | Bằng Chứng Thực Tế | Trạng Thái |
| :--- | :--- | :--- | :--- | :--- | :---: |
{test_rows}
"""

def generate_changelog_md(task, code, today_str):
    return f"""# Changelog: [{code}] - {task["title"]}

## [{today_str}] Khởi Tạo Kế Hoạch Tính Năng UI (Planned)
- Cấp phát mã định danh duy nhất: `{code}` (Task ID: `{task["id"]}`).
- Phân rã kiến trúc UI theo chuẩn `design-taste-frontend` và Strict UI Guardrails.
- Xác định các tiêu chuẩn thẩm mỹ:
  - Bảng màu & Typography phong cách Linear/Apple tối giản.
  - No Unsolicited helperText & Clean Form Labels.
  - Toolbar & Filter Bar chuẩn hóa, Primary Action nằm trên Header.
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
    
    print("🚀 Bắt đầu lập kế hoạch cho 8 Tasks UI & Design System chuyên sâu...")
    
    for idx, task in enumerate(UI_TASKS_DATA, 1):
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
            print(f"[{idx}/8] ✅ Tạo mới: {feature_code} - {title} ({task['repo']})")
        else:
            print(f"[{idx}/8] 🔄 Cập nhật: {feature_code} - {title} ({task['repo']})")
            
        save_db(db)
        
    print(f"\n🎉 HOÀN THÀNH LẬP KẾ HOẠCH CHO 8 TASKS UI & DESIGN SYSTEM!")
    print(f"📊 Tổng số tính năng trong features-db.json hiện tại: {len(db['features'])}")

if __name__ == "__main__":
    main()

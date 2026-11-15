import json
import os

def generate_wbs_documentation():
    doc = """# KẾ HOẠCH PHÂN RÃ CÔNG VIỆC (WBS) & LỘ TRÌNH ĐIỀU HÀNH DỰ ÁN MEMOFIT CHUẨN QUẢN TRỊ

> **Chuẩn phương pháp luận**: Work Breakdown Structure (WBS), Dependency Sequential Ordering (Tiền đề -> Hệ quả), Critical Path Method (CPM).  
> **Quy mô tích hợp**: **111 Nhiệm vụ chuẩn hóa** bao gồm:  
> - **10 Nhiệm vụ Nền tảng (Sprint 0)**: Monorepo Setup, PostgreSQL 28 Tables Schema, 8 Bộ Design System Primitives.  
> - **48 Nhiệm vụ Backend & Logic Engines**: Express 5, Prisma ORM, SM-2, Gemini AI, PayOS Gateway, Crons, Aggregation Engines.  
> - **53 Nhiệm vụ Màn hình UI Thực tế**: 28 màn hình Học viên (`memofit-web`) và 25 màn hình Quản trị CMS (`memofit-admin`).  
> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, Bộ 4 tài liệu (`plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`).

---

## 🧭 SƠ ĐỒ ĐẠI HỆ QUAN HỆ & LUỒNG THỰC THI TUẦN TỰ (CRITICAL DEPENDENCY FLOW)

```mermaid
flowchart TD
    classDef foundation fill:#1e293b,stroke:#475569,stroke-width:2px,color:#f8fafc;
    classDef backend fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#93c5fd;
    classDef web fill:#022c22,stroke:#10b981,stroke-width:2px,color:#a7f3d0;
    classDef admin fill:#450a0a,stroke:#ef4444,stroke-width:2px,color:#fca5a5;

    subgraph S0["Sprint 0: Nền Tảng Kỹ Thuật & Design System"]
        SYS["FEAT-SYSTEM-001<br/>Monorepo Setup"]:::foundation --> DB["FEAT-CORE-001<br/>PostgreSQL 28 Tables"]:::foundation
        DB --> DS_WEB["FEAT-UI-001..005<br/>Design System Web"]:::foundation
        DB --> DS_ADM["FEAT-UI-006..008<br/>Design System Admin"]:::foundation
    end

    subgraph S1["Sprint 1: Định Danh, Bảo Mật & Cấu Hình Toàn Cục"]
        DB --> AUTH_API["FEAT-AUTH-002 / 003<br/>OTP & JWT Stateless"]:::backend
        AUTH_API --> RBAC_API["FEAT-RBAC-001<br/>Dynamic RBAC Guard"]:::backend
        AUTH_API --> CFG_API["FEAT-CONFIG-001<br/>System Config API"]:::backend
        
        AUTH_API --> UI_LAND["FEAT-UIWEB-001<br/>Landing Hero"]:::web
        UI_LAND --> UI_REG["FEAT-UIWEB-002<br/>Register View"]:::web
        UI_REG --> UI_OTP["FEAT-UIWEB-003<br/>OTP Modal"]:::web
        UI_OTP --> UI_LOGIN["FEAT-UIWEB-004<br/>Login View"]:::web
        UI_LOGIN --> UI_RESET["FEAT-UIWEB-005<br/>Reset Pass"]:::web
        UI_LOGIN --> UI_ONB["FEAT-UIWEB-006<br/>Onboarding Survey"]:::web

        RBAC_API --> ADM_LOGIN["FEAT-UIADM-001<br/>Admin Login"]:::admin
        ADM_LOGIN --> ADM_RBAC["FEAT-UIADM-024<br/>RBAC Matrix"]:::admin
        CFG_API --> ADM_CFG["FEAT-UIADM-025<br/>Global Config UI"]:::admin
    end

    subgraph S2["Sprint 2: Khung Lộ Trình CEFR & Kho Tri Thức Từ Vựng"]
        DB --> CUR_API["FEAT-CURRICULUM-001<br/>CEFR & Unit API"]:::backend
        DB --> VOC_API["FEAT-VOCABULARY-001<br/>Vocab & Topic API"]:::backend
        
        CUR_API --> ADM_PATH["FEAT-UIADM-002<br/>CEFR Paths Table"]:::admin
        ADM_PATH --> ADM_LVL["FEAT-UIADM-003<br/>Level Editor"]:::admin
        ADM_LVL --> ADM_UNT["FEAT-UIADM-004<br/>Units Sequence"]:::admin
        ADM_UNT --> ADM_PAS["FEAT-UIADM-005<br/>Passage Editor"]:::admin

        VOC_API --> ADM_TOPIC["FEAT-UIADM-006<br/>Topics Table"]:::admin
        ADM_TOPIC --> ADM_TOPIC_ED["FEAT-UIADM-007<br/>Topic Modal"]:::admin
        ADM_TOPIC --> ADM_VOC["FEAT-UIADM-008<br/>Dictionary Table"]:::admin
        ADM_VOC --> ADM_VOC_ED["FEAT-UIADM-009<br/>Word Form"]:::admin
        ADM_VOC --> ADM_IMP["FEAT-UIADM-010<br/>Batch Import Excel"]:::admin

        CUR_API --> WEB_MAP["FEAT-UIWEB-007<br/>Saga Map Roadmap"]:::web
    end

    subgraph S3["Sprint 3: AI Studio Soạn Thảo & Kiểm Duyệt Câu Hỏi"]
        VOC_API --> AI_GEN_API["FEAT-AI-001<br/>Gemini Content Gen"]:::backend
        AI_GEN_API --> ADM_AI_PAS["FEAT-UIADM-011<br/>AI Reading Studio"]:::admin
        AI_GEN_API --> ADM_AI_QUE["FEAT-UIADM-012<br/>AI Question Gen"]:::admin
        ADM_AI_QUE --> ADM_AI_PRM["FEAT-UIADM-013<br/>Prompt Settings"]:::admin
        ADM_AI_QUE --> ADM_AI_BNK["FEAT-UIADM-014<br/>Question Moderation"]:::admin
    end

    subgraph S4["Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI"]
        CUR_API & VOC_API & ADM_AI_BNK --> LRN_API["FEAT-LEARNING-001<br/>Unit Session Engine"]:::backend
        LRN_API --> WEB_SHL["FEAT-UIWEB-008<br/>Unit Shell Layout"]:::web
        WEB_SHL --> WEB_STP1["FEAT-UIWEB-009<br/>Step 1: 3D Flashcard"]:::web
        WEB_STP1 --> WEB_STP2["FEAT-UIWEB-010<br/>Step 2: Interactive Reading"]:::web
        WEB_STP2 --> WEB_STP3A["FEAT-UIWEB-011<br/>Step 3a: Word Scramble"]:::web
        WEB_STP3A --> WEB_STP3B["FEAT-UIWEB-012<br/>Step 3b: Translation"]:::web
        
        DB --> AI_ERR_API["FEAT-AI-004<br/>Grammar Error API"]:::backend
        WEB_STP3B -.->|"Làm sai"| WEB_AI_DRW["FEAT-UIWEB-013<br/>AI Tutor Drawer"]:::web
        AI_ERR_API --> WEB_AI_DRW
        WEB_STP3B --> WEB_VIC["FEAT-UIWEB-014<br/>Victory Screen"]:::web
    end

    subgraph S5["Sprint 5: Cỗ Máy Trí Nhớ SM-2 & Sổ Tay Từ Vựng"]
        LRN_API --> SRS_API["FEAT-SRS-001<br/>SM-2 Spaced Rep Engine"]:::backend
        SRS_API --> WEB_SRS_Q["FEAT-UIWEB-015<br/>SRS Due Queue"]:::web
        WEB_SRS_Q --> WEB_SRS_BAR["FEAT-UIWEB-016<br/>Rating Action Bar"]:::web
        VOC_API --> WEB_NOTE["FEAT-UIWEB-017<br/>Personal Notebook"]:::web
        WEB_NOTE --> WEB_WORD_MDL["FEAT-UIWEB-018<br/>Word Detail Modal"]:::web
    end

    subgraph S6["Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng Tương Tác"]
        DB --> EXAM_API["FEAT-EXAM-001<br/>Exam & Score Engine"]:::backend
        EXAM_API --> ADM_EXAM["FEAT-UIADM-017<br/>Exam Bank CMS"]:::admin
        ADM_EXAM --> ADM_EXAM_ED["FEAT-UIADM-018<br/>Exam Paper Editor"]:::admin
        EXAM_API --> WEB_EXAM["FEAT-UIWEB-021<br/>Placement Exam"]:::web
        WEB_EXAM --> WEB_EXAM_RES["FEAT-UIWEB-022<br/>Score & Level Result"]:::web

        DB --> MED_API["FEAT-MEDIA-001<br/>Video & Subtitle API"]:::backend
        MED_API --> ADM_VID["FEAT-UIADM-015<br/>Video CMS Table"]:::admin
        ADM_VID --> ADM_VID_ED["FEAT-UIADM-016<br/>Subtitle Sync Editor"]:::admin
        MED_API --> WEB_VID["FEAT-UIWEB-019<br/>Interactive Video"]:::web
        WEB_VID --> WEB_SUB["FEAT-UIWEB-020<br/>Subtitle Transcript"]:::web
    end

    subgraph S7["Sprint 7: Phân Tích Thói Quen & Cá Nhân Hóa Học Tập"]
        LRN_API --> STAT_API["FEAT-ANALYTICS-001<br/>Streak Analytics Engine"]:::backend
        STAT_API --> WEB_STRK["FEAT-UIWEB-024<br/>Streak 365 Heatmap"]:::web
        DB --> WEB_PROF["FEAT-UIWEB-023<br/>User Profile View"]:::web
        WEB_PROF --> WEB_GOAL["FEAT-UIWEB-025<br/>Study Goals Modal"]:::web
    end

    subgraph S8["Sprint 8: Thương Mại Hóa, VietQR PayOS & Quản Trị Thuê Bao"]
        DB --> BIL_API["FEAT-BILLING-001<br/>PRO Plans & Subs API"]:::backend
        BIL_API --> ADM_PLN["FEAT-UIADM-021<br/>Plans Management"]:::admin
        BIL_API --> WEB_PRC["FEAT-UIWEB-026<br/>PRO Pricing Table"]:::web
        
        BIL_API --> PAY_API["FEAT-PAYMENT-001<br/>VietQR PayOS Init"]:::backend
        WEB_PRC --> WEB_PAY["FEAT-UIWEB-027<br/>VietQR Checkout Modal"]:::web
        PAY_API --> WEB_PAY
        
        PAY_API --> WH_API["FEAT-PAYMENT-002<br/>PayOS Webhook HMAC"]:::backend
        WH_API --> ADM_PAY_REC["FEAT-UIADM-023<br/>Reconciliation Table"]:::admin
        WH_API --> WEB_HIST["FEAT-UIWEB-028<br/>Order History View"]:::web
        
        BIL_API --> ADM_SUB["FEAT-UIADM-022<br/>Active Subscriptions"]:::admin
        BIL_API --> CRON_SUB["FEAT-BILLING-003<br/>Auto-Downgrade Cron"]:::backend
    end

    subgraph S9["Sprint 9: CRM Vận Hành & Dashboard Ra Quyết Định"]
        AUTH_API & LRN_API & BIL_API --> CRM_API["FEAT-CRM-001<br/>Learner CRM Engine"]:::backend
        CRM_API --> ADM_CRM["FEAT-UIADM-019<br/>Learners CRM Table"]:::admin
        ADM_CRM --> ADM_CRM_360["FEAT-UIADM-020<br/>360 Degree Profile"]:::admin

        STAT_API & WH_API --> EXEC_API["FEAT-ANALYTICS-003<br/>Executive Analytics Engine"]:::backend
        EXEC_API --> ADM_EXEC["FEAT-UIADM-025<br/>Executive Dashboard"]:::admin
    end
```

---

## 📋 MA TRẬN 10 SPRINT THỰC THI TUẦN TỰ (WORK BREAKDOWN STRUCTURE)

### SPRINT 0: NỀN TẢNG KIẾN TRÚC & DESIGN SYSTEM DÙNG CHUNG
> **Mục tiêu**: Xây dựng hạ tầng dữ liệu và thư viện linh kiện nền tảng trước khi bắt đầu bất kỳ nghiệp vụ nào.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **0.1** | `FEAT-SYSTEM-001` | Khởi tạo cấu trúc Monorepo 3 phân hệ | Toàn hệ thống | Không có | `FEAT-CORE-001` | **[CRITICAL]** | [Plan](file://docs/features/system/FEAT-SYSTEM-001-tai-cau-truc-he-sinh-thai-3-project-va-khoi-tao-nen-tang-hoc-tieng-anh/plan.md) |
| **0.2** | `FEAT-CORE-001` | Đồng bộ Prisma Schema 28 bảng PostgreSQL | `memofit-api` | `FEAT-SYSTEM-001` | Toàn bộ API Backend | **[CRITICAL]** | [Plan](file://docs/features/core/FEAT-CORE-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql/plan.md) |
| **0.3** | `FEAT-UI-001` | Design System Tokens & CSS Variables | `memofit-web` | `FEAT-CORE-001` | `FEAT-UI-002`..`005` | **[CRITICAL]** | [Plan](file://docs/features/ui/FEAT-UI-001-design-system-color-tokens-typography-va-css-variables-memofit-web/plan.md) |
| **0.4** | `FEAT-UI-002` | Thư viện Base UI Primitives (Button, Input, Badge) | `memofit-web` | `FEAT-UI-001` | Toàn bộ màn hình Web | **[CRITICAL]** | [Plan](file://docs/features/ui/FEAT-UI-002-bo-thu-vien-base-ui-primitives-button-input-badge-modal-memofit-web/plan.md) |
| **0.5** | `FEAT-UI-003` | App Shell Responsive (Sidebar, Header, BottomNav) | `memofit-web` | `FEAT-UI-002` | Mọi trang trong ứng dụng | Có | [Plan](file://docs/features/ui/FEAT-UI-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web/plan.md) |
| **0.6** | `FEAT-UI-004` | Framer Motion Animation Presets & Page Transition | `memofit-web` | `FEAT-UI-002` | Các màn hình tương tác | Có | [Plan](file://docs/features/ui/FEAT-UI-004-framer-motion-animation-presets-va-page-transition-orchestration-memofit-web/plan.md) |
| **0.7** | `FEAT-UI-005` | Feedback States (Skeleton, EmptyState, Toast) | `memofit-web` | `FEAT-UI-002` | Xử lý trạng thái tải | Có | [Plan](file://docs/features/ui/FEAT-UI-005-feedback-feedback-states-skeleton-loading-emptystate-erroralert-toast-memofit-web/plan.md) |
| **0.8** | `FEAT-UI-006` | Theme Tokens Angular Material & Tailwind | `memofit-admin` | `FEAT-CORE-001` | `FEAT-UI-007`..`008` | **[CRITICAL]** | [Plan](file://docs/features/ui/FEAT-UI-006-design-system-theme-tokens-angular-material-tailwind-memofit-admin/plan.md) |
| **0.9** | `FEAT-UI-007` | Chuẩn hóa DataTable Toolbar & Header Action | `memofit-admin` | `FEAT-UI-006` | Toàn bộ Table CMS | **[CRITICAL]** | [Plan](file://docs/features/ui/FEAT-UI-007-chuan-hoa-datatable-toolbar-filter-bar-va-primary-action-header-memofit-admin/plan.md) |
| **0.10**| `FEAT-UI-008` | Form Controls Chuẩn: No helperText | `memofit-admin` | `FEAT-UI-006` | Toàn bộ Form CMS | **[CRITICAL]** | [Plan](file://docs/features/ui/FEAT-UI-008-chuan-hoa-form-controls-clean-labels-no-unsolicited-helpertext-memofit-admin/plan.md) |

---

### SPRINT 1: XÁC THỰC, BẢO MẬT PHÂN QUYỀN & CẤU HÌNH ĐỘNG
> **Mục tiêu**: Hoàn thiện cổng bảo mật, tài khoản người dùng, phân quyền RBAC nhân sự và chuỗi giao diện Đăng ký -> OTP -> Đăng nhập.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **1.1** | `FEAT-AUTH-002` | Dịch vụ OTP Email & Quản lý Mã Xác Nhận | `memofit-api` | `FEAT-CORE-001` | `FEAT-UIWEB-002`, `003` | **[CRITICAL]** | [Plan](file://docs/features/auth/FEAT-AUTH-002-dich-vu-otp-email-va-quan-ly-ma-xac-nhan-api-auth-02/plan.md) |
| **1.2** | `FEAT-AUTH-003` | Dịch vụ Cấp Phát & Xác Thực JWT Stateless | `memofit-api` | `FEAT-CORE-001` | `FEAT-RBAC-001`, `UIWEB-004` | **[CRITICAL]** | [Plan](file://docs/features/auth/FEAT-AUTH-003-dich-vu-cap-phat-va-xac-thuc-jwt-stateless-api-auth-01/plan.md) |
| **1.3** | `FEAT-RBAC-001` | Dynamic RBAC Guard Middleware | `memofit-api` | `FEAT-AUTH-003` | `FEAT-UIADM-001`, `024` | **[CRITICAL]** | [Plan](file://docs/features/rbac/FEAT-RBAC-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01/plan.md) |
| **1.4** | `FEAT-CONFIG-001` | API Quản lý Cấu hình Động `system_configurations` | `memofit-api` | `FEAT-RBAC-001` | `FEAT-UIADM-025` | Thường | [Plan](file://docs/features/config/FEAT-CONFIG-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations/plan.md) |
| **1.5** | `FEAT-UIWEB-001` | Landing Welcome Hero Page | `memofit-web` | `FEAT-UI-001..005` | `FEAT-UIWEB-002` | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-001-trang-chao-va-gioi-thieu-landing-welcome-hero-page/plan.md) |
| **1.6** | `FEAT-UIWEB-002` | Màn hình Đăng ký Tài khoản (Register View) | `memofit-web` | `FEAT-UIWEB-001`, `AUTH-002` | `FEAT-UIWEB-003` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-002-man-hinh-dang-ky-tai-khoan-register-view/plan.md) |
| **1.7** | `FEAT-UIWEB-003` | Modal Nhập OTP 6 Số Kích Hoạt | `memofit-web` | `FEAT-UIWEB-002`, `AUTH-002` | `FEAT-UIWEB-004` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-003-man-hinh-nhap-otp-6-so-kich-hoat-otp-verification-modal/plan.md) |
| **1.8** | `FEAT-UIWEB-004` | Màn hình Đăng Nhập (Login View) | `memofit-web` | `FEAT-UIWEB-003`, `AUTH-003` | `FEAT-UIWEB-005`, `006`, `007` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-004-man-hinh-dang-nhap-login-view/plan.md) |
| **1.9** | `FEAT-UIWEB-005` | Màn hình Quên & Cấp Lại Mật Khẩu | `memofit-web` | `FEAT-UIWEB-004`, `AUTH-002` | Quay lại Login | Thường | [Plan](file://docs/features/uiweb/FEAT-UIWEB-005-man-hinh-quen-va-cap-lai-mat-khau-forgot-reset-password-view/plan.md) |
| **1.10**| `FEAT-UIWEB-006` | Khảo Sát Nhu Cầu Đầu Vào (Onboarding) | `memofit-web` | `FEAT-UIWEB-004` | `FEAT-UIWEB-007` (Saga Map) | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-006-khao-sat-nhu-cau-dau-vao-onboarding-questionnaire-view/plan.md) |
| **1.11**| `FEAT-UIADM-001` | Trang Đăng Nhập Quản Trị (Admin Login) | `memofit-admin` | `FEAT-UI-006..008`, `RBAC-001` | Toàn bộ Menu Admin | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-001-trang-dang-nhap-quan-tri-admin-login-view/plan.md) |
| **1.12**| `FEAT-UIADM-024` | Quản Trị Vai Trò & Ma Trận Phân Quyền RBAC | `memofit-admin` | `FEAT-UIADM-001`, `RBAC-001` | Phân quyền nhân sự | Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-024-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/plan.md) |
| **1.13**| `FEAT-UIADM-025` | Quản Trị Cấu Hình Tham Số Toàn Cục | `memofit-admin` | `FEAT-UIADM-001`, `CONFIG-001` | Cấu hình vận hành | Thường | [Plan](file://docs/features/uiadm/FEAT-UIADM-025-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view/plan.md) |

---

### SPRINT 2: KHUNG LỘ TRÌNH CEFR & KHO TRI THỨC TỪ VỰNG
> **Mục tiêu**: Xây dựng kho dữ liệu gốc về Level, Unit, Chủ đề, Từ vựng chi tiết và công cụ nhập hàng loạt trước khi bước vào học tập.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **2.1** | `FEAT-CURRICULUM-001`| API CRUD Lộ Trình & Chặng Học CEFR | `memofit-api` | `FEAT-CORE-001`, `RBAC-001` | `FEAT-UIADM-002`, `UIWEB-007` | **[CRITICAL]** | [Plan](file://docs/features/curriculum/FEAT-CURRICULUM-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr/plan.md) |
| **2.2** | `FEAT-VOCABULARY-001` | API CRUD Kho Từ Vựng & Bộ Sưu Tập | `memofit-api` | `FEAT-CORE-001`, `RBAC-001` | `FEAT-UIADM-006`, `008`, `AI-001` | **[CRITICAL]** | [Plan](file://docs/features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/plan.md) |
| **2.3** | `FEAT-VOCABULARY-003` | Batch Import Từ Vựng qua Excel / JSON | `memofit-api` | `FEAT-VOCABULARY-001` | `FEAT-UIADM-010` | Thường | [Plan](file://docs/features/vocabulary/FEAT-VOCABULARY-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02/plan.md) |
| **2.4** | `FEAT-UIADM-002` | Quản Trị Khung Lộ Trình CEFR Table View | `memofit-admin` | `FEAT-UIADM-001`, `CUR-001` | `FEAT-UIADM-003` | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-002-trang-quan-tri-khung-lo-trinh-cefr-paths-management-table-view/plan.md) |
| **2.5** | `FEAT-UIADM-003` | Modal Biên Tập Cấp Độ CEFR Level | `memofit-admin` | `FEAT-UIADM-002` | `FEAT-UIADM-004` | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-003-man-hinh-bien-tap-chi-tiet-cap-do-cefr-level-editor-modal/plan.md) |
| **2.6** | `FEAT-UIADM-004` | Quản Trị Thứ Tự & Cấu Trúc Chặng Học Units | `memofit-admin` | `FEAT-UIADM-003` | `FEAT-UIADM-005` | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-004-trang-quan-tri-chang-hoc-units-va-thu-tu-noi-dung-sequence-view/plan.md) |
| **2.7** | `FEAT-UIADM-005` | Biên Tập Bài Đọc Hiểu & Gán Từ Vựng Unit | `memofit-admin` | `FEAT-UIADM-004`, `VOC-001` | Nội dung cho Unit | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-005-man-hinh-bien-tap-noi-dung-bai-doc-hieu-reading-passage-editor/plan.md) |
| **2.8** | `FEAT-UIADM-006` | Quản Trị Bộ Sưu Tập Chủ Đề Topics Table | `memofit-admin` | `FEAT-UIADM-001`, `VOC-001` | `FEAT-UIADM-007`, `008` | Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-006-trang-quan-tri-bo-suu-tap-chu-de-tu-vung-topics-management-table-view/plan.md) |
| **2.9** | `FEAT-UIADM-007` | Modal Tạo Mới & Sửa Chủ Đề Từ Vựng | `memofit-admin` | `FEAT-UIADM-006` | Phân loại từ | Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-007-man-hinh-tao-moi-va-sua-bo-suu-tap-topic-creation-edit-modal/plan.md) |
| **2.10**| `FEAT-UIADM-008` | Quản Trị Từ Điển Từ Vựng Chi Tiết Table | `memofit-admin` | `FEAT-UIADM-006`, `VOC-001` | `FEAT-UIADM-009`, `010` | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-008-trang-quan-tri-tu-dien-tu-vung-chi-tiet-master-vocabulary-table-view/plan.md) |
| **2.11**| `FEAT-UIADM-009` | Form Biên Tập Từ Vựng (IPA, Audio, Ví Dụ) | `memofit-admin` | `FEAT-UIADM-008` | Dữ liệu thẻ học | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-009-form-bien-tap-tu-vung-chi-tiet-word-editor-form-view/plan.md) |
| **2.12**| `FEAT-UIADM-010` | Wizard Nhập Hàng Loạt Từ Vựng Excel/JSON | `memofit-admin` | `FEAT-UIADM-008`, `VOC-003` | Nạp data nhanh | Thường | [Plan](file://docs/features/uiadm/FEAT-UIADM-010-wizard-nhap-hang-loat-tu-vung-qua-excel-json-batch-import-wizard/plan.md) |
| **2.13**| `FEAT-UIWEB-007` | Bản Đồ Lộ Trình Học Viên (Saga Map) | `memofit-web` | `FEAT-UIWEB-004`, `CUR-001` | `FEAT-UIWEB-008` (Vào bài) | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-007-trang-ban-do-lo-trinh-saga-map-roadmap-view/plan.md) |

---

### SPRINT 3: AI STUDIO SOẠN THẢO NỘI DUNG & KIỂM DUYỆT CÂU HỎI
> **Mục tiêu**: Vận hành AI Gemini tự động sinh bài đọc hiểu B1 và trắc nghiệm câu hỏi, có quy trình duyệt chặt chẽ trước khi phát hành.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **3.1** | `FEAT-AI-001` | Dịch Vụ Gemini AI Sinh Bài Đọc & Câu Hỏi | `memofit-api` | `FEAT-VOCABULARY-001` | `FEAT-UIADM-011`, `012` | **[CRITICAL]** | [Plan](file://docs/features/ai/FEAT-AI-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01/plan.md) |
| **3.2** | `FEAT-UIADM-011` | AI Reading Generator Studio Form | `memofit-admin` | `FEAT-UIADM-008`, `AI-001` | `FEAT-UIADM-005` (Gán bài) | Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-011-man-hinh-ai-reading-generator-studio-form/plan.md) |
| **3.3** | `FEAT-UIADM-012` | AI Question Batch Generator Form | `memofit-admin` | `FEAT-UIADM-008`, `AI-001` | `FEAT-UIADM-014` | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-012-form-sinh-cau-hoi-hang-loat-ai-question-batch-generator-view/plan.md) |
| **3.4** | `FEAT-UIADM-013` | Cấu Hình AI Prompt Templates & Nhiệt Độ | `memofit-admin` | `FEAT-UIADM-001`, `CONFIG-001` | Tối ưu sinh AI | Thường | [Plan](file://docs/features/uiadm/FEAT-UIADM-013-trang-cau-hinh-ai-prompt-template-va-tham-so-nhiet-do-temperature-view/plan.md) |
| **3.5** | `FEAT-UIADM-014` | Bàn Kiểm Duyệt Ngân Hàng Câu Hỏi AI | `memofit-admin` | `FEAT-UIADM-012` | `FEAT-LEARNING-001` (Duyệt) | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-014-trang-kiem-duyet-va-phe-duyet-ngan-hang-cau-hoi-question-bank-moderation-view/plan.md) |

---

### SPRINT 4: CỖ MÁY HỌC 3 BƯỚC & PHẢN HỒI GIA SƯ AI
> **Mục tiêu**: Trải nghiệm cốt lõi của học viên — Phiên học 3 bước (Flashcard 3D -> Đọc hiểu tương tác -> Luyện viết Output) cùng gia sư AI giải thích lỗi sai.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **4.1** | `FEAT-LEARNING-001` | Unit Session Orchestrator Engine API | `memofit-api` | `CUR-001`, `VOC-001`, `AI-014`| `FEAT-UIWEB-008`..`014` | **[CRITICAL]** | [Plan](file://docs/features/learning/FEAT-LEARNING-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01/plan.md) |
| **4.2** | `FEAT-AI-004` | Gemini AI Phân Tích Lỗi Sai Ngữ Pháp API | `memofit-api` | `FEAT-LEARNING-001` | `FEAT-UIWEB-013` | Có | [Plan](file://docs/features/ai/FEAT-AI-004-dich-vu-gemini-ai-phan-tich-loi-sai-ngu-phap-va-giai-thich-tieng-viet-api-gem-02/plan.md) |
| **4.3** | `FEAT-UIWEB-008` | Khung Phiên Học Unit Shell & Progress Stepper | `memofit-web` | `FEAT-UIWEB-007`, `LRN-001` | `FEAT-UIWEB-009` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-008-khung-phien-hoc-unit-shell-layout-progress-stepper/plan.md) |
| **4.4** | `FEAT-UIWEB-009` | Bước 1: Flashcard Deck View 3D Flip Audio | `memofit-web` | `FEAT-UIWEB-008` | `FEAT-UIWEB-010` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-009-man-hinh-buoc-1-flashcard-deck-view-3d-flip-audio/plan.md) |
| **4.5** | `FEAT-UIWEB-010` | Bước 2: Interactive Reading Popover Tra Từ | `memofit-web` | `FEAT-UIWEB-009` | `FEAT-UIWEB-011` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-010-man-hinh-buoc-2-interactive-reading-view-popover-tra-tu/plan.md) |
| **4.6** | `FEAT-UIWEB-011` | Bước 3a: Sắp Xếp Từ Ghép Câu Scramble | `memofit-web` | `FEAT-UIWEB-010` | `FEAT-UIWEB-012` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-011-man-hinh-buoc-3-sap-xep-tu-ghep-cau-hoan-chinh-sentence-scramble-view/plan.md) |
| **4.7** | `FEAT-UIWEB-012` | Bước 3b: Dịch Câu Có Gợi Ý Rèn Phản Xạ | `memofit-web` | `FEAT-UIWEB-011` | `FEAT-UIWEB-013`, `014` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-012-man-hinh-buoc-3-dich-cau-co-goi-y-ren-luyen-phan-xa-guided-translation-view/plan.md) |
| **4.8** | `FEAT-UIWEB-013` | AI Tutor Drawer Phân Tích Lỗi Sai Khi Làm Sai | `memofit-web` | `FEAT-UIWEB-012`, `AI-004` | Hỗ trợ sửa câu | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-013-khung-ai-tutor-giai-thich-loi-sai-ngu-phap-ai-feedback-drawer/plan.md) |
| **4.9** | `FEAT-UIWEB-014` | Màn Hình Hoàn Thành Bài Học Victory Celebration | `memofit-web` | `FEAT-UIWEB-012` | Cập nhật tiến độ | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-014-man-hinh-hoan-thanh-bai-hoc-unit-completion-victory-celebration-view/plan.md) |

---

### SPRINT 5: TRÍ NHỚ DÀI HẠN (SM-2 SRS) & SỔ TAY TỪ VỰNG
> **Mục tiêu**: Thuật toán ngắt quãng SM-2 tính chu kỳ ôn tập các từ đến hạn (Due Words) và quản lý sổ tay cá nhân của học viên.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **5.1** | `FEAT-SRS-001` | Thuật Toán SM-2 Spaced Repetition Engine API | `memofit-api` | `FEAT-LEARNING-001` | `FEAT-UIWEB-015`, `016` | **[CRITICAL]** | [Plan](file://docs/features/srs/FEAT-SRS-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01/plan.md) |
| **5.2** | `FEAT-UIWEB-015` | Hàng Đợi Ôn Tập SRS Due Queue View | `memofit-web` | `FEAT-SRS-001`, `UIWEB-007` | `FEAT-UIWEB-016` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-015-hang-doi-on-tap-ngat-quang-srs-due-queue-view/plan.md) |
| **5.3** | `FEAT-UIWEB-016` | Thanh Đánh Giá Mức Nhớ (Again, Hard, Good, Easy)| `memofit-web` | `FEAT-UIWEB-015`, `SRS-001` | Cập nhật Interval SM-2 | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-016-thanh-danh-gia-muc-do-nho-the-tu-srs-rating-action-bar/plan.md) |
| **5.4** | `FEAT-UIWEB-017` | Sổ Tay Từ Vựng Cá Nhân (Notebook View) | `memofit-web` | `FEAT-VOCABULARY-001` | `FEAT-UIWEB-018` | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-017-so-tay-tu-vung-ca-nhan-personal-vocabulary-notebook-view/plan.md) |
| **5.5** | `FEAT-UIWEB-018` | Modal Chi Tiết Từ Vựng & Ghi Chú Riêng | `memofit-web` | `FEAT-UIWEB-017` | Tra cứu tức thì | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-018-modal-chi-tiet-tu-vung-va-them-ghi-chu-vocabulary-word-detail-modal/plan.md) |

---

### SPRINT 6: KIỂM TRA ĐẦU VÀO & VIDEO BÀI GIẢNG TƯƠNG TÁC
> **Mục tiêu**: Hệ thống thi thử Placement Test tự xếp lớp và phân hệ học qua Video tương tác có phụ đề tra từ song ngữ.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **6.1** | `FEAT-EXAM-001` | API Quản Lý Đề Thi & Chấm Điểm Tự Động | `memofit-api` | `FEAT-CORE-001`, `RBAC-001` | `FEAT-UIADM-017`, `UIWEB-021`| Có | [Plan](file://docs/features/exam/FEAT-EXAM-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong/plan.md) |
| **6.2** | `FEAT-UIADM-017` | Quản Trị Ngân Hàng Đề Thi & Bài Test Table | `memofit-admin` | `FEAT-UIADM-001`, `EXAM-001` | `FEAT-UIADM-018` | Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-017-trang-quan-tri-ngan-hang-de-thi-va-bai-kiem-tra-exam-bank-table-view/plan.md) |
| **6.3** | `FEAT-UIADM-018` | Soạn Thảo Cấu Trúc Đề Thi & Chọn Câu Hỏi | `memofit-admin` | `FEAT-UIADM-017` | Phát hành đề thi | Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-018-trinh-soan-thao-cau-truc-de-thi-va-chon-cau-hoi-exam-paper-editor/plan.md) |
| **6.4** | `FEAT-UIWEB-021` | Màn Hình Làm Bài Kiểm Tra Xếp Lớp Đầu Vào | `memofit-web` | `FEAT-UIWEB-006`, `EXAM-001` | `FEAT-UIWEB-022` | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-021-man-hinh-lam-bai-kiem-tra-xep-lop-dau-vao-placement-assessment-view/plan.md) |
| **6.5** | `FEAT-UIWEB-022` | Báo Cáo Xếp Lớp & Gợi Ý Chặng Học Phù Hợp | `memofit-web` | `FEAT-UIWEB-021` | Nhảy cóc đến Unit | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-022-man-hinh-bao-cao-xep-lop-placement-result-score-view/technical-spec.md) |
| **6.6** | `FEAT-MEDIA-001` | API Quản Lý Video & Phụ Đề Song Ngữ Tương Tác | `memofit-api` | `FEAT-CORE-001`, `RBAC-001` | `FEAT-UIADM-015`, `UIWEB-019`| Thường | [Plan](file://docs/features/media/FEAT-MEDIA-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac/plan.md) |
| **6.7** | `FEAT-UIADM-015` | Quản Trị Video Bài Giảng CMS Table View | `memofit-admin` | `FEAT-UIADM-001`, `MEDIA-001`| `FEAT-UIADM-016` | Thường | [Plan](file://docs/features/uiadm/FEAT-UIADM-015-trang-quan-tri-video-bai-giang-video-lectures-management-table-view/plan.md) |
| **6.8** | `FEAT-UIADM-016` | Trình Tải Lên Video & Biên Tập Mốc Phụ Đề | `memofit-admin` | `FEAT-UIADM-015` | Xuất bản video | Thường | [Plan](file://docs/features/uiadm/FEAT-UIADM-016-trinh-tai-len-video-va-bien-tap-moc-thoi-gian-phu-de-video-editor-modal/plan.md) |
| **6.9** | `FEAT-UIWEB-019` | Trình Phát Video Bài Giảng Tương Tác | `memofit-web` | `FEAT-UIWEB-007`, `MEDIA-001`| `FEAT-UIWEB-020` | Thường | [Plan](file://docs/features/uiweb/FEAT-UIWEB-019-trinh-phat-video-bai-giang-tuong-tac-interactive-video-player-view/plan.md) |
| **6.10**| `FEAT-UIWEB-020` | Khung Phụ Đề Song Ngữ Đồng Bộ & Click Tra Từ | `memofit-web` | `FEAT-UIWEB-019` | Học từ qua video | Thường | [Plan](file://docs/features/uiweb/FEAT-UIWEB-020-khung-phu-de-song-ngu-dong-bo-va-click-tra-tu-transcript-drawer/plan.md) |

---

### SPRINT 7: THỐNG KÊ THÓI QUEN (STREAK 365) & CÁ NHÂN HÓA HỌC TẬP
> **Mục tiêu**: Loại bỏ cơ chế cạnh tranh áp lực; tôn vinh tính bền bỉ với Biểu đồ nhiệt Streak kiểu GitHub và mục tiêu học tập cá nhân.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **7.1** | `FEAT-ANALYTICS-001`| Aggregation Engine Thống Kê Streak & Tiến Độ | `memofit-api` | `FEAT-LEARNING-001` | `FEAT-UIWEB-024` | Có | [Plan](file://docs/features/analytics/FEAT-ANALYTICS-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01/plan.md) |
| **7.2** | `FEAT-UIWEB-023` | Trang Hồ Sơ Cá Nhân & Quản Trị Tài Khoản | `memofit-web` | `FEAT-UIWEB-004` | `FEAT-UIWEB-024`, `025` | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/plan.md) |
| **7.3** | `FEAT-UIWEB-024` | Biểu Đồ Nhiệt Streak 365 Ngày (GitHub Heatmap) | `memofit-web` | `FEAT-UIWEB-023`, `STAT-001` | Tôn vinh thói quen | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-024-bieu-do-nhiet-streak-365-ngay-streak-heatmap-dashboard/plan.md) |
| **7.4** | `FEAT-UIWEB-025` | Modal Thiết Lập Mục Tiêu & Giờ Nhắc Nhở | `memofit-web` | `FEAT-UIWEB-023` | Nhắc học tập | Thường | [Plan](file://docs/features/uiweb/FEAT-UIWEB-025-cai-dat-muc-tieu-va-nhac-nho-hoc-tap-study-goals-modal/plan.md) |

---

### SPRINT 8: THƯƠNG MẠI HÓA, VIETQR PAYOS & VÒNG ĐỜI THUÊ BAO
> **Mục tiêu**: Hệ thống thanh toán tức thì VietQR PayOS, kích hoạt quyền lợi PRO, đối soát giao dịch và worker tự động thu hồi quyền lợi khi hết hạn.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **8.1** | `FEAT-BILLING-001` | API Quản Lý Gói Cước PRO & Vòng Đời Thuê Bao | `memofit-api` | `FEAT-CORE-001`, `RBAC-001` | `FEAT-UIADM-021`, `UIWEB-026`| **[CRITICAL]** | [Plan](file://docs/features/billing/FEAT-BILLING-001-api-quan-ly-goi-cuoc-pro-va-vong-doi-thue-bao/plan.md) |
| **8.2** | `FEAT-PAYMENT-001` | API Tích Hợp Khởi Tạo Cổng Thanh Toán PayOS | `memofit-api` | `FEAT-BILLING-001` | `FEAT-UIWEB-027` | **[CRITICAL]** | [Plan](file://docs/features/payment/FEAT-PAYMENT-001-tich-hop-khoi-tao-cong-thanh-toan-vietqr-payos-api-pay-01/plan.md) |
| **8.3** | `FEAT-PAYMENT-002` | PayOS Webhook Receiver Xác Thực Chữ Ký HMAC | `memofit-api` | `FEAT-PAYMENT-001` | `FEAT-UIADM-023`, `UIWEB-028`| **[CRITICAL]** | [Plan](file://docs/features/payment/FEAT-PAYMENT-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02/plan.md) |
| **8.4** | `FEAT-BILLING-003` | Background Cron Quét Thuê Bao Hết Hạn | `memofit-api` | `FEAT-BILLING-001` | Tự động hạ cấp | Có | [Plan](file://docs/features/billing/FEAT-BILLING-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01/plan.md) |
| **8.5** | `FEAT-UIADM-021` | Quản Trị Danh Mục Gói Cước PRO & Giá Bán | `memofit-admin` | `FEAT-UIADM-001`, `BIL-001` | Cấu hình giá bán | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-021-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view/plan.md) |
| **8.6** | `FEAT-UIWEB-026` | Trang Bảng Giá Gói Cước PRO (Pricing Table) | `memofit-web` | `FEAT-UIWEB-004`, `BIL-001` | `FEAT-UIWEB-027` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-026-trang-bang-gia-goi-pro-pricing-table-view/plan.md) |
| **8.7** | `FEAT-UIWEB-027` | Modal Quét Mã VietQR Thanh Toán PayOS | `memofit-web` | `FEAT-UIWEB-026`, `PAY-001` | `FEAT-UIWEB-028` | **[CRITICAL]** | [Plan](file://docs/features/uiweb/FEAT-UIWEB-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal/plan.md) |
| **8.8** | `FEAT-UIWEB-028` | Lịch Sử Giao Dịch & Quản Lý Thuê Bao | `memofit-web` | `FEAT-UIWEB-027`, `PAY-002` | Học viên xem hóa đơn | Có | [Plan](file://docs/features/uiweb/FEAT-UIWEB-028-lich-su-giao-dich-va-quan-ly-thue-bao-subscription-order-history-view/plan.md) |
| **8.9** | `FEAT-UIADM-022` | Quản Trị Danh Sách Thuê Bao Đang Chạy Active | `memofit-admin` | `FEAT-UIADM-001`, `BIL-001` | Gia hạn thủ công | Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-022-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/plan.md) |
| **8.10**| `FEAT-UIADM-023` | Quản Lý Đơn Hàng & Đối Soát Giao Dịch PayOS | `memofit-admin` | `FEAT-UIADM-001`, `PAY-002` | Kế toán đối soát | **[CRITICAL]** | [Plan](file://docs/features/uiadm/FEAT-UIADM-023-trang-quan-ly-don-hang-va-doi-soat-payos-orders-reconciliation-view/plan.md) |

---

### SPRINT 9: CRM DOANH NGHIỆP & EXECUTIVE ANALYTICS DASHBOARD
> **Mục tiêu**: Hồ sơ khách hàng 360 độ phục vụ chăm sóc học viên và Dashboard tài chính/vận hành dành cho ban giám đốc.

| Thứ Tự | Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Hệ quả từ) | Hệ Quả Cho (Tiền đề của) | Đường Găng (CP) | Tài Liệu Quy Chuẩn |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **9.1** | `FEAT-CRM-001` | CRM Quản Trị Học Viên & Hồ Sơ 360 Độ Engine | `memofit-api` | `AUTH-003`, `LRN-001`, `BIL-001`| `FEAT-UIADM-019` | Có | [Plan](file://docs/features/crm/FEAT-CRM-001-crm-quan-tri-hoc-vien-va-ho-so-360-do-adm-user-01-adm-user-02/plan.md) |
| **9.2** | `FEAT-ANALYTICS-003`| Dashboard Thống Kê Doanh Thu & Vận Hành API | `memofit-api` | `PAY-002`, `STAT-001` | `FEAT-UIADM-025` | Có | [Plan](file://docs/features/analytics/FEAT-ANALYTICS-003-dashboard-thong-ke-doanh-thu-payos-va-tien-do-hoc-tap-adm-dash-01-adm-dash-02/plan.md) |
| **9.3** | `FEAT-UIADM-019` | Quản Trị Danh Sách Học Viên / Khách Hàng CRM | `memofit-admin` | `FEAT-UIADM-001`, `CRM-001` | `FEAT-UIADM-020` | Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-019-trang-quan-tri-danh-sach-hoc-vien-khach-hang-learners-crm-table-view/plan.md) |
| **9.4** | `FEAT-UIADM-020` | Modal Hồ Sơ Học Viên 360 Độ & Lịch Sử Đơn | `memofit-admin` | `FEAT-UIADM-019` | CSKH tra cứu học viên| Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-020-modal-ho-so-hoc-vien-360-do-va-lich-su-don-hang-learner-profile-view/plan.md) |
| **9.5** | `FEAT-UIADM-025` | Dashboard Báo Cáo Doanh Thu & Vận Hành | `memofit-admin` | `FEAT-UIADM-001`, `STAT-003` | Quyết định điều hành | Có | [Plan](file://docs/features/uiadm/FEAT-UIADM-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view/plan.md) |

---

## 🎯 QUY TẮC BÀN GIAO & TIẾN ĐỘ THỰC THI (PROJECT EXECUTION GOVERNANCE)

1. **Nguyên tắc "Tiền đề xong mới đến Hệ quả" (Strict Dependency Enforcement)**:
   - Tuyệt đối không code UI trước khi Backend API và DTO Contract hoàn tất (Tránh Mock data).
   - Tuyệt đối không code màn hình chi tiết trước khi hoàn thiện App Shell và Design Tokens của Sprint 0.
2. **Quy chuẩn chất lượng 100% Zero-Comment & 4-Doc**:
   - Mọi task đều phải chạy qua test thực tế với kịch bản được mô tả tại `test-spec.md`.
   - Không commit code có comment (`//`, `/* */`, `#`, docstring). Mọi lý giải nằm trong `technical-spec.md`.
"""

    with open("/home/thnh/Documents/Projects/memofit/docs/architecture/project-wbs-master-roadmap.md", "w", encoding="utf-8") as f:
        f.write(doc)
    print("Generated docs/architecture/project-wbs-master-roadmap.md successfully!")

generate_wbs_documentation()

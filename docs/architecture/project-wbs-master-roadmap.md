---
id: architecture-project-wbs-master-roadmap
layer: 2-spoke
keywords: ["wbs", "roadmap", "project-wbs-master-roadmap", "collections", "system_configurations"]
related_code: ["memofit-web", "memofit-admin"]
ai_links:
  - target: "[[features/master-feature-index]]"
    when: "cần bảng tra toàn bộ 111 mã FEAT theo phân hệ và `feature_db.py search` không trả kết quả"
---

# KẾ HOẠCH PHÂN RÃ CÔNG VIỆC (WBS) TOÀN HỆ THỐNG MEMOFIT

> **Phương pháp luận**: Work Breakdown Structure (WBS), Neural Docs Knowledge Graph (Mạng nơ-ron tài liệu), Bi-directional Dependency Lineage, Impact Blast Radius & Cross-Feature Integration Testing.  
> **Quy mô tích hợp**: **111 Nhiệm vụ chuẩn hóa** bao gồm:  
> - **10 Nhiệm vụ Nền tảng (Sprint 0)**: Monorepo Architecture, PostgreSQL 28 Tables Schema, 8 Bộ Design System Primitives.  
> - **48 Nhiệm vụ Backend & Logic Engines**: Express 5, Prisma ORM, SM-2, Gemini AI, PayOS Gateway, Crons, Aggregation Engines.  
> - **53 Nhiệm vụ Màn hình UI Thực tế**: 28 màn hình Học viên (`memofit-web`) và 25 màn hình Quản trị CMS (`memofit-admin`).  
> 🌐 **Bộ Tài Liệu Kiến Trúc & Vận Hành Toàn Cục**:  
> - 1. Sơ Đồ Luồng Dữ Liệu Toàn Cục (System Architecture & Flows)  
> - 2. Chuẩn Hóa API RESTful & Swagger UI (API Standards & Swagger Guide)  
> - 3. Từ Điển Biến Môi Trường Toàn Cục (Environment Variables Dictionary)  
> 📑 **Danh Mục Tính Năng Tổng Thể**: Master Feature Index (111 Tính Năng & Màn Hình)

---

## 🧭 SƠ ĐỒ ĐẠI HỆ QUAN HỆ & LUỒNG THỰC THI TUẦN TỰ (CRITICAL DEPENDENCY FLOW) · WBS Roadmap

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
        ADM_LOGIN --> ADM_RBAC["FEAT-UIADM-023<br/>RBAC Matrix"]:::admin
        CFG_API --> ADM_CFG["FEAT-UIADM-024<br/>Global Config UI"]:::admin
    end

    subgraph S2["Sprint 2: Khung Lộ Trình CEFR & Kho Tri Thức Từ Vựng"]
        DB --> CUR_API["FEAT-CURRICULUM-001<br/>CEFR & Unit API"]:::backend
        DB --> VOC_API["FEAT-VOCABULARY-001<br/>Vocab & Topic API"]:::backend
        
        CUR_API --> ADM_PATH["FEAT-UIADM-002<br/>CEFR Paths Table"]:::admin
        ADM_PATH --> ADM_LVL["FEAT-UIADM-003<br/>Level Editor"]:::admin
        ADM_LVL --> ADM_UNT["FEAT-UIADM-004<br/>Units Sequence"]:::admin
        ADM_UNT --> ADM_PAS["FEAT-UIADM-005<br/>Passage Editor"]:::admin

        VOC_API --> ADM_VOC["FEAT-UIADM-006<br/>Dictionary Table"]:::admin
        ADM_VOC --> ADM_VOC_ED["FEAT-UIADM-007<br/>Word Form"]:::admin
        VOC_API --> ADM_TOPIC["FEAT-UIADM-008<br/>Topics Table"]:::admin
        ADM_VOC --> ADM_IMP["FEAT-UIADM-009<br/>Batch Import Excel"]:::admin

        CUR_API --> WEB_MAP["FEAT-UIWEB-007<br/>Saga Map Roadmap"]:::web
    end

    subgraph S3["Sprint 3: AI Studio Soạn Thảo & Kiểm Duyệt Câu Hỏi"]
        VOC_API --> AI_GEN_API["FEAT-AI-001<br/>Gemini Content Gen"]:::backend
        AI_GEN_API --> ADM_AI_PAS["FEAT-UIADM-010<br/>AI Reading Studio"]:::admin
        AI_GEN_API --> ADM_AI_QUE["FEAT-UIADM-011<br/>AI Question Gen"]:::admin
        ADM_AI_QUE --> ADM_AI_PRM["FEAT-UIADM-012<br/>Prompt Settings"]:::admin
        ADM_AI_QUE --> ADM_AI_BNK["FEAT-UIADM-013<br/>Question Moderation"]:::admin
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
        EXAM_API --> ADM_EXAM["FEAT-UIADM-016<br/>Exam Bank CMS"]:::admin
        ADM_EXAM --> ADM_EXAM_ED["FEAT-UIADM-017<br/>Exam Paper Editor"]:::admin
        EXAM_API --> WEB_EXAM_INT["FEAT-UIWEB-020<br/>Placement Intro"]:::web
        WEB_EXAM_INT --> WEB_EXAM["FEAT-UIWEB-021<br/>Placement Exam"]:::web
        WEB_EXAM --> WEB_EXAM_RES["FEAT-UIWEB-022<br/>Score & Level Result"]:::web

        DB --> MED_API["FEAT-MEDIA-001<br/>Video & Subtitle API"]:::backend
        MED_API --> ADM_VID["FEAT-UIADM-014<br/>Video CMS Table"]:::admin
        ADM_VID --> ADM_VID_ED["FEAT-UIADM-015<br/>Subtitle Sync Editor"]:::admin
        MED_API --> WEB_VID_LIB["FEAT-UIWEB-018<br/>Video Library"]:::web
        WEB_VID_LIB --> WEB_VID["FEAT-UIWEB-019<br/>Interactive Video"]:::web
    end

    subgraph S7["Sprint 7: Phân Tích Thói Quen & Cá Nhân Hóa Học Tập"]
        LRN_API --> STAT_API["FEAT-ANALYTICS-001<br/>Streak Analytics Engine"]:::backend
        STAT_API --> WEB_STRK["FEAT-UIWEB-024<br/>Streak 365 Heatmap"]:::web
        DB --> WEB_PROF["FEAT-UIWEB-023<br/>User Profile View"]:::web
        WEB_PROF --> WEB_GOAL["FEAT-UIWEB-025<br/>Study Goals Modal"]:::web
    end

    subgraph S8["Sprint 8: Thương Mại Hóa, VietQR PayOS & Quản Trị Thuê Bao"]
        DB --> BIL_API["FEAT-BILLING-001<br/>PRO Plans & Subs API"]:::backend
        BIL_API --> ADM_PLN["FEAT-UIADM-020<br/>Plans Management"]:::admin
        BIL_API --> WEB_PRC["FEAT-UIWEB-026<br/>PRO Pricing Table"]:::web
        
        BIL_API --> PAY_API["FEAT-PAYMENT-001<br/>VietQR PayOS Init"]:::backend
        WEB_PRC --> WEB_PAY["FEAT-UIWEB-027<br/>VietQR Checkout Modal"]:::web
        PAY_API --> WEB_PAY
        
        PAY_API --> WH_API["FEAT-PAYMENT-002<br/>PayOS Webhook HMAC"]:::backend
        WH_API --> ADM_PAY_REC["FEAT-UIADM-022<br/>Reconciliation Table"]:::admin
        WH_API --> WEB_HIST["FEAT-UIWEB-028<br/>Order History View"]:::web
        
        BIL_API --> ADM_SUB["FEAT-UIADM-021<br/>Active Subscriptions"]:::admin
        BIL_API --> CRON_SUB["FEAT-BILLING-003<br/>Auto-Downgrade Cron"]:::backend
    end

    subgraph S9["Sprint 9: CRM Vận Hành & Dashboard Ra Quyết Định"]
        AUTH_API & LRN_API & BIL_API --> CRM_API["FEAT-CRM-001<br/>Learner CRM Engine"]:::backend
        CRM_API --> ADM_CRM["FEAT-UIADM-018<br/>Learners CRM Table"]:::admin
        ADM_CRM --> ADM_CRM_360["FEAT-UIADM-019<br/>360 Degree Profile"]:::admin

        STAT_API & WH_API --> EXEC_API["FEAT-ANALYTICS-003<br/>Executive Analytics Engine"]:::backend
        EXEC_API --> ADM_EXEC["FEAT-UIADM-025<br/>Executive Dashboard"]:::admin
    end
```

---

## 📋 MA TRẬN 10 SPRINTS MẠNG NƠ-RON & TÁC ĐỘNG LAN TRUYỀN · WBS Roadmap

### SPRINT 0: NỀN TẢNG KỸ THUẬT & DESIGN SYSTEM · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-SYSTEM-001` | Tai cau truc he sinh thai 3 project va khoi tao nen tang hoc tieng Anh | `SYSTEM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-CORE-001` | Dong bo Prisma Schema 28 bang va Migrate Database PostgreSQL | `CORE` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UI-001` | Design System Color Tokens Typography va CSS Variables memofit-web | `UI` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UI-002` | Bo Thu Vien Base UI Primitives Button Input Badge Modal memofit-web | `UI` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UI-003` | App Shell Responsive Sidebar Header va Bottom Navigation memofit-web | `UI` | - | - | **HIGH** | 🟢 Std | Plan · Test |
| `FEAT-UI-004` | Framer Motion Animation Presets va Page Transition Orchestration memofit-web | `UI` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UI-005` | Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast memofit-web | `UI` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UI-006` | Design System Theme Tokens Angular Material Tailwind memofit-admin | `UI` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UI-007` | Chuan Hoa DataTable Toolbar Filter Bar va Primary Action Header memofit-admin | `UI` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UI-008` | Chuan Hoa Form Controls Clean Labels No Unsolicited helperText memofit-admin | `UI` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |

### SPRINT 1: XÁC THỰC, PHÂN QUYỀN RBAC & CẤU HÌNH ĐỘNG · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-AUTH-001` | Xác thực người dùng | `AUTH` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-AUTH-002` | Dich vu OTP Email va Quan ly Ma Xac Nhan API-AUTH-02 | `AUTH` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-AUTH-003` | Dich vu Cap Phat va Xac Thuc JWT Stateless API-AUTH-01 | `AUTH` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-RBAC-001` | Dynamic RBAC Guard Middleware va Ma Tran Phan Quyen API-RBAC-01 | `RBAC` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-RBAC-002` | Giao dien Quan tri Nhan vien va Ma tran Phan quyen RBAC ADM-RBAC-01 | `RBAC` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-AUTH-004` | Xac thuc Dang nhap Admin va Phan quyen Routing Guard | `AUTH` | - | - | **MEDIUM** | 🔴 **CP** | Plan · Test |
| `FEAT-AUTH-005` | Giao dien va Luong Xac thuc Hoc vien React WEB-AUTH-01 WEB-AUTH-02 | `AUTH` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-CONFIG-001` | API Quan ly Cau hinh He thong Dong system_configurations | `CONFIG` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-CONFIG-002` | Giao dien Quan tri Cau hinh He thong Toan cuc ADM-CFG-01 | `CONFIG` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-001` | Trang Chao va Gioi thieu Landing Welcome Hero Page | `UIWEB` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-002` | Man hinh Dang ky Tai khoan Register View | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-003` | Man hinh Nhap OTP 6 So Kich Hoat OTP Verification Modal | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-004` | Man hinh Dang Nhap Login View | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-005` | Man hinh Quen va Cap Lai Mat Khau Forgot Reset Password View | `UIWEB` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-006` | Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire View | `UIWEB` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-001` | Trang Dang Nhap Quan Tri Admin Login View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-023` | Trang Quan Tri Vai Tro va Ma Tran Phan Quyen Roles Permission Matrix View | `UIADM` | - | - | **HIGH** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-024` | Trang Cau Hinh Tham So Toan Cuc System Global Configurations View | `UIADM` | - | - | **HIGH** | 🟢 Std | Plan · Test |

### SPRINT 2: KHUNG LỘ TRÌNH CEFR & KHO TỪ VỰNG · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-CURRICULUM-001` | API CRUD Lo trinh Hoc va Chang hoc CEFR | `CURRICULUM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-CURRICULUM-002` | Giao dien Quan tri Khung Lo trinh CEFR ADM-PATH-01 | `CURRICULUM` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-CURRICULUM-003` | Giao dien Quan tri Chang hoc Units va Noi dung Bai doc ADM-PATH-02 | `CURRICULUM` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-VOCABULARY-001` | API CRUD Kho Tu Vung va Bo Suu Tap | `VOCABULARY` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-VOCABULARY-002` | Giao dien Quan ly Bo suu tap va Tu dien Tu vung Chi tiet ADM-COL-01 ADM-VOC-01 | `VOCABULARY` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-VOCABULARY-003` | Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02 | `VOCABULARY` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-VOCABULARY-004` | So tay Tu vung Ca nhan Bookmark va Ghi chu Rieng WEB-NOTE-01 | `VOCABULARY` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-007` | Trang Ban Do Lo Trinh Saga Map Roadmap View | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-002` | Trang Quan Tri Khung Lo Trinh CEFR Paths Management Table View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-003` | Man Hinh Bien Tap Chi Tiet Cap Do CEFR Level Editor Modal | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-004` | Trang Quan Tri Danh Sach Chang Hoc Unit Stages Management View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-005` | Trinh Soan Thao Chang Hoc Unit va Bai Doc Stage Content Editor View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-006` | Trang Quan Tri Danh Sach Tu Vung Chi Tiet Vocabulary Table View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-007` | Modal Them Chinh Sua Tu Vung Vocabulary Form Dialog | `UIADM` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-008` | Trang Quan Ly Danh Sach Bo Suu Tap Collections Management View | `UIADM` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-009` | Man Hinh Nhap Hang Loat Tu Vung Excel JSON Bulk Import Wizard | `UIADM` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |

### SPRINT 3: AI STUDIO SOẠN THẢO & DUYỆT CÂU HỎI · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-AI-001` | Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01 | `AI` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-AI-002` | AI Studio Soan Bai doc va Tu dong Sinh Cau hoi Trac nghiem ADM-AI-01 ADM-AI-02 | `AI` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-AI-003` | Quan tri AI Prompt Templates va Ngan hang Cau hoi Kiem duyet ADM-AI-03 ADM-QUES-01 | `AI` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-010` | Khong Gian AI Studio Soan Bai Doc Tu Dong AI Passage Generator View | `UIADM` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-011` | Khong Gian AI Studio Sinh Cau Hoi Trac Nghiem AI Question Generator View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-012` | Trang Quan Tri Mau Prompt Gemini AI Prompt Templates Management View | `UIADM` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-013` | Trang Ngan Hang Cau Hoi va Phe Duyet Question Bank Approval Table View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |

### SPRINT 4: CỖ MÁY HỌC 3 BƯỚC & PHẢN HỒI GIA SƯ AI · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-LEARNING-001` | Unit Session Orchestrator Engine Dieu phoi Phien hoc 3 Buoc API-UNIT-01 | `LEARNING` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-LEARNING-002` | Ban do Lo trinh Saga Map Mo khoa Chang hoc WEB-PATH-01 | `LEARNING` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-LEARNING-003` | Buoc 1 Flashcard Tu vung Tuong tac 3D Framer Motion WEB-UNIT-01 | `LEARNING` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-LEARNING-004` | Buoc 2 Doc hieu Tuong tac Popover Tra tu Nhanh WEB-UNIT-02 | `LEARNING` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-LEARNING-005` | Buoc 3 Sap xep Tu vung Ghep cau Hoan chinh Scramble WEB-UNIT-03 | `LEARNING` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-LEARNING-006` | Buoc 3 Dich cau Co goi y Ren luyen Phan xa Output WEB-UNIT-04 | `LEARNING` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-AI-004` | Dich vu Gemini AI Phan tich Loi sai Ngu phap va Giai thich Tieng Viet API-GEM-02 | `AI` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-AI-005` | AI Feedback Gia su Ngu phap Truc quan khi Lam sai WEB-UNIT-05 | `AI` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-LEARNING-007` | Man hinh Hoan thanh Bai hoc Victory Animation Toi gian WEB-UNIT-06 | `LEARNING` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-008` | Khung Phien Hoc Unit Shell Layout Progress Stepper | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-009` | Man hinh Buoc 1 Flashcard Deck View 3D Flip Audio | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-010` | Man hinh Buoc 2 Interactive Reading View Popover Tra Tu | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-011` | Man hinh Buoc 3A Word Scramble View Sap Xep Tu Framer Motion | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-012` | Man hinh Buoc 3B Sentence Output Translation View Dich Cau Goi Y | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-013` | Drawer Giai Thich Loi Sai Ngu Phap Gemini AI Tutor Feedback | `UIWEB` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-014` | Man hinh Tong Ket Hoan Thanh Bai Hoc Lesson Victory Summary View | `UIWEB` | - | - | **MEDIUM** | 🔴 **CP** | Plan · Test |

### SPRINT 5: TRÍ NHỚ DÀI HẠN SM-2 & SỔ TAY TỪ VỰNG · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-SRS-001` | Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01 | `SRS` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-SRS-002` | Phien On tap Ngat quang SRS Due Words va Danh gia Do nho WEB-SRS-01 WEB-SRS-02 | `SRS` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-015` | Trang Trung Tam On Tap Ngat Quang SRS Review Center View | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-016` | Man hinh Danh Gia Do Nho Tu Vung SM-2 Flashcard Session View | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-017` | Trang So Tay Tu Vung Ca Nhan Personal Notebook View | `UIWEB` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |

### SPRINT 6: ĐÁNH GIÁ XẾP LỚP & VIDEO BÀI GIẢNG · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-MEDIA-001` | API Quan ly Video Bai giang va Phu de Song ngu Tuong tac | `MEDIA` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-MEDIA-002` | Giao dien Quan tri Video Bai giang va Bien tap Phu de Song ngu ADM-VID-01 | `MEDIA` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-MEDIA-003` | Trinh phat Video Tuong tac Click Tra tu tren Phu de WEB-VID-01 | `MEDIA` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-EXAM-001` | API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong | `EXAM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-EXAM-002` | Giao dien Quan tri Ngan hang De thi Placement Test va Ky thi ADM-EXAM-01 | `EXAM` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-EXAM-003` | Giao dien Lam Bai thi Xep lop Dau vao Placement Test WEB-TEST-01 | `EXAM` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-018` | Trang Danh Sach Video Bai Giang Video Library View | `UIWEB` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-019` | Trang Trinh Phat Video Tuong Tac Interactive Video Player View | `UIWEB` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-020` | Man hinh Gioi Thieu De Thi Placement Test Intro View | `UIWEB` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-021` | Man hinh Lam Bai Thi Xep Lop Placement Exam Shell View | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-022` | Man hinh Bao Cao Xep Lop Placement Result Score View | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-014` | Trang Quan Tri Danh Sach Video Bai Giang Video Library CMS View | `UIADM` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-015` | Trinh Bien Tap Phu De Song Ngu Video Timeline Subtitle Editor View | `UIADM` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-016` | Trang Quan Tri De Thi Placement Test va Ky Thi Exam Management View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-017` | Trinh Dung De Thi va Chon Cau Hoi Exam Builder Stepper View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |

### SPRINT 7: THỐNG KÊ THÓI QUEN (STREAK 365) & CÁ NHÂN HÓA · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-ANALYTICS-001` | Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01 | `ANALYTICS` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-ANALYTICS-002` | Bieu do Nhiet Heatmap Streak 365 Ngay Phong cach GitHub WEB-STRK-01 | `ANALYTICS` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-PROFILE-001` | Thiet lap Muc tieu Hoc tap Ca nhan va Gio Nhac nho WEB-PROF-02 | `PROFILE` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-023` | Trang Ho So Ca Nhan User Profile Account View | `UIWEB` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-024` | Bieu Do Nhiet Streak 365 Ngay Streak Heatmap Dashboard | `UIWEB` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-025` | Cai Dat Muc Tieu va Nhac Nho Hoc Tap Study Goals Modal | `UIWEB` | - | - | **LOW** | 🟢 Std | Plan · Test |

### SPRINT 8: THƯƠNG MẠI HÓA VIETQR PAYOS & THUÊ BAO · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-BILLING-001` | API Quan ly Goi cuoc PRO va Vong doi Thue bao | `BILLING` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-BILLING-002` | Giao dien Quan tri Goi cuoc PRO va Cau hinh Gia tien ADM-PLAN-01 | `BILLING` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-PAYMENT-001` | Tich hop Khoi tao Cong Thanh toan VietQR PayOS API-PAY-01 | `PAYMENT` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-PAYMENT-002` | PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02 | `PAYMENT` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-BILLING-003` | Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01 | `BILLING` | - | - | **HIGH** | 🟢 Std | Plan · Test |
| `FEAT-PAYMENT-003` | Giao dien Dang ky Goi PRO Quet ma VietQR va Lich su Don hang WEB-PAY-01 WEB-PAY-02 | `PAYMENT` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-BILLING-004` | Giao dien Quan ly Thue bao Hoc vien va Doi soat Don hang PayOS ADM-SUB-01 ADM-PAY-01 | `BILLING` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIWEB-026` | Trang Bang Gia Goi PRO Pricing Table View | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-027` | Modal Quet Ma VietQR Thanh Toan PayOS VietQR Checkout Modal | `UIWEB` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIWEB-028` | Lich Su Giao Dich va Quan Ly Thue Bao Subscription Order History View | `UIWEB` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-020` | Trang Quan Tri Goi Cuoc PRO Subscription Plans Management View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |
| `FEAT-UIADM-021` | Trang Quan Tri Danh Sach Thue Bao Dang Chay Active Subscriptions View | `UIADM` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-022` | Trang Quan Ly Don Hang va Doi Soat PayOS Orders Reconciliation View | `UIADM` | - | - | **HIGH** | 🔴 **CP** | Plan · Test |

### SPRINT 9: CRM VẬN HÀNH & EXECUTIVE DASHBOARD · WBS Roadmap
| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề | Hệ Quả | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `FEAT-CRM-001` | CRM Quan tri Hoc vien va Ho so 360 Do ADM-USER-01 ADM-USER-02 | `CRM` | - | - | **HIGH** | 🟢 Std | Plan · Test |
| `FEAT-ANALYTICS-003` | Dashboard Thong ke Doanh thu PayOS va Tien do Hoc tap ADM-DASH-01 ADM-DASH-02 | `ANALYTICS` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-018` | Trang CRM Quan Tri Hoc Vien Learner CRM Table View | `UIADM` | - | - | **MEDIUM** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-019` | Ho So Hoc Vien 360 Do Learner 360 Degree Profile View | `UIADM` | - | - | **LOW** | 🟢 Std | Plan · Test |
| `FEAT-UIADM-025` | Dashboard Bao Cao Doanh Thu va Chi So Van Hanh Executive Analytics View | `UIADM` | - | - | **LOW** | 🟢 Std | Plan · Test |

---

## 🎯 NGUYÊN TẮC VẬN HÀNH MẠNG NƠ-RON TÀI LIỆU (KNOWLEDGE GRAPH INTEGRITY) · WBS Roadmap

1. **Khớp nối hai chiều bất biến (Bi-directional Traceability)**:
   - Khi bất kỳ một task nào sửa đổi logic hoặc interface DTO, toàn bộ danh sách `Successors` trong file `plan.md` của task đó phải được AI duyệt lại để cập nhật tương thích.
2. **Kiểm thử tích hợp chuỗi thực tế (No-Mock Chain Test)**:
   - Trước khi đánh dấu task hoàn tất (`Completed`), AI phải thực thi kịch bản kiểm thử tích hợp liên module được định nghĩa trong `test-spec.md` kết nối trực tiếp với các task Tiền đề (`Predecessors`), cấm dùng dữ liệu giả lập (No-Mock).
3. **Phân tích bán kính nổ (Impact Blast Radius)**:
   - Task có bán kính tác động `HIGH` (như `FEAT-CORE-001`, `FEAT-AUTH-003`, `FEAT-LEARNING-001`, `FEAT-PAYMENT-001`) nếu bị lỗi sẽ làm sập toàn bộ các phân hệ con. Mọi thay đổi ở các task này phải được kiểm tra qua `test-spec.md` nghiêm ngặt nhất.

---

## Smart Links · WBS Roadmap

- 111 tính năng chia 4 phần: 28 màn hình web, 25 màn hình admin, 8 nền tảng UI, 50 dịch vụ backend ([READ-IF: cần bảng tra toàn bộ 111 mã FEAT theo phân hệ và `feature_db.py search` không trả kết quả] [[features/master-feature-index|master-feature-index]]).

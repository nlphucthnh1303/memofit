---
id: features-master-feature-index
layer: 2-spoke
keywords: ["master", "feature", "index", "master-feature-index", "collections", "system_configurations"]
related_code: ["memofit-api", "memofit-web", "memofit-admin"]
ai_links: []
---

# DANH MỤC TỔNG HỢP TOÀN BỘ TÍNH NĂNG & MÀN HÌNH GIAO DIỆN HỆ SINH THÁI MEMOFIT

> **Quy mô dự án**: 87 tính năng cũ + 14 tính năng TOEIC (Phần E). Ngày 2026-11-27, 87 tính năng cũ đã được rà soát theo đặc tả nghiệp vụ; không tính năng nào còn `Completed`. Trạng thái thật (`Unverified` / `Rework` / `OutOfScope` / `Superseded`) xem bằng `python3 .agents/scripts/feature_db.py list` hoặc báo cáo `docs/audit/2026-11-27-docs-business-review.md`. 25 tính năng cũ đã bị thay thế đã xóa tài liệu ngày 2026-11-27 (trạng thái `Removed` trong features-db).  
> **Phân hệ**: `memofit-web` (Học viên - React), `memofit-admin` (Quản trị CMS - Angular 21), `memofit-api` (Backend Express 5 + PostgreSQL, 36 model trong `schema.prisma`).  
> **Chuẩn tài liệu**: Bộ 4 tài liệu (`plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`), tuân thủ 100% Zero-Comment Policy, Anti-Shortcut & Strict UI Guardrails.  
> 🗺️ **Kế hoạch Phân rã Công việc (WBS)**: Bản đồ Lộ trình WBS Hệ Thống (project-wbs-master-roadmap.md).  
> 🌐 **Bộ Tài Liệu Kiến Trúc & Vận Hành Toàn Cục**:  
> - 1. Sơ Đồ Luồng Dữ Liệu Toàn Cục (System Architecture & Flows)  
> - 2. Chuẩn Hóa API RESTful & Swagger UI (API Standards & Swagger Guide)  
> - 3. Từ Điển Biến Môi Trường Toàn Cục (Environment Variables Dictionary)  

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (chỉ mục; phần lớn mã Phần A, B, D thuộc mô hình cũ, nhiều mã Ngoài phạm vi đặc tả OQ-19)
> - Quy tắc liên quan: BR-SYS-01..03, BR-ONB-01..04, BR-PAY-08, BR-ADM-10..13
> - Chênh lệch với đặc tả: Ngoài phạm vi (OQ-19): FEAT-UIWEB-020/021/022, FEAT-EXAM-001..003 (thi xếp lớp), FEAT-UIWEB-024, FEAT-ANALYTICS-002 (streak heatmap), FEAT-UIWEB-025, FEAT-PROFILE-001 (nhắc mục tiêu), FEAT-UIADM-014/015, FEAT-MEDIA-001/002 (video), FEAT-UIADM-018/019, FEAT-CRM-001 (CRM 360°), FEAT-UIADM-025, FEAT-ANALYTICS-003 (báo cáo doanh thu), FEAT-UIADM-002..005, FEAT-CURRICULUM-001..003 (lộ trình CEFR Legacy), FEAT-PAYMENT-001..003 (PayOS thật). Đặc tả có nhưng chỉ mục chưa có mã: Dashboard, Daily Mix, Bản đồ điểm yếu, chọn hệ kỹ năng, mã kích hoạt, hạn mức AI theo gói, ngữ pháp kiểm tra nhanh, ôn tập 3 mức (đã có thư mục FEAT-TOEIC-011..014, Phần E sẽ được điều phối viên bổ sung)
> - Sai lệch với code: không còn link nào trỏ tới 25 mã đã xóa; `memofit-api` có 36 model chứ không phải 28 (đã sửa); FEAT-BILLING-003 "Background Worker" thực tế là endpoint thủ công `POST /api/v1/subscriptions/admin/cron-expire`, không có lịch chạy; FEAT-RBAC-001 "Dynamic RBAC" thực tế chỉ dùng `requireRole` theo vai trò, `requirePermission` không được gắn ở route nào (`memofit-api/src/middleware/rbac.middleware.js:35`)
> - Điểm chờ chốt: OQ-01, OQ-06, OQ-18, OQ-19

---

## 📱 PHẦN A: 18 MÀN HÌNH GIAO DIỆN HỌC VIÊN (`memofit-web` — React + Tailwind v4 + Framer Motion) · Master Feature Index

| Mã Tính Năng     | Task ID         | Tên Màn Hình Giao Diện Thực Tế                                        | Bộ Tài Liệu Quy Chuẩn                                                                                                    |
| :--------------- | :-------------- | :-------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `FEAT-UIWEB-001` | `TASK-UIWEB-01` | Trang Chao va Gioi thieu Landing Welcome Hero Page                    | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-001-trang-chao-va-gioi-thieu-landing-welcome-hero-page/plan]]                    |
| `FEAT-UIWEB-002` | `TASK-UIWEB-02` | Man hinh Dang ky Tai khoan Register View                              | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-002-man-hinh-dang-ky-tai-khoan-register-view/plan]]                              |
| `FEAT-UIWEB-003` | `TASK-UIWEB-03` | Man hinh Nhap OTP 6 So Kich Hoat OTP Verification Modal               | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-003-man-hinh-nhap-otp-6-so-kich-hoat-otp-verification-modal/plan]]               |
| `FEAT-UIWEB-004` | `TASK-UIWEB-04` | Man hinh Dang Nhap Login View                                         | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-004-man-hinh-dang-nhap-login-view/plan]]                                         |
| `FEAT-UIWEB-005` | `TASK-UIWEB-05` | Man hinh Quen va Cap Lai Mat Khau Forgot Reset Password View          | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-005-man-hinh-quen-va-cap-lai-mat-khau-forgot-reset-password-view/plan]]          |
| `FEAT-UIWEB-006` | `TASK-UIWEB-06` | Khao Sat Nhu Cau Dau Vao Onboarding Questionnaire View                | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-006-khao-sat-nhu-cau-dau-vao-onboarding-questionnaire-view/plan]]                |
| `FEAT-UIWEB-015` | `TASK-UIWEB-15` | Trang Trung Tam On Tap Ngat Quang SRS Review Center View              | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-015-trang-trung-tam-on-tap-ngat-quang-srs-review-center-view/plan]]              |
| `FEAT-UIWEB-016` | `TASK-UIWEB-16` | Man hinh Danh Gia Do Nho Tu Vung SM-2 Flashcard Session View          | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-016-man-hinh-danh-gia-do-nho-tu-vung-sm-2-flashcard-session-view/plan]]          |
| `FEAT-UIWEB-017` | `TASK-UIWEB-17` | Trang So Tay Tu Vung Ca Nhan Personal Notebook View                   | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-017-trang-so-tay-tu-vung-ca-nhan-personal-notebook-view/plan]]                   |
| `FEAT-UIWEB-020` | `TASK-UIWEB-20` | Man hinh Gioi Thieu De Thi Placement Test Intro View                  | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-020-man-hinh-gioi-thieu-de-thi-placement-test-intro-view/plan]]                  |
| `FEAT-UIWEB-021` | `TASK-UIWEB-21` | Man hinh Lam Bai Thi Xep Lop Placement Exam Shell View                | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-021-man-hinh-lam-bai-thi-xep-lop-placement-exam-shell-view/plan]]                |
| `FEAT-UIWEB-022` | `TASK-UIWEB-22` | Man hinh Bao Cao Xep Lop Placement Result Score View                  | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-022-man-hinh-bao-cao-xep-lop-placement-result-score-view/plan]]                  |
| `FEAT-UIWEB-023` | `TASK-UIWEB-23` | Trang Ho So Ca Nhan User Profile Account View                         | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/plan]]                         |
| `FEAT-UIWEB-024` | `TASK-UIWEB-24` | Bieu Do Nhiet Streak 365 Ngay Streak Heatmap Dashboard                | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-024-bieu-do-nhiet-streak-365-ngay-streak-heatmap-dashboard/plan]]                |
| `FEAT-UIWEB-025` | `TASK-UIWEB-25` | Cai Dat Muc Tieu va Nhac Nho Hoc Tap Study Goals Modal                | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-025-cai-dat-muc-tieu-va-nhac-nho-hoc-tap-study-goals-modal/plan]]                |
| `FEAT-UIWEB-026` | `TASK-UIWEB-26` | Trang Bang Gia Goi PRO Pricing Table View                             | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-026-trang-bang-gia-goi-pro-pricing-table-view/plan]]                             |
| `FEAT-UIWEB-027` | `TASK-UIWEB-27` | Modal Quet Ma VietQR Thanh Toan PayOS VietQR Checkout Modal           | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal/plan]]           |
| `FEAT-UIWEB-028` | `TASK-UIWEB-28` | Lich Su Giao Dich va Quan Ly Thue Bao Subscription Order History View | [AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-028-lich-su-giao-dich-va-quan-ly-thue-bao-subscription-order-history-view/plan]] |

---

## 🏢 PHẦN B: 25 MÀN HÌNH QUẢN TRỊ CMS DOANH NGHIỆP (`memofit-admin` — Angular 21 + Material + Tailwind) · Master Feature Index

| Mã Tính Năng     | Task ID         | Tên Màn Hình Quản Trị CMS                                                 | Bộ Tài Liệu Quy Chuẩn                                                                                                        |
| :--------------- | :-------------- | :------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------- |
| `FEAT-UIADM-001` | `TASK-UIADM-01` | Trang Dang Nhap Quan Tri Admin Login View                                 | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-001-trang-dang-nhap-quan-tri-admin-login-view/plan]]                                 |
| `FEAT-UIADM-002` | `TASK-UIADM-02` | Trang Quan Tri Khung Lo Trinh CEFR Paths Management Table View            | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-002-trang-quan-tri-khung-lo-trinh-cefr-paths-management-table-view/plan]]            |
| `FEAT-UIADM-003` | `TASK-UIADM-03` | Man Hinh Bien Tap Chi Tiet Cap Do CEFR Level Editor Modal                 | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-003-man-hinh-bien-tap-chi-tiet-cap-do-cefr-level-editor-modal/plan]]                 |
| `FEAT-UIADM-004` | `TASK-UIADM-04` | Trang Quan Tri Danh Sach Chang Hoc Unit Stages Management View            | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-004-trang-quan-tri-danh-sach-chang-hoc-unit-stages-management-view/plan]]            |
| `FEAT-UIADM-005` | `TASK-UIADM-05` | Trinh Soan Thao Chang Hoc Unit va Bai Doc Stage Content Editor View       | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-005-trinh-soan-thao-chang-hoc-unit-va-bai-doc-stage-content-editor-view/plan]]       |
| `FEAT-UIADM-006` | `TASK-UIADM-06` | Trang Quan Tri Danh Sach Tu Vung Chi Tiet Vocabulary Table View           | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-006-trang-quan-tri-danh-sach-tu-vung-chi-tiet-vocabulary-table-view/plan]]           |
| `FEAT-UIADM-007` | `TASK-UIADM-07` | Modal Them Chinh Sua Tu Vung Vocabulary Form Dialog                       | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog/plan]]                       |
| `FEAT-UIADM-008` | `TASK-UIADM-08` | Trang Quan Ly Danh Sach Bo Suu Tap Collections Management View            | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view/plan]]            |
| `FEAT-UIADM-009` | `TASK-UIADM-09` | Man Hinh Nhap Hang Loat Tu Vung Excel JSON Bulk Import Wizard             | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-009-man-hinh-nhap-hang-loat-tu-vung-excel-json-bulk-import-wizard/plan]]             |
| `FEAT-UIADM-010` | `TASK-UIADM-10` | Khong Gian AI Studio Soan Bai Doc Tu Dong AI Passage Generator View       | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view/plan]]       |
| `FEAT-UIADM-011` | `TASK-UIADM-11` | Khong Gian AI Studio Sinh Cau Hoi Trac Nghiem AI Question Generator View  | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-011-khong-gian-ai-studio-sinh-cau-hoi-trac-nghiem-ai-question-generator-view/plan]]  |
| `FEAT-UIADM-012` | `TASK-UIADM-12` | Trang Quan Tri Mau Prompt Gemini AI Prompt Templates Management View      | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-012-trang-quan-tri-mau-prompt-gemini-ai-prompt-templates-management-view/plan]]      |
| `FEAT-UIADM-013` | `TASK-UIADM-13` | Trang Ngan Hang Cau Hoi va Phe Duyet Question Bank Approval Table View    | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-013-trang-ngan-hang-cau-hoi-va-phe-duyet-question-bank-approval-table-view/plan]]    |
| `FEAT-UIADM-014` | `TASK-UIADM-14` | Trang Quan Tri Danh Sach Video Bai Giang Video Library CMS View           | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view/plan]]           |
| `FEAT-UIADM-015` | `TASK-UIADM-15` | Trinh Bien Tap Phu De Song Ngu Video Timeline Subtitle Editor View        | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-015-trinh-bien-tap-phu-de-song-ngu-video-timeline-subtitle-editor-view/plan]]        |
| `FEAT-UIADM-016` | `TASK-UIADM-16` | Trang Quan Tri De Thi Placement Test va Ky Thi Exam Management View       | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-016-trang-quan-tri-de-thi-placement-test-va-ky-thi-exam-management-view/plan]]       |
| `FEAT-UIADM-017` | `TASK-UIADM-17` | Trinh Dung De Thi va Chon Cau Hoi Exam Builder Stepper View               | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-017-trinh-dung-de-thi-va-chon-cau-hoi-exam-builder-stepper-view/plan]]               |
| `FEAT-UIADM-018` | `TASK-UIADM-18` | Trang CRM Quan Tri Hoc Vien Learner CRM Table View                        | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-018-trang-crm-quan-tri-hoc-vien-learner-crm-table-view/plan]]                        |
| `FEAT-UIADM-019` | `TASK-UIADM-19` | Ho So Hoc Vien 360 Do Learner 360 Degree Profile View                     | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view/plan]]                     |
| `FEAT-UIADM-020` | `TASK-UIADM-20` | Trang Quan Tri Goi Cuoc PRO Subscription Plans Management View            | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view/plan]]            |
| `FEAT-UIADM-021` | `TASK-UIADM-21` | Trang Quan Tri Danh Sach Thue Bao Dang Chay Active Subscriptions View     | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-021-trang-quan-tri-danh-sach-thue-bao-dang-chay-active-subscriptions-view/plan]]     |
| `FEAT-UIADM-022` | `TASK-UIADM-22` | Trang Quan Ly Don Hang va Doi Soat PayOS Orders Reconciliation View       | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-022-trang-quan-ly-don-hang-va-doi-soat-payos-orders-reconciliation-view/plan]]       |
| `FEAT-UIADM-023` | `TASK-UIADM-23` | Trang Quan Tri Vai Tro va Ma Tran Phan Quyen Roles Permission Matrix View | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/plan]] |
| `FEAT-UIADM-024` | `TASK-UIADM-24` | Trang Cau Hinh Tham So Toan Cuc System Global Configurations View         | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view/plan]]         |
| `FEAT-UIADM-025` | `TASK-UIADM-25` | Dashboard Bao Cao Doanh Thu va Chi So Van Hanh Executive Analytics View   | [AUTO-SKIP] [[features/uiadm/FEAT-UIADM-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view/plan]]   |

---

## 🎨 PHẦN C: NỀN TẢNG UI & DESIGN SYSTEM DÙNG CHUNG (3 Features) · Master Feature Index

| Mã Tính Năng  | Task ID         | Tên Nền Tảng Design System                                                    | Bộ Tài Liệu Quy Chuẩn                                                                                                      |
| :------------ | :-------------- | :---------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------- |
| `FEAT-UI-006` | `TASK-UI-DS-06` | Design System Theme Tokens Angular Material Tailwind memofit-admin            | [AUTO-SKIP] [[features/ui/FEAT-UI-006-design-system-theme-tokens-angular-material-tailwind-memofit-admin/plan]]            |
| `FEAT-UI-007` | `TASK-UI-DS-07` | Chuan Hoa DataTable Toolbar Filter Bar va Primary Action Header memofit-admin | [AUTO-SKIP] [[features/ui/FEAT-UI-007-chuan-hoa-datatable-toolbar-filter-bar-va-primary-action-header-memofit-admin/plan]] |
| `FEAT-UI-008` | `TASK-UI-DS-08` | Chuan Hoa Form Controls Clean Labels No Unsolicited helperText memofit-admin  | [AUTO-SKIP] [[features/ui/FEAT-UI-008-chuan-hoa-form-controls-clean-labels-no-unsolicited-helpertext-memofit-admin/plan]]  |

---

## ⚙️ PHẦN D: BACKEND SERVICES, DATABASE & LOGIC ENGINES (41 Features) · Master Feature Index

| Mã Tính Năng          |   Phân Hệ    | Tên Dịch Vụ Backend / CSDL                                                           | Bộ Tài Liệu Quy Chuẩn                                                                                                                       |
| :-------------------- | :----------: | :----------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `FEAT-AUTH-001`       |    `AUTH`    | Xác thực người dùng                                                                  | [AUTO-SKIP] [[02-features/feat-auth-001-xac-thuc-nguoi-dung/01-plan]]                                                                       |
| `FEAT-SYSTEM-001`     |   `SYSTEM`   | Tai cau truc he sinh thai 3 project va khoi tao nen tang hoc tieng Anh               | [AUTO-SKIP] [[features/system/FEAT-SYSTEM-001-tai-cau-truc-he-sinh-thai-3-project-va-khoi-tao-nen-tang-hoc-tieng-anh/plan]]                 |
| `FEAT-CORE-001`       |    `CORE`    | Dong bo Prisma Schema 28 bang va Migrate Database PostgreSQL                         | [AUTO-SKIP] [[features/core/FEAT-CORE-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql/plan]]                               |
| `FEAT-AUTH-002`       |    `AUTH`    | Dich vu OTP Email va Quan ly Ma Xac Nhan API-AUTH-02                                 | [AUTO-SKIP] [[features/auth/FEAT-AUTH-002-dich-vu-otp-email-va-quan-ly-ma-xac-nhan-api-auth-02/plan]]                                       |
| `FEAT-AUTH-003`       |    `AUTH`    | Dich vu Cap Phat va Xac Thuc JWT Stateless API-AUTH-01                               | [AUTO-SKIP] [[features/auth/FEAT-AUTH-003-dich-vu-cap-phat-va-xac-thuc-jwt-stateless-api-auth-01/plan]]                                     |
| `FEAT-RBAC-001`       |    `RBAC`    | Dynamic RBAC Guard Middleware va Ma Tran Phan Quyen API-RBAC-01                      | [AUTO-SKIP] [[features/rbac/FEAT-RBAC-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01/plan]]                            |
| `FEAT-RBAC-002`       |    `RBAC`    | Giao dien Quan tri Nhan vien va Ma tran Phan quyen RBAC ADM-RBAC-01                  | [AUTO-SKIP] [[features/rbac/FEAT-RBAC-002-giao-dien-quan-tri-nhan-vien-va-ma-tran-phan-quyen-rbac-adm-rbac-01/plan]]                        |
| `FEAT-AUTH-004`       |    `AUTH`    | Xac thuc Dang nhap Admin va Phan quyen Routing Guard                                 | [AUTO-SKIP] [[features/auth/FEAT-AUTH-004-xac-thuc-dang-nhap-admin-va-phan-quyen-routing-guard/plan]]                                       |
| `FEAT-AUTH-005`       |    `AUTH`    | Giao dien va Luong Xac thuc Hoc vien React WEB-AUTH-01 WEB-AUTH-02                   | [AUTO-SKIP] [[features/auth/FEAT-AUTH-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02/plan]]                         |
| `FEAT-CONFIG-001`     |   `CONFIG`   | API Quan ly Cau hinh He thong Dong system_configurations                             | [AUTO-SKIP] [[features/config/FEAT-CONFIG-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations/plan]]                               |
| `FEAT-CONFIG-002`     |   `CONFIG`   | Giao dien Quan tri Cau hinh He thong Toan cuc ADM-CFG-01                             | [AUTO-SKIP] [[features/config/FEAT-CONFIG-002-giao-dien-quan-tri-cau-hinh-he-thong-toan-cuc-adm-cfg-01/plan]]                               |
| `FEAT-CURRICULUM-001` | `CURRICULUM` | API CRUD Lo trinh Hoc va Chang hoc CEFR                                              | [AUTO-SKIP] [[features/curriculum/FEAT-CURRICULUM-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr/plan]]                                        |
| `FEAT-CURRICULUM-002` | `CURRICULUM` | Giao dien Quan tri Khung Lo trinh CEFR ADM-PATH-01                                   | [AUTO-SKIP] [[features/curriculum/FEAT-CURRICULUM-002-giao-dien-quan-tri-khung-lo-trinh-cefr-adm-path-01/plan]]                             |
| `FEAT-CURRICULUM-003` | `CURRICULUM` | Giao dien Quan tri Chang hoc Units va Noi dung Bai doc ADM-PATH-02                   | [AUTO-SKIP] [[features/curriculum/FEAT-CURRICULUM-003-giao-dien-quan-tri-chang-hoc-units-va-noi-dung-bai-doc-adm-path-02/plan]]             |
| `FEAT-VOCABULARY-001` | `VOCABULARY` | API CRUD Kho Tu Vung va Bo Suu Tap                                                   | [AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/plan]]                                             |
| `FEAT-VOCABULARY-002` | `VOCABULARY` | Giao dien Quan ly Bo suu tap va Tu dien Tu vung Chi tiet ADM-COL-01 ADM-VOC-01       | [AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-002-giao-dien-quan-ly-bo-suu-tap-va-tu-dien-tu-vung-chi-tiet-adm-col-01-adm-voc-01/plan]] |
| `FEAT-VOCABULARY-003` | `VOCABULARY` | Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02                        | [AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02/plan]]                  |
| `FEAT-AI-001`         |     `AI`     | Dich vu Gemini AI Sinh Noi dung Bai doc va Cau hoi Tu dong API-GEM-01                | [AUTO-SKIP] [[features/ai/FEAT-AI-001-dich-vu-gemini-ai-sinh-noi-dung-bai-doc-va-cau-hoi-tu-dong-api-gem-01/plan]]                          |
| `FEAT-AI-002`         |     `AI`     | AI Studio Soan Bai doc va Tu dong Sinh Cau hoi Trac nghiem ADM-AI-01 ADM-AI-02       | [AUTO-SKIP] [[features/ai/FEAT-AI-002-ai-studio-soan-bai-doc-va-tu-dong-sinh-cau-hoi-trac-nghiem-adm-ai-01-adm-ai-02/plan]]                 |
| `FEAT-AI-003`         |     `AI`     | Quan tri AI Prompt Templates va Ngan hang Cau hoi Kiem duyet ADM-AI-03 ADM-QUES-01   | [AUTO-SKIP] [[features/ai/FEAT-AI-003-quan-tri-ai-prompt-templates-va-ngan-hang-cau-hoi-kiem-duyet-adm-ai-03-adm-ques-01/plan]]             |
| `FEAT-AI-004`         |     `AI`     | Dich vu Gemini AI Phan tich Loi sai Ngu phap va Giai thich Tieng Viet API-GEM-02     | [AUTO-SKIP] [[features/ai/FEAT-AI-004-dich-vu-gemini-ai-phan-tich-loi-sai-ngu-phap-va-giai-thich-tieng-viet-api-gem-02/plan]]               |
| `FEAT-SRS-001`        |    `SRS`     | Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01               | [AUTO-SKIP] [[features/srs/FEAT-SRS-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01/plan]]                       |
| `FEAT-SRS-002`        |    `SRS`     | Phien On tap Ngat quang SRS Due Words va Danh gia Do nho WEB-SRS-01 WEB-SRS-02       | [AUTO-SKIP] [[features/srs/FEAT-SRS-002-phien-on-tap-ngat-quang-srs-due-words-va-danh-gia-do-nho-web-srs-01-web-srs-02/plan]]               |
| `FEAT-VOCABULARY-004` | `VOCABULARY` | So tay Tu vung Ca nhan Bookmark va Ghi chu Rieng WEB-NOTE-01                         | [AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-004-so-tay-tu-vung-ca-nhan-bookmark-va-ghi-chu-rieng-web-note-01/plan]]                   |
| `FEAT-ANALYTICS-001`  | `ANALYTICS`  | Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01       | [AUTO-SKIP] [[features/analytics/FEAT-ANALYTICS-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01/plan]]   |
| `FEAT-ANALYTICS-002`  | `ANALYTICS`  | Bieu do Nhiet Heatmap Streak 365 Ngay Phong cach GitHub WEB-STRK-01                  | [AUTO-SKIP] [[features/analytics/FEAT-ANALYTICS-002-bieu-do-nhiet-heatmap-streak-365-ngay-phong-cach-github-web-strk-01/plan]]              |
| `FEAT-PROFILE-001`    |  `PROFILE`   | Thiet lap Muc tieu Hoc tap Ca nhan va Gio Nhac nho WEB-PROF-02                       | [AUTO-SKIP] [[features/profile/FEAT-PROFILE-001-thiet-lap-muc-tieu-hoc-tap-ca-nhan-va-gio-nhac-nho-web-prof-02/plan]]                       |
| `FEAT-MEDIA-001`      |   `MEDIA`    | API Quan ly Video Bai giang va Phu de Song ngu Tuong tac                             | [AUTO-SKIP] [[features/media/FEAT-MEDIA-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac/plan]]                                 |
| `FEAT-MEDIA-002`      |   `MEDIA`    | Giao dien Quan tri Video Bai giang va Bien tap Phu de Song ngu ADM-VID-01            | [AUTO-SKIP] [[features/media/FEAT-MEDIA-002-giao-dien-quan-tri-video-bai-giang-va-bien-tap-phu-de-song-ngu-adm-vid-01/plan]]                |
| `FEAT-EXAM-001`       |    `EXAM`    | API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong                            | [AUTO-SKIP] [[features/exam/FEAT-EXAM-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong/plan]]                                  |
| `FEAT-EXAM-002`       |    `EXAM`    | Giao dien Quan tri Ngan hang De thi Placement Test va Ky thi ADM-EXAM-01             | [AUTO-SKIP] [[features/exam/FEAT-EXAM-002-giao-dien-quan-tri-ngan-hang-de-thi-placement-test-va-ky-thi-adm-exam-01/plan]]                   |
| `FEAT-EXAM-003`       |    `EXAM`    | Giao dien Lam Bai thi Xep lop Dau vao Placement Test WEB-TEST-01                     | [AUTO-SKIP] [[features/exam/FEAT-EXAM-003-giao-dien-lam-bai-thi-xep-lop-dau-vao-placement-test-web-test-01/plan]]                           |
| `FEAT-BILLING-001`    |  `BILLING`   | API Quan ly Goi cuoc PRO va Vong doi Thue bao                                        | [AUTO-SKIP] [[features/billing/FEAT-BILLING-001-api-quan-ly-goi-cuoc-pro-va-vong-doi-thue-bao/plan]]                                        |
| `FEAT-BILLING-002`    |  `BILLING`   | Giao dien Quan tri Goi cuoc PRO va Cau hinh Gia tien ADM-PLAN-01                     | [AUTO-SKIP] [[features/billing/FEAT-BILLING-002-giao-dien-quan-tri-goi-cuoc-pro-va-cau-hinh-gia-tien-adm-plan-01/plan]]                     |
| `FEAT-PAYMENT-001`    |  `PAYMENT`   | Tich hop Khoi tao Cong Thanh toan VietQR PayOS API-PAY-01                            | [AUTO-SKIP] [[features/payment/FEAT-PAYMENT-001-tich-hop-khoi-tao-cong-thanh-toan-vietqr-payos-api-pay-01/plan]]                            |
| `FEAT-PAYMENT-002`    |  `PAYMENT`   | PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02                   | [AUTO-SKIP] [[features/payment/FEAT-PAYMENT-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02/plan]]                   |
| `FEAT-BILLING-003`    |  `BILLING`   | Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01             | [AUTO-SKIP] [[features/billing/FEAT-BILLING-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01/plan]]             |
| `FEAT-PAYMENT-003`    |  `PAYMENT`   | Giao dien Dang ky Goi PRO Quet ma VietQR va Lich su Don hang WEB-PAY-01 WEB-PAY-02   | [AUTO-SKIP] [[features/payment/FEAT-PAYMENT-003-giao-dien-dang-ky-goi-pro-quet-ma-vietqr-va-lich-su-don-hang-web-pay-01-web-pay-02/plan]]   |
| `FEAT-CRM-001`        |    `CRM`     | CRM Quan tri Hoc vien va Ho so 360 Do ADM-USER-01 ADM-USER-02                        | [AUTO-SKIP] [[features/crm/FEAT-CRM-001-crm-quan-tri-hoc-vien-va-ho-so-360-do-adm-user-01-adm-user-02/plan]]                                |
| `FEAT-BILLING-004`    |  `BILLING`   | Giao dien Quan ly Thue bao Hoc vien va Doi soat Don hang PayOS ADM-SUB-01 ADM-PAY-01 | [AUTO-SKIP] [[features/billing/FEAT-BILLING-004-giao-dien-quan-ly-thue-bao-hoc-vien-va-doi-soat-don-hang-payos-adm-sub-01-adm-pay-01/plan]] |
| `FEAT-ANALYTICS-003`  | `ANALYTICS`  | Dashboard Thong ke Doanh thu PayOS va Tien do Hoc tap ADM-DASH-01 ADM-DASH-02        | [AUTO-SKIP] [[features/analytics/FEAT-ANALYTICS-003-dashboard-thong-ke-doanh-thu-payos-va-tien-do-hoc-tap-adm-dash-01-adm-dash-02/plan]]    |

---

## 🎯 PHẦN E: TÁI CẤU TRÚC TOEIC 4 KỸ NĂNG TRÊN KHUNG CEFR (14 Features) · Master Feature Index

| Mã Tính Năng     | Trạng Thái   | Tên Tính Năng                                                 | Bộ Tài Liệu Quy Chuẩn                                                                                  |
| ---------------- | ------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `FEAT-TOEIC-001` | `Planned`    | Kế hoạch xác minh và chốt bản tái cấu trúc TOEIC 4 kỹ năng    | [AUTO-SKIP] [[features/toeic/feat-toeic-001-ke-hoach-xac-minh-va-chot-ban-tai-cau-truc-toeic-4-ky-nang/plan]]      |
| `FEAT-TOEIC-002` | `Unverified` | Khung điều hướng 9 tab và bộ UI shadcn (memofit-web)          | [AUTO-SKIP] [[features/toeic/feat-toeic-002-khung-dieu-huong-9-tab-va-bo-ui-shadcn-memofit-web/plan]]              |
| `FEAT-TOEIC-003` | `Unverified` | Kiểm soát truy cập Free/Pro và AI Credits hằng ngày           | [AUTO-SKIP] [[features/toeic/feat-toeic-003-kiem-soat-truy-cap-free-pro-va-ai-credits-hang-ngay/plan]]             |
| `FEAT-TOEIC-004` | `Unverified` | Nền tảng TOEIC: Unit → Lesson → Từ vựng & Ngữ pháp            | [AUTO-SKIP] [[features/toeic/feat-toeic-004-nen-tang-toeic-unit-lesson-tu-vung-va-ngu-phap/plan]]                  |
| `FEAT-TOEIC-005` | `Unverified` | Listening Part 1–4 và Dictation Levenshtein                   | [AUTO-SKIP] [[features/toeic/feat-toeic-005-listening-toeic-part-1-4-va-chep-chinh-ta-dictation-levenshtein/plan]] |
| `FEAT-TOEIC-006` | `Unverified` | Reading Part 5–7 và gia sư AI Socratic                        | [AUTO-SKIP] [[features/toeic/feat-toeic-006-reading-toeic-part-5-7-va-gia-su-ai-socratic-khoa-ngu-canh/plan]]      |
| `FEAT-TOEIC-007` | `Unverified` | Speaking Part 1–5 và AI chấm transcript                       | [AUTO-SKIP] [[features/toeic/feat-toeic-007-speaking-toeic-part-1-5-va-ai-cham-transcript/plan]]                   |
| `FEAT-TOEIC-008` | `Unverified` | Writing Part 1–3 và chấm Rubric AI                            | [AUTO-SKIP] [[features/toeic/feat-toeic-008-writing-toeic-part-1-3-va-cham-rubric-ai/plan]]                        |
| `FEAT-TOEIC-009` | `Unverified` | Vòng lặp thích ứng theo lỗi sai (Adaptive Loop)               | [AUTO-SKIP] [[features/toeic/feat-toeic-009-vong-lap-thich-ung-theo-loi-sai-error-driven-adaptive-loop/plan]]      |
| `FEAT-TOEIC-010` | `Unverified` | Template Bank 3 lớp và sinh đề đồng dạng (TOEIC Studio Admin) | [AUTO-SKIP] [[features/toeic/feat-toeic-010-template-bank-3-lop-va-sinh-de-dong-dang-toeic-studio-admin/plan]]     |
| `FEAT-TOEIC-011` | `Planned`    | Onboarding chọn hệ kỹ năng, Dashboard, Daily Mix và bản đồ điểm yếu | [AUTO-SKIP] [[features/toeic/feat-toeic-011-onboarding-he-ky-nang-dashboard-daily-mix-va-ban-do-diem-yeu/plan]] |
| `FEAT-TOEIC-012` | `Planned`    | Quản trị học viên, gói & hạn mức AI, duyệt nâng cấp, mã kích hoạt, thống kê vận hành | [AUTO-SKIP] [[features/toeic/feat-toeic-012-quan-tri-hoc-vien-goi-han-muc-ai-nang-cap-ma-kich-hoat-va-thong-ke/plan]] |
| `FEAT-TOEIC-013` | `Planned`    | Ngữ pháp cốt lõi TOEIC và bài kiểm tra nhanh 3–5 câu | [AUTO-SKIP] [[features/toeic/feat-toeic-013-ngu-phap-cot-loi-toeic-va-kiem-tra-nhanh/plan]] |
| `FEAT-TOEIC-014` | `Planned`    | Ôn tập ngắt quãng 3 mức Quên, Khó nhớ, Đã thuộc | [AUTO-SKIP] [[features/toeic/feat-toeic-014-on-tap-ngat-quang-3-muc-quen-kho-nho-da-thuoc/plan]] |

---

## Smart Links · Master Feature Index

- Thiết kế cũ 28 bảng chia 7 phân hệ; `schema.prisma` hiện có 36 model (30 đã commit + 6 bảng TOEIC chưa commit) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).

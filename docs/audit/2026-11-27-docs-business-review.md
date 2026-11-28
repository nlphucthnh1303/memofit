---
id: audit-2026-11-27-docs-business-review
layer: 3-leaf
keywords: ["audit", "ra-soat-tai-lieu", "doi-chieu-dac-ta", "business-spec", "BR-", "OQ-", "Rework", "OutOfScope", "Unverified"]
related_code: ["memofit-api", "memofit-web", "memofit-admin"]
ai_links: []
---

# Báo Cáo Rà Soát Tài Liệu Theo Đặc Tả Nghiệp Vụ · 2026-11-27

> **Chuẩn so sánh**: đặc tả nghiệp vụ do chủ dự án ban hành, lưu tại `docs/architecture/memofit-business-spec.md` (quy tắc `BR-*`, điểm chờ chốt `OQ-01..OQ-44`). Hiện trạng kỹ thuật lấy từ code của 3 repo ngày 2026-11-27, phần lớn chưa commit.
>
> **Giới hạn**: mọi kết luận "sai so với code" đến từ **đọc code**. Không có test, build hay thao tác trên trình duyệt nào được chạy cho báo cáo này. Không tài liệu nào được đánh dấu `Verified` hay `Completed`.

---

## 1. Phạm Vi & Cách Làm

| Hạng mục | Số lượng | Cách xử lý |
|---|---|---|
| Tài liệu tính năng cũ còn hiệu lực | 87 mã (khoảng 350 file plan, technical-spec, test-spec, changelog) | 6 nhóm rà song song. Với mỗi mã: phân loại so với đặc tả, kiểm tra khẳng định với code, sửa khẳng định sai đã kiểm chứng (đường dẫn, endpoint, bảng, vai trò, trạng thái "hoàn thành" sai), chèn khối "Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27" vào `plan.md` |
| Tài liệu TOEIC mới (FEAT-TOEIC-002..010) | 9 mã | Viết lại từ code, sau đó thêm mục "Đối Chiếu Đặc Tả Nghiệp Vụ": bảng BR × hiện trạng (Đáp ứng / Một phần / Chưa có / Mâu thuẫn) và danh sách việc cần làm theo ưu tiên |
| Tài liệu kiến trúc và chỉ mục | Khoảng 20 file | 1 nhóm rà riêng (kết quả ở mục 3.7) |
| Tài liệu mới | 3 tài liệu kiến trúc và 4 mã tính năng | Đặc tả nghiệp vụ có mã; kiến trúc đích; báo cáo này; FEAT-TOEIC-011..014 |

Không xóa tài liệu nào trong lần rà này; 25 mã đã xóa trước đó vẫn ở trạng thái `Removed`. Không sửa code.

---

## 2. Kết Quả Tổng

### 2.1. Trạng thái trong `features-db` sau rà soát

| Trạng thái | Số mã | Ý nghĩa |
|---|---|---|
| `Unverified` | 31 | Code có và nghiệp vụ không trái đặc tả, nhưng chưa có bằng chứng chạy. Gồm 22 mã cũ và FEAT-TOEIC-002..010 |
| `Rework` | 31 | Nghiệp vụ hoặc code lệch đặc tả, cần sửa |
| `OutOfScope` | 32 | Không có trong đặc tả. **Đang chờ OQ-19**: giữ, đóng băng hay gỡ |
| `Superseded` | 2 | Đã có tính năng khác thay: FEAT-SYSTEM-001 (thay bởi FEAT-TOEIC-001/002), FEAT-AI-004 (thay bởi FEAT-TOEIC-006) |
| `Planned` | 5 | FEAT-TOEIC-001 và 4 mã mới 011..014 |
| `Removed` | 25 | Đã xóa tài liệu trước đó |
| `Completed` | **0** | Trước rà soát có 87 mã `Completed`. Không mã nào giữ được, vì không mã nào có bằng chứng chạy; nhiều changelog ghi "PASS 100%" trong khi `memofit-api` không có bộ test |

### 2.2. Mức đáp ứng đặc tả của bản tái cấu trúc TOEIC

| Mã | Tính năng | Đáp ứng | Một phần | Chưa có | Mâu thuẫn |
|---|---|---|---|---|---|
| FEAT-TOEIC-002 | Khung điều hướng web | 0 | 3 | 1 | 1 |
| FEAT-TOEIC-003 | Quyền Free/Pro và hạn mức AI | 0 | 7 | 2 | 4 |
| FEAT-TOEIC-004 | Nền tảng | 0 | 7 | 2 | 1 |
| FEAT-TOEIC-005 | Listening | 2 | 5 | 1 | 3 |
| FEAT-TOEIC-006 | Reading và trợ lý | 1 | 8 | 3 | 2 |
| FEAT-TOEIC-007 | Speaking | 1 | 8 | 3 | 4 |
| FEAT-TOEIC-008 | Writing | 0 | 11 | 0 | 1 |
| FEAT-TOEIC-009 | Sổ lỗi và khắc phục | 0 | 4 | 3 | 3 |
| FEAT-TOEIC-010 | Kho đề và Xưởng AI | 0 | 8 | 0 | 1 |
| **Tổng** | | **4** | **61** | **15** | **20** |

Phần đặc tả chưa có tính năng phụ trách được giao cho 4 mã mới:
- FEAT-TOEIC-011: onboarding chọn hệ, Dashboard, Daily Mix, bản đồ điểm yếu.
- FEAT-TOEIC-012: quản trị học viên, gói và hạn mức AI, nâng cấp, mã kích hoạt, thống kê.
- FEAT-TOEIC-013: ngữ pháp và kiểm tra nhanh.
- FEAT-TOEIC-014: ôn tập 3 mức.

---

## 3. Kết Quả Theo Nhóm

### 3.1. Nền móng và tài khoản
| Trạng thái | Mã |
|---|---|
| Unverified | FEAT-AUTH-002, 003, 004; FEAT-RBAC-001; FEAT-CONFIG-001, 002 |
| Rework | FEAT-AUTH-001 (bản cũ trong `docs/02-features/`, trùng AUTH-002/003/005); FEAT-AUTH-005 (onboarding chưa chọn hệ); FEAT-CORE-001 (schema 36 model, thiếu trường của đặc tả); FEAT-CRM-001 (thiếu khóa/mở, kích hoạt tay) |
| OutOfScope | FEAT-RBAC-002 (ma trận quyền động), FEAT-PROFILE-001 (mục tiêu ngày, giờ nhắc) |
| Superseded | FEAT-SYSTEM-001 |

### 3.2. Học liệu và học tập
| Trạng thái | Mã |
|---|---|
| Unverified | FEAT-VOCABULARY-002, 003 |
| Rework | FEAT-VOCABULARY-001, 004; FEAT-SRS-001, 002 (sẽ thay bằng FEAT-TOEIC-014); FEAT-AI-001, 002, 003 (sinh tự do không dùng đề gốc, lưu thẳng, duyệt hàng loạt) |
| OutOfScope | FEAT-CURRICULUM-001..003 (lộ trình CEFR, ải học Legacy), FEAT-ANALYTICS-001..003 |
| Superseded | FEAT-AI-004 |

### 3.3. Thi, media, thương mại
| Trạng thái | Mã |
|---|---|
| Rework | FEAT-BILLING-001..004, FEAT-PAYMENT-003 |
| OutOfScope | FEAT-EXAM-001..003, FEAT-MEDIA-001, 002, FEAT-PAYMENT-001, 002 (cổng PayOS thật) |

### 3.4. Giao diện học viên (FEAT-UIWEB)
| Trạng thái | Mã |
|---|---|
| Unverified | 002, 003, 004, 005, 023, 028 |
| Rework | 001 (landing quảng bá SM-2, "5 lượt AI/ngày", "Đề xuất giải pháp", không có tên sản phẩm), 006 (onboarding), 015, 016 (SM-2 bốn mức), 017 (sổ tay không được render), 026 (bảng giá ghi "không giới hạn") |
| OutOfScope | 020, 021, 022 (thi thử), 024 (heatmap), 025 (mục tiêu và giờ nhắc), 027 (QR PayOS) |

### 3.5. Giao diện quản trị (FEAT-UIADM, FEAT-UI)
| Trạng thái | Mã |
|---|---|
| Unverified | UIADM-001, 006, 009, 018, 021; UI-006, 007, 008 |
| Rework | UIADM-007, 008, 010, 011, 013, 019 (khóa/mở khóa), 020, 024, 025 |
| OutOfScope | UIADM-002..005 (Legacy CEFR), 012 (Prompt Gemini không có tác dụng), 014, 015 (video), 016, 017 (đề thi), 022 (đối soát PayOS), 023 (ma trận vai trò) |

### 3.6. Bản tái cấu trúc TOEIC
Xem mục 2.2. Trạng thái 002..010 giữ `Unverified`. Mỗi `plan.md` có mục "Đối Chiếu Đặc Tả Nghiệp Vụ" kèm danh sách việc cần làm. Do các nhóm làm độc lập, số mục này là 5 hoặc 6 tùy tài liệu.

### 3.7. Kiến trúc và chỉ mục
Các tài liệu này không có mã trong `features-db`, nên kết quả ghi trong khối đối chiếu ở đầu từng file.

| Tài liệu | Kết luận | Đã sửa |
|---|---|---|
| `toeic-4skills-system-architecture.md`, `project-tabs-and-features-map.md` | Lệch đặc tả: một quỹ AI chung, Pro không giới hạn, lỗi chỉ đóng bằng tay, chưa có Dashboard. Số liệu sai: 18 route admin (thực tế 22 route con, 19 mục menu); 166 thao tác API (thực tế 173, router và Swagger khớp nhau) | 14 + 7 ghi chú "⚠️ Lệch đặc tả", sửa số liệu, trỏ sang đặc tả và kiến trúc đích |
| `enterprise-crm-billing-database-spec.md` ("schema chuẩn") | Mô tả 28/36 bảng. 30 bảng nằm trong migration đã commit; 6 bảng TOEIC nằm trong 3 migration chưa commit | Sửa 22 dòng cột |
| `clean-learning-database-specification.md`, `system-architecture-and-api-spec.md`, `environment-variables-dictionary.md`, `system-flows/*`, `01-architecture/system-flow-overview.md` | Lệch hoặc lỗi thời: Unit 3 bước, tim/EXP, SM-2, 10 endpoint và 7 khóa cấu hình không tồn tại | Sửa bảng endpoint, khóa cấu hình, sơ đồ OTP / PayOS / SRS |
| `enterprise-database-schema-specification.md` (42 bảng), `database-optimization-analysis.md`, `multi-project-ecosystem-specification.md`, `system-expansion-analysis.md` | Ngoài phạm vi: game hóa, xã hội, Stripe, chấm % phát âm | Chỉ thêm khối |
| `api-standards.md`, `features/testing/playwright-e2e-specification.md` | Khớp đặc tả nhưng sai hiện trạng: không theo RFC 7807; 10 spec E2E, spec 04 và 07 bị bỏ qua | Sửa đường dẫn, cổng, bảng spec |
| `master-feature-index.md`, `system-feature-catalog.md`, `system-database-and-feature-matrix.md` | Còn mô tả Unit 3 bước, cron và RBAC động không có thật | Sửa số bảng; Phần E thêm FEAT-TOEIC-011..014 |
| `project-wbs-master-roadmap.md`, `CONVERSATION_SUMMARY.md`, `ai/framework-migration/MULTI-REPO-SETUP-REPORT.md` | Tài liệu lịch sử | Chỉ thêm khối |

`docs/00-ROUTER.md` đã trỏ tới đặc tả, kiến trúc đích và báo cáo này, và đã sửa các nhãn sai (RFC 7807, "28 bảng", "phiên học 3 bước").

Thêm hai phát hiện của nhóm này:
- Seed gán Dictation cho Part 3 và Gap-fill cho Part 4. Không có hội thoại nào kèm 3 câu trắc nghiệm (`seed_toeic_4skills.js:398-419`).
- Bảng `payment_transactions` không có code nào ghi vào.

---

## 4. Phát Hiện Quan Trọng Nhất

Mỗi phát hiện có bằng chứng file:line trong tài liệu tính năng tương ứng. Các mục đánh dấu ✔ đã được kiểm chứng lại trực tiếp khi viết báo cáo này.

### 4.1. Mức Cao: lộ nội dung, lộ đáp án, sai quyền

| # | Phát hiện | Bằng chứng | Quy tắc | Mã phụ trách |
|---|---|---|---|---|
| 1 | `GET /toeic/practice` trả `transcript` (chính là đáp án Dictation) và `metadata.answers` trước khi nộp | `toeic.service.js:115-119` | BR-LIS-04, BR-GRD-01 | 005 |
| 2 | `GET /toeic/adaptive/drills` trả câu PRO kèm `transcript` / `metadata` cho tài khoản FREE | `errorAdaptive.service.js:201-228` | BR-PAY-01, BR-PAY-07 | 009 |
| 3 | Lấy được nội dung Lesson PRO qua `/vocabularies?lesson_id=` và `grammar_notes` PRO qua `GET /collections/:id` | `vocabularies.route.js:67`, `collections.route.js:26` | BR-PAY-01, BR-PAY-02 | 004 |
| 4 | ✔ `GET /curriculum/stages/:id` trả cả câu chưa duyệt và không kiểm tra gói | `curriculum.service.js:125-136` | BR-ADM-09, BR-PAY-01 | CURRICULUM (OQ-19) |
| 5 | Gửi PUT chỉ một phần dữ liệu thì Zod 4 `.partial()` điền lại giá trị mặc định: Unit, đề Writing, đề Speaking PRO bị đặt lại thành FREE | `toeic.validators.js:33,45,83`, `writing.validators.js:34` | BR-PAY-01 | 004, 007, 008 |
| 6 | `POST /ai/analyze-error` nhận ngữ cảnh do client gửi, không giới hạn độ dài và không trừ lượt, nên dùng được như một proxy Gemini tùy ý | `ai.controller.js:128-184` | BR-TUT-01, BR-TUT-04, BR-PAY-06 | 006 |
| 7 | Staff gửi `is_approved=true` khi tạo câu hỏi AI là xuất bản thẳng; cột `questions.is_approved` mặc định `true`; AI Reading Studio lưu bài đọc thẳng vào kho | `questions.controller.js:108-109,189-190`, `schema.prisma:417` | BR-ADM-07, BR-LIM-02 | 010 |
| 8 | Ngân hàng câu hỏi không có Từ chối và không có màn xem cạnh đề gốc, nhưng lại có nút "Duyệt tất cả" | `question-bank.ts:112-124,172-179` | BR-ADM-08, BR-ADM-09 | 010 |

### 4.2. Mức Cao: hạn mức AI và thương mại

| # | Phát hiện | Bằng chứng | Quy tắc | Mã phụ trách |
|---|---|---|---|---|
| 9 | Hạn mức AI là một quỹ chung (mặc định 5/ngày), PRO, staff và thuê bao còn hạn không bị giới hạn; trừ lượt không nguyên tử; trừ trước khi gọi AI và không hoàn khi AI lỗi; reset theo giờ máy chủ | `subscriptionGuard.service.js:4-19,63-66,108-133` | BR-PAY-05..07, BR-LIM-03 | 003, 012 |
| 10 | 3 đường gọi AI không trừ lượt (`/ai/analyze-error`, `/writing-submissions/:id/evaluate`); `generate-drill` mở cho FREE | `writing.service.js:457-493`, `toeic.route.js:109-113` | BR-PAY-05..07 | 003, 008, 009 |
| 11 | Pro xác định theo `users.role = PRO_USER`. Hết hạn chỉ chạy khi admin gọi tay `cron-expire`. Thanh toán hoặc hết hạn ghi đè vai trò, kể cả vai trò nhân viên | `subscription.service.js:212-215,334-366` | BR-PAY-08 | 003, 012 (OQ-25) |
| 12 | Không có đường nào kích hoạt được Pro từ web: checkout không trả QR, còn nút "Tôi đã chuyển khoản" tự gửi webhook không chữ ký nên bị từ chối. Chưa có mã kích hoạt, chưa có yêu cầu nâng cấp chờ duyệt | `subscription.service.js:139-161`, `PaymentModal.tsx:90-115` | BR-LIM-04, BR-ADM-12 | 012 (OQ-27) |
| 13 | Ma trận phân quyền không có hiệu lực: `requirePermission` không được route nào dùng | `rbac.middleware.js:35` | OQ-18, OQ-24 | RBAC |

### 4.3. Mức Trung bình: nghiệp vụ lệch đặc tả

| # | Phát hiện | Quy tắc | Mã phụ trách |
|---|---|---|---|
| 14 | ✔ Bài luyện tập không lưu lịch sử làm bài (`toeic.service.js:494-655`), nên không thể có Dashboard, bản đồ điểm yếu hay việc tự đóng lỗi | BR-ONB-02..04, BR-ADP-03 | 011, 009 |
| 15 | Ôn tập dùng SM-2 bốn mức; "Quên" không lặp trong phiên và không ghi sổ lỗi | BR-FND-02, BR-ADP-01 | 014 |
| 16 | Speaking: Part 1 chấm bằng AI thay vì so khớp; có điểm "Phát âm" / "Trôi chảy" dù AI chỉ thấy chữ; Part 3/4 mỗi đề chỉ 1 câu; thiếu đồng hồ chuẩn bị; Part 5 còn dạng "Propose a solution" | BR-SPK-01..09, BR-LIM-01 | 007 |
| 17 | Writing: thiếu tiêu chí "mức độ hoàn thành yêu cầu đề"; sổ lỗi lấy 2 lỗi sửa đầu tiên chứ không phải 2 nhóm lỗi nặng nhất; đồng hồ đếm lên; seed Part 3 giới hạn 120–260 từ, trái mốc 300 từ của ETS | BR-WRT-02..05 | 008 |
| 18 | Listening: Part 1–2 không phát riêng từng phương án; Part 3/4 không gom theo nhóm; tốc độ 0.85/1.15; âm thanh là giọng máy đọc `transcript` | BR-LIS-01..06 | 005 |
| 19 | Reading: không có đánh dấu dẫn chứng, giải thích phương án nhiễu, tra và lưu từ; Sổ tay từ vựng không được render ở đâu | BR-RDG-04..06 | 006, 004 |
| 20 | Onboarding chỉ hỏi CEFR và số phút, bỏ qua được và không bao giờ hỏi lại; chưa có hệ 2/4 kỹ năng | BR-ONB-01 | 011 |
| 21 | Dưới 1024px không vào được 3 tab Mục tiêu & Lỗi sai, Ôn tập, Thi thử; landing và sidebar không có tên sản phẩm | BR-SYS-01 | 002 |
| 22 | ✔ `POST /users/reset-data` (mọi tài khoản đăng nhập gọi được) xóa luôn dòng `users`, trong khi thông báo trả về là "thiết lập lại" | `users.controller.js:197-258` | Ngoài đặc tả, rủi ro mất dữ liệu | CORE |

### 4.4. Đính chính trong lần rà này
- Middleware `auth` **có** đọc lại trạng thái tài khoản ở mỗi request và chặn tài khoản không `ACTIVE` (`middleware/auth.js:25-31`). Bản nháp đầu của FEAT-TOEIC-012 ghi ngược lại và đã được sửa.
- Review giao diện trước đó ghi "Thi thử và Hồ sơ không có h1" là quá rộng: chỉ trạng thái đang thi và skeleton của Hồ sơ là thiếu h1.

---

## 5. Lỗi Hệ Thống Của Bộ Tài Liệu

1. **Khuôn sinh tự động**: phần lớn `technical-spec.md` và toàn bộ `test-spec.md` của mã cũ là khuôn chung. Chúng ghi lỗi RFC 7807 / 422, vai trò `LEARNER` / `CONTENT_EDITOR` / `ACCOUNTANT`, và bảng `verification_tokens` / `srs_reviews`, đều không có trong code. API thật trả `{success:false, error:{code,message}}` (`memofit-api/src/utils/apiResponse.js:27-40`), lỗi validation là 400. Các nhóm đã sửa bảng endpoint và vai trò; phần DTO và test-spec chỉ được ghi chú, **không dùng được để nghiệm thu**.
2. **Trùng tài liệu**: mỗi màn có 2 tài liệu mô tả khác nhau, ví dụ UIWEB với AUTH-005, SRS-002, VOCABULARY-004, EXAM-003, ANALYTICS-002, PROFILE-001, PAYMENT-003, và UIADM với CURRICULUM, VOCABULARY, AI, MEDIA, EXAM, BILLING, RBAC, CONFIG. Hướng xử lý chờ OQ-44.
3. **Trạng thái sai**: plan ghi `Planned` nhưng changelog ghi `Completed … PASS 100%`. Các nhóm đã đổi các câu này thành "chưa kiểm chứng".
4. **Tài liệu lỗi thời**: `docs/00-index/feature-registry.md` (1 tính năng, 2026-10-25); `docs/02-features/feat-auth-001-*` (bản cũ). Quy tắc RULE-001 trong `docs/03-rules/custom-agent-rules.md` (SM-2 thang 0–5) trái BR-FND-02. `docs/architecture/api-standards.md` ghi RFC 7807. Không sửa các file quy tắc khi chưa có quyết định.
5. **Code vi phạm quy tắc dự án**: có giá trị dự phòng viết cứng (`subscriptionGuard.service.js:4,18`, `users.controller.js:387-393`), trái mục II.2 của `docs/rules/active-rules.md`.

---

## 6. Quyết Định Chủ Dự Án Cần Chốt

Danh sách đầy đủ kèm đề xuất mặc định nằm trong Phụ lục B của đặc tả nghiệp vụ: OQ-01..OQ-20 có từ trước, OQ-21..OQ-44 phát sinh trong lần rà này. Các quyết định chặn nhiều việc nhất:

| Ưu tiên | Mã | Câu hỏi | Chặn |
|---|---|---|---|
| 1 | OQ-19 | Giữ, đóng băng hay gỡ: thi thử / xếp lớp, video, heatmap và nhắc mục tiêu, CRM 360°, báo cáo doanh thu, lộ trình CEFR Legacy, PayOS thật, ma trận quyền động | 32 mã `OutOfScope` |
| 2 | OQ-06, OQ-28 | Hạn mức AI tách theo tính năng và các mức cụ thể | 003, 006, 007, 008, 009, 012 |
| 3 | OQ-25, OQ-27 | Tách Pro khỏi `users.role`; đường kích hoạt Pro trong đồ án (mã kích hoạt và Admin duyệt) | 003, 012, BILLING, PAYMENT |
| 4 | OQ-05 | Thang độ khó: dải điểm TOEIC hay CEFR | 004, 010, 013, toàn bộ nhãn nội dung |
| 5 | OQ-02 | Lịch ôn 3 mức | 014, SRS, UIWEB-015/016, RULE-001 |
| 6 | OQ-01, OQ-38 | Hệ 2/4 kỹ năng, onboarding bắt buộc, tab mặc định | 002, 011 |
| 7 | OQ-11, OQ-33 | Thời lượng Speaking theo ETS; bài nghe bắt buộc dùng audio thật | 005, 007 |
| 8 | OQ-20 | Hướng thiết kế giao diện (FEAT-TOEIC-001 Q1) | 002 và mọi màn |

---

## 7. Việc Tiếp Theo Đề Xuất

1. Chủ dự án chốt các OQ ở mục 6. Đề xuất mặc định được dùng làm điểm tựa cho tới khi có quyết định.
2. Sửa ngay các lỗ hổng mức Cao số 1–8 và 10 qua `/fix-bug logic <mã>`. Các lỗi này không phụ thuộc OQ.
3. Thực hiện FEAT-TOEIC-001 theo thứ tự: dựng môi trường → kiểm tra API và quyền → Giai đoạn 4b (đưa code về đúng đặc tả) → FEAT-TOEIC-011..014.
4. Sau khi OQ-19 có quyết định: chuyển các mã `OutOfScope` sang trạng thái cuối, và xử lý tài liệu trùng theo OQ-44.

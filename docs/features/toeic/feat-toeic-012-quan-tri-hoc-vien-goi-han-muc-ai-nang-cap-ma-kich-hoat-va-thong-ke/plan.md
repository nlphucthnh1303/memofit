---
id: features-toeic-feat-toeic-012-quan-tri-hoc-vien-goi-han-muc-ai-nang-cap-ma-kich-hoat-va-thong-ke-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-012", "toeic", "quan", "tri", "hoc", "vien", "goi", "han", "muc", "nang", "cap", "kich"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-012 - Quản trị học viên, gói và hạn mức AI, duyệt nâng cấp, mã kích hoạt và thống kê vận hành

- **Mã tính năng**: FEAT-TOEIC-012
- **Mục tiêu tính năng**: Hiện thực mục 3.4 và 4.1 của đặc tả cho phía vận hành:
  - Khóa/mở khóa học viên ngay trên màn quản trị (API đã chặn tài khoản bị khóa ở mọi request).
  - Gói cước có **hạn mức AI theo tính năng** (chấm Viết/Nói, trợ lý, sinh bài khắc phục), tính theo ngày/tháng.
  - Yêu cầu nâng cấp có duyệt hoặc từ chối, kèm kích hoạt thủ công.
  - **Mã kích hoạt (voucher)**.
  - Hết hạn Pro chạy tự động.
  - Thống kê vận hành: học viên mới, tỷ lệ nâng cấp, số câu theo Part, **lượt gọi AI theo ngày**.

  Phần kiểm tra hạn mức khi học viên gọi AI thuộc FEAT-TOEIC-003. Tính năng này cung cấp dữ liệu cấu hình, sổ đếm lượt và màn quản trị.
- **Trạng thái**: Planned
- **Phạm vi phụ trách**: Full-stack (memofit-api, memofit-admin; memofit-web chỉ có ô nhập mã kích hoạt và gửi yêu cầu nâng cấp)
- **Kế hoạch tổng**: FEAT-TOEIC-001
- **Nguồn nghiệp vụ**: BR-ADM-10, BR-ADM-11, BR-ADM-12, BR-ADM-13, BR-PAY-05, BR-PAY-06, BR-PAY-07, BR-PAY-08, BR-LIM-03, BR-LIM-04
- **Kiến trúc đích**: `docs/architecture/toeic-target-architecture.md`, mục 3 (hạn mức, gói, mã kích hoạt) và mục 6.1, 6.5
- **Điểm chờ chốt**: OQ-06, OQ-16, OQ-17, OQ-18, OQ-19 (giữ hay bỏ cổng PayOS thật)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini Pro | Thinking: High
- **Lý do**: Phạm vi gồm thanh toán và kích hoạt gói, sổ đếm lượt AI dùng chung với mọi tính năng AI, lịch chạy hết hạn và khóa tài khoản. Lỗi ở các phần này ảnh hưởng trực tiếp tới doanh thu, chi phí AI và quyền truy cập.
- **Hành động đề xuất cho bạn**: Chốt OQ-06, OQ-17 và quyết định về PayOS (OQ-19), chuyển sang chế độ Pro / Thinking cao, rồi chạy `/execute FEAT-TOEIC-012`. Nên làm sau hoặc cùng FEAT-TOEIC-003.

---

## 1. Hiện Trạng Code (đọc ngày 2026-11-27)

| Hạng mục | Hiện trạng | Bằng chứng |
|---|---|---|
| Danh sách, sửa học viên | Có `GET/POST /users`, `GET/PUT/DELETE /users/:id` (vai trò `STAFF_ADMIN`). Trạng thái là `ACTIVE` / `BANNED` / `PENDING_VERIFICATION`. Admin có màn "CRM Học Viên" và "Hồ Sơ 360 Độ". | `memofit-api/src/routes/users.route.js:28-40`, `memofit-api/src/validators/admin.validators.js:130,142`, `memofit-admin/src/app/components/crm/` |
| Khóa tài khoản | Đăng nhập từ chối tài khoản khác `ACTIVE`; middleware `auth` đọc lại trạng thái người dùng ở mỗi request và từ chối tài khoản không `ACTIVE`, nên khóa có hiệu lực ngay. Màn CRM chưa có nút khóa/mở; web báo sai cho tài khoản bị khóa (mời nhập OTP). | `memofit-api/src/controllers/auth.controller.js:68-72`, `memofit-api/src/middleware/auth.js:25-31`, `memofit-web/src/features/auth/LoginModal.tsx:51` |
| Gói | `subscription_plans`: `duration_days`, `price`, `discount_price`, `features` (JSON tự do), `is_active`. Gói không chứa trường hạn mức AI nào. | `memofit-api/prisma/schema.prisma:165-178`, `memofit-api/src/services/subscription.service.js:25-90` |
| Hạn mức AI | Một quỹ chung `users.ai_credits_remaining`. Hạn mức FREE đọc từ cấu hình `FREE_DAILY_AI_CREDITS`; PRO không bị giới hạn. Không có sổ ghi lượt gọi AI. | `memofit-api/src/services/subscriptionGuard.service.js:15`, FEAT-TOEIC-003 |
| Nâng cấp | Có thanh toán PayOS (`/subscriptions/checkout`, webhook). Chưa có yêu cầu nâng cấp chờ duyệt, kích hoạt thủ công hay mã kích hoạt. | `memofit-api/src/services/subscription.service.js:92-220` |
| Hết hạn | `expireOverdueSubscriptions` chỉ chạy khi admin gọi `POST /subscriptions/admin/cron-expire`. Repo không có lịch chạy nào. | `memofit-api/src/services/subscription.service.js:334`, `memofit-api/src/routes/subscription.route.js` |
| Thống kê | `GET /analytics/executive` (`STAFF_ADMIN`) đếm người dùng, từ vựng, đề thi, thuê bao, đơn hàng, doanh thu. Chưa có số câu theo Part và lượt gọi AI theo ngày. | `memofit-api/src/services/analytics.service.js:181-210`, `memofit-admin/src/app/components/analytics/` |

---

## 2. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · DB | `memofit-api/prisma/schema.prisma` | Modified | `ai_usage_events`, `plan_ai_quotas`, `upgrade_requests`, `activation_codes`, `activation_redemptions` |
| API · DB | `memofit-api/prisma/migrations/<timestamp>_admin_commerce_and_ai_usage/migration.sql` | Created | Migration và cấu hình hạn mức FREE mặc định |
| Web · Đăng nhập | `memofit-web/src/features/auth/LoginModal.tsx` | Modified | Thông báo đúng cho tài khoản bị khóa |
| API · Service | `memofit-api/src/services/aiQuota.service.js` | Created | Giữ, chốt, hoàn lượt theo tính năng; đếm theo ngày/tháng (dùng chung với FEAT-TOEIC-003) |
| API · Service | `memofit-api/src/services/subscription.service.js` | Modified | Hạn mức trong gói, duyệt nâng cấp, kích hoạt thủ công, đổi mã, hết hạn |
| API · Job | `memofit-api/src/jobs/expireSubscriptions.job.js` | Created | Lịch chạy hằng ngày 00:05 giờ Việt Nam |
| API · Service | `memofit-api/src/services/analytics.service.js` | Modified | Thống kê vận hành theo BR-ADM-13 |
| API · Controller / Route | `memofit-api/src/controllers/subscription.controller.js`, `memofit-api/src/routes/subscription.route.js` | Modified | Endpoint mục 3 |
| API · Validator | `memofit-api/src/validators/admin.validators.js` | Modified | Schema gói, mã kích hoạt, yêu cầu nâng cấp |
| Admin · Gói | `memofit-admin/src/app/components/billing/plans/` | Modified | Nhập hạn mức AI theo tính năng; thời hạn tháng / quý / trọn khóa |
| Admin · Nâng cấp | `memofit-admin/src/app/components/billing/orders/` | Modified | Hàng chờ yêu cầu nâng cấp: duyệt, từ chối, kích hoạt thủ công |
| Admin · Mã kích hoạt | `memofit-admin/src/app/components/billing/activation-codes/` | Created | Tạo, thu hồi, xem lượt dùng |
| Admin · Học viên | `memofit-admin/src/app/components/crm/users/`, `memofit-admin/src/app/components/crm/user-detail/` | Modified | Nút khóa/mở khóa; lịch sử gói |
| Admin · Thống kê | `memofit-admin/src/app/components/analytics/` | Modified | Học viên mới, tỷ lệ nâng cấp, câu theo Part, lượt AI theo ngày |
| Admin · Service | `memofit-admin/src/app/services/billing.service.ts`, `memofit-admin/src/app/services/analytics.service.ts` | Modified | API mới |
| Web · Gói | `memofit-web/src/features/payment/` | Modified | Ô nhập mã kích hoạt; gửi yêu cầu nâng cấp khi không dùng cổng thanh toán |
| Web · Service | `memofit-web/src/services/subscriptionService.ts` | Modified | `redeemActivationCode`, `createUpgradeRequest` |
| E2E | `e2e/specs/07-subscription-payos-checkout.spec.ts` | Modified | Thêm kịch bản mã kích hoạt, duyệt nâng cấp, hết hạn |

---

## 3. Chi Tiết API

### 3.1. Học viên
- **`POST /api/v1/subscriptions/redeem`**: body `{ "code": "MF-PRO-7K2Q" }`. Kích hoạt hoặc gia hạn gói của mã. Lỗi trả về: mã không tồn tại, đã hết lượt, quá hạn, hoặc tài khoản này đã dùng mã.
- **`POST /api/v1/subscriptions/upgrade-requests`**: body `{ "planId": 2, "note": "Đã chuyển khoản" }`. Tạo yêu cầu `PENDING`; mỗi học viên chỉ có 1 yêu cầu `PENDING` tại một thời điểm.
- **`GET /api/v1/toeic/access-context`** (thuộc FEAT-TOEIC-003): trả hạn mức còn lại theo từng tính năng, lấy từ `aiQuota.service`.

### 3.2. Quản trị
| Endpoint | Vai trò | Mục đích |
|---|---|---|
| `PUT /api/v1/users/:id` với `status` | `STAFF_ADMIN` | Khóa (`BANNED`) / mở khóa (`ACTIVE`); có hiệu lực ngay ở request kế tiếp |
| `GET /api/v1/users/:id/subscriptions` | `STAFF_ADMIN` | Lịch sử gói của học viên |
| `POST /api/v1/subscriptions/plans`, `PUT /api/v1/subscriptions/plans/:id` | `STAFF_ADMIN` | Thêm `aiQuotas: [{ feature, period, limit }]` |
| `GET /api/v1/subscriptions/admin/upgrade-requests` | `STAFF_ADMIN` | Hàng chờ |
| `POST /api/v1/subscriptions/admin/upgrade-requests/:id/approve` | `STAFF_ADMIN` | Duyệt và kích hoạt gói |
| `POST /api/v1/subscriptions/admin/upgrade-requests/:id/reject` | `STAFF_ADMIN` | Từ chối, kèm lý do |
| `POST /api/v1/subscriptions/admin/activate` | `STAFF_ADMIN` | Kích hoạt thủ công cho 1 học viên |
| `POST /api/v1/subscriptions/admin/activation-codes`, `GET`, `POST .../:id/revoke` | `STAFF_ADMIN` | Quản lý mã kích hoạt |
| `GET /api/v1/analytics/operations?from=&to=` | `STAFF_ADMIN` | Thống kê vận hành BR-ADM-13 |

Mọi thao tác kích hoạt (thanh toán, duyệt, thủ công, mã) đều đi qua **một hàm duy nhất** `activateSubscription(userId, planId, source, actorId)`, chạy trong transaction và ghi lịch sử.

---

## 4. Phương Án & Từng Bước Thực Hiện

### 4.1. Tầng dữ liệu
1. `plan_ai_quotas`: `plan_id`, `feature` (`GRADING` / `TUTOR` / `DRILL`), `period` (`DAY` / `MONTH`), `limit`. Hạn mức FREE đọc từ `system_configurations`; mặc định theo đề xuất OQ-06 là 2 / 5 / 0 mỗi ngày.
2. `ai_usage_events`: `user_id`, `feature`, `idempotency_key` (duy nhất), `status` (`RESERVED` / `COMMITTED` / `REFUNDED`), `usage_day` (ngày giờ Việt Nam), `created_at`. Lượt đã dùng là số dòng `RESERVED` cộng `COMMITTED` trong kỳ.
3. `upgrade_requests`: `user_id`, `plan_id`, `note`, `status` (`PENDING` / `APPROVED` / `REJECTED`), `reviewed_by`, `reviewed_at`, `reject_reason`.
4. `activation_codes`: `code` (duy nhất), `plan_id`, `duration_days`, `max_redemptions`, `redeemed_count`, `expires_at`, `is_revoked`, `created_by`. Bảng `activation_redemptions` lưu `code_id` và `user_id`, duy nhất theo cặp.
5. `user_subscriptions` thêm `source` (`PAYOS` / `UPGRADE_REQUEST` / `MANUAL` / `ACTIVATION_CODE`) và `activated_by`.

### 4.2. Tầng logic nghiệp vụ
1. **Khóa tài khoản (BR-ADM-10)**:
   - Giữ cơ chế hiện có: `auth` đã đọc trạng thái mỗi request. Bổ sung mã lỗi riêng `ACCOUNT_LOCKED` để web hiện đúng thông báo, và kiểm tra `POST /auth/refresh` cũng từ chối tài khoản bị khóa.
   - Khóa tài khoản không xóa dữ liệu.
2. **Hạn mức theo tính năng (BR-PAY-05..07, BR-LIM-03)**:
   - `aiQuota.reserve(userId, feature, idempotencyKey)` chạy trong transaction có khóa hàng theo học viên.
   - Gọi lại với cùng khóa thì trả lượt đã giữ, không trừ thêm.
   - `commit` khi AI trả kết quả hợp lệ; `refund` khi AI lỗi hoặc JSON sai schema.
   - FEAT-TOEIC-003 chuyển mọi điểm gọi AI sang dịch vụ này.
3. **Kích hoạt và gia hạn**:
   - Gói còn hạn thì cộng dồn thời hạn; hết hạn rồi thì bắt đầu từ hôm nay.
   - "Trọn khóa" là gói có `duration_days` do admin đặt (OQ-17).
4. **Hết hạn (BR-PAY-08)**:
   - Job hằng ngày đổi thuê bao quá `end_date` sang `EXPIRED` và hạ vai trò về `USER`; hạn mức Free áp từ request kế tiếp.
   - Không xóa tiến độ, sổ lỗi hay bài đã chấm.
   - Endpoint `cron-expire` giữ lại để chạy tay.
5. **Thống kê (BR-ADM-13)**:
   - Học viên mới theo ngày.
   - Tỷ lệ nâng cấp: số học viên có thuê bao trả phí đầu tiên trong kỳ chia số học viên mới của kỳ.
   - Số câu đã xuất bản theo Part.
   - Lượt AI `COMMITTED` theo ngày và theo tính năng.

### 4.3. Tầng giao diện
1. **Admin**:
   - Form gói có bảng hạn mức theo tính năng.
   - Hàng chờ nâng cấp: duyệt, hoặc từ chối kèm ô lý do.
   - Màn mã kích hoạt.
   - Nút khóa/mở khóa trong danh sách và hồ sơ học viên, kèm xác nhận.
   - Thống kê có biểu đồ lượt AI theo ngày.
2. **Web**:
   - Ô nhập mã kích hoạt ở màn gói cước.
   - Nút gửi yêu cầu nâng cấp khi chưa bật cổng thanh toán (BR-LIM-04).
   - Hiện lượt AI còn lại theo tính năng (thuộc FEAT-TOEIC-003).

---

## 5. Tiêu Chí Chấp Nhận

| Mã | Quy tắc | Tiêu chí |
|---|---|---|
| AC-01 | BR-ADM-10 | Khóa một học viên đang đăng nhập: request kế tiếp nhận 403; mở khóa thì dùng lại được; dữ liệu còn nguyên. |
| AC-02 | BR-ADM-11 | Admin đổi hạn mức chấm bài của gói Pro từ 40 xuống 1: học viên Pro bị chặn ở lượt chấm thứ 2 trong ngày. |
| AC-03 | BR-ADM-12 | Mã dùng 1 lần: lần đổi thứ 2 (tài khoản khác) bị từ chối. Duyệt yêu cầu nâng cấp thì gói kích hoạt ngay. |
| AC-04 | BR-LIM-03 | Gửi 2 request chấm cùng `Idempotency-Key` song song: chỉ 1 lượt bị trừ. AI lỗi thì lượt được hoàn. |
| AC-05 | BR-PAY-08 | Thuê bao quá hạn: job chạy xong thì học viên về Free; tiến độ và sổ lỗi không đổi. |
| AC-06 | BR-ADM-13 | Số lượt AI theo ngày trên màn thống kê khớp số dòng `ai_usage_events` `COMMITTED`. |

## 6. Rủi Ro & Điểm Cần Xác Minh
1. `users.role` đang dùng chung cho vai trò nhân viên và quyền lợi Pro: thanh toán ghi `PRO_USER`, hết hạn ghi `USER` (`subscription.service.js:214,360`), nên nhân viên mua Pro sẽ mất quyền quản trị. Hàm kích hoạt dùng chung phải không đụng vai trò nhân viên; đề xuất xác định Pro chỉ từ `user_subscriptions` (OQ mới, xem báo cáo rà soát).
2. Chuyển từ quỹ chung `ai_credits_remaining` sang sổ lượt phải làm cùng FEAT-TOEIC-003 trong một lần phát hành, tránh hai cơ chế chạy song song.
3. Giữ hay gỡ cổng PayOS thật phụ thuộc OQ-19. Kế hoạch này không gỡ PayOS.
4. Lịch chạy trong tiến trình API sẽ chạy trùng nếu sau này chạy nhiều bản API. Khi đó cần khóa ở DB (advisory lock).
5. `.partial()` của Zod 4 vẫn áp default (FEAT-TOEIC-004, 008), nên schema sửa gói không được đặt default.

## 7. Ràng Buộc Kỹ Thuật & Quy Chuẩn Bắt Buộc
- Tuyệt đối không viết comment trong code (Zero-Comment Policy).
- Naming conventions: camelCase cho biến/hàm, PascalCase cho Class/Type, kebab-case cho API.
- Không thêm layout, component, modal hay helperText ngoài mục 4.3.
- Không đánh dấu `Verified` hay `Completed` khi chưa có output test chứng minh.
- Thực thi qua `/execute FEAT-TOEIC-012`.

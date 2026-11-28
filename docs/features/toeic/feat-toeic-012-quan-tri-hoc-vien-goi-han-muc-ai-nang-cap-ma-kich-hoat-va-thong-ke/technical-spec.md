---
id: features-toeic-feat-toeic-012-quan-tri-hoc-vien-goi-han-muc-ai-nang-cap-ma-kich-hoat-va-thong-ke-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-012", "toeic", "quan", "tri", "hoc", "vien", "goi", "han", "muc", "nang", "cap", "kich"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-012 - Quản trị học viên, gói và hạn mức AI, duyệt nâng cấp, mã kích hoạt và thống kê vận hành

- **Mã tính năng**: FEAT-TOEIC-012
- **Trạng thái**: Planned (thiết kế, code chưa có)
- **Nguồn nghiệp vụ**: BR-ADM-10..13, BR-PAY-05..08, BR-LIM-03, BR-LIM-04

---

## 1. Giữ / Chốt / Hoàn Lượt AI

```mermaid
sequenceDiagram
  participant C as Controller (chấm bài, trợ lý, sinh bài)
  participant Q as aiQuota.service
  participant DB as PostgreSQL
  participant G as Gemini
  C->>Q: reserve(userId, feature, idempotencyKey)
  Q->>DB: BEGIN; SELECT ... FROM users WHERE id = $1 FOR UPDATE
  Q->>DB: Tìm ai_usage_events theo idempotency_key
  alt Đã có
    Q-->>C: Trả event cũ (không trừ thêm)
  else Chưa có
    Q->>DB: Đếm RESERVED + COMMITTED trong kỳ; so với hạn mức gói / cấu hình Free
    alt Vượt hạn mức
      Q-->>C: 429 AI_QUOTA_EXCEEDED (còn lại 0, giờ reset)
    else Còn lượt
      Q->>DB: INSERT RESERVED; COMMIT
      Q-->>C: eventId
    end
  end
  C->>G: Gọi AI
  alt Thành công, JSON hợp lệ
    C->>Q: commit(eventId)
  else Lỗi
    C->>Q: refund(eventId)
  end
```

`RESERVED` quá 10 phút mà chưa chốt sẽ được job dọn chuyển sang `REFUNDED`, phòng trường hợp tiến trình chết giữa chừng.

## 2. Kích Hoạt Gói (một hàm cho mọi nguồn)

`activateSubscription(userId, planId, source, actorId, tx)`:
1. Đọc thuê bao đang `ACTIVE` của học viên. Nếu có, `end_date` mới = `end_date` cũ + `duration_days`; nếu không, `end_date` = hôm nay + `duration_days` (ngày giờ Việt Nam).
2. Ghi `user_subscriptions` với `source` và `activated_by`.
3. Đổi vai trò sang `PRO_USER`.
4. Được gọi từ: webhook PayOS hợp lệ, duyệt yêu cầu nâng cấp, kích hoạt thủ công, đổi mã. Mỗi nơi gọi tự mở transaction bao quanh.

## 3. Đổi Mã Kích Hoạt
- Chuẩn hóa mã: bỏ khoảng trắng, chuyển chữ hoa.
- Trong 1 transaction:
  - khóa dòng mã (`FOR UPDATE`);
  - kiểm tra `is_revoked`, `expires_at` và `redeemed_count < max_redemptions`;
  - chèn `activation_redemptions` (vi phạm khóa duy nhất nghĩa là tài khoản này đã dùng mã);
  - tăng `redeemed_count`;
  - gọi `activateSubscription`.
- Sai mã 5 lần trong 10 phút thì khóa thao tác đổi mã của tài khoản 10 phút, để chống dò mã.

## 4. Kịch Bản Kiểm Thử

| ID | Tầng | Kịch bản | Kỳ vọng |
|---|---|---|---|
| TC-FEAT-TOEIC-012-01 | API | Khóa học viên có token còn hạn | Request kế tiếp 403 `ACCOUNT_LOCKED`; refresh cũng 403 |
| TC-FEAT-TOEIC-012-02 | API | 2 request song song cùng `Idempotency-Key` | 1 dòng `ai_usage_events` |
| TC-FEAT-TOEIC-012-03 | API | 3 request song song khác khóa, hạn mức còn 2 | Đúng 2 thành công, 1 nhận 429 |
| TC-FEAT-TOEIC-012-04 | API | Gemini trả lỗi | Event chuyển `REFUNDED`; lượt còn lại không đổi |
| TC-FEAT-TOEIC-012-05 | API | Mã `max_redemptions = 1`, 2 tài khoản đổi | Tài khoản 2 bị từ chối |
| TC-FEAT-TOEIC-012-06 | API | Đổi mã khi gói còn 5 ngày, mã 30 ngày | `end_date` = cũ + 30 ngày |
| TC-FEAT-TOEIC-012-07 | API | Duyệt / từ chối yêu cầu nâng cấp | Duyệt: gói kích hoạt; từ chối: lưu lý do, gói không đổi |
| TC-FEAT-TOEIC-012-08 | Job | Thuê bao quá hạn | `EXPIRED`, vai trò `USER`; số dòng tiến độ và sổ lỗi không đổi |
| TC-FEAT-TOEIC-012-09 | API | `GET /analytics/operations` | Lượt AI theo ngày khớp truy vấn SQL; học viên thường nhận 403 |
| TC-FEAT-TOEIC-012-10 | E2E | Admin tạo mã, học viên đổi mã trên web | Học viên thấy trạng thái Pro và hạn mức Pro |

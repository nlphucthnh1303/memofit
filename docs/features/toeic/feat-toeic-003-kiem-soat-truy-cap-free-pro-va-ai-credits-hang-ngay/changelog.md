---
id: features-toeic-feat-toeic-003-kiem-soat-truy-cap-free-pro-va-ai-credits-hang-ngay-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-003", "toeic", "kiem", "soat", "truy", "cap", "free", "pro", "credits", "hang", "ngay"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-003 - Kiểm soát truy cập Free/Pro và AI Credits hằng ngày

## [2026-11-27] Tài liệu hóa phần code đã viết (Unverified)
- Ghi nhận code hiện có (chưa commit):
  - `subscriptionGuard.service.js` với `getUserAccessContext` (PRO = role `PRO_USER` hoặc staff hoặc thuê bao `ACTIVE` còn hạn; cấp lại lượt khi qua 00:00 giờ máy chủ), `assertTierAccess` (403 `PRO_REQUIRED`), `consumeAiCredit` (403 `AI_CREDITS_EXHAUSTED`, trừ 1 lượt trước khi gọi Gemini); hạn mức đọc từ `system_configurations.FREE_DAILY_AI_CREDITS`, mặc định 5.
  - Endpoint mới `GET /api/v1/toeic/access-context`; login và `GET /users/me` trả thêm `isPro`, `aiCreditsRemaining`.
  - Migration thêm `users.ai_credits_remaining`, `users.ai_credits_reset_at` và cột `access_tier` trên 8 bảng nội dung (speaking prompt mặc định `PRO`).
  - Web: `gameStore.isPro`/`aiCreditsRemaining`/`refreshAccessContext`, `toeicService.getAccessContext`, Header hiển thị lượt AI hoặc "AI Không giới hạn" và mở PaymentModal.
- Thay thế tài liệu cũ đã xóa: Không.
- Rủi ro mở: 13 mục, xem plan.md mục 4.

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Đối chiếu với `docs/architecture/memofit-business-spec.md`, 13 BR: Đáp ứng 0 · Một phần 7 (BR-SYS-03, BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-08, BR-LIM-04) · Chưa có 2 (BR-ADM-11, BR-ADM-13) · Mâu thuẫn 4 (BR-PAY-05, BR-PAY-06, BR-PAY-07, BR-LIM-03). Phân loại: Lệch đặc tả.
- Mô hình đích: hạn mức tách theo tính năng (chấm Viết/Nói, trợ lý, AI sinh bài khắc phục chỉ Pro), Pro có trần, hết hạn Pro tự hạ quyền và giữ dữ liệu. Điểm chờ chốt: OQ-06, OQ-07, OQ-08, OQ-16, OQ-17.
- Gói, hạn mức theo gói, voucher/mã kích hoạt và màn thống kê phía admin thuộc FEAT-TOEIC-012; tài liệu này chỉ ghi hiện trạng.
- Thêm rủi ro #14–#18, mục 6 "Đối Chiếu Đặc Tả Nghiệp Vụ" trong plan.md, ghi chú lệch đặc tả và TC-FEAT-TOEIC-003-13..23 trong technical-spec.md.
- Trạng thái giữ nguyên: Unverified.

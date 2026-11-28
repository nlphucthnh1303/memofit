---
id: features-toeic-feat-toeic-002-khung-dieu-huong-9-tab-va-bo-ui-shadcn-memofit-web-changelog
layer: 3-leaf
keywords: ["FEAT-TOEIC-002", "toeic", "khung", "dieu", "huong", "tab", "shadcn", "memofit", "web"]
related_code: []
ai_links: []
---

# Changelog: FEAT-TOEIC-002 - Khung điều hướng 9 tab và bộ UI shadcn (memofit-web)

## [2026-11-27] Tài liệu hóa phần code đã viết (Unverified)
- Ghi nhận code hiện có (chưa commit):
  - `App.tsx` render 9 view theo `activeTab` của `gameStore` (5 trụ cột TOEIC + adaptive, srs, exam, profile); xóa `RoadmapView`, `PathNode`, `LessonModal` cùng 5 bước bài học.
  - Layout mới: `navItems` có nhóm `skills`/`progress`, Sidebar 2 nhóm (từ lg), BottomNav chỉ 5 tab kỹ năng (dưới lg), Header thêm tiêu đề tab, badge lượt AI/PRO, nút mở PaymentModal.
  - Bộ UI shadcn `base-nova` (`@base-ui/react`, `cva`, package `cn`) thay `Button.tsx`/`Badge.tsx`/`Input.tsx`; tạo 21 file component trong `components/ui/`, `components.json`, alias `@/*`, token sáng/tối mới, `hooks/useSpeech.ts`.
  - Kiểm tra tĩnh khi viết tài liệu: `tsc --noEmit` (app + node) và `oxlint` exit 0; chưa có kiểm chứng trên trình duyệt hay E2E.
- Thay thế tài liệu cũ đã xóa: FEAT-UI-001, FEAT-UI-002, FEAT-UI-003, FEAT-UI-004, FEAT-UI-005, FEAT-UIWEB-007, FEAT-UIWEB-008.
- Rủi ro mở: 12 mục, xem plan.md mục 4.

## [2026-11-27] Đối chiếu đặc tả nghiệp vụ
- Đối chiếu với `docs/architecture/memofit-business-spec.md`, 5 BR: Đáp ứng 0 · Một phần 3 (BR-SYS-01, BR-ONB-01, BR-LIM-03) · Chưa có 1 (BR-ONB-02) · Mâu thuẫn 1 (BR-FND-02). Phân loại: Lệch đặc tả.
- Ngoài phạm vi đặc tả (OQ-19): tab Thi thử, streak, badge CEFR, video. Hướng thiết kế (OQ-20) chốt ở FEAT-TOEIC-001.
- Dashboard và chọn Hệ 2/4 kỹ năng thuộc FEAT-TOEIC-011; tài liệu này chỉ ghi hiện trạng khung điều hướng.
- Thêm rủi ro #13–#18 (gồm 3 phát hiện review giao diện 2026-11-27), mục 6 "Đối Chiếu Đặc Tả Nghiệp Vụ" trong plan.md, ghi chú lệch đặc tả và TC-FEAT-TOEIC-002-13..18 trong technical-spec.md.
- Trạng thái giữ nguyên: Unverified.

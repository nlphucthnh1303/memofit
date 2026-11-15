---
name: plan-feature
description: Lập kế hoạch tính năng, tự động cấp phát mã FEAT-[MODULE]-[NUMBER] qua feature_db.py, thẩm định Token Tiering, chọn Design Pattern chuẩn hóa và lưu tại docs/features/. Tuyệt đối chưa sinh mã nguồn trong bước này.
---

# Skill `/plan-feature` — Lập Kế Hoạch Tính Năng & Cấp Phát Feature Code

## 1. Mục Đích
Khảo sát nghiệp vụ, tự động sinh mã `FEAT-[MODULE]-[NUMBER]`, thẩm định Token Tiering, xác định **Design Pattern áp dụng** và xuất bản bộ 4 tài liệu chuẩn tại `docs/features/[module]/[code]-[slug]/` gồm: `plan.md`, `technical-spec.md`, `test-spec.md` và `changelog.md`.

---

## 2. Quy Trình Thực Thi 6 Bước

### Bước 1: Tự Động Cấp Phát Mã Định Danh Duy Nhất
Chạy lệnh CLI:
```bash
python3 .agents/scripts/feature_db.py create --module "<MODULE>" --title "<Feature Title>"
```
Lệnh này sẽ tự động:
- Cấp phát mã `FEAT-[MODULE]-[NUMBER]` mới (ví dụ: `FEAT-AUTH-002`).
- Tạo thư mục `docs/features/[module]/[feature-code]-[slug]/`.
- Khởi tạo mẫu `plan.md`, `technical-spec.md`, `test-spec.md`, và `changelog.md`.
- Ghi nhận vào `docs/features/features-db.json`.

### Bước 2: Tư Duy Phản Biện & Phân Rã 5 Tầng (5-Layer Decomposition)
Chất vấn yêu cầu, loại bỏ tính năng thừa thãi (anti-slop) và phân rã:
1. **Tầng 0 (Bản chất nghiệp vụ)**: Xác định giá trị thực tế của tính năng.
2. **Tầng 1 (Quét toàn diện phạm vi)**: Kiểm kê DB, APIs, Frontend State, UI components.
3. **Tầng 2 (Cây phụ thuộc & Tác động lan truyền)**: Xác định các điểm gãy vỡ tiềm tàng.
4. **Tầng 3 (Nguyên nhân gốc rễ & Giả định ngầm)**: Đào sâu 5 Whys.
5. **Tầng 4 (Rủi ro & Đánh đổi)**: Must-have vs Nice-to-have.
6. **Tầng 5 (Phân kỳ thực thi)**: Chi tiết từng bước DB -> Logic -> UI -> E2E verify.

### Bước 3: Lựa Chọn & Thiết Kế Design Pattern Chuẩn Hóa
Dựa trên tính chất của tính năng, bắt buộc xác định rõ Design Pattern áp dụng (tham chiếu từ `.agents/skills/`):
- **Phía Backend (`memofit-api`)**:
  - `Strategy Pattern`: Khi xử lý nhiều dạng câu hỏi (Flashcard, Cloze, Scramble) hoặc phương thức thanh toán.
  - `Repository / Service Pattern`: Tách biệt Controller $\rightarrow$ Service $\rightarrow$ Prisma ORM.
  - `Factory Pattern`: Tạo prompt Gemini AI theo cấp độ CEFR và loại bài tập.
- **Phía Frontend (`memofit-web` / `memofit-admin`)**:
  - `compound-pattern`: Dùng cho component phối hợp trạng thái ngầm định (Stepper 3 bước của Unit, Accordion, Modal).
  - `presentational-container-pattern`: Tách biệt triệt để phần Render View (UI/Motion) và Data Logic (Hooks/API caller).
  - `hooks-pattern`: Trích xuất custom hook chia sẻ stateful logic (`useSM2`, `useSpeech`, `useAudio`).
  - `ai-ui-patterns`: Thiết kế UI tương tác AI (Streaming feedback, grammar correction popover).
  - `react-render-optimization`: Chiến lược chống re-render thừa, memoization và tối ưu hiệu năng.

### Bước 4: Đánh Giá Token Economy Tiering
Thẩm định và điền vào đầu `plan.md`:
- 🟢 **LOW**: CSS, text, i18n, sửa logic 1 file. Model khuyến nghị: `Flash` / `Flash-Lite`.
- 🟡 **MEDIUM**: CRUD, Modal form, bộ lọc, 2-4 files. Model khuyến nghị: `Flash` (Thinking Medium).
- 🔴 **HIGH**: Auth, RBAC, Migration DB lớn, tái cấu trúc luồng đa repo. Model khuyến nghị: `Pro` (Thinking High).

### Bước 5: Hoàn Thiện Bộ Tài Liệu Kế Hoạch (`plan.md`, `technical-spec.md`, `test-spec.md`)
- `plan.md`: Điền Design Pattern đã chọn, Token Tier, File Matrix (file tạo mới, file sửa đổi).
- `technical-spec.md`: Đặc tả API contracts (kebab-case danh từ số nhiều), Swagger specs, DTOs, Mermaid diagram.
- `test-spec.md`: Lập sẵn kịch bản kiểm thử chống làm tắt (Zero Mock, Zero Hardcode, Zero Fallback, DB persistence verification).

### Bước 6: Báo Cáo Kế Hoạch Cho Người Dùng
- Báo cáo ngắn gọn mã tính năng, phạm vi, Design Pattern áp dụng, token tier khuyến nghị và đường dẫn file `file://...`.
- Nếu có thay đổi UI: xin phép xác nhận từ người dùng.
- **Tuyệt đối chưa sửa đổi mã nguồn** trong bước này.

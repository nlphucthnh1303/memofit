---
id: features-toeic-feat-toeic-001-ke-hoach-xac-minh-va-chot-ban-tai-cau-truc-toeic-4-ky-nang-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-001", "toeic", "hoach", "xac", "minh", "chot", "ban", "tai", "cau", "truc", "toeic", "nang"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-001 - Kế hoạch Xác minh và Chốt bản Tái cấu trúc TOEIC 4 Kỹ năng

- **Mã tính năng**: FEAT-TOEIC-001
- **Mục tiêu tính năng**: Bản tái cấu trúc "TOEIC 4 kỹ năng trên khung CEFR, 5 trụ cột" đã được viết vào cả 3 repo nhưng chưa commit, chưa chạy trên DB và chưa có test nào chứng minh nó hoạt động. Kế hoạch này đưa toàn bộ phần code đó từ trạng thái `Unverified` sang `Verified`. Mỗi tính năng chỉ được chuyển trạng thái khi có bằng chứng chạy thật (output test, response API, ảnh chụp màn hình).
- **Trạng thái**: Planned
- **Phạm vi phụ trách**: Full-stack (memofit-api, memofit-web, memofit-admin, e2e)
- **Tài liệu kiến trúc gốc**: `docs/architecture/toeic-4skills-system-architecture.md`, `docs/architecture/project-tabs-and-features-map.md`

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini Pro | Thinking: High
- **Lý do**: Phạm vi gồm 3 repo, khoảng 130 file chưa commit, 3 migration DB (có `ALTER TYPE ... ADD VALUE` trên enum), luồng trừ AI credit và khóa FREE/PRO, gọi Gemini ở 5 điểm. Lỗi ở tầng quyền hoặc credit ảnh hưởng trực tiếp tới doanh thu và bảo mật.
- **Hành động đề xuất cho bạn**: Chuyển sang chế độ Pro / Thinking cao trước khi chạy `/execute FEAT-TOEIC-001`. Các tính năng con có mức riêng, ghi trong `plan.md` của từng tính năng.

---

## 1. Danh Mục Tính Năng Thuộc Bản Tái Cấu Trúc

| Mã | Tính năng | Thay thế tài liệu cũ (đã xóa) | Thứ tự xác minh |
|---|---|---|---|
| FEAT-TOEIC-002 | Khung điều hướng 9 tab và bộ UI shadcn (memofit-web) | FEAT-UI-001..005, FEAT-UIWEB-007, FEAT-UIWEB-008 | 6 |
| FEAT-TOEIC-003 | Kiểm soát truy cập Free/Pro và AI Credits hằng ngày | Không | 1 |
| FEAT-TOEIC-004 | Nền tảng TOEIC: Unit → Lesson → Từ vựng & Ngữ pháp | FEAT-LEARNING-002, FEAT-LEARNING-003, FEAT-UIWEB-009 | 3 |
| FEAT-TOEIC-005 | Listening Part 1–4 và Dictation Levenshtein | Không | 3 |
| FEAT-TOEIC-006 | Reading Part 5–7 và gia sư AI Socratic | FEAT-AI-005, FEAT-UIWEB-013, FEAT-LEARNING-004, FEAT-UIWEB-010 (đã xóa); FEAT-AI-004 (giữ tài liệu, trạng thái `Superseded`) | 2 |
| FEAT-TOEIC-007 | Speaking Part 1–5 và AI chấm transcript | Không | 2 |
| FEAT-TOEIC-008 | Writing Part 1–3 và chấm Rubric AI | FEAT-WRITING-001 | 2 |
| FEAT-TOEIC-009 | Vòng lặp thích ứng theo lỗi sai (Adaptive Loop) | Không | 4 |
| FEAT-TOEIC-010 | Template Bank 3 lớp và sinh đề đồng dạng (TOEIC Studio Admin) | Không | 5 |
| FEAT-TOEIC-011 | Onboarding chọn hệ kỹ năng, Dashboard, Daily Mix và bản đồ điểm yếu (mới, Planned) | Sẽ thay FEAT-UIWEB-006 | 7 |
| FEAT-TOEIC-012 | Quản trị học viên, gói & hạn mức AI, duyệt nâng cấp, mã kích hoạt, thống kê vận hành (mới, Planned) | Sẽ thay phần lệch của FEAT-BILLING-001..004, FEAT-PAYMENT-003 | 7 |
| FEAT-TOEIC-013 | Ngữ pháp cốt lõi và bài kiểm tra nhanh 3–5 câu (mới, Planned) | Không | 8 |
| FEAT-TOEIC-014 | Ôn tập ngắt quãng 3 mức Quên / Khó nhớ / Đã thuộc (mới, Planned) | Sẽ thay FEAT-SRS-001/002, FEAT-UIWEB-015/016 | 8 |

Mã 011–014 được tạo ngày 2026-11-27 để phủ các quy tắc của đặc tả nghiệp vụ (`docs/architecture/memofit-business-spec.md`) chưa có tính năng nào phụ trách.

Các tài liệu cũ bị xóa nhưng không có tính năng thay thế, vì code tương ứng đã bị gỡ khỏi web:

| Mã cũ | Lý do |
|---|---|
| FEAT-LEARNING-001 | Web không còn gọi `POST /curriculum/stages/:id/session/start` và `/complete` (API vẫn còn, thành code chết) |
| FEAT-LEARNING-005, FEAT-UIWEB-011 | `WordScrambleExercise.tsx` đã bị xóa |
| FEAT-LEARNING-006, FEAT-UIWEB-012 | Bước dịch câu trong `LessonModal.tsx` đã bị xóa |
| FEAT-LEARNING-007, FEAT-UIWEB-014 | `VictorySummaryView.tsx` đã bị xóa |
| FEAT-MEDIA-003, FEAT-UIWEB-018, FEAT-UIWEB-019 | `features/video/VideoView.tsx` không còn được render ở `App.tsx` |

Tài liệu của các phần còn lại (Auth, RBAC, Config, SM-2, Exam, Billing, PayOS, CRM, Admin CMS, Analytics) được giữ và đã rà soát theo đặc tả ngày 2026-11-27: mỗi `plan.md` có khối "Đối chiếu đặc tả nghiệp vụ", trạng thái trong features-db đổi thành `Unverified`, `Rework`, `OutOfScope` (chờ OQ-19) hoặc `Superseded`. Chi tiết: `docs/audit/2026-11-27-docs-business-review.md`.

---

## 2. Bằng Chứng Đã Có (2026-11-27)

| Kiểm tra | Lệnh | Kết quả |
|---|---|---|
| Prisma schema | `cd memofit-api && npx prisma validate` | Hợp lệ |
| API khởi tạo được | `node -e "require('./src/app')"` | Load OK, mount `/api/v1/toeic`, `/writing-prompts`, `/writing-submissions` |
| Type web | `cd memofit-web && npx tsc -p tsconfig.app.json --noEmit` | Không lỗi |
| Type admin | `cd memofit-admin && npx tsc -p tsconfig.app.json --noEmit` | Không lỗi |
| ESLint web | `npx eslint src` | Không chạy được: thiếu `eslint.config.*` |
| Trạng thái migration | `npx prisma migrate status` | Lần 1 không kết nối được DB; lần 2 (sau khi khởi động Postgres) báo "Database schema is up to date!" trên DB dev. Chưa chạy seed hay kiểm thử trên DB này. |
| API test | `npm test` | Không có test (`"test": "echo ... exit 1"`) |
| E2E | `e2e/specs` | 10 spec; chưa có spec cho Listening, Reading, Adaptive, TOEIC Studio; spec 04 (video) đã đánh dấu ngoài MVP |

Kết luận: code biên dịch được, nhưng chưa có bằng chứng nào cho thấy nó chạy đúng.

---

## 3. Quyết Định Cần Chốt Trước (Chặn Giai Đoạn 5)

| # | Câu hỏi | Ảnh hưởng |
|---|---|---|
| Q1 | Hướng thiết kế: "Duolingo-Inspired" (mục 5 tài liệu kiến trúc TOEIC) hay tối giản (commit `31656a6`, shadcn)? | FEAT-TOEIC-002 và toàn bộ UI các trụ cột |
| Q2 | Phạm vi MVP: bản audit 2026-11-21 (mục 6, P3) khuyên ẩn Luyện viết và đóng băng Video/Exam/Payment. Bản tái cấu trúc lại thêm Speaking, Adaptive và Paywall AI Credits. Giữ cả, hay ẩn bớt? | Thứ tự xác minh, phạm vi E2E |
| Q3 | Video web: gỡ hẳn `features/video/` hay gắn lại vào tab? | Code chết trong web |
| Q4 | Admin "Khung CEFR (Legacy)" và "Ải & Bài Đọc (Legacy)": giữ hay gỡ cùng API `/curriculum/stages/:id/session/*`? | Tài liệu FEAT-CURRICULUM-002/003, FEAT-UIADM-002..005 |
| Q5 | Các điểm chờ chốt của đặc tả nghiệp vụ: OQ-01..OQ-20 (Phụ lục B của `memofit-business-spec.md`) và các OQ mới trong báo cáo rà soát 2026-11-27. Q1 trùng OQ-20; Q2, Q3, Q4 là các mục con của OQ-19. | Mọi tính năng 002–014 |

---

## 4. Lộ Trình Thực Hiện

### Giai đoạn 1 · Dựng môi trường chạy thật
1. `./memofit run`: khởi động Postgres tại `~/.local/share/memofit/pgdata`, socket `/tmp`.
2. Sao lưu DB hiện có: `pg_dump -h /tmp -U postgres memofit_db > ~/memofit_db_before_toeic.sql`.
3. `cd memofit-api && npx prisma migrate status`: ghi lại các migration chưa áp dụng.
4. Áp dụng migration trên **bản sao** DB trước (`createdb -T memofit_db memofit_db_verify`, trỏ `DATABASE_URL` sang bản sao), sau đó mới áp dụng trên DB chính:
   - `20261125150017_add_writing_studio`
   - `20261126140834_add_toeic_4skills_and_adaptive` (thêm 14 giá trị enum `question_mode`)
   - `20261126145631_add_foundation_units_lessons_vocab_image`
5. Chạy chuỗi seed `seed_master.js` → `seed_toeic_4skills.js` → `seed_foundation_units.js`. Chạy lần hai để kiểm tra seed có idempotent không.
6. Bằng chứng cần lưu: output `migrate status` sạch, số bản ghi từng bảng mới (`foundation_units`, `foundation_lessons`, `speaking_prompts`, `user_error_logs`, `questions WHERE is_reference`).

### Giai đoạn 2 · Kiểm tra API và quyền (ưu tiên cao nhất)
1. Mở rộng `e2e/specs/09-api-access-control.spec.ts` (hoặc tạo `11-toeic-api.spec.ts`) để gọi từng endpoint trong `technical-spec.md` mục 2, với 4 vai trò: không token, learner FREE, learner PRO, staff.
2. Kiểm tra bắt buộc:
   - 401 khi không có token trên toàn bộ `/api/v1/toeic/*`.
   - 403 khi learner gọi route `STAFF_CONTENT` / `STAFF_ADMIN`.
   - Nội dung `access_tier = PRO` bị khóa với learner FREE **ở server** (không chỉ ẩn trên UI).
   - Đáp án không lộ trong response `GET /toeic/practice`.
   - Hạn mức AI theo tính năng (BR-PAY-05..07, OQ-06): mỗi lần chấm / hỏi trợ lý / sinh bài tính đúng 1 lượt của tính năng đó, hết lượt thì bị chặn, reset 00:00 giờ Việt Nam, Pro có trần riêng, gọi song song hoặc nộp lặp không vượt hạn mức. Hiện trạng code (một quỹ chung, PRO không giới hạn) là lệch đặc tả, xem FEAT-TOEIC-003 và 012.
   - Gemini lỗi hoặc thiếu API key: trả lỗi thật, không có nội dung giả, credit không bị trừ oan.
   - Learner A không đọc, sửa, xóa được dữ liệu của learner B (writing/speaking submissions, error logs).
3. Thứ tự: FEAT-TOEIC-003 → 006/007/008 (có gọi AI) → 004/005 → 009 → 010.

### Giai đoạn 3 · E2E giao diện theo trụ cột
1. Cập nhật `02-curriculum-learning-loop.spec.ts` cho luồng Foundation (Unit → Lesson → Từ vựng).
2. Tạo spec mới: Listening (dictation có tô màu diff), Reading (mở AI Tutor), Speaking (nhập tay dự phòng khi không có Web Speech), Writing (lưu nháp → chấm), Adaptive (Daily Mix → sinh drill → resolve), Admin TOEIC Studio (CRUD unit/lesson, sinh đề đồng dạng → duyệt → học viên mới thấy).
3. Gỡ hoặc viết lại `04-video-bilingual-subtitles.spec.ts` theo quyết định Q3.
4. Chạy `cd e2e && npx playwright test`. Lưu báo cáo HTML.

### Giai đoạn 4 · Sửa lỗi
1. Gom mục "Rủi Ro & Điểm Cần Xác Minh" (mục 4) trong `plan.md` của FEAT-TOEIC-002..010, cộng với lỗi phát hiện ở giai đoạn 2–3.
2. Sửa theo thứ tự: bảo mật / quyền → mất dữ liệu / credit → lỗi 500 → sai nghiệp vụ → UI.
3. Mỗi lỗi sửa qua `/fix-bug <ui|logic> FEAT-TOEIC-0XX`, kèm một test tái hiện lỗi chạy đỏ trước khi sửa và xanh sau khi sửa.
4. Chạy `python3 .agents/scripts/lint_rules.py --files <changed_files>` trước khi chốt.

### Giai đoạn 4b · Đưa code về đúng đặc tả nghiệp vụ
1. Chạy sau khi chủ dự án chốt các OQ ở Q5.
2. Thực hiện danh sách "Việc cần làm theo đặc tả" trong mục "Đối Chiếu Đặc Tả Nghiệp Vụ" của từng `plan.md` FEAT-TOEIC-002..010, theo thứ tự của `docs/architecture/toeic-target-architecture.md` mục 7: lỗ hổng quyền và lộ đáp án → hạn mức theo tính năng → vòng đời câu hỏi → Dashboard và sổ lỗi tự đóng → ngữ pháp và ôn tập 3 mức → các Part còn thiếu → quản trị thương mại.
3. Triển khai FEAT-TOEIC-011..014 qua `/execute`.

### Giai đoạn 5 · Dọn dẹp theo quyết định
1. Áp dụng Q1–Q4: gỡ code chết (video web, API stage session, admin legacy) nếu được duyệt.
2. Thêm `eslint.config.js` cho memofit-web, sửa lỗi lint phát sinh.
3. Cập nhật 2 tài liệu kiến trúc cho khớp với code sau khi sửa.

### Giai đoạn 6 · Chốt và commit
1. Commit tách theo repo và theo tính năng: migration + seed → API → web → admin → e2e → docs.
2. Chuyển trạng thái từng mã sang `Verified` bằng `python3 .agents/scripts/feature_db.py update-status FEAT-TOEIC-0XX Verified`, chỉ khi spec tương ứng pass. Ghi đường dẫn báo cáo test vào `changelog.md` của tính năng.
3. FEAT-TOEIC-001 chuyển sang `Completed` khi FEAT-TOEIC-002..014 đều `Verified`.

---

## 5. Tiêu Chí Hoàn Thành

- `prisma migrate status` sạch trên DB chính, seed chạy 2 lần không lỗi.
- Toàn bộ spec E2E pass trên DB vừa seed, không bỏ qua spec nào ngoài những spec đã được duyệt là ngoài phạm vi.
- Không còn rủi ro mức Cao nào đang mở trong FEAT-TOEIC-002..010.
- Không có nội dung giả (fallback) khi AI lỗi. Credit không bị trừ khi AI lỗi.
- Mọi quy tắc `BR-*` của đặc tả nghiệp vụ ở mức "Đáp ứng" trong bảng đối chiếu của tính năng phụ trách, trừ quy tắc đã được chủ dự án cho hoãn.
- Code đã commit, tài liệu kiến trúc khớp với code.

---

## 6. Ràng Buộc Kỹ Thuật & Quy Chuẩn Bắt Buộc
- Tuyệt đối không viết comment trong code (Zero-Comment Policy).
- Naming conventions: camelCase cho biến/hàm, PascalCase cho Class/Type, kebab-case cho API.
- Không tự ý thêm layout, component, modal, helperText ngoài yêu cầu.
- Không đánh dấu `Verified` hay `Completed` khi chưa có output test chứng minh.
- Thực thi qua `/execute FEAT-TOEIC-001`; sửa lỗi qua `/fix-bug`.

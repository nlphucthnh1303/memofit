---
id: features-toeic-feat-toeic-014-on-tap-ngat-quang-3-muc-quen-kho-nho-da-thuoc-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-014", "toeic", "tap", "ngat", "quang", "muc", "quen", "kho", "nho", "thuoc"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-014 - Ôn tập ngắt quãng 3 mức Quên, Khó nhớ, Đã thuộc

- **Mã tính năng**: FEAT-TOEIC-014
- **Mục tiêu tính năng**: Thay thuật toán SM-2 bốn mức (Học lại / Khó / Tốt / Dễ) bằng thang tự đánh giá 3 mức của đặc tả: **Quên / Khó nhớ / Đã thuộc**.
  - Từ bị đánh "Quên" quay lại ngay trong phiên và vào ngày hôm sau, đồng thời được ghi vào Sổ lỗi.
  - Từ "Đã thuộc" giãn lịch **3 → 7 → 14 ngày**.
  - Việc tự đánh giá diễn ra ngay trên flashcard của Nền tảng.
- **Trạng thái**: Planned
- **Phạm vi phụ trách**: Full-stack (memofit-api, memofit-web). Admin chỉ đổi khóa cấu hình hệ thống.
- **Kế hoạch tổng**: FEAT-TOEIC-001
- **Nguồn nghiệp vụ**: BR-FND-02, BR-ADP-01 (nguồn "Quên"), BR-ONB-03 (từ sắp quên cho Daily Mix), BR-ONB-04 (chủ đề hay quên)
- **Kiến trúc đích**: `docs/architecture/toeic-target-architecture.md`, mục 3 (hàng "Ôn tập ngắt quãng")
- **Điểm chờ chốt**: OQ-02 (lịch "Khó nhớ" và mốc sau 14 ngày), OQ-23 (bài luyện tập có còn đổi lịch ôn hay không, đề xuất mới ở mục 5)
- **Tài liệu cũ bị thay thế khi hoàn thành**: thuật toán trong FEAT-SRS-001/002 và màn ôn tập trong FEAT-UIWEB-015/016

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini Pro | Thinking: High
- **Lý do**:
  - Tính năng đổi thuật toán lõi ở 3 nơi đang gọi `calculateSM2`.
  - Phải chuyển đổi dữ liệu tiến độ của mọi học viên.
  - Ảnh hưởng số liệu của Dashboard, Daily Mix và sổ lỗi.
- **Hành động đề xuất cho bạn**: Chốt OQ-02 và OQ-23, chuyển sang chế độ Pro / Thinking cao, rồi chạy `/execute FEAT-TOEIC-014`.

---

## 1. Hiện Trạng Code (đọc ngày 2026-11-27)

| Hạng mục | Hiện trạng | Bằng chứng |
|---|---|---|
| Thuật toán | SM-2: chất lượng 0–5, hệ số dễ (`ease_factor`), khoảng lặp 1 → 6 ngày → nhân hệ số. Ngưỡng "đã thuộc" và khoảng tối đa đọc từ cấu hình `SM2_MASTERED_INTERVAL_DAYS`, `SRS_MAX_INTERVAL_DAYS`. | `memofit-api/src/services/sm2.service.js:3-11` |
| Nơi gọi SM-2 | Có 3 nơi: (1) màn ôn tập (`recordReview`); (2) nộp bài luyện TOEIC khi câu gắn từ vựng; (3) kết quả quiz của luồng ải học cũ. | `memofit-api/src/controllers/user_vocabulary_progress.controller.js:61-126`, `memofit-api/src/services/toeic.service.js:608`, `memofit-api/src/controllers/quiz_results.controller.js:106` |
| Giao diện ôn tập | Tab riêng "Ôn tập SM-2" với 4 nút: Học lại (1), Khó (2), Tốt (3), Dễ (5). | `memofit-web/src/features/srs/SrsFlashcardSession.tsx:27-30` |
| Flashcard Nền tảng | Chỉ lật thẻ tại chỗ, không ghi lịch ôn (theo rà soát FEAT-TOEIC-004). | `memofit-web/src/features/foundation/FoundationView.tsx` |
| Lưu trữ | `user_vocabulary_progress` gồm `repetitions`, `interval_days`, `ease_factor`, `next_review_date`, `status` (`learning` / `mastered` / `warning` / `expired`). | `memofit-api/prisma/schema.prisma` (model `user_vocabulary_progress`) |
| Sổ lỗi | Đánh giá thấp ở màn ôn tập không ghi vào `user_error_logs` (theo rà soát FEAT-TOEIC-009, rủi ro #19). | `memofit-api/src/controllers/user_vocabulary_progress.controller.js:61-126` |

---

## 2. Danh Sách File (File Matrix)

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| API · DB | `memofit-api/prisma/schema.prisma` | Modified | Thêm `srs_step`, `last_rating`, `forgot_count`, `last_reviewed_day` vào `user_vocabulary_progress` |
| API · DB | `memofit-api/prisma/migrations/<timestamp>_srs_three_level_ladder/migration.sql` | Created | Thêm cột, chuyển tiến độ SM-2 sang bậc, thêm cấu hình mới |
| API · Service | `memofit-api/src/services/srsLadder.service.js` | Created | Tính lịch ôn theo 3 mức |
| API · Service | `memofit-api/src/services/sm2.service.js` | Deleted (sau khi chuyển xong) | Gỡ SM-2 |
| API · Controller | `memofit-api/src/controllers/user_vocabulary_progress.controller.js` | Modified | `recordReview` nhận `rating` dạng `FORGOT` / `HARD` / `KNOWN`; ghi sổ lỗi khi `FORGOT` |
| API · Service | `memofit-api/src/services/toeic.service.js` | Modified | Bỏ hoặc đổi chỗ gọi SM-2 khi nộp bài (theo OQ-23) |
| API · Controller | `memofit-api/src/controllers/quiz_results.controller.js` | Modified | Bỏ chỗ gọi SM-2 của luồng cũ, hoặc đóng băng luồng cũ theo OQ-19 |
| API · Service | `memofit-api/src/services/errorAdaptive.service.js` | Modified | Nguồn lỗi `FORGOT` gắn nhãn Từ vựng yếu |
| Web · Ôn tập | `memofit-web/src/features/srs/SrsFlashcardSession.tsx` | Modified | 3 nút; thẻ "Quên" được xếp lại cuối phiên |
| Web · Nền tảng | `memofit-web/src/features/foundation/FoundationView.tsx` | Modified | Flashcard trong bài học có 3 nút tự đánh giá |
| Web · Khung | `memofit-web/src/components/layout/navItems.ts` | Modified | Đổi nhãn "Ôn tập SM-2" thành "Ôn tập ngắt quãng"; vị trí theo FEAT-TOEIC-002 |
| Web · Service | `memofit-web/src/services/srsService.ts` | Modified | Kiểu `rating` mới |
| Admin · Cấu hình | `memofit-admin/src/app/components/global-configs/` | Modified | Thay khóa SM-2 bằng `SRS_LADDER_DAYS`, `SRS_MASTERED_REVIEW_DAYS` |
| E2E | `e2e/specs/03-srs-spaced-repetition.spec.ts` | Modified | Kịch bản 3 mức |

---

## 3. Chi Tiết API

### API chỉnh sửa
- **`POST /api/v1/user-vocabulary-progress/review`**
  - Body: `{ "vocabulary_id": 12, "rating": "FORGOT" | "HARD" | "KNOWN", "study_time_seconds": 8 }`.
  - Response: `{ "progress": { "srsStep": 1, "nextReviewDate": "2026-11-30", "status": "learning", "requeueInSession": false } }`.
  - `requeueInSession = true` khi `rating = FORGOT`; web đưa thẻ về cuối hàng đợi của phiên.
  - Giá trị số cũ (1/2/3/5) trả 400 sau khi web đã chuyển.
- **`GET /api/v1/user-vocabulary-progress/due`**: không đổi đường dẫn. "Đến hạn" là `next_review_date` nhỏ hơn hoặc bằng cuối ngày hôm nay theo giờ Việt Nam.

---

## 4. Phương Án & Từng Bước Thực Hiện

### 4.1. Lịch ôn (theo đề xuất mặc định của OQ-02)

| Đánh giá | Bậc mới | Lần ôn tiếp | Ghi chú |
|---|---|---|---|
| Quên | 0 | Ngay trong phiên (cuối hàng đợi) và 00:00 ngày hôm sau | `forgot_count + 1`; ghi lỗi Từ vựng yếu vào sổ lỗi (BR-ADP-01) |
| Khó nhớ | Giữ nguyên | +1 ngày nếu lần trước không phải "Khó nhớ"; +3 ngày nếu đã "Khó nhớ" liên tiếp | Không tăng bậc |
| Đã thuộc | Bậc + 1 | Bậc 1 → +3 ngày; bậc 2 → +7 ngày; bậc 3 → +14 ngày | Đạt bậc 3 và lại "Đã thuộc" → `mastered`, nhắc lại sau 30 ngày |

- Các mốc 3, 7, 14 đọc từ cấu hình `SRS_LADDER_DAYS = "3,7,14"`; mốc 30 đọc từ `SRS_MASTERED_REVIEW_DAYS`.
- Mọi phép tính ngày dùng `Asia/Ho_Chi_Minh`.

### 4.2. Tầng dữ liệu
1. Thêm cột: `srs_step Int @default(0)`, `last_rating String? @db.VarChar(10)`, `forgot_count Int @default(0)`, `last_reviewed_day DateTime? @db.Date`.
2. Chuyển tiến độ cũ theo `interval_days`:
   - < 3 → bậc 0;
   - 3–6 → bậc 1;
   - 7–13 → bậc 2;
   - ≥ 14 → bậc 3.

   `status = mastered` giữ nguyên. `next_review_date` giữ nguyên để học viên không mất lịch.
3. `ease_factor` và `repetitions` được giữ tới khi xác nhận không còn nơi đọc, rồi gỡ trong một migration sau.

### 4.3. Tầng logic
1. Viết `srsLadder.service.js` gồm hàm thuần `nextSchedule(currentProgress, rating, today, config)`, có kiểm thử đơn vị cho mọi dòng của bảng 4.1.
2. `recordReview`:
   - Cập nhật tiến độ.
   - Khi `FORGOT`, ghi `user_error_logs` gắn nhãn Từ vựng yếu với `vocabulary_id`, gộp theo khóa từ vựng như các lỗi khác.
   - Ghi hoạt động ngày.
   - Toàn bộ nằm trong 1 transaction.
3. Bài luyện tập theo OQ-23 (đề xuất mặc định): trả lời câu gắn từ vựng **không** đổi lịch ôn nữa, chỉ ghi lỗi khi sai. Lịch ôn chỉ do học viên tự đánh giá, đúng câu chữ của BR-FND-02.
4. Cung cấp số liệu cho FEAT-TOEIC-011: số từ đến hạn hôm nay (Daily Mix) và `forgot_count` theo bài Nền tảng (bản đồ điểm yếu).

### 4.4. Tầng giao diện
1. Thẻ ôn tập có 3 nút "Quên", "Khó nhớ", "Đã thuộc", phím tắt 1–3. Nút bị khóa khi đang gửi để không ghi 2 lần cho cùng 1 thẻ.
2. Thẻ "Quên" được đưa về cuối hàng đợi của phiên. Phiên kết thúc khi mọi thẻ đã được đánh giá ít nhất một lần khác "Quên", hoặc khi học viên chủ động kết thúc.
3. Flashcard trong bài học Nền tảng dùng cùng 3 nút. Đặc tả đặt việc ôn tập ngắt quãng trong Nền tảng; vị trí tab do FEAT-TOEIC-002 chốt theo OQ-02.

---

## 5. Tiêu Chí Chấp Nhận & Điểm Chờ Chốt

| Mã | Quy tắc | Tiêu chí |
|---|---|---|
| AC-01 | BR-FND-02 | Sau mỗi thẻ có đúng 3 lựa chọn Quên / Khó nhớ / Đã thuộc, ở cả màn ôn tập và flashcard Nền tảng. |
| AC-02 | BR-FND-02 | Thẻ "Quên" xuất hiện lại trong cùng phiên và đến hạn vào ngày hôm sau. |
| AC-03 | BR-FND-02 | Ba lần "Đã thuộc" liên tiếp cho các khoảng 3, 7, 14 ngày. |
| AC-04 | BR-ADP-01 | Mỗi lần "Quên" tạo hoặc gộp đúng 1 lỗi Từ vựng yếu trong sổ lỗi. |
| AC-05 | Chuyển đổi dữ liệu | Không học viên nào mất `next_review_date` sau migration; số từ `mastered` trước và sau bằng nhau. |

**Đề xuất OQ-23 (mới, chờ chốt)**: trả lời đúng/sai một câu luyện tập có gắn từ vựng có được đổi lịch ôn của từ đó không. Đặc tả chỉ mô tả lịch ôn theo tự đánh giá. Mặc định đề xuất: không đổi lịch; trả lời sai chỉ ghi sổ lỗi.

## 6. Rủi Ro & Điểm Cần Xác Minh
1. Chuyển đổi theo `interval_days` là xấp xỉ, và học viên có thể thấy số từ đến hạn thay đổi ngay sau khi phát hành.
2. `quiz_results.controller.js` thuộc luồng ải học cũ. Nếu luồng này còn được gọi (OQ-19), phải quyết định nó dùng thang nào.
3. Phím tắt 4 ("Dễ") đang có trong E2E `03-srs-spaced-repetition.spec.ts`, nên spec cần viết lại.
4. Số lượng lỗi "Quên" có thể lớn và làm sổ lỗi bị ngợp. Gộp theo `vocabulary_id` là bắt buộc.

## 7. Ràng Buộc Kỹ Thuật & Quy Chuẩn Bắt Buộc
- Tuyệt đối không viết comment trong code (Zero-Comment Policy).
- Naming conventions: camelCase cho biến/hàm, PascalCase cho Class/Type, kebab-case cho API.
- Không thêm layout, component, modal hay helperText ngoài mục 4.4.
- Không đánh dấu `Verified` hay `Completed` khi chưa có output test chứng minh.
- Thực thi qua `/execute FEAT-TOEIC-014`.

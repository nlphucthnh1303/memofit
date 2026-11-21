---
id: audit-2026-11-21-reality-check
layer: 3-leaf
keywords: ["audit", "reality-check", "scorecard", "security", "sm-2", "mvp", "triage"]
related_code: ["memofit-api", "memofit-web", "memofit-admin"]
ai_links: []
---

# Reality Check · Bảng Chấm Điểm Thực Tế 3 Repo (2026-11-21)

Phương pháp: chạy thật cả 3 app trên DB mới seed (`seed_master.js`), gọi trực tiếp API bằng cURL, đi qua UI bằng Playwright (desktop 1440px + mobile 390px), đối chiếu dữ liệu trong PostgreSQL. Không dựa vào `features-db.json` hay changelog.

Ký hiệu: ✅ chạy đúng · ⚠️ chạy nhưng có vấn đề · ❌ hỏng hoặc giả · 🔴 lỗ hổng bảo mật

## 1. Kết Luận Nhanh

- **Web học viên trông ổn hơn anh nghĩ**: giao diện sạch, nhất quán, tải dữ liệu thật từ API. Vấn đề nằm ở *logic phía sau* và nhiều chỗ *hiển thị số liệu giả*.
- **API có lỗ hổng nghiêm trọng**: ai cũng chiếm được mọi tài khoản (kể cả admin) mà không cần đăng nhập.
- **Vòng học lõi bị gãy**: trả lời đúng ở màn ôn tập SM-2 → lỗi 500, UI nuốt lỗi và vẫn chuyển thẻ.
- **Admin là hai app trộn vào nhau** (CMS + app học viên cũ), học viên đăng nhập được vào admin, phân quyền mâu thuẫn.
- **Bộ test E2E chưa từng chạy** (`e2e/` chưa cài dependency). 111 tính năng "Completed" không có bằng chứng.
- **Khuyến nghị: sửa, không viết lại.** Code nhỏ (~27k dòng), biên dịch sạch, schema hợp lệ, UI web là nền tốt.

## 2. API (`memofit-api`)

| Hạng mục | KQ | Bằng chứng |
|---|---|---|
| Đăng nhập, sai mật khẩu, body rỗng | ✅ | 200 / 401 / 400 đúng chuẩn |
| `GET /api/users` **không cần token** | 🔴 | Trả toàn bộ user kèm `password_hash` (bcrypt) |
| `PUT /api/users/:id` **không cần token** | 🔴 | Ghi được `password_hash`, `email`, `isOtpVerify` → chiếm tài khoản admin |
| `DELETE /api/users/:id`, `PUT /users/:id/otp-verify-id` không auth | 🔴 | Request đi thẳng tới Prisma |
| Học viên `DELETE /api/vocabularies/4` | 🔴 | 200, từ bị xoá mềm thật trong DB (đã khôi phục) |
| `POST /collections`, `/exam-questions`, `/quiz-sessions`, `/questions/generate-ai`, `/media/upload` không auth | 🔴 | `users.route.js:20-28`, `questions.route.js:17-19`, `media.route.js:8` |
| Lỗi 500 trả nguyên stack Prisma + đường dẫn file | 🔴 | Lộ cấu trúc server |
| Ôn tập SM-2 với rating ≥ 3 | ❌ | 500: `status: "reviewing"` không có trong enum `status_type` (`user_vocabulary_progress.controller.js:33`). Chỉ câu **sai** được lưu |
| Validate đầu vào | ❌ | `rating: 99`, `score: -50` được chấp nhận |
| AI phân tích lỗi ngữ pháp | ❌ | Gemini lỗi → trả câu soạn sẵn như thật (`ai.service.js:243`). Model hardcode `gemini-2.0-flash-lite`, `.env` ghi `gemini-1.5-pro` |
| AI sinh câu hỏi | ❌ | `mockMultipleChoice` / `mockClozeTest` khi không có AI |
| Checkout PayOS lỗi | 🔴 | Sinh QR giả trỏ STK hardcode `9876543210` (`subscription.service.js:80-86`) |
| `orderCode` | ❌ | 6 số cuối `Date.now()` → trùng sau ~16 phút |
| Phân quyền | ❌ | Hai hệ vai trò song song (`role=ADMIN` và `admin_role`), bảng roles rỗng. Admin seed bị 403 ở billing, analytics, prompt |
| Định dạng response | ⚠️ | 4 kiểu: `{success,data}`, `{message,data}`, `{status:'error'}`, 404 trả HTML |
| Hoàn thành ải | ⚠️ | Chạy, nhưng web luôn gửi `score: 100` (`LessonModal.tsx:93`); heatmap/ngày học không ghi nhận |
| Test tự động | ❌ | Không có |

## 3. Web Học Viên (`memofit-web`)

| Màn hình / luồng | KQ | Ghi chú |
|---|---|---|
| Landing, Login | ✅ | Sạch, rõ ràng |
| Bản đồ lộ trình, vào ải, bước 1-2 (flashcard, đọc hiểu) | ✅ | Dữ liệu thật từ API |
| Ôn tập SM-2 | ❌ | Bấm "Tốt" → API 500 → UI im lặng chuyển thẻ tiếp, học viên tưởng đã lưu |
| Header: streak 3, EXP 120, 5 tim | ❌ | Hardcode trong `stores/gameStore.ts`. API thật trả streak = 5 |
| Nhãn "TOEIC 750+" | ❌ | Hardcode `Header.tsx:20`, trong khi mục tiêu user là B1 |
| Luyện viết | ❌ | Bài tập là mảng tĩnh trong `WritingView.tsx` |
| Bảng xếp hạng | ❌ | Chỉ là placeholder trong `App.tsx` |
| Video | ⚠️ | Seed dùng video Big Buck Bunny với tiêu đề "Workplace Communication" |
| Hồ sơ, heatmap | ⚠️ | Hiện được, nhưng heatmap bị cắt (chỉ thấy tới Th8) và không bao giờ có dữ liệu |
| Mobile 390px | ⚠️ | Header tràn, avatar và nút đăng xuất bị cắt |
| Router | ⚠️ | Không có URL routing, chỉ dùng state tab → không reload/chia sẻ link được |

## 4. Admin (`memofit-admin`)

| Hạng mục | KQ | Ghi chú |
|---|---|---|
| Các trang render | ✅ | 20/21 trang tải không lỗi JS |
| Học viên đăng nhập vào admin | 🔴 | Thấy toàn bộ menu quản trị. `auth.guard.ts` chỉ kiểm tra có token, không kiểm tra vai trò |
| Trang "Tổng quan" | ❌ | Là dashboard học viên cũ (streak, từ cần ôn), không phải số liệu quản trị |
| Gói cước PRO | ❌ | API 403 nhưng UI hiện "Chưa có gói cước nào được tạo", trong khi DB có 3 gói |
| Thuê bao, đối soát PayOS, báo cáo điều hành, prompt | ❌ | 403 với tài khoản admin seed |
| Trang thừa từ app học viên | ❌ | Luyện tập, Kho từ vựng, Tạo câu hỏi, Cài đặt, `demo-ui` |
| Nhất quán UI | ⚠️ | Mỗi trang một kiểu header: "Quản lý lộ trình" dính sát sidebar và lặp tiêu đề; trang khác có padding |

## 5. Hạ Tầng & Quy Trình

| Hạng mục | KQ | Ghi chú |
|---|---|---|
| `./memofit run` | ⚠️ | DB nằm ở `/tmp/pgdata` → mất sạch mỗi lần reboot |
| `memofit_db` trên Postgres hệ thống | ⚠️ | Schema cũ 10 bảng, lệch với code |
| Bộ E2E `e2e/` (8 spec) | ❌ | Chưa cài dependency, chưa từng chạy |
| Seed | ⚠️ | 4 từ vựng, mỗi path 1 ải, 1 câu hỏi/ải → không đủ để thử sản phẩm thật |

## 6. Kế Hoạch Đề Xuất

**P0 · Bảo mật (làm ngay, trước mọi thứ khác)**
1. Đặt `authcheck` + `requireRole` cho mọi route ghi; khoá `/users` CRUD chỉ cho admin; bỏ `/otp-verify-id` công khai.
2. Không bao giờ trả `password_hash`; error handler trả lỗi chung, log chi tiết phía server.
3. Admin guard kiểm tra vai trò; chốt **một** mô hình vai trò duy nhất và seed đúng.

**P1 · Vòng học lõi chạy thật**
1. Sửa enum SM-2, validate `rating` 0-5 và `score` 0-100; web gửi điểm thật.
2. Header lấy streak, EXP từ API; xoá giá trị hardcode.
3. Xoá fallback giả cho AI và PayOS → lỗi thật + UI hiện trạng thái lỗi.
4. Ghi nhận hoạt động học vào analytics để heatmap/streak có dữ liệu.
5. Một spec E2E thật cho: đăng nhập → học ải → ôn SM-2 → DB đổi đúng. Không pass thì không xong.

**P2 · Dọn admin**
1. Xoá các trang học viên cũ và `demo-ui`; trang Tổng quan dùng số liệu quản trị.
2. Phân biệt rõ lỗi 403 với trạng thái rỗng.
3. Thống nhất một khung trang (header, padding, toolbar) cho mọi màn CRUD.

**P3 · Thu hẹp phạm vi**
- Ẩn Bảng xếp hạng và Luyện viết cho tới khi có dữ liệu thật; đóng băng Video, Exam, Payment cho tới khi P0-P2 xong.
- Chuyển DB dev khỏi `/tmp`; mở rộng seed đủ để thử sản phẩm.

## 7. Ảnh Chụp

| Màn | File |
|---|---|
| Web landing | ![](2026-11-21/web-desktop-01-landing.png) |
| Web sau đăng nhập (header giả) | ![](2026-11-21/web-desktop-03-after-login.png) |
| Ôn tập SM-2 sau lỗi 500 vẫn chuyển thẻ | ![](2026-11-21/srs-03.png) |
| Bài học bước 2 | ![](2026-11-21/lessonB-06.png) |
| Hồ sơ / heatmap bị cắt | ![](2026-11-21/web-desktop-09-profile.png) |
| Mobile header tràn | ![](2026-11-21/web-mobile-03-after-login.png) |
| Học viên vào được admin | ![](2026-11-21/admin-as-learner.png) |
| Admin tổng quan = dashboard học viên | ![](2026-11-21/admin-01-overview.png) |
| Lộ trình: header lệch | ![](2026-11-21/admin-04-curriculum_paths.png) |
| Gói cước: 403 hiển thị thành rỗng | ![](2026-11-21/admin-12-billing_plans.png) |
| CRM học viên | ![](2026-11-21/admin-15-crm_users.png) |

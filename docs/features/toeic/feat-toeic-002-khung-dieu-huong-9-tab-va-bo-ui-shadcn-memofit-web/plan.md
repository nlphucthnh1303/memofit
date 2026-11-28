---
id: features-toeic-feat-toeic-002-khung-dieu-huong-9-tab-va-bo-ui-shadcn-memofit-web-plan
layer: 2-spoke
keywords: ["FEAT-TOEIC-002", "toeic", "khung", "dieu", "huong", "tab", "shadcn", "memofit", "web"]
related_code: []
ai_links: []
---

# Implementation Plan: FEAT-TOEIC-002 - Khung điều hướng 9 tab và bộ UI shadcn (memofit-web)

- **Mã tính năng**: FEAT-TOEIC-002
- **Mục tiêu tính năng**: Thay bản đồ ải học (`RoadmapView` + `LessonModal`) bằng khung điều hướng 9 tab chạy theo state `activeTab` của Zustand (5 trụ cột TOEIC: Nền tảng, Listening, Reading, Speaking, Writing + 4 tab Ôn tập & Đánh giá: Mục tiêu & Lỗi sai, Ôn tập SM-2, Thi thử, Hồ sơ), gồm `Sidebar`, `BottomNav`, `Header`, `AppShell`. Đồng thời chuyển bộ component dùng chung sang shadcn/ui (style `base-nova` trên `@base-ui/react`) kèm bộ token màu/typography mới. Học viên vào thẳng từng kỹ năng; Header cho biết tab hiện tại, mục tiêu CEFR, chuỗi ngày học, lượt AI còn lại và lối mở gói PRO.
- **Trạng thái**: Unverified (code đã viết, chưa commit, chưa chạy kiểm chứng)
- **Phạm vi phụ trách**: Frontend — `memofit-web`
- **Kế hoạch tổng**: FEAT-TOEIC-001 (xác minh và chốt bản tái cấu trúc)
- **Thay thế tài liệu cũ**: FEAT-UI-001, FEAT-UI-002, FEAT-UI-003, FEAT-UI-004, FEAT-UI-005, FEAT-UIWEB-007, FEAT-UIWEB-008

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-SYS-01, BR-ONB-01, BR-ONB-02, BR-FND-02, BR-LIM-03
> - Chênh lệch với đặc tả: khung 9 tab không có Dashboard và không lọc theo Hệ 2/4 kỹ năng (phần dữ liệu thuộc FEAT-TOEIC-011); ôn tập ngắt quãng là tab riêng "Ôn tập SM-2" thang 4 mức thay vì nằm trong Nền tảng với thang Quên / Khó nhớ / Đã thuộc; tab "Thi thử TOEIC" và streak nằm ngoài phạm vi đặc tả.
> - Sai lệch với code: màn hình < 1024px không vào được `adaptive`, `srs`, `exam` (`BottomNav.tsx:8,13,15`; `Header.tsx:96-104`); đổi tab khi AI đang chấm làm unmount view, mất kết quả trong khi lượt AI đã trừ (`App.tsx:119-127`).
> - Điểm chờ chốt: OQ-01, OQ-02, OQ-19, OQ-20

Bằng chứng tĩnh thu thập khi viết tài liệu (2026-11-27), chưa phải kiểm chứng runtime:
- `node_modules/.bin/tsc -p tsconfig.app.json --noEmit` và `-p tsconfig.node.json --noEmit`: exit 0, không lỗi kiểu, không còn import tới file đã xóa.
- `node_modules/.bin/oxlint`: exit 0, chỉ có cảnh báo (`only-export-components`, `set-state-in-effect`, `exhaustive-deps`, `purity`).
- `memofit-web/dist/` và `node_modules/.tmp/*.tsbuildinfo` có mtime 2026-11-26 22:03, mới hơn mọi file trong `src/`, bundle chứa chuỗi mới ("Thi thử TOEIC", "AI Không giới hạn") → có dấu vết `npm run build` đã chạy trên code hiện tại; chưa có kiểm chứng trên trình duyệt hay E2E.

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY)
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: [ Model: Gemini Flash ] | [ Thinking: Medium ]
- **Lý do**: Khoảng 75 file web thuộc phạm vi này bị chạm (trên tổng 90 file web thay đổi), nhưng phần lớn là đổi import/restyle và typecheck đã sạch. Việc còn lại tập trung vào 5 file layout/store (điều hướng mobile thiếu 3 tab, reset store khi đăng xuất), dọn code chết và chốt hướng thiết kế. Không chạm DB, auth server, AI hay thanh toán.
- **Hành động đề xuất cho bạn**: Chốt hướng thiết kế (rủi ro #2) và phương án điều hướng mobile (rủi ro #1) trước, sau đó chuyển sang Gemini Flash + Thinking Medium rồi gõ `/execute FEAT-TOEIC-002`.

---

## 1. Danh Sách File (File Matrix)

Đường dẫn tương đối từ gốc repo. Phân loại theo `git status --short`.

| Module / Scope | Đường dẫn file | Phân loại | Mục đích / Trách nhiệm chính |
|---|---|---|---|
| Shell | `memofit-web/src/App.tsx` | Modified | Chưa đăng nhập: `LandingHeroView` + 5 modal auth/onboarding. Đã đăng nhập: `AppShell` render 1 trong 9 view theo `activeTab` (render điều kiện), state `isPaymentOpen` mở `PaymentModal`. Bỏ `RoadmapView`, `LessonModal`, state `activeLesson`. |
| Store | `memofit-web/src/stores/gameStore.ts` | Modified | `ActiveTab` 9 giá trị (mặc định `foundation`), `isPro`, `aiCreditsRemaining`, `writingContext`, `refreshAccessContext()`, `setAiCreditsRemaining()`, `openWritingStudio()`, `clearWritingContext()`. |
| Layout | `memofit-web/src/components/layout/navItems.ts` | Modified | 9 `NavItem` (`id`, `label`, `shortLabel`, `group: 'skills' \| 'progress'`, `icon`). |
| Layout | `memofit-web/src/components/layout/Sidebar.tsx` | Modified | Sidebar desktop (`hidden lg:flex`), 2 nhóm "5 Trụ cột học tập" / "Ôn tập & Đánh giá", nút đổi giao diện sáng/tối. |
| Layout | `memofit-web/src/components/layout/BottomNav.tsx` | Modified | Thanh điều hướng dưới (`lg:hidden`), chỉ render 5 tab nhóm `skills` (`grid-cols-5`). |
| Layout | `memofit-web/src/components/layout/Header.tsx` | Modified | Tiêu đề tab, badge `CEFR {target_band}`, badge lượt AI / "AI Không giới hạn", streak, nút "Nâng cấp PRO"/"PRO VIP" mở PaymentModal, nút Hồ sơ và đổi theme (chỉ < lg), đăng xuất. Gọi `refreshStreak`, `refreshAccessContext`, `getStudyGoals`. |
| Layout | `memofit-web/src/components/layout/AppShell.tsx` | Modified | Bố cục Sidebar + Header + `main` (`max-w-6xl`) + BottomNav. |
| UI kit | `memofit-web/components.json` | Created | Cấu hình shadcn: style `base-nova`, baseColor `neutral`, css `src/index.css`, alias `@/components`, `@/lib/utils`, `@/components/ui`, `@/lib`, `@/hooks`, icon `lucide`. |
| UI kit | `memofit-web/src/components/ui/button.tsx`, `badge.tsx`, `input.tsx`, `card.tsx` | Created | Thay `Button.tsx`/`Badge.tsx`/`Input.tsx` cũ; biến thể tùy biến (brand, accent, soft, danger…), kích thước `xs`…`icon-lg`, `isLoading`, `fullWidth`; Input giữ `label`, `error`, `leftIcon`, `rightIcon`. |
| UI kit | `memofit-web/src/components/ui/tabs.tsx`, `progress.tsx`, `textarea.tsx`, `date-picker.tsx`, `calendar.tsx`, `popover.tsx`, `dialog.tsx`, `select.tsx`, `field.tsx`, `label.tsx`, `separator.tsx`, `alert.tsx`, `skeleton.tsx`, `spinner.tsx`, `table.tsx`, `toggle.tsx`, `toggle-group.tsx` | Created | Primitive shadcn trên `@base-ui/react`. `date-picker` = `popover` + `calendar` (react-day-picker, locale `vi`, `dd/MM/yyyy`). |
| UI kit | `memofit-web/src/components/ui/index.ts` | Modified | Barrel export bộ mới + `Modal`, `ProgressBar`, `FormError`, `Tooltip`. |
| UI kit | `memofit-web/src/components/ui/Modal.tsx` | Modified | Modal tự viết (framer-motion) — vẫn là modal duy nhất đang được dùng; chỉ đổi style. |
| UI kit | `memofit-web/src/components/ui/ProgressBar.tsx` | Modified | Bọc `Progress` shadcn; thêm tone `primary`, đổi tone mặc định `brand` → `primary`. |
| UI kit | `memofit-web/src/components/ui/Badge.tsx`, `Button.tsx`, `Input.tsx` | Deleted | Thay bằng file chữ thường tương ứng. |
| UI kit | `memofit-web/src/lib/utils.ts` | Created | Re-export `cn` từ package `cn` (alias `utils` của shadcn). |
| Hook | `memofit-web/src/hooks/useSpeech.ts` | Created | Web Speech API: TTS (`speechSynthesis`, en-US, tốc độ) và STT (`SpeechRecognition`/`webkitSpeechRecognition`); dùng bởi Foundation, Listening, Speaking. |
| Style | `memofit-web/src/index.css` | Modified | Import `tw-animate-css`, `shadcn/tailwind.css`; map token shadcn (`--color-*`, `--radius-*`), font heading/body/serif/mono; bỏ lớp `.press`, thêm `.btn-3d`. |
| Style | `memofit-web/src/styles/tokens.css` | Modified | Token sáng/tối mới (primary `#137A75`, brand `#17968F`, accent `#FFC800`, destructive `#FF4B4B`, nền `#F7F8FA`, nền tối `#131F24`) + biến shadcn. |
| Config | `memofit-web/index.html` | Modified | Font Nunito + Be Vietnam Pro + IBM Plex Mono, title TOEIC, `theme-color` `#137A75`, bỏ thẻ favicon. |
| Config | `memofit-web/package.json`, `package-lock.json` | Modified | Thêm `@base-ui/react`, `class-variance-authority`, `cn`, `date-fns`, `react-day-picker`, `shadcn`, `tw-animate-css`, `@fontsource-variable/geist`. |
| Config | `memofit-web/tsconfig.json`, `tsconfig.app.json`, `vite.config.ts` | Modified | Alias `@/*` → `./src/*` (TS paths + Vite `resolve.alias`). |
| Consumer | `memofit-web/src/components/brand/BrandMark.tsx`, `src/components/feedback/EmptyState.tsx`, `ErrorAlert.tsx`, `Skeleton.tsx`, `ToastContainer.tsx` | Modified | Restyle, đổi import sang `ui/button`; Skeleton bỏ `animate-pulse`. |
| Consumer | `memofit-web/src/features/auth/LoginModal.tsx`, `RegisterModal.tsx`, `OtpVerificationModal.tsx`, `ForgotPasswordModal.tsx` | Modified | Đổi import `ui/Input`, `ui/Button` → `ui/input`, `ui/button`; chỉnh style. |
| Consumer | `memofit-web/src/features/exam/ExamView.tsx`, `ExamIntroView.tsx`, `ExamRunnerView.tsx`, `ExamResultView.tsx` | Modified | Restyle; `ExamView` đổi `setActiveTab('learn')` → `setActiveTab('foundation')`. |
| Consumer | `memofit-web/src/features/srs/*`, `profile/*`, `payment/PaymentModal.tsx`, `onboarding/OnboardingQuestionnaireModal.tsx`, `landing/LandingHeroView.tsx`, `notebook/VocabularyNotebookModal.tsx` | Modified | Restyle + đổi import; `StudyGoalsModal` dùng `DatePicker`. Logic nghiệp vụ thuộc tính năng gốc của từng màn. |
| Màn cũ | `memofit-web/src/features/roadmap/RoadmapView.tsx`, `PathNode.tsx` | Deleted | Bản đồ ải học zic-zac. |
| Màn cũ | `memofit-web/src/features/lesson/LessonModal.tsx`, `FlashcardDeckStep.tsx`, `InteractiveReadingStep.tsx`, `WordScrambleExercise.tsx`, `LessonFooter.tsx`, `VictorySummaryView.tsx` | Deleted | Luồng bài học dạng modal theo ải. `AiTutorDrawer.tsx` trong cùng thư mục được giữ lại cho Reading. |

## 2. Chi Tiết API

Tính năng không có API riêng. Khung điều hướng gọi các API sau (envelope thành công `{ success: true, data, message?, timestamp }`; `apiClient` trả thẳng body, lỗi được chuẩn hóa thành `{ message, code, status }`, 401 ngoài `/auth/login` thì tự `logout()`).

### 2.1. `GET /api/v1/toeic/access-context`
- **Quyền**: `auth` (Bearer JWT, role đọc lại từ DB mỗi request), không `requireRole` — `memofit-api/src/routes/toeic.route.js:24,26`.
- **Request**: không có params/query/body.
- **Response 200**: `data: { isPro: boolean, aiCreditsRemaining: number | null, dailyLimit: number, role: string }` — `toeic.controller.js:10-17`, `subscriptionGuard.service.js:83-88`. Không có `message`.
- **Tác dụng phụ**: tài khoản FREE có `ai_credits_reset_at` rỗng hoặc trước 00:00 giờ máy chủ hôm nay sẽ bị ghi `ai_credits_remaining = dailyLimit`, `ai_credits_reset_at = now` (chi tiết ở FEAT-TOEIC-003).
- **Phía web**: `toeicService.getAccessContext` (`toeicService.ts:248-251`) → `gameStore.refreshAccessContext` (`gameStore.ts:58-64`), gọi trong `useEffect` của Header khi `user` đổi (`Header.tsx:28-44`); lỗi bị nuốt bằng `.catch(() => {})` (`Header.tsx:34`).

### 2.2. `GET /api/v1/analytics/streak`
- **Quyền**: `auth` — `analytics.route.js:14`.
- **Phía web**: `analyticsService.getStreak` → `gameStore.refreshStreak` chỉ dùng `data.currentStreak` (`gameStore.ts:51-56`). Lỗi → toast "Không thể tải chuỗi ngày học".

### 2.3. `GET /api/v1/users/me/study-goals`
- **Quyền**: `auth` (`router.use(auth)`) — `users.route.js:28,33`.
- **Phía web**: `analyticsService.getStudyGoals` → Header dùng `data.target_band` (chuỗi khác rỗng) cho badge `CEFR {target_band}`; lỗi bị bỏ qua im lặng.

### 2.4. API của PaymentModal (mở từ Header)
`GET /subscriptions/plans`, `POST /subscriptions/checkout`, `GET /subscriptions/orders/my`, `POST /subscriptions/webhook` — thuộc tính năng thanh toán, đợt này PaymentModal chỉ đổi import/style.

## 3. Phương Án & Từng Bước Thực Hiện

### 3.1. Tầng Dữ Liệu (as-built + việc còn lại)
- As-built: không có bảng/cột/migration nào thuộc tính năng này. State phía client:
  - `gameStore` (Zustand, không persist): reload luôn về `activeTab = 'foundation'`, `isPro = false`, `aiCreditsRemaining = null`.
  - `authStore` giữ `user`, `accessToken`, `refreshToken` trong localStorage `memofit-web-auth`; `logout()` không đụng tới `gameStore`.
- Việc còn lại:
  - Reset `gameStore` (`activeTab`, `isPro`, `aiCreditsRemaining`, `writingContext`) khi đăng xuất.
  - Chủ sản phẩm quyết định có cần giữ `activeTab`/state đang làm khi chuyển tab hoặc F5 hay không (hiện không có URL routing, không persist). Không tự thêm nếu chưa có yêu cầu.

### 3.2. Tầng Logic Nghiệp Vụ (as-built + việc còn lại)
- As-built:
  - `setActiveTab(tab)` là cơ chế điều hướng duy nhất. Nơi gọi: Sidebar (9 tab), BottomNav (5 tab `skills`), Header (`'profile'`), `AdaptiveView` (`mix.tab` ∈ `foundation | reading | listening | writing` do `errorAdaptive.service.js:140-164` trả về, và `'srs'`), `ExamView` sau khi có kết quả (`'foundation'`).
  - `openWritingStudio(context)` đặt `activeTab = 'writing'` + `writingContext`; được gọi từ `FoundationView.tsx:244` (và `VocabularyNotebookModal.tsx:96` — modal này không được render ở đâu).
  - Header tải song song streak, access-context, study goals khi `user` thay đổi.
- Việc còn lại:
  - Xử lý lỗi `refreshAccessContext` thay vì nuốt im lặng (hành vi hiển thị khi lỗi do FEAT-TOEIC-003 quyết định).
  - Dọn service không còn nơi gọi sau khi xóa bản đồ ải: `curriculumService` (cả 3 hàm) và `learningService.startStageSession`, `completeStageSession`.

### 3.3. Tầng Giao Diện (as-built + việc còn lại)
- As-built:
  - ≥ 1024px (lg): Sidebar cố định 256px với 2 nhóm; Header sticky; BottomNav ẩn.
  - < 1024px: Sidebar ẩn; BottomNav 5 tab kỹ năng; Header có thêm nút Hồ sơ và đổi theme.
  - Badge CEFR chỉ hiện từ `sm`, badge lượt AI chỉ hiện từ `md`, chữ trên nút PRO chỉ hiện từ `sm`.
  - Bộ shadcn đang thực sự được dùng: `button`, `badge`, `card`, `input`, `tabs`, `textarea`, `progress` (qua `ProgressBar`), `date-picker` (qua `StudyGoalsModal`). Mọi modal vẫn dùng `Modal.tsx`.
- Việc còn lại (mọi thay đổi UI phải có yêu cầu trực tiếp):
  1. Chủ sản phẩm duyệt cách vào `adaptive`, `srs`, `exam` trên màn hình < lg (rủi ro #1), rồi mới sửa `BottomNav`/`Header`.
  2. Chủ sản phẩm chốt hướng thiết kế (rủi ro #2), sau đó thống nhất token và style component theo hướng đã chốt.
  3. Đồng bộ tiêu đề `ExamView` với nhãn tab "Thi thử TOEIC" nếu được duyệt.
  4. Dọn code chết: `features/video/*`, `VocabularyNotebookModal.tsx`, các primitive shadcn chưa dùng, `src/lib/utils.ts` hoặc chuyển 30 file sang import `@/lib/utils`, gói `@fontsource-variable/geist`.

### 3.4. Các bước xác minh để chuyển trạng thái sang Verified
1. `cd memofit-web && node_modules/.bin/tsc -p tsconfig.app.json --noEmit && node_modules/.bin/tsc -p tsconfig.node.json --noEmit` → exit 0.
2. `cd memofit-web && npm run lint` → 0 error; ghi lại số cảnh báo.
3. `cd memofit-web && npm run build` → build thành công; ghi nhận cảnh báo chunk lớn nếu có.
4. `grep -rnE "RoadmapView|PathNode|LessonModal|FlashcardDeckStep|InteractiveReadingStep|WordScrambleExercise|LessonFooter|VictorySummaryView|ui/(Button|Badge|Input)['\"]" memofit-web/src e2e/specs` → không có kết quả.
5. Khởi động bằng `./memofit run` (API :3000, web :5173). Đăng nhập learner thường, viewport 1280×800: bấm lần lượt 9 mục Sidebar → đúng view, Header hiện đúng `label`, `aria-current="page"` nằm trên mục đang chọn.
6. Viewport 390×844: BottomNav hiện 5 tab kỹ năng; ghi nhận có hay không đường vào `adaptive`, `srs`, `exam`; nút Hồ sơ trên Header mở `profile`; không có thanh cuộn ngang.
7. Đổi theme ở Sidebar (desktop) và Header (mobile): class `.dark` được gắn, Card/Badge/Button/Tabs/DatePicker đổi màu đúng token tối.
8. Hồ sơ → mở `StudyGoalsModal` → chọn ngày bằng `DatePicker` → hiện `dd/MM/yyyy`, popover tự đóng.
9. Bấm "Nâng cấp PRO" trên Header → PaymentModal mở và đóng được. Đăng nhập `prolearner@memofit.vn` (seed) → Header hiện "AI Không giới hạn" và nút "PRO VIP".
10. Đăng xuất rồi đăng nhập tài khoản FREE khác trong cùng tab → `activeTab` về `foundation`, Header không còn trạng thái PRO của tài khoản trước.
11. `cd e2e && npx playwright test specs/02-curriculum-learning-loop.spec.ts specs/03-srs-spaced-repetition.spec.ts specs/05-exam-placement-test.spec.ts specs/06-profile-and-streak-heatmap.spec.ts specs/10-writing-and-vocab-studio.spec.ts` → pass. Lưu ý `playwright.config.ts` chỉ có project `Desktop Chrome`, nên các bước 6–7 phải kiểm tay hoặc bổ sung project mobile.

## 4. Rủi Ro & Điểm Cần Xác Minh

| # | Mức | Mô tả | Bằng chứng (file:line) |
|---|---|---|---|
| 1 | Cao | Màn hình < 1024px không vào được 3/9 tab: Sidebar bị ẩn, BottomNav chỉ render 5 tab nhóm `skills`, Header chỉ có lối vào `profile`. `adaptive`, `srs`, `exam` không có điểm vào (nút sang `srs` nằm trong `AdaptiveView`, vốn cũng không vào được). Trước thay đổi BottomNav render đủ 4 tab cũ. Tài liệu kiến trúc mô tả cả `Sidebar.tsx` và `BottomNav.tsx` tổ chức thành 9 tab. | `memofit-web/src/components/layout/BottomNav.tsx:8,13,15`; `Sidebar.tsx:39`; `Header.tsx:96-104`; `docs/architecture/project-tabs-and-features-map.md:13` |
| 2 | TB | Lệch hướng thiết kế. Code dựng bộ token kiểu Duolingo: chữ `#3C3C3C`, viền `#E5E5E5`, accent `#FFC800`, destructive `#FF4B4B`, chart `#CE82FF`, nền tối `#131F24`, heading Nunito, nút 3D `border-b-4` + `active:translate-y-[2px]`. Phần này khớp mục 5 "Duolingo-Inspired Design System" của tài liệu kiến trúc, nhưng ngược với commit gần nhất `31656a6` ("minimalist learning-path redesign, CEFR-only wording": teal `#0F766E`, chỉ Be Vietnam Pro, bỏ chữ TOEIC). Ngay trong code cũng trộn 2 hướng: Modal, Toast, EmptyState, ErrorAlert, Skeleton (bỏ `animate-pulse`), PaymentModal, Exam được làm mảnh (viền 1px, `font-semibold`), còn button/badge/card/Sidebar/Header dùng viền 2px, `font-extrabold`. Cần chủ sản phẩm chốt; tài liệu này không chọn hướng. | `memofit-web/src/styles/tokens.css:3,14,16,18,36,89,101`; `memofit-web/index.html:10`; `src/components/ui/button.tsx:12-33`; `src/components/feedback/Skeleton.tsx:18`; `src/components/ui/Modal.tsx` (diff); `git show 31656a6` |
| 3 | TB | Chuyển tab là unmount view (render điều kiện `activeTab === … &&`), không có persist → mất bài viết chưa lưu, phiên SRS, bài thi đang làm khi bấm sang tab khác. F5 luôn về `foundation`, không có URL/back/deep link. | `memofit-web/src/App.tsx:119-127`; `src/stores/gameStore.ts:44`; localStorage chỉ dùng ở `authStore.ts` và `ThemeProvider.tsx` |
| 4 | TB | Đăng xuất không reset `gameStore` (`activeTab`, `isPro`, `aiCreditsRemaining`, `writingContext`). Tài khoản đăng nhập kế tiếp trong cùng tab thừa hưởng trạng thái cũ cho tới khi `refreshAccessContext` chạy xong, và lỗi của lời gọi này bị nuốt. | `memofit-web/src/stores/authStore.ts:54-57`; `src/stores/gameStore.ts:42-79`; `src/components/layout/Header.tsx:34` |
| 5 | Thấp | Nhãn lệch giữa điều hướng và màn hình: tab "Thi thử TOEIC" nhưng `ExamView` vẫn có tiêu đề "Kiểm tra xếp lớp CEFR". Chữ "TOEIC" xuất hiện lại ở nav/landing/title trong khi commit `31656a6` chủ động bỏ chữ TOEIC, và commit `116afc7` ẩn Writing khỏi MVP (nay là tab chính). | `memofit-web/src/components/layout/navItems.ts:24-32`; `src/features/exam/ExamView.tsx:95`; `src/components/layout/Sidebar.tsx:42` |
| 6 | Thấp | Bộ shadcn sinh dư. `dialog`, `select`, `field`, `alert`, `table`, `toggle-group`, `skeleton` (shadcn) và `Tooltip` không được màn nào import; không file nào import qua barrel `ui/index.ts`. Có 2 hệ modal song song (`Modal.tsx` đang dùng, `dialog.tsx` chưa dùng). `src/lib/utils.ts` không được import vì 30 file import `cn` thẳng từ package `cn`. `@fontsource-variable/geist` không được import. | `memofit-web/src/components/ui/index.ts:1-16`; `src/lib/utils.ts:1`; `memofit-web/package.json` (dependencies) |
| 7 | Thấp | Code chết. `features/video/VideoView.tsx` + `InteractiveVideoPlayer.tsx` không được render ở đâu (ở HEAD cũng không; e2e `04-video-bilingual-subtitles.spec.ts` ghi "out of MVP scope"). `VocabularyNotebookModal.tsx` được restyle nhưng không có nơi render. `curriculumService` (getPaths/getPath/getStage) và `learningService.startStageSession/completeStageSession` không còn nơi gọi. | `memofit-web/src/features/video/VideoView.tsx:7`; `src/features/notebook/VocabularyNotebookModal.tsx:16,96`; `src/services/curriculumService.ts:53-66`; `src/services/learningService.ts:59-64` |
| 8 | Thấp | 9 view được import tĩnh trong `App.tsx`, không lazy-load. Bản build trong `dist/` (2026-11-26 22:03) là một file JS khoảng 871 kB. | `memofit-web/src/App.tsx:1-21`; `memofit-web/dist/assets/index-Djc3b2Pf.js` |
| 9 | Thấp | `ProgressBar` đổi tone mặc định `brand` → `primary`; mọi nơi không truyền `tone` đổi màu ngầm. | `memofit-web/src/components/ui/ProgressBar.tsx:20` |
| 10 | Thấp | `useSpeech.speak('')` báo "Trình duyệt không hỗ trợ phát âm thanh tự động." dù lỗi thật là chuỗi rỗng. `startRecognition` không chặn gọi lặp khi đang nghe nên có thể tạo nhiều phiên `SpeechRecognition`. | `memofit-web/src/hooks/useSpeech.ts:47-49,64-104` |
| 11 | Thấp | Đổi tên chỉ khác hoa/thường (`Button.tsx` → `button.tsx`, `Badge.tsx` → `badge.tsx`, `Input.tsx` → `input.tsx`). Trên hệ thống file không phân biệt hoa thường (macOS/Windows, `core.ignorecase=true`) cần commit cẩn thận để không lệch import. | `git status`: ` D ui/Button.tsx` + `?? ui/button.tsx` (tương tự Badge, Input) |
| 12 | Thấp | `index.html` bỏ thẻ `<link rel="icon">` dù `public/favicon.svg` vẫn còn → trình duyệt rơi về `/favicon.ico`. Nhãn sr-only nút đóng của `dialog.tsx` là "Close" (tiếng Anh). | `memofit-web/index.html` (diff); `src/components/ui/dialog.tsx:73` |
| 13 | TB | Review giao diện 2026-11-27: thanh tiêu đề trên 390px và 768px cắt tên màn còn "Nền …", "Liste…". Tiêu đề là `span` có `truncate` trong nhóm trái `min-w-0`, còn nhóm phải `shrink-0` chứa streak, nút PRO, nút Hồ sơ, đổi theme, đăng xuất (từ 768px thêm badge lượt AI, chữ "Nâng cấp PRO" và badge CEFR bên trái) nên chiếm hết chỗ. | `memofit-web/src/components/layout/Header.tsx:49,54,56-61,64-72,84-114` |
| 14 | TB | Review giao diện 2026-11-27: màn Thi thử và Hồ sơ không có h1. Code hiện tại có h1 ở trạng thái danh sách của `ExamView` và trạng thái đã tải của `UserProfileView`; không có h1 ở trạng thái làm bài (`ExamRunnerView` chỉ có h2) và trạng thái đang tải của Hồ sơ (chỉ Skeleton). Tiêu đề Header là `span`, không phải heading. Cần xác minh review chụp ở trạng thái nào, trên bản build nào. | `memofit-web/src/features/exam/ExamView.tsx:95`; `ExamRunnerView.tsx:153`; `src/features/profile/UserProfileView.tsx:96-116,131`; `Header.tsx:54` |
| 15 | TB | Review giao diện 2026-11-27: landing không có tên sản phẩm. `BrandMark` là ô rỗng viền nét đứt (`data-testid="brand-logo-slot"`), `BrandWordmark` chỉ còn subtitle "TOEIC 4 Kỹ Năng" (diff bỏ chữ "memofit" và SVG logo). Landing và Sidebar dùng chung component này; chữ "Memofit" chỉ còn ở `<title>`. | `memofit-web/src/components/brand/BrandMark.tsx:8-26`; `src/features/landing/LandingHeroView.tsx:99`; `src/components/layout/Sidebar.tsx:42`; `index.html:13` |
| 16 | TB | Lệch BR-LIM-03: nút gọi AI có chống bấm lặp (`isLoading` → `disabled`) nhưng chỉ một nhãn chờ chung, không có trạng thái theo từng bước. Sidebar/BottomNav vẫn bấm được khi AI đang chấm; đổi tab unmount view nên kết quả chấm bị bỏ trong khi API đã trừ lượt (FEAT-TOEIC-003). | `memofit-web/src/components/ui/button.tsx:64,69,73`; `src/features/speaking/SpeakingView.tsx:58,347-352`; `src/features/writing/WritingEditorPane.tsx:294-299`; `src/features/adaptive/AdaptiveView.tsx:28,111-113`; `src/App.tsx:119-127` |
| 17 | TB | Lệch BR-ONB-01: khảo sát mục tiêu chỉ mở sau xác thực OTP, đóng được bằng Esc hoặc bấm nền mà không lưu, và không hiện lại (`isOnboarded` mặc định `true`, không nơi nào đọc). Khảo sát hỏi trình độ CEFR + phút/ngày, không có lựa chọn Hệ 2/4 kỹ năng, dù toast chào mừng ghi "lộ trình TOEIC 4 kỹ năng". Phần dữ liệu và luồng onboarding thuộc FEAT-TOEIC-011. | `memofit-web/src/App.tsx:70-72,104-111,130-139`; `src/components/ui/Modal.tsx:38,58-59`; `src/stores/authStore.ts:45,52`; `src/features/onboarding/OnboardingQuestionnaireModal.tsx:23-24,33-36,58`; `memofit-api/prisma/schema.prisma:155-163` |
| 18 | Thấp | Nhãn tab "Ôn tập SM-2" lệch h1 của chính màn ("Ôn tập ngắt quãng"); màn vẫn giới thiệu "Thuật toán SM-2" và "Bốn mức đánh giá". | `memofit-web/src/components/layout/navItems.ts:30`; `src/features/srs/SrsReviewView.tsx:60,62,106` |

## 6. Đối Chiếu Đặc Tả Nghiệp Vụ

Nguồn: `docs/architecture/memofit-business-spec.md`. Tính năng này chỉ là khung điều hướng web; dữ liệu Dashboard và chọn hệ thuộc FEAT-TOEIC-011, thuật toán ôn tập thuộc tính năng SRS. Bảng dưới chỉ đánh giá phần khung chịu trách nhiệm.

| Mã BR | Yêu cầu (tóm tắt) | Hiện trạng code | Bằng chứng file:line | Việc cần làm để đạt đặc tả |
|---|---|---|---|---|
| BR-SYS-01 | Phân hệ Học viên: đăng ký lộ trình, học Nền tảng, luyện 4 kỹ năng theo Part, nhận chấm chữa AI, dùng trợ giảng AI, quản lý gói cước cá nhân. | Một phần | Có tab Nền tảng + 4 kỹ năng (`navItems.ts:23-28`), mở gói từ Header/Hồ sơ (`Header.tsx:84-94`; `App.tsx:127,141`). Thiếu "đăng ký lộ trình" (không chọn hệ); < 1024px mất 3 tab (`BottomNav.tsx:8`). | Bổ sung điểm vào đủ tab trên mobile; nối bước chọn hệ của FEAT-TOEIC-011 vào khung. |
| BR-ONB-01 | Lần đầu vào hệ thống thiết lập mục tiêu thi; 2 hệ: Hệ 2 kỹ năng (Nền tảng + L + R), Hệ 4 kỹ năng (thêm S + W). | Một phần | Khảo sát CEFR + phút/ngày, bỏ qua được, không có hệ (`OnboardingQuestionnaireModal.tsx:23-36`; `Modal.tsx:38,58-59`); nav luôn hiện đủ 5 trụ cột (`navItems.ts:23-33`; `Sidebar.tsx:35-36`; `BottomNav.tsx:8`). | FEAT-TOEIC-011 lưu hệ học; khung lọc Speaking/Writing khỏi Sidebar/BottomNav theo hệ (đề xuất OQ-01: ẩn, đổi hệ trong Hồ sơ). |
| BR-ONB-02 | Dashboard tổng quan mức hoàn thành theo Nền tảng và từng kỹ năng. | Chưa có | Không có tab Dashboard trong 9 tab, tab mặc định là `foundation` (`navItems.ts:23-33`; `gameStore.ts:44`). API `GET /api/v1/dashboard/overview` có (`dashboard.route.js:6`; `app.js:69`) nhưng web không gọi và chỉ thống kê từ vựng/quiz. | Thêm mục Dashboard vào `ActiveTab`/`navItems` khi FEAT-TOEIC-011 có màn và dữ liệu; chốt tab mặc định. |
| BR-FND-02 | Ôn tập ngắt quãng nằm trong Nền tảng; tự đánh giá Quên / Khó nhớ / Đã thuộc; Đã thuộc giãn 3 → 7 → 14 ngày. | Mâu thuẫn | Tab riêng `srs` "Ôn tập SM-2" (`navItems.ts:30`); thang 4 mức Học lại/Khó/Tốt/Dễ (`SrsFlashcardSession.tsx:26-31`); SM-2 1 → 6 ngày + hệ số dễ (`memofit-api/src/services/sm2.service.js:3-9`). | Phần khung: đổi nhãn tab theo OQ-02 ("Ôn tập ngắt quãng") và chốt vị trí (trong Nền tảng hay tab riêng). Thang và lịch nhắc sửa ở tính năng SRS. |
| BR-LIM-03 | Chờ AI phải có trạng thái chờ rõ theo từng bước và chống bấm nộp lặp để không trừ oan hạn mức. | Một phần | `Button isLoading` khóa nút (`button.tsx:69,73`), dùng ở Speaking/Writing/Adaptive/Tutor (`SpeakingView.tsx:347-348`; `WritingEditorPane.tsx:294-295`; `AdaptiveView.tsx:111`; `AiTutorDrawer.tsx:129`). Không có trạng thái theo bước; đổi tab khi đang chờ làm mất kết quả (`App.tsx:119-127`). | Khung chặn hoặc cảnh báo đổi tab khi có yêu cầu AI đang chạy (hoặc giữ kết quả); thêm trạng thái chờ theo bước. Phía API (idempotency, không trừ khi AI lỗi) thuộc FEAT-TOEIC-003. |

Điểm ngoài bảng BR:

| Mã | Nội dung | Hiện trạng code | Bằng chứng file:line |
|---|---|---|---|
| OQ-19 | Thi thử / Kiểm tra xếp lớp, biểu đồ nhiệt streak, video, lộ trình CEFR cũ, PayOS thật nằm ngoài đặc tả. | Ngoài phạm vi đặc tả: tab `exam` "Thi thử TOEIC" (màn ghi "Kiểm tra xếp lớp CEFR"), streak trên Header, badge `CEFR {target_band}`, `features/video/*` (code chết), PaymentModal mở từ Header. Giữ nguyên cho tới khi chủ dự án quyết định. | `navItems.ts:31`; `ExamView.tsx:95`; `Header.tsx:56-61,74-82`; `features/video/VideoView.tsx:7` |
| OQ-20 | Hướng thiết kế không thuộc tài liệu nghiệp vụ, chốt trong FEAT-TOEIC-001 (Q1). | Vẫn trộn 2 hướng (rủi ro #2). | Xem rủi ro #2 |
| Review 2026-11-27 | Tiêu đề Header bị cắt; Thi thử/Hồ sơ không có h1; landing không có tên sản phẩm. | Ghi tại rủi ro #13, #14, #15. | Xem mục 4 |

### Việc cần làm theo đặc tả
1. **Web** — Cho màn hình < 1024px vào được đủ các tab còn lại trong phạm vi đặc tả (rủi ro #1, BR-SYS-01), sau khi chủ sản phẩm duyệt phương án.
2. **Web** — Chặn hoặc cảnh báo đổi tab khi đang có yêu cầu AI (chấm Nói/Viết, sinh đề), hiển thị trạng thái chờ theo từng bước (BR-LIM-03, rủi ro #16).
3. **Web** — Nối luồng FEAT-TOEIC-011 vào khung: khảo sát bắt buộc lần đầu, có chọn Hệ 2/4 kỹ năng; Sidebar/BottomNav/Header lọc Speaking/Writing theo hệ (BR-ONB-01, OQ-01).
4. **Web** — Thêm mục Dashboard vào `ActiveTab`/`navItems` và chốt tab mặc định khi FEAT-TOEIC-011 có màn (BR-ONB-02).
5. **Web** — Đổi nhãn tab `srs` theo OQ-02 và chốt vị trí ôn tập (trong Nền tảng hay tab riêng); thang 3 mức sửa ở tính năng SRS (BR-FND-02, rủi ro #18).
6. **Web** — Sửa tiêu đề Header bị cắt ở 390/768px, bảo đảm mỗi màn có h1, đưa tên sản phẩm vào landing/Sidebar (rủi ro #13–#15; chỉ làm khi có yêu cầu UI trực tiếp).
7. **Web** — Ẩn, giữ hoặc gỡ tab Thi thử, streak, badge CEFR theo quyết định OQ-19.

## 7. Ràng Buộc Kỹ Thuật
- Zero-Comment Policy trong code; camelCase / PascalCase / kebab-case cho API.
- Không tự thêm layout, component, modal, helperText ngoài yêu cầu.
- Triển khai/sửa qua `/execute FEAT-TOEIC-002` hoặc `/fix-bug`.

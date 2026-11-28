---
id: features-toeic-feat-toeic-002-khung-dieu-huong-9-tab-va-bo-ui-shadcn-memofit-web-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-002", "toeic", "khung", "dieu", "huong", "tab", "shadcn", "memofit", "web"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-002 - Khung điều hướng 9 tab và bộ UI shadcn (memofit-web)

- **Mã tính năng**: FEAT-TOEIC-002
- **Trạng thái**: Unverified

Đường dẫn ngắn trong tài liệu này tính từ `memofit-web/src/` nếu không ghi repo.

## 1. Kiến Trúc & Luồng Dữ Liệu

Ứng dụng không dùng router. Điều hướng chỉ là đổi `activeTab` trong `gameStore`; `App.tsx` render đúng một view tương ứng bên trong `AppShell`.

```mermaid
flowchart TD
  A["App.tsx"] -->|"isAuthenticated = false"| L["LandingHeroView + modal Register / OTP / Login / Forgot / Onboarding"]
  A -->|"isAuthenticated = true"| S["AppShell"]
  S --> SB["Sidebar (hidden lg:flex): 9 navItems, 2 nhóm"]
  S --> H["Header (sticky)"]
  S --> MN["main: 1 view theo activeTab"]
  S --> BN["BottomNav (lg:hidden): 5 tab nhóm skills"]
  SB -->|"setActiveTab(id)"| G[("gameStore (Zustand)")]
  BN -->|"setActiveTab(id)"| G
  H -->|"setActiveTab('profile') (chỉ khi < lg)"| G
  G -->|"activeTab"| MN
  MN --> V["foundation / listening / reading / speaking / writing / adaptive / srs / exam / profile"]
  H -->|"refreshAccessContext()"| API1["GET /api/v1/toeic/access-context"]
  H -->|"refreshStreak()"| API2["GET /api/v1/analytics/streak"]
  H -->|"analyticsService.getStudyGoals()"| API3["GET /api/v1/users/me/study-goals"]
  API1 -->|"isPro, aiCreditsRemaining"| G
  API2 -->|"currentStreak"| G
  H -->|"onOpenPayment()"| P["PaymentModal (state isPaymentOpen trong App)"]
```

## 2. Schema Dữ Liệu

Không có bảng, cột hay migration DB thuộc tính năng này. Dữ liệu là state phía client.

### 2.1. `gameStore` (`stores/gameStore.ts:42-79`, không persist)

| Field | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `streak` | `number \| null` | `null` | Ghi bởi `refreshStreak()` từ `data.currentStreak` |
| `activeTab` | `ActiveTab` | `'foundation'` | Reload luôn về `foundation` |
| `isPro` | `boolean` | `false` | Ghi bởi `refreshAccessContext()` hoặc `setPro()` (PaymentModal) |
| `aiCreditsRemaining` | `number \| null` | `null` | Ghi bởi `refreshAccessContext()` hoặc `setAiCreditsRemaining()` sau khi Speaking/Writing/Adaptive gọi AI |
| `writingContext` | `WritingLaunchContext \| null` | `null` | Ghi bởi `openWritingStudio()`, xóa bởi `clearWritingContext()` |

### 2.2. Danh mục tab (`components/layout/navItems.ts:23-33`)

| `id` | `label` | `shortLabel` | `group` | Icon (lucide) |
|---|---|---|---|---|
| `foundation` | Nền tảng TOEIC | Nền tảng | `skills` | `BookOpen` |
| `listening` | Listening (P1–4) | Nghe | `skills` | `Headphones` |
| `reading` | Reading (P5–7) | Đọc | `skills` | `FileText` |
| `speaking` | Speaking (P1–5) | Nói | `skills` | `Mic` |
| `writing` | Writing (P1–3) | Viết | `skills` | `PenLine` |
| `adaptive` | Mục tiêu & Lỗi sai | Lỗi sai | `progress` | `Sparkles` |
| `srs` | Ôn tập SM-2 | Ôn SM-2 | `progress` | `Repeat` |
| `exam` | Thi thử TOEIC | Thi thử | `progress` | `ClipboardCheck` |
| `profile` | Hồ sơ học viên | Hồ sơ | `progress` | `UserRound` |

> ⚠️ Lệch đặc tả BR-ONB-02: danh mục không có Dashboard tổng quan theo Nền tảng và từng kỹ năng; màn và dữ liệu thuộc FEAT-TOEIC-011.

> ⚠️ Lệch đặc tả BR-ONB-01: `speaking` và `writing` luôn hiển thị, không lọc theo Hệ 2/4 kỹ năng (OQ-01).

> ⚠️ Lệch đặc tả BR-FND-02: ôn tập ngắt quãng là tab riêng `srs` nhãn "Ôn tập SM-2" thay vì nằm trong Nền tảng với thang Quên / Khó nhớ / Đã thuộc (OQ-02). `exam` "Thi thử TOEIC" nằm ngoài phạm vi đặc tả (OQ-19).

### 2.3. Cấu hình shadcn (`memofit-web/components.json`)

| Khóa | Giá trị |
|---|---|
| `style` | `base-nova` (primitive `@base-ui/react`) |
| `tailwind.css` / `baseColor` / `cssVariables` | `src/index.css` / `neutral` / `true` |
| `aliases` | `components: @/components`, `utils: @/lib/utils`, `ui: @/components/ui`, `lib: @/lib`, `hooks: @/hooks` |
| `iconLibrary` | `lucide` |

Alias `@/*` → `./src/*` được khai báo ở `tsconfig.json`, `tsconfig.app.json` và `vite.config.ts` (`resolve.alias`). Hiện chỉ `calendar.tsx`, `field.tsx`, `toggle-group.tsx`, `dialog.tsx` dùng alias này.

### 2.4. Token thiết kế chính (`styles/tokens.css`)

| Token | Sáng (`:root`) | Tối (`[data-theme="dark"], .dark`) |
|---|---|---|
| `--background` / `--mf-ground` | `#ffffff` / `#f7f8fa` | `#131f24` / `#0e171b` |
| `--foreground` / `--mf-ink` | `#3c3c3c` | `#f1f5f9` |
| `--primary` / `--mf-primary` | `#137a75` | `#137a75` |
| `--mf-brand` | `#17968f` | `#1ca8a1` |
| `--accent` / `--mf-accent` | `#ffc800` | `#ffc800` |
| `--destructive` / `--mf-danger` | `#ff4b4b` / `#ff4b4b` | `#ff5c5c` / `#ff6b6b` |
| `--border` / `--mf-line` | `#e5e5e5` | `#2a3e48` |
| `--radius` | `0.875rem` | — |
| `--mf-font` (heading) / `--mf-font-body` / `--mf-font-mono` | Nunito / Be Vietnam Pro / IBM Plex Mono | — |
| `--mf-bottom-nav-h` | `64px` | — |

`index.css` map các token trên sang utility Tailwind v4 (`--color-*`, `--font-heading`, `--radius-*`), bật `@custom-variant dark (&:where(.dark, .dark *))`, import `tw-animate-css` và `shadcn/tailwind.css`.

## 3. DTOs & Validation

Tính năng không có API riêng nên không có schema Zod/Joi. Các kiểu TypeScript thật:

```ts
export type ActiveTab =
  | "foundation"
  | "listening"
  | "reading"
  | "speaking"
  | "writing"
  | "adaptive"
  | "srs"
  | "exam"
  | "profile";

export interface WritingLaunchContext {
  promptId?: number;
  collectionId?: number;
  stageId?: number;
  title?: string;
  level?: string;
  toeicPart?: string;
  targetKeywords?: string[];
}

interface GameState {
  streak: number | null;
  activeTab: ActiveTab;
  isPro: boolean;
  aiCreditsRemaining: number | null;
  writingContext: WritingLaunchContext | null;
  setStreak: (streak: number | null) => void;
  refreshStreak: () => Promise<void>;
  refreshAccessContext: () => Promise<void>;
  setActiveTab: (tab: ActiveTab) => void;
  setPro: (isPro: boolean) => void;
  setAiCreditsRemaining: (credits: number | null) => void;
  openWritingStudio: (context: WritingLaunchContext | null) => void;
  clearWritingContext: () => void;
}

export interface NavItem {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  group: 'skills' | 'progress';
  icon: LucideIcon;
}

export interface AccessContext {
  isPro: boolean;
  aiCreditsRemaining: number | null;
  dailyLimit: number;
  role: string;
}
```

Nguồn: `stores/gameStore.ts:5-40`, `components/layout/navItems.ts:15-21`, `services/toeicService.ts:9-14`.

Props của khung và bộ UI:

```ts
interface AppShellProps { children: React.ReactNode; onOpenPayment?: () => void; }
interface HeaderProps { onOpenPayment?: () => void; }

export interface ButtonProps
  extends Omit<ButtonPrimitive.Props, "type">,
    VariantProps<typeof buttonVariants> {
  type?: "button" | "submit" | "reset";
  isLoading?: boolean;
  fullWidth?: boolean;
}

export type BadgeProps = useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

export interface InputProps extends React.ComponentProps<"input"> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export interface ProgressBarProps {
  value: number;
  tone?: 'brand' | 'accent' | 'primary';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}
```

Biến thể (`cva`):

| Component | `variant` | `size` | Mặc định |
|---|---|---|---|
| `Button` (`ui/button.tsx:7-53`) | `default`, `primary`, `brand`, `secondary`, `accent`, `danger`, `destructive`, `outline`, `soft`, `ghost`, `link` | `default`, `md`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg` | `default` / `default` |
| `Badge` (`ui/badge.tsx:6-33`) | `default`, `brand`, `neutral`, `secondary`, `accent`, `success`, `danger`, `destructive`, `outline`, `ghost`, `link` | `sm`, `md` | `default` / `md` |
| `TabsList` (`ui/tabs.tsx:23-36`) | `default`, `line` | — | `default` |
| `Card` (`ui/card.tsx`) | — | `default`, `sm` (qua `data-size`) | `default` |

## 4. Logic Nghiệp Vụ Cốt Lõi

### 4.1. Render theo `activeTab` (`App.tsx:116-142`)

| `activeTab` | View | Nhận `onOpenPayment` |
|---|---|---|
| `foundation` | `features/foundation/FoundationView` | Có |
| `listening` | `features/listening/ListeningView` | Có |
| `reading` | `features/reading/ReadingView` | Có |
| `speaking` | `features/speaking/SpeakingView` | Có |
| `writing` | `features/writing/WritingView` | Có |
| `adaptive` | `features/adaptive/AdaptiveView` | Không |
| `srs` | `features/srs/SrsReviewView` | Không |
| `exam` | `features/exam/ExamView` | Không |
| `profile` | `features/profile/UserProfileView` | Có |

- Mỗi view được render bằng `activeTab === '<id>' && <View />`; đổi tab sẽ unmount view cũ và mất state nội bộ.

> ⚠️ Lệch đặc tả BR-LIM-03: đổi tab trong lúc đang chờ AI chấm/sinh đề cũng unmount view, kết quả bị bỏ trong khi API đã trừ lượt; khung chưa chặn hay cảnh báo.

- Không có nhánh fallback; an toàn về kiểu vì `ActiveTab` là union đóng và store không persist.
- `OnboardingQuestionnaireModal` trong shell chỉ hiện khi `authModal === 'ONBOARDING'` (`App.tsx:130-139`). `PaymentModal` mount khi `isPaymentOpen` (`App.tsx:141`).

> ⚠️ Lệch đặc tả BR-ONB-01: khảo sát chỉ hỏi CEFR + phút/ngày, đóng được bằng Esc/bấm nền (`Modal.tsx:38,58-59`) mà không lưu và không hiện lại; không có bước chọn hệ (thuộc FEAT-TOEIC-011).

### 4.2. Điều hướng chéo giữa tab

| Nơi gọi | Đích | Bằng chứng |
|---|---|---|
| Sidebar | 9 tab | `components/layout/Sidebar.tsx:50,57` |
| BottomNav | 5 tab `skills` | `components/layout/BottomNav.tsx:8,23` |
| Header (nút Hồ sơ, chỉ < lg) | `profile` | `components/layout/Header.tsx:96-104` |
| AdaptiveView Daily Mix | `mix.tab` ∈ `foundation \| reading \| listening \| writing` | `features/adaptive/AdaptiveView.tsx:135`; `memofit-api/src/services/errorAdaptive.service.js:140-164` |
| AdaptiveView | `srs` | `features/adaptive/AdaptiveView.tsx:253` |
| ExamView (màn kết quả) | `foundation` | `features/exam/ExamView.tsx:85` |
| `openWritingStudio(context)` | `writing` + `writingContext` | `stores/gameStore.ts:72-76`; gọi từ `features/foundation/FoundationView.tsx:244` |

### 4.3. Header (`components/layout/Header.tsx`)
- `currentNav = navItems.find(item => item.id === activeTab)` → tiêu đề (dòng 26, 53-55).
- `useEffect([user, …])` (dòng 28-44): `refreshStreak()` (lỗi → toast), `refreshAccessContext().catch(() => {})`, `getStudyGoals()` → `targetBand` nếu `target_band` là chuỗi khác rỗng (lỗi bị bỏ qua).
- Badge lượt AI (dòng 65-72): `isPro ? 'AI Không giới hạn' : \`AI: ${aiCreditsRemaining ?? 5} lượt/ngày\``. Giá trị 5 là hằng trong web, không lấy `dailyLimit` từ API.

> ⚠️ Lệch đặc tả BR-PAY-05: Pro có trần lượt AI hợp lý theo từng tính năng, không "không giới hạn"; nội dung badge phụ thuộc mô hình hạn mức của FEAT-TOEIC-003.
- Nút PRO (dòng 84-94): chỉ render khi có `onOpenPayment`; nhãn `PRO VIP` / `Nâng cấp PRO`, biến thể `accent` / `brand`.

### 4.4. Nhóm điều hướng
- Sidebar: `skillItems = group === 'skills'`, `progressItems = group === 'progress'` (dòng 35-36), hiển thị dưới 2 tiêu đề "5 Trụ cột học tập" và "Ôn tập & Đánh giá".
- BottomNav: chỉ `primaryTabs = group === 'skills'` (dòng 8) → không có `adaptive`, `srs`, `exam`, `profile`.

> ⚠️ Lệch đặc tả BR-SYS-01: dưới 1024px học viên không vào được `adaptive` (sổ lỗi, Daily Mix) và `srs`.

### 4.5. Cơ chế bộ UI
- `cn` lấy từ package `cn` (thay thế clsx + tailwind-merge); `src/lib/utils.ts` chỉ re-export.
- `Button` bọc `@base-ui/react/button`: `isLoading` → `disabled` + `Spinner` (`data-icon="inline-start"`), `fullWidth` → `w-full`, mặc định `type="button"` (`ui/button.tsx:63-77`).
- `Badge` dùng `useRender` + `mergeProps` nên nhận prop `render` để đổi thẻ (`ui/badge.tsx:37-52`).
- `Input` bọc `@base-ui/react/input`, tự sinh id bằng `React.useId`, gắn `aria-invalid` và `aria-describedby` khi có `error`; chỉ bọc thêm label/error khi có một trong hai (`ui/input.tsx:12-68`).
- `ProgressBar` kẹp giá trị 0–100 rồi render `Progress` shadcn; tone/size áp qua selector `[&_[data-slot=progress-indicator]]` và `[&_[data-slot=progress-track]]` (`ui/ProgressBar.tsx:13-23`).
- `DatePicker` giữ state `open` cục bộ, đóng popover sau khi chọn ngày, hiển thị `format(value, "dd/MM/yyyy", { locale: vi })` (`ui/date-picker.tsx:18-60`).

### 4.6. `useSpeech` (`hooks/useSpeech.ts`)
- `isTtsSupported` = có `window.speechSynthesis`; `isSttSupported` = có `SpeechRecognition` hoặc `webkitSpeechRecognition`.
- `speak(text, rate = 1)`: hủy phát cũ, phát `SpeechSynthesisUtterance` `lang = 'en-US'`, cập nhật `isSpeaking`.
- `startRecognition(onTranscript)`: `lang = 'en-US'`, `continuous`, `interimResults`; ghép mọi kết quả thành một chuỗi và gọi `onTranscript`; lỗi micro → `speechError` gợi ý nhập tay.
- Cleanup khi unmount: hủy TTS và dừng STT.

## 5. Giao Diện

| Component | State/nguồn dữ liệu | Hành vi chính |
|---|---|---|
| `AppShell` | props `children`, `onOpenPayment` | Nền `bg-ground`; nội dung lệch `lg:pl-64`; `main` chừa đáy cho BottomNav (`--mf-bottom-nav-h + 32px`) ở < lg. |
| `Sidebar` | `activeTab`, `setActiveTab`; `useTheme()` | Chỉ hiện từ lg. Mục đang chọn có `aria-current="page"`. Chân sidebar có nút đổi giao diện sáng/tối. |
| `BottomNav` | `activeTab`, `setActiveTab` | Chỉ hiện dưới lg, cố định đáy, chừa `safe-area-inset-bottom`, 5 nút icon + `shortLabel`. |
| `Header` | `gameStore`, `authStore`, `useTheme()`, `analyticsService` | Tiêu đề tab; badge CEFR (từ sm); badge lượt AI (từ md); streak `{n} ngày`; nút PRO; nút Hồ sơ và đổi theme (dưới lg); đăng xuất (mọi kích thước). |
| `Modal` (tự viết) | props `isOpen`, `title`, `description`, `footer`, `maxWidth` | Modal của auth, onboarding, PaymentModal, StudyGoalsModal; bottom sheet ở mobile (`rounded-t-2xl`), `xl` = 720px. |
| `DatePicker` | props `value`, `onChange` | Dùng trong `StudyGoalsModal` cho ngày dự thi. |

Không mô tả chi tiết màu sắc; xem token ở mục 2.4 và rủi ro #2 trong `plan.md`.

## 6. Kịch Bản Kiểm Thử Xác Minh

| Mã | Loại | Kịch bản | Bước | Kết quả mong đợi |
|---|---|---|---|---|
| TC-FEAT-TOEIC-002-01 | E2E | Điều hướng đủ 9 tab trên desktop | Đăng nhập learner FREE, viewport 1280×800, bấm lần lượt 9 mục Sidebar | Mỗi lần đúng 1 view được render; Header hiện đúng `label`; mục đang chọn có `aria-current="page"` |
| TC-FEAT-TOEIC-002-02 | E2E | Điều hướng mobile | Viewport 390×844, đăng nhập, quan sát BottomNav và Header | BottomNav có 5 tab kỹ năng; Hồ sơ mở được từ Header. Phải có đường vào `adaptive`, `srs`, `exam` (hiện tại không có → kịch bản này fail cho tới khi sửa rủi ro #1) |
| TC-FEAT-TOEIC-002-03 | E2E | Header của learner FREE | Đăng nhập FREE, viewport ≥ 768px | Badge "AI: N lượt/ngày" với N = `aiCreditsRemaining` từ `GET /toeic/access-context`; nút "Nâng cấp PRO" mở PaymentModal |
| TC-FEAT-TOEIC-002-04 | E2E | Header của learner PRO | Đăng nhập `prolearner@memofit.vn` (seed `seed_toeic_4skills.js`) | Badge "AI Không giới hạn"; nút "PRO VIP" |
| TC-FEAT-TOEIC-002-05 | E2E | Header của staff | Đăng nhập tài khoản ADMIN trên web | `isPro = true` theo `getUserAccessContext` → "AI Không giới hạn"; nav hoạt động như learner |
| TC-FEAT-TOEIC-002-06 | E2E | Access-context lỗi | Chặn `GET /toeic/access-context` (trả 500) rồi tải lại | Shell vẫn render; ghi nhận Header hiện "AI: 5 lượt/ngày" (fallback hằng) và không có thông báo lỗi |
| TC-FEAT-TOEIC-002-07 | E2E | Đổi tài khoản trong cùng tab | Tài khoản A chuyển sang tab `exam`, đăng xuất, đăng nhập tài khoản B | B bắt đầu ở `foundation`, trạng thái PRO/lượt AI là của B (hiện tại `activeTab` vẫn là `exam` → fail cho tới khi sửa rủi ro #4) |
| TC-FEAT-TOEIC-002-08 | E2E | Mất state khi chuyển tab | Gõ dở bài ở Writing (chưa lưu) hoặc đang làm bài thi, bấm tab khác rồi quay lại | Ghi nhận nội dung bị mất; hành vi mong muốn cần chủ sản phẩm chốt (rủi ro #3) |
| TC-FEAT-TOEIC-002-09 | E2E | Theme sáng/tối | Bấm đổi giao diện ở Sidebar (desktop) và Header (mobile) | Class `.dark` được gắn; Card/Badge/Button/Tabs/DatePicker dùng token tối; F5 giữ theme (ThemeProvider) |
| TC-FEAT-TOEIC-002-10 | E2E | DatePicker | Hồ sơ → mở StudyGoalsModal → chọn ngày | Nút hiện `dd/MM/yyyy`, popover tự đóng, `onChange` nhận đúng `Date` |
| TC-FEAT-TOEIC-002-11 | E2E | Điều hướng chéo | Ở AdaptiveView bấm một mục Daily Mix và nút sang SRS; ở ExamView kết quả bấm nút quay lại học | Chuyển đúng tab `mix.tab`, `srs`, `foundation` |
| TC-FEAT-TOEIC-002-12 | Unit | Kiểm tra tĩnh và build | `tsc --noEmit` (app + node), `npm run lint`, `npm run build`, grep import tới file đã xóa | Typecheck và lint không có lỗi, build thành công, không còn import tới `RoadmapView`, `LessonModal`, `ui/Button`, `ui/Badge`, `ui/Input` |
| TC-FEAT-TOEIC-002-13 | E2E | Hệ 2 kỹ năng ẩn Speaking/Writing (theo đặc tả, code chưa đáp ứng; BR-ONB-01, OQ-01) | Học viên chọn Hệ 2 kỹ năng ở onboarding (FEAT-TOEIC-011), đăng nhập ở 1280×800 và 390×844 | Sidebar/BottomNav không có `speaking`, `writing`; đổi sang Hệ 4 kỹ năng trong Hồ sơ thì hai tab hiện lại, dữ liệu cũ còn nguyên |
| TC-FEAT-TOEIC-002-14 | E2E | Onboarding bắt buộc lần đầu (theo đặc tả, code chưa đáp ứng; BR-ONB-01) | Đăng ký mới, qua OTP, nhấn Esc hoặc bấm nền khi khảo sát đang mở | Khảo sát không đóng khi chưa chọn mục tiêu và hệ; lần đăng nhập sau vẫn hiện nếu chưa hoàn tất |
| TC-FEAT-TOEIC-002-15 | E2E | Dashboard trong khung (theo đặc tả, code chưa đáp ứng; BR-ONB-02) | Đăng nhập learner, mở mục Dashboard từ Sidebar và BottomNav | Có mục Dashboard hiển thị mức hoàn thành Nền tảng và từng kỹ năng của hệ đang học |
| TC-FEAT-TOEIC-002-16 | E2E | Nhãn và vị trí ôn tập ngắt quãng (theo đặc tả, code chưa đáp ứng; BR-FND-02, OQ-02) | Mở mục ôn tập từ điều hướng | Nhãn là "Ôn tập ngắt quãng" (không có "SM-2"), vị trí theo quyết định OQ-02; nút tự đánh giá có 3 mức Quên / Khó nhớ / Đã thuộc |
| TC-FEAT-TOEIC-002-17 | E2E | Chờ AI và đổi tab (theo đặc tả, code chưa đáp ứng; BR-LIM-03) | Bấm "Gửi AI chấm" ở Speaking hoặc "Chấm bài với AI" ở Writing, bấm liên tiếp 2 lần rồi bấm sang tab khác khi đang chờ | Chỉ 1 request được gửi; giao diện hiện trạng thái chờ theo từng bước; đổi tab bị chặn/cảnh báo hoặc kết quả vẫn xem được sau khi quay lại |
| TC-FEAT-TOEIC-002-18 | E2E | Review giao diện 2026-11-27 (rủi ro #13–#15) | Viewport 390×844 và 768×1024, mở lần lượt các tab; mở landing khi chưa đăng nhập; kiểm tra h1 ở Thi thử (danh sách, đang làm, kết quả) và Hồ sơ (đang tải, đã tải) | Tiêu đề Header không bị cắt; mỗi trạng thái màn có đúng 1 h1; landing hiện tên sản phẩm |

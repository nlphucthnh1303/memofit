---
id: features-toeic-feat-toeic-011-onboarding-he-ky-nang-dashboard-daily-mix-va-ban-do-diem-yeu-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-011", "toeic", "onboarding", "nang", "dashboard", "daily", "mix", "ban", "diem", "yeu"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-011 - Onboarding chọn hệ kỹ năng, Dashboard tiến độ, Daily Mix và bản đồ điểm yếu

- **Mã tính năng**: FEAT-TOEIC-011
- **Trạng thái**: Planned (thiết kế, code chưa có)
- **Nguồn nghiệp vụ**: BR-ONB-01..04, BR-PAY-01
- **Kế hoạch**: `plan.md` cùng thư mục

---

## 1. Kiến Trúc & Luồng Dữ Liệu

```mermaid
sequenceDiagram
  participant W as memofit-web (DashboardView)
  participant A as memofit-api
  participant D as learnerDashboard.service
  participant G as subscriptionGuard
  participant DB as PostgreSQL
  W->>A: GET /api/v1/toeic/dashboard
  A->>D: getLearnerDashboard(userId)
  D->>G: getUserAccessContext(userId)
  D->>DB: user_study_goals (skill_track, daily_words_target)
  D->>DB: user_vocabulary_progress (đến hạn, đã thuộc)
  D->>DB: practice_attempts (20 lần gần nhất theo Part và chủ điểm)
  D->>DB: user_error_logs (chưa khắc phục)
  D->>DB: questions, writing_prompts, speaking_prompts (đã xuất bản, được phép)
  D-->>A: progress, dailyMix, weaknessMap
  A-->>W: Envelope { success, data, message }
```

Luồng ghi:

```mermaid
sequenceDiagram
  participant W as Web (Listening / Reading)
  participant A as toeic.service.submitPracticeExercise
  participant DB as PostgreSQL
  W->>A: POST /api/v1/toeic/practice/:id/submit
  A->>DB: BEGIN
  A->>DB: user_error_logs (khi sai, đã có)
  A->>DB: user_vocabulary_progress (khi câu gắn từ, đã có)
  A->>DB: practice_attempts (mới, 1 dòng)
  A->>DB: user_streak_history (đã có)
  A->>DB: COMMIT
```

---

## 2. Schema Đề Xuất

```prisma
model practice_attempts {
  id            Int       @id @default(autoincrement())
  user_id       Int
  question_id   Int
  skill         String    @db.VarChar(30)
  toeic_part    String?   @db.VarChar(30)
  grammar_point String?   @db.VarChar(255)
  vocabulary_id Int?
  is_correct    Boolean
  study_day     DateTime  @db.Date
  created_at    DateTime  @default(now()) @db.Timestamp(6)
  user          users     @relation(fields: [user_id], references: [id], onDelete: Cascade)
  question      questions @relation(fields: [question_id], references: [id], onDelete: Cascade)

  @@index([user_id, study_day])
  @@index([user_id, toeic_part, created_at])
  @@index([user_id, question_id])
}
```

`user_study_goals` thêm `skill_track String @default("FOUR_SKILLS") @db.VarChar(20)`. Giá trị hợp lệ: `LR`, `FOUR_SKILLS`. Kiểu cột `grammar_point` phải khớp với `questions.grammar_point` hiện có khi viết migration.

`study_day` tính bằng ngày lịch theo `Asia/Ho_Chi_Minh` tại thời điểm nộp, không dùng giờ máy chủ.

---

## 3. DTO (memofit-web)

```ts
export type SkillTrack = 'LR' | 'FOUR_SKILLS';

export type DashboardArea = 'FOUNDATION' | 'LISTENING' | 'READING' | 'WRITING' | 'SPEAKING';

export interface DashboardPartProgress {
  toeicPart: string;
  attemptedItems: number;
  totalItems: number;
  accuracyPercent: number | null;
  recentAttempts: number;
}

export interface DashboardAreaProgress {
  area: DashboardArea;
  completedItems: number;
  totalItems: number;
  percent: number;
  parts: DashboardPartProgress[];
}

export type DailyMixKind =
  | 'REVIEW_VOCABULARY'
  | 'NEXT_FOUNDATION_LESSON'
  | 'PRACTICE_WEAK_PART'
  | 'PRACTICE_NEW_PART'
  | 'FIX_RECENT_ERRORS'
  | 'PRODUCTION_TASK';

export interface DailyMixTask {
  kind: DailyMixKind;
  tab: 'foundation' | 'listening' | 'reading' | 'speaking' | 'writing' | 'adaptive';
  title: string;
  reason: string;
  targetId: number | null;
  count: number | null;
}

export interface WeaknessItem {
  key: string;
  label: string;
  errorRatePercent: number;
  attempts: number;
}

export interface LearnerDashboard {
  skillTrack: SkillTrack;
  progress: DashboardAreaProgress[];
  dailyMix: DailyMixTask[];
  weaknessMap: {
    vocabularyTopics: { lessonId: number; title: string; forgotCount: number }[];
    grammarPoints: WeaknessItem[];
    parts: WeaknessItem[];
    productionErrors: { errorPattern: string; occurrenceCount: number }[];
  };
}
```

`reason` là một câu ngắn nói vì sao nhiệm vụ được gợi ý (ví dụ "Sai 6/10 lần gần nhất"). Nó là bằng chứng trên giao diện rằng Daily Mix dựa trên dữ liệu thật (BR-ONB-03).

---

## 4. Thuật Toán

### 4.1. Tỷ lệ sai (dùng cho bản đồ điểm yếu và nhiệm vụ 2)
1. Lấy `practice_attempts` của học viên. Với mỗi cặp (câu hỏi, `study_day`), giữ lại lần làm sớm nhất.
2. Nhóm theo `toeic_part` hoặc theo `grammar_point`, sắp xếp mới nhất trước, rồi giữ 20 lần đầu của mỗi nhóm.
3. Bỏ nhóm có dưới 5 lần làm. Tính `errorRatePercent = round(100 × số lần sai / số lần làm)`.
4. Sắp xếp theo `errorRatePercent` giảm dần. Nếu bằng nhau, xếp theo số lần làm giảm dần, rồi theo khóa nhóm tăng dần (để thứ tự luôn cố định).

### 4.2. Daily Mix
1. Đọc `skillTrack` và ngữ cảnh quyền (`getUserAccessContext`). Tập Part hợp lệ của Hệ 2 kỹ năng là Listening Part 1–4 và Reading Part 5–7.
2. Nhiệm vụ 1: đếm từ đến hạn ôn trong hôm nay.
   - Nếu có từ đến hạn: `REVIEW_VOCABULARY`, với `count` là số nhỏ hơn giữa số từ đến hạn và `daily_words_target`.
   - Nếu không: `NEXT_FOUNDATION_LESSON`, chọn bài được phép có `order_index` nhỏ nhất mà học viên chưa có từ nào trong `user_vocabulary_progress`.
3. Nhiệm vụ 2: lấy Part đầu bảng ở mục 4.1 trong tập Part hợp lệ.
   - Nếu chưa Part nào đủ dữ liệu: `PRACTICE_NEW_PART`, chọn Part hợp lệ đầu tiên chưa có lần làm nào.
   - Câu được gợi ý là câu đã xuất bản, được phép theo gói, và chưa có trong `practice_attempts` của học viên; nếu nhiều câu thỏa thì lấy `id` nhỏ nhất.
4. Nhiệm vụ 3:
   - Nếu còn lỗi chưa khắc phục: `FIX_RECENT_ERRORS`, `count` là số nhỏ hơn giữa 2 và số lỗi.
   - Nếu không còn lỗi, Hệ 4 kỹ năng: `PRODUCTION_TASK`, lấy đề Writing/Speaking được phép chưa có bài nộp.
   - Nếu không còn lỗi, Hệ 2 kỹ năng: một `PRACTICE_NEW_PART` khác nhiệm vụ 2.
5. Nếu một nhiệm vụ không tìm được nội dung hợp lệ, chuyển sang phương án kế tiếp của chính nó. Không bao giờ trả nội dung mà `assertTierAccess` sẽ từ chối.

### 4.3. Tiến độ
- Mẫu số chỉ gồm nội dung được phép theo gói và đã xuất bản.
- `percent = totalItems = 0 ? 0 : round(100 × completedItems / totalItems)`.

---

## 5. Kịch Bản Kiểm Thử

| ID | Tầng | Kịch bản | Bước | Kỳ vọng |
|---|---|---|---|---|
| TC-FEAT-TOEIC-011-01 | API | Lưu hệ kỹ năng | `PUT /users/me/study-goals` với `{"skillTrack":"LR"}` rồi gọi GET | 200; GET trả `skillTrack = "LR"` |
| TC-FEAT-TOEIC-011-02 | API | Giá trị không hợp lệ | `PUT` với `{"skillTrack":"THREE"}` | 400 |
| TC-FEAT-TOEIC-011-03 | API | Ghi bài làm | Nộp 1 câu Reading Part 5 | Đúng 1 dòng `practice_attempts` mới; response giống trước khi sửa |
| TC-FEAT-TOEIC-011-04 | API | Daily Mix không gợi ý nội dung khóa | Tài khoản FREE; DB có câu PRO `id` nhỏ hơn câu FREE | Không nhiệm vụ nào trỏ tới câu PRO |
| TC-FEAT-TOEIC-011-05 | API | Daily Mix theo dữ liệu | Seed 2 học viên có Part yếu khác nhau | Nhiệm vụ 2 của mỗi người trỏ đúng Part yếu của người đó |
| TC-FEAT-TOEIC-011-06 | API | Hệ 2 kỹ năng | Học viên `LR` có đề Writing chưa làm, không có lỗi | Không có `PRODUCTION_TASK`; `progress` không có `WRITING`, `SPEAKING` |
| TC-FEAT-TOEIC-011-07 | API | Ngưỡng 5 lần | Seed Part 6 có 4 lần đều sai, Part 5 có 10 lần sai 3 | `weaknessMap.parts` chỉ có Part 5 |
| TC-FEAT-TOEIC-011-08 | API | Nộp lặp | Nộp sai cùng 1 câu 5 lần trong 1 ngày | Tỷ lệ sai chỉ tính 1 lần |
| TC-FEAT-TOEIC-011-09 | E2E | Onboarding | Đăng ký → OTP → chọn Hệ 2 kỹ năng | Vào Dashboard; điều hướng không có Speaking, Writing ở 1440px và 390px |
| TC-FEAT-TOEIC-011-10 | E2E | Đi từ Daily Mix | Bấm từng nhiệm vụ | Mở đúng tab và đúng nội dung được gợi ý |

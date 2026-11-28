---
id: features-toeic-feat-toeic-001-ke-hoach-xac-minh-va-chot-ban-tai-cau-truc-toeic-4-ky-nang-technical-spec
layer: 2-spoke
keywords: ["FEAT-TOEIC-001", "toeic", "hoach", "xac", "minh", "chot", "ban", "tai", "cau", "truc", "toeic", "nang"]
related_code: []
ai_links: []
---

# Technical Specification: FEAT-TOEIC-001 - Kế hoạch Xác minh và Chốt bản Tái cấu trúc TOEIC 4 Kỹ năng

- **Mã tính năng**: FEAT-TOEIC-001
- **Trạng thái**: Planned

## 1. Kiến Trúc & Luồng Xác Minh

```mermaid
flowchart TD
  A["Code chưa commit (3 repo)"] --> B["Giai đoạn 1: DB bản sao → migrate 3 bản → seed 2 lần"]
  B --> C["Giai đoạn 2: API + quyền + credit (spec 09/11)"]
  C --> D["Giai đoạn 3: E2E theo trụ cột"]
  D --> E{"Pass?"}
  E -- Không --> F["Giai đoạn 4: /fix-bug + test tái hiện"]
  F --> C
  E -- Có --> G["Giai đoạn 5: dọn dẹp theo Q1–Q4"]
  G --> H["Giai đoạn 6: commit tách + update-status Verified"]
```

## 2. Danh Mục Endpoint Cần Kiểm Tra

Nguồn: `memofit-api/src/routes/toeic.route.js` (toàn bộ router đã có `router.use(auth)`), `writing-prompts.route.js`, `writing-submissions.route.js`, `ai.route.js`.

| Method & Route | Quyền trong code | Tính năng |
|---|---|---|
| `GET /api/v1/toeic/access-context` | auth | FEAT-TOEIC-003 |
| `GET /api/v1/toeic/foundation` | auth | FEAT-TOEIC-004 |
| `GET /api/v1/toeic/foundation/lessons/:id` | auth | FEAT-TOEIC-004 |
| `POST /api/v1/toeic/foundation-units` | `STAFF_CONTENT` | FEAT-TOEIC-004 |
| `PUT /api/v1/toeic/foundation-units/:id` | `STAFF_CONTENT` | FEAT-TOEIC-004 |
| `DELETE /api/v1/toeic/foundation-units/:id` | `STAFF_ADMIN` | FEAT-TOEIC-004 |
| `POST /api/v1/toeic/foundation-lessons` | `STAFF_CONTENT` | FEAT-TOEIC-004 |
| `PUT /api/v1/toeic/foundation-lessons/:id` | `STAFF_CONTENT` | FEAT-TOEIC-004 |
| `DELETE /api/v1/toeic/foundation-lessons/:id` | `STAFF_ADMIN` | FEAT-TOEIC-004 |
| `PUT /api/v1/toeic/foundation/:id` | `STAFF_CONTENT` | FEAT-TOEIC-004 |
| `GET /api/v1/toeic/practice` | auth | FEAT-TOEIC-005, 006 |
| `POST /api/v1/toeic/practice/:id/submit` | auth | FEAT-TOEIC-005, 006, 009 |
| `GET /api/v1/toeic/speaking-prompts` | auth | FEAT-TOEIC-007 |
| `GET /api/v1/toeic/speaking-prompts/:id` | auth | FEAT-TOEIC-007 |
| `POST /api/v1/toeic/speaking-prompts` | `STAFF_CONTENT` | FEAT-TOEIC-007 |
| `PUT /api/v1/toeic/speaking-prompts/:id` | `STAFF_CONTENT` | FEAT-TOEIC-007 |
| `DELETE /api/v1/toeic/speaking-prompts/:id` | `STAFF_ADMIN` | FEAT-TOEIC-007 |
| `GET /api/v1/toeic/speaking-submissions` | auth | FEAT-TOEIC-007 |
| `POST /api/v1/toeic/speaking-submissions` | auth | FEAT-TOEIC-007, 003 |
| `GET /api/v1/toeic/adaptive/overview` | auth | FEAT-TOEIC-009 |
| `GET /api/v1/toeic/adaptive/drills` | auth | FEAT-TOEIC-009 |
| `POST /api/v1/toeic/adaptive/generate-drill` | auth | FEAT-TOEIC-009, 003 |
| `PATCH /api/v1/toeic/adaptive/errors/:id/resolve` | auth | FEAT-TOEIC-009 |
| `GET /api/v1/toeic/templates` | `STAFF_CONTENT` | FEAT-TOEIC-010 |
| `POST /api/v1/toeic/templates/:id/generate-isomorphic` | `STAFF_CONTENT` | FEAT-TOEIC-010 |
| `GET /api/v1/writing-prompts`, `GET /:id` | xem route | FEAT-TOEIC-008 |
| `POST/PUT /api/v1/writing-prompts` | `STAFF_CONTENT` | FEAT-TOEIC-008 |
| `DELETE /api/v1/writing-prompts/:id` | `STAFF_ADMIN` | FEAT-TOEIC-008 |
| `/api/v1/writing-submissions` (+ `POST /:id/evaluate`) | xem route | FEAT-TOEIC-008, 003 |
| `POST /api/v1/ai/analyze-error` | auth | FEAT-TOEIC-006, 003 |

## 3. Thay Đổi Schema Cần Xác Minh

| Migration | Nội dung chính | Điểm rủi ro |
|---|---|---|
| `20261125150017_add_writing_studio` | Thêm cột cho `writing_prompts`, tạo `writing_submissions` | FK `collection_id`, `prompt_id` với dữ liệu cũ |
| `20261126140834_add_toeic_4skills_and_adaptive` | 14 giá trị enum `question_mode` mới; `access_tier`/`skill`/`toeic_part` trên `collections`, `learning_paths`, `path_stages`, `questions`, `writing_prompts`; `users.ai_credits_remaining` (mặc định 5), `ai_credits_reset_at`; tạo `speaking_prompts`, `speaking_submissions`, `user_error_logs` | `ALTER TYPE ... ADD VALUE` không dùng được giá trị mới trong cùng transaction; FK tự tham chiếu `questions.template_id` |
| `20261126145631_add_foundation_units_lessons_vocab_image` | Tạo `foundation_units`, `foundation_lessons`; `vocabularies.image_url`, `vocabularies.lesson_id` | Hành vi khi xóa unit/lesson có từ vựng con |

## 4. Môi Trường Chạy

| Thành phần | Lệnh |
|---|---|
| Postgres + API + Web + Admin | `./memofit run` (dừng: `./memofit stop`, trạng thái: `./memofit status`) |
| Seed lại | `./memofit seed` |
| E2E | `cd e2e && npx playwright test` (hoặc `./memofit test`) |
| Báo cáo E2E | `cd e2e && npx playwright show-report` |
| Rule gate | `python3 .agents/scripts/lint_rules.py --files <changed_files>` |

## 5. Ma Trận Bằng Chứng Cho Trạng Thái Verified

| Mã | Bằng chứng tối thiểu |
|---|---|
| FEAT-TOEIC-002 | E2E điều hướng đủ 9 tab, không lỗi console; ESLint web sạch |
| FEAT-TOEIC-003 | Spec API: trừ credit, chặn khi hết, reset theo ngày, PRO không trừ, gọi song song không vượt hạn mức, AI lỗi không trừ |
| FEAT-TOEIC-004 | Spec API CRUD unit/lesson theo vai trò + E2E Unit → Lesson → Từ vựng; khóa PRO ở server |
| FEAT-TOEIC-005 | Unit test `computeDictationDiff` + E2E dictation; đáp án không lộ ở GET |
| FEAT-TOEIC-006 | E2E Reading + AI Tutor; `analyze-error` trừ credit đúng, lỗi AI trả lỗi thật |
| FEAT-TOEIC-007 | E2E Speaking nhập tay; submission chỉ chủ sở hữu thấy; khóa PRO |
| FEAT-TOEIC-008 | E2E lưu nháp → chấm; kiểm tra quyền sở hữu submission |
| FEAT-TOEIC-009 | Làm sai bài → xuất hiện trong `user_error_logs` → overview → resolve; không resolve được log của user khác |
| FEAT-TOEIC-010 | Template → sinh draft `is_approved=false` → học viên không thấy → duyệt → học viên thấy |

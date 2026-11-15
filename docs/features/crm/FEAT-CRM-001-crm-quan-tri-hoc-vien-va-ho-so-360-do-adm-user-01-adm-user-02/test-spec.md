---
id: features-crm-feat-crm-001-crm-quan-tri-hoc-vien-va-ho-so-360-do-adm-user-01-adm-user-02-test-spec
layer: 3-leaf
keywords: ["FEAT-CRM-001", "TASK-P5-07", "memofit-admin", "system_configurations", "users", "/api/v1/admin/users", "/api/v1/admin/users/:id/360.", "/api/v1/crm/learners", "/api/v1/crm/learners/:id/360", "crm", "quan", "tri", "hoc", "vien", "360", "adm", "user"]
related_code: ["memofit-admin/src/app/components/crm/user-list.component.ts", "memofit-admin/src/app/components/crm/user-detail.component.ts", "memofit-admin/src/app/services/crm.service.ts"]
ai_links: []
---

# Test Specification: [FEAT-CRM-001] - CRM Quan tri Hoc vien va Ho so 360 Do ADM-USER-01 ADM-USER-02

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `CRM` | **Sprint**: `Sprint 9: CRM Vận Hành & Executive Dashboard`  
> **Cờ đường găng**: 🟢 **[STANDARD]** | **Bán kính tác động**: **`HIGH`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- **Vai trò bắt buộc (Required Role)**: `CSKH, CONTENT_EDITOR hoặc SUPER_ADMIN`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: users, subscriptions, user_path_progress & daily_study_logs
-- Bản ghi kiểm thử mẫu:
users (id: 101, email: 'learner.test@memofit.vn', full_name: 'Nguyễn Văn Học', phone_number: '0912345678', status: 'ACTIVE', created_at: '2026-01-15T08:00:00Z'); subscriptions (user_id: 101, plan_id: 2, status: 'ACTIVE', end_date: '2027-01-15T08:00:00Z'); daily_study_logs (user_id: 101, study_date: '2026-11-10', total_minutes: 25, words_learned: 12)
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Tìm kiếm theo email 'learner.test@memofit.vn' | `User tồn tại trong hệ thống` | `CSKH` | **Trả về hồ sơ 360 độ: tiến độ học, đơn hàng đã mua** | `200 OK (Profile Found)` |
| `R-02` | CSKH bấm Khóa tài khoản học viên (BANNED) | `User đang có status ACTIVE` | `CSKH` | **Cập nhật status=BANNED, vô hiệu hóa toàn bộ JWT** | `200 OK (User Banned)` |
| `R-03` | Nhân viên CSKH cố tình gọi API xóa hẳn học viên | `users có quan hệ với 10 bảng` | `CSKH` | **Chặn quyền 403, chỉ SUPER_ADMIN mới được phép** | `403 Forbidden (ERR_INSUFFICIENT_PERMS)` |
| `R-04` | Tìm kiếm học viên với từ khóa không khớp ai | `Không có bản ghi thỏa mãn` | `CSKH` | **Hiển thị bảng rỗng kèm thông báo không tìm thấy** | `200 OK (Empty Array [])` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Bộ lọc trạng thái (status), Từ khóa tìm kiếm học viên (search_query)`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Từ khóa tìm kiếm (search)** | `1 ký tự ('a')` | `3 ký tự ('nam')` | `50 ký tự chuẩn email` | `255 ký tự max` | `256 ký tự` | `Ký tự SQL wildcard %, _, script XSS` |
| **Trang phân trang (page)** | `Trang 0 (Âm)` | `Trang 1 (Trang đầu)` | `Trang 10 (Bình thường)` | `Trang 1000` | `Trang 1001 (Hết data)` | `String 'one', page float 1.5` |
| **Số bản ghi mỗi trang (limit)** | `0` | `10 (Min)` | `20 (Chuẩn giao diện)` | `100 (Max trần)` | `101 (Vượt trần)` | `Limit âm, null` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-CRM-001-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `CSKH, CONTENT_EDITOR hoặc SUPER_ADMIN` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-CRM-001-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-CRM-001-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-CRM-001-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-CRM-001-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-CRM-001-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-CRM-001-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-CRM-001-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-CRM-001-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-CRM-001-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-CRM-001
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-CRM-001

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- **Kịch bản tích hợp**: `Truy xuất danh sách khách hàng CRM và tổng hợp hồ sơ 360 độ (streak, tiến độ, tổng chi tiêu)`
- **Hợp đồng kế thừa**: `GET /api/v1/crm/learners, GET /api/v1/crm/learners/:id/360, users, user_progress, subscriptions tables`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.

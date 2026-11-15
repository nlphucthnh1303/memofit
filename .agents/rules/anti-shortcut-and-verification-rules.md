# Anti-Shortcut, Zero-Mock-Hardcode-Fallback & API Verification Rules

## 1. Chống Chữa Cháy Tạm Bợ (Anti-Shortcut Policy)
- **Cấm vá lỗi đối phó**: Không dùng điều kiện `if/else` tạm bợ, không dùng biến cờ cục bộ để che giấu lỗi hiển thị.
- **Single Source of Truth**: Dữ liệu phải đi thông suốt từ Database qua API đến UI.

---

## 2. Tuyệt Đối Cấm Mock Data, Hardcode & Fallback (Zero Mock, Hardcode & Fallback Policy)
- **Zero-Mock Policy**:
  - Cấm tạo bất kỳ file mock data (`mock.ts`, `dummy.json`, `fakeData.js`, `persist.ts`) để thay thế API thật.
  - Cấm gán dữ liệu mẫu tĩnh trực tiếp vào state của component hoặc in-memory arrays. Dữ liệu hiển thị 100% phải đi từ API qua Database.
- **Zero-Hardcode Policy**:
  - Cấm hardcode URL (`http://localhost:5000`), port, email test, secret key, role ID, token test, hoặc các giá trị ngưỡng (thresholds, AI model names).
  - Biến môi trường phải nạp từ file `.env`. Mọi tham số cấu hình nghiệp vụ linh hoạt phải lưu và truy vấn từ bảng CSDL `system_configurations`.
- **Zero-Fallback Policy**:
  - Cấm các khối `catch (error)` hoặc interceptor tự sinh ID giả lập (`LP-XXXXXX`, `pi_mock_...`, `ORDER_TEST_123`) hoặc tự gán `setIsSuccess(true)` khi có lỗi mạng.
  - Lỗi thật phải báo trung thực: ném đúng mã lỗi (HTTP 4xx/5xx) và UI phải hiển thị trạng thái lỗi thực tế (Error State) kèm hành động thử lại.

---

## 3. Tiêu Chuẩn Tài Liệu Kiểm Thử Chức Năng Bắt Buộc (`test-spec.md`)
- Mỗi tính năng/task bắt buộc phải có tài liệu kiểm thử `test-spec.md` nằm trong thư mục tính năng (`docs/features/[module]/[feature-code]-[slug]/test-spec.md`).
- Tài liệu kiểm thử phải có các phần bắt buộc:
  1. **Anti-Cheat Audit Checklist**: Quét mã nguồn phát hiện và loại bỏ triệt để mock, hardcode, fake fallback.
  2. **End-to-End Persistence Verification**: Kiểm tra chu trình dữ liệu ghi nhận và tồn tại thực tế trong PostgreSQL.
  3. **Boundary & Edge Cases**: Kiểm tra Empty State, phân trang nhiều dữ liệu, chuỗi ký tự đặc biệt / Unicode.
  4. **Chaos & Error Recovery Test**: Kiểm tra phản ứng hệ thống khi API chết, AI timeout, validation lỗi 422.
  5. **Bảng Ký Duyệt Nghiệm Thu Thực Tế (Execution Matrix)**: Phải chạy lệnh cURL / test script / DB query thực tế và ghi nhận log pass/fail rõ ràng.

---

## 4. Chuẩn Hóa Swagger / OpenAPI Cho Mọi Tính Năng API
- Mọi endpoint mới hoặc cập nhật trong `memofit-api` bắt buộc phải được đăng ký và xuất hiện trên giao diện Swagger UI (`/api-docs`).
- Phải định nghĩa rõ ràng: Tag phân nhóm, Summary/Description, Request DTO (kèm ví dụ thực tế), Response Schemas (200, 400, 401, 403, 500) và Authorize Bearer JWT Token.
- Task API chỉ được đánh giá là Hoàn thành khi đã được test trực tiếp và xác thực thành công trên Swagger UI hoặc qua test suite tích hợp.

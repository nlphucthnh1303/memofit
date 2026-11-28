---
name: feature-code
description: Tra cứu nhanh mã định danh duy nhất (Feature Code) của tính năng dựa trên tên tính năng, file, hoặc API liên quan. Trả về DUY NHẤT chuỗi mã tính năng mà không kèm văn bản thừa.
---

# Skill `/feature-code` — Tra Cứu Mã Tính Năng (Feature Code Lookup)

## 1. Mục Đích & Nguyên Tắc Hoạt Động
Lệnh `/feature-code <Tên tính năng hoặc File/API liên quan>` dùng để tìm kiếm và định vị chính xác mã định danh của tính năng trong hệ thống (định dạng `FEAT-[MODULE]-[NUMBER]`).

> ⚠️ **Quy định output tuyệt đối**:
> - Chỉ xuất **DUY NHẤT chuỗi mã tính năng** (ví dụ: `FEAT-AUTH-001`).
> - Tuyệt đối không kèm bất kỳ lời chào, giải thích, markdown phụ trợ hay văn bản thừa nào.

---

## 2. Quy Trình Thực Thi (Execution Workflow)

1. **Truy vấn Local DB qua công cụ tự động**:
   Chạy lệnh tìm kiếm trong Local DB:
   ```bash
   python3 .agents/scripts/feature_db.py search "<Tên tính năng hoặc từ khóa>" --code-only
   ```
2. **Nếu chưa tìm thấy trong Local DB**:
   - Quét tìm trong thư mục `docs/features/` và các file `plan.md` / `technical-spec.md` để xác định mã tính năng tương ứng.
3. **Phản hồi kết quả**:
   - In ra chuỗi mã định danh tìm được.
   - Ví dụ phản hồi:
     ```
     FEAT-AUTH-001
     ```

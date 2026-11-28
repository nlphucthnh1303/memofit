---
name: refactor-page
description: Tái cấu trúc (refactor) một file page thành thư mục module hóa riêng biệt chứa file page chính và thư mục con components. Phân tích và tách các khối giao diện/logic lớn thành các sub-components độc lập, import ngược lại vào page chính nhằm tinh gọn mã nguồn, dễ bảo trì mà vẫn giữ nguyên 100% giao diện và chức năng ban đầu. Dùng khi người dùng gõ /refactor-page <đường_dẫn_file_page> hoặc yêu cầu tách nhỏ/tái cấu trúc một page.
---

# Skill `/refactor-page` — Tái Cấu Trúc Page Thành Các Sub-Components

## 1. Mục Đích & Nguyên Tắc

Lệnh `/refactor-page <đường_dẫn_file_page>` dùng để module hóa các file page lớn (monolithic page), biến một file cồng kềnh hàng trăm dòng thành một cấu trúc thư mục sạch sẽ, phân tách rõ ràng trách nhiệm giữa Page Orchestrator và các Sub-components con.

### Nguyên Tắc Bất Di Bất Dịch:
1. **Zero Regression (Giữ nguyên 100% tính năng)**: Không thay đổi bất kỳ hành vi, logic nghiệp vụ, UI hay style nào của người dùng.
2. **Không phá vỡ import router**: Đảm bảo router và các file khác import page này không bị lỗi (thông qua file `index.ts` re-export).
3. **TypeScript Strict**: Định nghĩa Interface Props tường minh cho mọi sub-component được tách.
4. **Clean Code & Tái sử dụng**: Tách hợp lý các khối UI độc lập (Bộ lọc, Modal, Cột dữ liệu/Table view, Thẻ thống kê).

---

## 2. Quy Trình Thực Hiện (Workflow 5 Bước)

```
┌──────────────────────────────────────────────────────────────┐
│ 1. Khảo sát & Phân tích cấu trúc file Page hiện tại           │
│    - Xác định các khối UI lớn: Filter, Modal, Table, Detail  │
│    - Xác định luồng state & handler tương ứng                │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────┐
│ 2. Khởi tạo cấu trúc thư mục mới                             │
│    src/pages/<PageName>/                                     │
│    ├── <PageName>.tsx        (File page chính tinh gọn)      │
│    ├── index.ts              (Re-export tương thích ngược)   │
│    └── components/           (Thư mục chứa các sub-component)│
│        └── index.ts                                          │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────┐
│ 3. Tách các Sub-Components vào thư mục `components/`         │
│    - Định nghĩa Props Interface rõ ràng                      │
│    - Đưa UI & handler phụ thuộc vào component con            │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────┐
│ 4. Tinh gọn Page chính (Orchestrator)                        │
│    - Import các sub-components từ `./components`             │
│    - Kết nối state, API repositories và event handlers       │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────┐
│ 5. Kiểm thử tự động & Báo cáo                                │
│    - Chạy `npm run build` kiểm tra 0 lỗi TypeScript          │
│    - Báo cáo chi tiết các file đã tách cho người dùng        │
└──────────────────────────────────────────────────────────────┘
```

---

## 3. Hướng Dẫn Chi Tiết Từng Bước

### Bước 1: Khảo sát File Page Mục Tiêu
- Đọc toàn bộ nội dung file page được chỉ định trong tham số lệnh.
- Nhận diện các khối thành phần điển hình:
  - **FilterBar / CollapsibleFilters**: Bộ lọc tìm kiếm, dropdown lọc theo trạng thái/danh mục.
  - **Modals / Dialogs**: Form tạo mới, modal chỉnh sửa, popup xác nhận.
  - **TableColumns / ListView**: Định nghĩa cột dữ liệu, custom cells renderers.
  - **StatCards / SummaryHeader**: Khối số liệu tóm tắt hoặc thanh tiêu đề kèm nút thao tác.

### Bước 2: Tạo Thư Mục Module & Re-export
Giả sử file cần refactor là `src/pages/WaitlistPage.tsx`:
1. Tạo thư mục: `src/pages/WaitlistPage/`
2. Tạo thư mục con: `src/pages/WaitlistPage/components/`
3. Tạo file `src/pages/WaitlistPage/index.ts`:
   ```ts
   export { default } from './WaitlistPage';
   export * from './WaitlistPage';
   ```
   *(Nhờ file `index.ts`, mọi câu lệnh `import WaitlistPage from '../pages/WaitlistPage'` ở `App.tsx` hoặc router sẽ tự động phân giải thành công mà không cần sửa file router).*

### Bước 3: Tách Các Sub-Components
- Mỗi khối UI được tách thành 1 file riêng trong `components/`:
  - Ví dụ: `WaitlistCreateModal.tsx`, `WaitlistFilterBar.tsx`, `WaitlistTableColumns.tsx`.
- Luôn khai báo đầy đủ Props interface:
  ```tsx
  export interface WaitlistCreateModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: NewWaitlistData) => Promise<void>;
    submitting: boolean;
    courses: CourseItem[];
  }
  ```
- Tạo file `components/index.ts` để re-export toàn bộ:
  ```ts
  export { default as WaitlistCreateModal } from './WaitlistCreateModal';
  export { default as WaitlistFilterBar } from './WaitlistFilterBar';
  ```

### Bước 4: Refactor File Page Chính
- File page chính chuyển vào trong thư mục `WaitlistPage/WaitlistPage.tsx`.
- Xóa bỏ hàng trăm dòng JSX chi tiết của các modal/filter cũ, thay thế bằng các sub-component đã tạo.
- Page chính tập trung vào:
  - Khai báo state (`useState`, `useMemo`).
  - Gọi API (`useEffect`, repository calls).
  - Điều phối handler và render bố cục tổng thể.

### Bước 5: Kiểm Thử Biên Dịch
- Chạy lệnh build của frontend (ví dụ: `npm run build`).
- Đảm bảo 100% không có lỗi kiểu TypeScript, không có import bị thiếu.

---

## 4. Báo Cáo Kết Quả Mẫu

Sau khi hoàn thành refactor, agent báo cáo cho người dùng theo định dạng:
1. **Cấu trúc thư mục mới** (Tree view).
2. **Danh sách các sub-components đã tách** kèm mô tả trách nhiệm.
3. **Số dòng code tinh gọn** (Trước vs Sau).
4. **Kết quả kiểm tra build** (`npm run build`).

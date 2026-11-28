# UI Filter & Toolbar Standardization Rules

## 1. Đồng Bộ Thanh Filter & Toolbar Theo Chuẩn Thống Nhất
Mọi màn hình danh sách (DataTable) trong hệ thống quản trị bắt buộc phải tuân theo cấu trúc chuẩn mực:

1. **Vị trí nút hành động chính (Primary Actions)**:
   - Các nút hành động chính (như `Tạo mới`, `Đăng tin mới`, `Làm mới`...) **bắt buộc đặt tại prop `actions` của `<PageLayout>`**, tuyệt đối KHÔNG truyền vào prop `primaryAction` của `<DataTable>`.
   - Điều này đảm bảo header trang có đầy đủ breadcrumb, tiêu đề, và nút hành động nằm góc phải trên cùng, giữ cho thanh toolbar của bảng dữ liệu luôn tinh gọn, ngăn nắp.

2. **Cấu hình thanh Toolbar của `<DataTable>`**:
   - Bắt buộc bật `collapsibleFilters={true}` và `compact={true}`.
   - Luôn tính toán và truyền:
     - `activeFilterCount`: Tổng số bộ lọc đang được kích hoạt (`> 0`).
     - `filtersActive`: Boolean kiểm tra có bộ lọc nào đang được kích hoạt hay không.
     - `onResetFilters`: Hàm reset toàn bộ các trường lọc về rỗng (`''`).
     - `searchPlaceholder`: Placeholder tìm kiếm ngắn gọn, rõ ràng (ví dụ: `Tìm tên, SĐT hoặc...`).
     - `exportFileName`: Tên file xuất CSV/Excel (để tự động hiển thị nút `Xuất danh sách` bên phải).
   - Thanh toolbar bên trái sẽ luôn hiển thị chuẩn:
     `[ 🔍 Ô tìm kiếm... ] [ 🎛️ Bộ lọc ⌄ (activeCount) ]`
   - Thanh toolbar bên phải sẽ luôn hiển thị chuẩn:
     `{count} kết quả [ ⬇️ Xuất danh sách ]`

3. **Cấu phần các ô lọc bên trong `filters`**:
   - Bọc từng control lọc trong component `<FilterField label="...">`.
   - Với các ô chọn lọc trạng thái, phân loại, chi nhánh, khóa học: Sử dụng component `<Select size="sm" clearable ... />` (hỗ trợ `badge`, `searchable`, `containerStyle`).
   - Với các ô lọc khoảng thời gian: Sử dụng component `<DateRangePicker size="sm" startDate={...} endDate={...} />`.

4. **Tùy biến bộ lọc & Tự động thêm lọc theo cột (Custom & Auto Column Filter)**:
   - `<DataTable>` tự động tích hợp nút menu `[ ⋮ ]` nằm ngay **bên phải nút `[ ↺ Xóa bộ lọc ]`** trong hàng filter (`.table-filter-row`).
   - Menu `[ ⋮ ]` gồm 2 phân nhóm:
     1. **Bộ lọc sẵn có**: Bật/tắt hiển thị từng trường lọc khai báo qua `<FilterField>`.
     2. **Thêm lọc theo cột**: Tự động liệt kê các cột còn lại trong bảng. Khi người dùng tick chọn cột nào, `DataTable` tự động sinh ra ô tìm kiếm lọc nhanh cho cột đó và lọc dữ liệu tức thì.
   - Nút `[ ↺ Xóa bộ lọc ]` tự động làm mới cả bộ lọc mặc định và các ô lọc theo cột vừa gõ.
   - Toàn bộ cấu hình tùy biến được lưu tự động vào `localStorage` theo từng bảng. Không cần cấu hình thêm ở các page.

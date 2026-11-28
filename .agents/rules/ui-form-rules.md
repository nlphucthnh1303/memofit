# UI Form Field Rules

## 1. No Unsolicited helperText
- **Tuyệt đối không tự ý thêm `helperText`** cho bất kỳ component `Input`, `Select`, `DatePicker`, `Textarea` hoặc form field nào nếu không được người dùng yêu cầu hoặc cho phép rõ ràng.
- Giao diện form phải luôn giữ phong cách tối giản, gọn gàng và tinh gọn: chỉ sử dụng `label`, `placeholder`, và thông báo lỗi `error` khi validation thất bại hoặc khi submit form.

## 2. Clean Form Labels (Label Thuần Túy & Tinh Gọn)
- **Label không dùng `(Nội dung)`**: Tuyệt đối không thêm phần chú thích trong ngoặc đơn như `(Nội dung)` vào `label` của `Input`, `Select`, `DatePicker`, `Textarea` hoặc các tùy chọn Select Option (`label`). Label phải ngắn gọn, thuần túy và rõ nghĩa.
- **Không chèn Icon lên Label**: Tuyệt đối không chèn icon trang trí (như `<Sparkles>`, `<Globe>`, `<Megaphone>`,...) trực tiếp lên hoặc bên cạnh label của trường form, nhãn điều khiển hoặc tiêu đề trường dữ liệu.

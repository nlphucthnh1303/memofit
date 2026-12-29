# Bộ tài nguyên demo phần mềm MemoFit Admin

Thư mục này chứa sẵn ảnh, audio MP3 và file Excel/JSON đúng chuẩn để tạo dữ liệu thử nghiệm trực tiếp trước thầy cô.

## 1. Danh sách file mẫu
- `anh-bia-bo-tu-vung.jpg` — dùng để upload ảnh bìa khi tạo mới bộ từ vựng.
- `anh-tu-vung-hop-dong.png` — dùng để upload/minh họa cho từ vựng (`agreement`).
- `anh-part1-minh-hoa.jpg` — ảnh minh họa câu hỏi TOEIC Part 1.
- `audio-toeic-nghe-thu.mp3` — file nghe TOEIC MP3 chuẩn.
- `audio-phat-am-tu-vung.mp3` — file phát âm từ vựng ngắn.
- `mau-nhap-tu-vung.xlsx` — file Excel nhập nhanh 3 từ vựng TOEIC (`negotiate`, `schedule`, `deliverable`) kèm IPA, nghĩa, câu ví dụ và audio phát âm.
- `mau-nhap-cau-hoi-toeic.json` — file JSON nhập nhanh 2 câu hỏi mẫu TOEIC (Part 5 & Part 1 có sẵn ảnh + audio).
- `mau-nhap-cau-hoi-toeic.xlsx` — bản Excel cùng nội dung với file JSON trên.

## 2. Đường dẫn media có sẵn trên server để dán nhanh vào ô URL
- Ảnh minh họa TOEIC Part 1: `/uploads/crawled/image/00663a4eda8e7e47932de0b7e4d9ea7535a7489a.jpeg`
- Ảnh minh họa từ vựng: `/uploads/crawled/vocab/01-03-agreement.png`
- Audio TOEIC Part 1: `/uploads/crawled/audio/5407bd135e5d6d3f9d06eda1ed3ff9df50c5e55d.mp3`
- Audio phát âm từ vựng: `/uploads/tts/007907c4835f1a06803fb6eabed12eaf0aa1fd6b.mp3`

## 3. Gợi ý thứ tự bấm demo trên Admin (`http://localhost:4200`)
1. **Kho từ vựng**: Tạo bộ từ vựng mới, upload `anh-bia-bo-tu-vung.jpg` → mở bộ vừa tạo → bấm **Nhập từ Excel**, chọn `mau-nhap-tu-vung.xlsx` để xem bảng kiểm tra và lưu hàng loạt.
2. **Thiết lập 4 kỹ năng**: Bấm **Nhập từ file (.xlsx / .json)** và chọn `mau-nhap-cau-hoi-toeic.json` (hoặc `.xlsx`) để tạo nhanh câu hỏi mẫu có ảnh + audio nghe thử.
3. **Ngân hàng câu hỏi**: Xem tab **Chờ duyệt / Tạo bởi AI / Bài đọc**, kiểm tra ảnh/audio nghe thử và bấm **Duyệt & xuất bản**.
4. **Soạn bài đọc AI** & **Sinh câu hỏi AI**: Chạy sinh thử bản nháp bằng Gemini và lưu sang kho bài đọc / ngân hàng câu hỏi.
5. **Đề thi**: Tạo đề mới hoặc mở chi tiết đề để soạn câu hỏi và xuất bản sang app học viên.

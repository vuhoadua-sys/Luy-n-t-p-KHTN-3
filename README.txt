HỘP QUÀ TRI THỨC – GAME ÔN TẬP CUỐI HKI KHTN 3

CÁC TỆP
- index.html: trang game.
- style.css: giao diện Giáng sinh.
- questions.js: 26 câu hỏi, giữ nguyên thứ tự; đáp án được xáo trộn khi chơi.
- script.js: luật chơi, đồng hồ, âm thanh, chấm điểm, gửi kết quả, bảng xếp hạng.
- Code.gs: mã Google Apps Script tạo Google Sheet và nhận kết quả.
- assets/cau26_bang_DNA.png: hình băng DNA của câu 26 lấy từ tài liệu gốc.

CHẠY THỬ TRÊN MÁY
1. Giải nén ZIP.
2. Mở thư mục bằng Visual Studio Code.
3. Cài extension Live Server (nếu chưa có).
4. Nhấn chuột phải index.html > Open with Live Server.
5. Trò chơi chạy được ở chế độ thử, chưa gửi kết quả lên Google Sheets.

KẾT NỐI GOOGLE SHEETS (cần cô thực hiện bằng tài khoản Google của cô)
1. Vào https://script.google.com/ > New project.
2. Mở Code.gs trong gói này, sao chép toàn bộ mã, dán vào trình soạn thảo Apps Script.
3. Chọn hàm setup ở thanh công cụ, bấm Run và cấp quyền. Hàm sẽ tự tạo một Google Spreadsheet trong Drive của cô.
4. Mở Execution log (Nhật ký thực thi) để lấy URL Google Sheet đã tạo.
5. Chọn Deploy > New deployment > biểu tượng bánh răng > Web app.
6. Execute as: Me. Who has access: Anyone. Bấm Deploy và cấp quyền nếu được hỏi.
7. Sao chép URL Web app kết thúc bằng /exec.
8. Mở script.js, tìm dòng SUBMIT_URL và thay chuỗi DAN_URL_WEB_APP_CUA_CO_VAO_DAY bằng URL vừa sao chép.
9. Lưu file và tải lại website. Khi triển khai website thật, tải toàn bộ nội dung thư mục lên GitHub Pages.

LƯU Ý
- Apps Script/Google Sheet được tạo trong Drive của cô; ChatGPT không thể tự đăng nhập hoặc tạo trực tiếp trong tài khoản Google cá nhân của cô.
- Khi sửa Code.gs sau khi đã Deploy, cần Deploy > Manage deployments > Edit > New version > Deploy.
- Trò chơi ghi nhận từng lượt nộp; nếu một học sinh chơi lại, sẽ có thêm một dòng kết quả.
- Bảng xếp hạng lấy dữ liệu từ các lượt nộp trong Sheet.
- Âm thanh được tạo trực tiếp trong trình duyệt bằng Web Audio; học sinh cần chạm/bấm để bắt đầu game thì trình duyệt mới cho phép phát âm thanh.
- Mỗi câu đúng +5; sai hoặc hết 5 phút -2. Điểm có thể âm.
- Câu hỏi giữ nguyên thứ tự; chỉ phương án được xáo trộn. Đáp án gốc theo file: C,A,C,B,A,D,B,B,C,B,A,A,D,A,C,B,D,C,A,D,B,C,D,B,D,D.
- Tài liệu gốc không cung cấp lời giải chi tiết cho mọi câu; game chỉ phản hồi đúng/sai và chỉ ra phương án đúng.
- Với dữ liệu học sinh, giữ Google Sheet ở chế độ riêng tư; không chia sẻ công khai bảng có họ tên/lớp.

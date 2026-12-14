# Trang quản trị

Mở `Admin/admin.html` bằng Live Server sau khi đăng nhập bằng tài khoản `moderator` đã có. Trang đăng ký công khai chỉ tạo tài khoản người dùng; tài khoản kiểm duyệt có thể tạo thêm tài khoản kiểm duyệt tại đây.

`admin.js` làm bốn việc: kiểm tra vai trò, tạo tài khoản kiểm duyệt, đếm bài chờ duyệt/báo cáo/tài khoản và mở các trang quản trị trong `tai_Spck`. Các thao tác duyệt bài và xử lý báo cáo chạy bằng mã của chính các trang đó, trên cùng dữ liệu `localStorage`.

Dữ liệu chỉ dùng chung giữa các trang mở trên cùng địa chỉ và cùng trình duyệt. Quyền truy cập được kiểm tra bằng JavaScript phía trình duyệt, phù hợp cho bản demo; chưa có xác thực từ máy chủ.

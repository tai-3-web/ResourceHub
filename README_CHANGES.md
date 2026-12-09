# Ghi chú thay đổi dự án

Tài liệu này ghi lại các thay đổi đã thực hiện trong phiên chỉnh sửa. Xem `README.md` để biết phân công và cách chạy dự án.

## Điều hướng và cấu trúc trang

- Sửa các liên kết giữa `LogPage`, `TrangChu` và `tai_Spck`; sửa đường dẫn CSS và JavaScript bị sai.
- Bổ sung các script nền tảng cho trang đăng ký để biểu mẫu hoạt động.
- Đổi thanh điều hướng dọc của `TrangChu` thành thanh ngang ở đầu trang, cùng kiểu với `tai_Spck`; thêm liên kết Cá nhân và Đăng xuất vào `tai_Spck`.
- Thống nhất khoảng cách, hỗ trợ xuống dòng trên màn hình hẹp và đánh dấu mục đang xem trên nav.
- Đổi `TrangChu/trangchu.html` thành `TrangChu/index.html` và cập nhật mọi liên kết liên quan.
- Bỏ ô “Có gì mới?” và nút “Viết bài” không có chức năng ở trang chủ.
- Trang xem không đăng nhập chỉ hiển thị Trang chủ với các bài viết công khai và liên kết Đăng nhập; bỏ liên kết Tài liệu khỏi thanh điều hướng của trang này.

## Giao diện

- Đổi nền `TrangChu` sang `#f5f5f5` như `tai_Spck`, giữ vùng nội dung màu trắng.
- Chỉnh màu chữ, viền, nút và biểu mẫu để phù hợp nền sáng.
- Thu gọn bố cục bài viết và phần tạo bài; đặt ô liên kết ảnh/video, phạm vi hiển thị và nút đăng bài trên một hàng khi đủ chỗ.
- Sắp xếp lại trang Kiểm duyệt: bảng hàng chờ và khung chi tiết nằm cạnh nhau trên màn hình rộng; trên màn hình hẹp, khung chi tiết chuyển xuống dưới và bảng có thể cuộn ngang.
- Làm rõ bộ lọc thời gian, số bài chờ duyệt, nút thao tác và nhãn mức ưu tiên; hiển thị thời gian theo định dạng tiếng Việt.

## Bài viết và bình luận

- Thêm nút mở/ẩn bình luận cho từng bài viết.
- Chuyển bình luận sang dạng bong bóng; chỉ hiện ô trả lời dưới bình luận khi chọn “Trả lời”.
- Thu gọn ô nhập bình luận thành một hàng, có tùy chọn thêm liên kết ảnh/video.
- Hiển thị trực tiếp ảnh từ URL có đuôi ảnh trong bài viết hoặc bình luận; các URL media khác vẫn mở bằng liên kết.

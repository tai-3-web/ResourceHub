# Ghi chú thay đổi dự án

Tài liệu này tổng hợp các thay đổi đã thực hiện từ lúc bắt đầu chỉnh sửa đến ngày 13/12/2026. `README.md` mô tả phân công nhóm và cách chạy dự án; `Admin/README.md` hướng dẫn trang thử chức năng kiểm duyệt.

**Trạng thái hiện tại:** Sau khi lấy thư mục `tai_Spck` từ nhánh `TAI`, các trang đã được nối lại với dữ liệu dùng chung của dự án. Phần giao diện từ `TAI` được giữ; dữ liệu kiểm duyệt, báo cáo, thống kê và tài liệu dùng các khóa chung trong `storage.js`.

Ngày 15/12/2026: cập nhật toàn bộ `tai_Spck` theo nhánh `TAI` tại commit `ac16897`, gồm CSS Tài liệu mới và các trang kiểm duyệt, báo cáo, thống kê. Trang Tài liệu được bổ sung lại kiểm tra phạm vi xem để khách chỉ thấy tài liệu công khai.

## Liên kết, điều hướng và giao diện

- Sửa liên kết giữa `LogPage`, `TrangChu` và `tai_Spck`, cùng các đường dẫn CSS/JavaScript; thêm script nền tảng để trang đăng ký hoạt động.
- Đổi `TrangChu/trangchu.html` thành `TrangChu/index.html` và cập nhật liên kết liên quan. Bỏ ô “Có gì mới?” và nút “Viết bài” không có chức năng ở trang chủ.
- Đổi thanh điều hướng của `TrangChu` thành thanh ngang ở đầu trang theo kiểu `tai_Spck`; thêm mục Cá nhân và Đăng xuất vào `tai_Spck`. Căn khoảng cách, hỗ trợ màn hình hẹp và đánh dấu mục đang xem.
- Dùng nền `#f5f5f5` như `tai_Spck`, vùng nội dung màu trắng; chỉnh lại màu chữ, viền, nút và biểu mẫu.
- Khách chưa đăng nhập có thể xem bài thảo luận và tài liệu công khai qua trang chủ và mục Tài liệu công khai; các chức năng cần tài khoản không hiện cho khách.
- Bỏ nút “Xem thảo luận” ở cuối trang Cá nhân; vẫn giữ mục Thảo luận trên thanh điều hướng và số bài trong thống kê cá nhân.

## Tài khoản, hồ sơ và kết bạn

- Tài khoản dùng ID `user_xxx`, có vai trò `user` hoặc `moderator` và thời điểm tạo. Phiên đăng nhập lưu ID trong `currentUser`.
- Giai đoạn đầu biểu mẫu đăng ký cho tự chọn vai trò để demo; sau đó đổi trang đăng ký công khai thành chỉ tạo tài khoản `user`. Tài khoản kiểm duyệt hiện có được giữ nguyên; tài khoản `moderator` đang đăng nhập có thể tạo thêm tài khoản kiểm duyệt trong `Admin`.
- Hồ sơ cho phép sửa tên hiển thị và giới thiệu; thống kê số bài thảo luận, tài liệu đã chia sẻ và tài liệu đã lưu từ dữ liệu hiện có.
- Kết bạn theo luồng gửi lời mời, chấp nhận/từ chối, hủy lời mời và hủy kết bạn. Danh sách bạn bè cũ lưu bằng email được chuyển sang ID; trang hồ sơ cập nhật khi dữ liệu đổi ở tab khác cùng trình duyệt.

## Bài thảo luận và bình luận

- Bài viết lưu trong `posts` với `userId`, chủ đề, nội dung, liên kết media, phạm vi `public/friends/private` và trạng thái kiểm duyệt. Bài mới ở trạng thái `pending`; tác giả có thể sửa, xóa và đổi phạm vi bài của mình.
- Có Like/Dislike, bình luận, trả lời bình luận, đính kèm liên kết ảnh/video và báo cáo bài viết. Bình luận lưu riêng trong `comments` và gắn với `postId`.
- Có nút mở/ẩn bình luận từng bài; bình luận hiển thị dạng bong bóng, ô trả lời chỉ xuất hiện khi chọn “Trả lời”. Ô nhập bình luận thu gọn một hàng, có tùy chọn liên kết media.
- Ảnh từ URL có đuôi ảnh được hiển thị trong bài viết hoặc bình luận; liên kết media khác mở ở trang mới.
- Form tạo bài có nút mở/đóng, mặc định đóng và giữ nội dung đang nhập khi mở lại. Ô media, phạm vi và nút đăng bài nằm cùng hàng khi đủ chỗ. Sau khi lưu bài thành công có `alert` báo bài đang chờ kiểm duyệt.
- Tác giả xem được ghi chú yêu cầu sửa và có thể sửa bài để gửi kiểm duyệt lại.

## Tài liệu học tập

- Chia sẻ tài liệu bằng URL với tên, mô tả, loại và phạm vi; tìm kiếm, lọc theo loại/phạm vi, sắp xếp, mở liên kết và lưu/bỏ lưu theo tài khoản.
- Khách chỉ xem tài liệu công khai. Tài liệu phạm vi bạn bè chỉ hiện với bạn bè của người chia sẻ; tài liệu riêng tư chỉ hiện với người chia sẻ.
- Form chia sẻ có nút mở/đóng, mặc định đóng và giữ dữ liệu đang nhập khi mở lại. Sau khi lưu thành công có `alert`.
- Bộ lọc “Video” dựa vào loại `video` do người chia sẻ chọn; mã hiện chưa kiểm tra nội dung đích của URL có thật là video hay không.

## Kiểm duyệt, báo cáo và thống kê

- Hàng chờ kiểm duyệt đọc các bài `pending` thật từ `posts`, cho xem chi tiết, duyệt, từ chối hoặc yêu cầu sửa. Kết quả và ghi chú được lưu vào chính bài viết.
- Bố cục kiểm duyệt đặt bảng chờ và khung chi tiết cạnh nhau trên màn hình rộng; màn hình hẹp đưa khung chi tiết xuống dưới và cho bảng cuộn ngang. Có số bài chờ, sắp xếp theo thời gian và mức ưu tiên dựa trên số báo cáo mở.
- Người dùng có thể báo cáo bài viết. Trang Báo cáo nhóm báo cáo mở theo bài, cho bỏ qua hoặc xóa bài cùng bình luận; có lịch sử báo cáo đã xử lý.
- Trang Thống kê đọc dữ liệu thật từ bài viết, bình luận, tài liệu và báo cáo để hiển thị tổng quan và các bảng nội dung được quan tâm.
- Các trang kiểm duyệt, báo cáo và thống kê kiểm tra vai trò `moderator`; mục tương ứng trên nav được ẩn với tài khoản thường.
- Tạo trang `Admin/admin.html`: tài khoản kiểm duyệt xem số liệu, tạo tài khoản kiểm duyệt mới và mở trực tiếp các trang Kiểm duyệt, Báo cáo, Thống kê thuộc `tai_Spck`.
- Rút gọn `Admin/admin.js` thành các bước kiểm tra quyền, tạo tài khoản, cập nhật số liệu và chọn trang; sửa liên kết CSS, nút Đăng xuất và hướng dẫn trong `Admin/README.md`.

## Dữ liệu dùng chung và giới hạn

- Đã ghi nhận nhánh `TAI` trong lịch sử `DIN` ngày 13/12/2026. Chức năng lưu/lọc tài liệu từ `TAI` đã có bản dùng ID tài khoản thật trong `DIN`, nên giữ mã hiện tại; không lấy lại đoạn dùng cố định `user_demo` và khóa `DS_TaiLieu` khác với khóa đọc `documents`. Cấu hình `.gitignore` của hai nhánh đã giống nhau.
- Sau đó từng lấy giao diện/CSS từ `TAI` và sửa mã để dùng dữ liệu chung. Theo yêu cầu mới nhất, đã thay toàn bộ `tai_Spck` bằng đúng nội dung của nhánh `TAI`, hủy phần sửa tích hợp này.
- Bản gốc `TAI` dùng `user_demo`, `pendingPosts`, báo cáo/thống kê mẫu và một số liên kết trang cũ. `taiLieu.js` từng đọc `documents` nhưng ghi tài liệu mới vào `DS_TaiLieu`; các khác biệt này đã được xử lý khi tích hợp.
- Đã sửa riêng các đường dẫn trong HTML của `tai_Spck`: Trang chủ, Thảo luận, Đăng nhập, CSS dùng chung; bỏ script Tài liệu bị tải nhầm ở trang Kiểm duyệt.
- Nối lại các trang `tai_Spck` với `storage.js` và `utils.js`: bài `pending` từ Thảo luận vào hàng chờ, báo cáo từ bài viết vào trang Báo cáo, tài liệu lưu theo ID người dùng, thống kê đọc dữ liệu thật. Mục admin trên nav chỉ hiện với `moderator`; thêm Cá nhân và Đăng xuất cho trang `tai_Spck`.
- Chỉnh CSS phần Thái (`TrangChu` và `LogPage`) theo `tai_Spck`: nền xám nhạt, vùng nội dung trắng viền mảnh, màu nhấn xanh `#0f5c6e`, nav và khoảng cách đồng bộ; giữ bố cục biểu mẫu đăng nhập hai cột.
- Bỏ hai biểu tượng trang trí không có chức năng ở góc phải tiêu đề Trang chủ.

- `scripts/storage.js` cung cấp hàm đọc/ghi chung cho `users`, `posts`, `comments`, `documents`, `reports`, `friendRequests`; các quan hệ dùng ID người dùng hoặc `postId`.
- Có bước chuyển dữ liệu cũ khi tải trang lần đầu: giữ tài khoản, bài viết, bình luận, tài liệu đã lưu và đổi tham chiếu email cũ sang ID. Đã bỏ đoạn tự xóa bài viết cũ.
- Dữ liệu lưu trong `localStorage` của từng origin/trình duyệt. Hai máy hoặc hai trình duyệt khác nhau không tự chia sẻ tài khoản, lời mời kết bạn, bài viết hay tài liệu.
- Mật khẩu đang được biểu diễn bằng Base64 theo quy ước bản demo; đây không phải cách lưu mật khẩu an toàn. Quyền `moderator` cũng chỉ được kiểm tra ở JavaScript phía trình duyệt, chưa có máy chủ xác thực.
- Chưa có tìm kiếm bài thảo luận theo nội dung/chủ đề hoặc nhắn tin riêng giữa bạn bè; đây là các phần cần xem xét nếu muốn đáp ứng đầy đủ mọi cách hiểu của yêu cầu sản phẩm.

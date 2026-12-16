# Ghi chú thay đổi dự án

Tài liệu này tổng hợp các thay đổi đã thực hiện từ lúc bắt đầu chỉnh sửa. `README.md` mô tả phân công nhóm và cách chạy dự án.

**Trạng thái hiện tại:** Sau khi lấy thư mục `tai_Spck` từ nhánh `TAI`, các trang đã được nối lại với dữ liệu dùng chung của dự án. Phần giao diện từ `TAI` được giữ; dữ liệu kiểm duyệt, báo cáo, thống kê và tài liệu dùng các khóa chung trong `storage.js`.

Ngày 15/12/2026: cập nhật toàn bộ `tai_Spck` theo nhánh `TAI` tại commit `ac16897`, gồm CSS Tài liệu mới và các trang kiểm duyệt, báo cáo, thống kê. Trang Tài liệu được bổ sung lại kiểm tra phạm vi xem để khách chỉ thấy tài liệu công khai.

Ngày 16/12/2026: lấy commit `fbe0744` từ nhánh `TAI`. Cập nhật nav của trang Báo cáo và Thống kê, cùng CSS khoảng cách cho nhóm liên kết kiểm duyệt. Nhánh `TAI` bổ sung tài khoản admin mẫu; bản `DIN` chỉ tạo tài khoản này khi chưa có người dùng nào, không đặt lại mật khẩu hoặc quyền của tài khoản hiện có mỗi lần mở trang. `utils.js` trên `DIN` đã có chức năng hiện/ẩn nhóm liên kết kiểm duyệt tương ứng nên được giữ nguyên.

Ngày 16/12/2026: xóa thư mục `Admin` thử nghiệm. Các chức năng Kiểm duyệt, Báo cáo và Thống kê dùng trực tiếp các trang trong `tai_Spck`; liên kết chỉ hiện với `moderator` và truy cập trực tiếp khi không có quyền được chuyển về Trang chủ. Chức năng tạo thêm tài khoản kiểm duyệt của trang `Admin` cũ không còn trong giao diện.

Ngày 16/12/2026: thêm lựa chọn Người dùng thường hoặc Admin vào trang đăng ký. Tài khoản Admin lưu vai trò `moderator` và được đưa thẳng đến trang Kiểm duyệt sau khi đăng nhập; tài khoản thường vẫn vào Trang chủ. Đây là quyền tự chọn trong bản demo dùng `localStorage`.

Ngày 16/12/2026: cải thiện báo cáo bài thảo luận. Người dùng đăng nhập có thể nhập lý do ngay dưới bài của người khác, hủy hoặc gửi báo cáo; báo cáo lưu trong `reports` để trang Báo cáo của `tai_Spck` xử lý. Bài đã có báo cáo đang mở của chính người dùng hiển thị “Đã báo cáo” để tránh gửi trùng.

Ngày 16/12/2026: bỏ lựa chọn vai trò khỏi trang đăng ký. Tài khoản đăng ký mới luôn có vai trò `user`; tài khoản `moderator` đã có vẫn đăng nhập và dùng các trang quản trị như trước.

Ngày 16/12/2026: lấy commit `8925ebd` mới từ nhánh `TAI`, bổ sung liên kết Cá nhân và Đăng xuất cho nav của bốn trang trong `tai_Spck`. Khi xem Tài liệu với tư cách khách, nav hiện Đăng nhập, ẩn các mục cần tài khoản và đưa Trang chủ về trang dành cho khách.

Ngày 16/12/2026: đồng bộ cấu trúc nav của `TrangChu` với `tai_Spck`, kiểm tra tài khoản thật trước khi dùng Trang chủ/Thảo luận. Làm gọn mã phần Thái: dùng mẫu HTML dễ đọc cho bài và bình luận, gom đoạn media trùng nhau, làm rõ các nhánh xử lý bài và kết bạn, bỏ CSS không còn sử dụng. Giữ nguyên tên file, hàm, biến và dữ liệu hiện có; không sửa thư mục `tai_Spck`.

Ngày 16/12/2026: gộp nhánh `TAI` tại commit `b493c68`; thư mục `tai_Spck` được cập nhật đúng theo nhánh này, gồm bố cục Báo cáo và bộ lọc tài liệu mới. Phần `scripts/utils.js` giữ quyền quản trị của `DIN` và xử lý nav Tài liệu cho khách chưa đăng nhập.

## Liên kết, điều hướng và giao diện

- Sửa liên kết giữa `LogPage`, `TrangChu` và `tai_Spck`, cùng các đường dẫn CSS/JavaScript; thêm script nền tảng để trang đăng ký hoạt động.
- Đổi `TrangChu/trangchu.html` thành `TrangChu/index.html` và cập nhật liên kết liên quan. Bỏ ô “Có gì mới?” và nút “Viết bài” không có chức năng ở trang chủ.
- Đổi thanh điều hướng của `TrangChu` thành thanh ngang ở đầu trang theo kiểu `tai_Spck`; thêm mục Cá nhân và Đăng xuất vào `tai_Spck`. Căn khoảng cách, hỗ trợ màn hình hẹp và đánh dấu mục đang xem.
- Dùng nền `#f5f5f5` như `tai_Spck`, vùng nội dung màu trắng; chỉnh lại màu chữ, viền, nút và biểu mẫu.
- Khách chưa đăng nhập có thể xem bài thảo luận và tài liệu công khai qua trang chủ và mục Tài liệu công khai; các chức năng cần tài khoản không hiện cho khách.
- Bỏ nút “Xem thảo luận” ở cuối trang Cá nhân; vẫn giữ mục Thảo luận trên thanh điều hướng và số bài trong thống kê cá nhân.

## Tài khoản, hồ sơ và kết bạn

- Tài khoản dùng ID `user_xxx`, có vai trò `user` hoặc `moderator` và thời điểm tạo. Phiên đăng nhập lưu ID trong `currentUser`.
- Biểu mẫu đăng ký hiện chỉ tạo vai trò `user`. Trước khi xóa thư mục `Admin`, tài khoản `moderator` có thể tạo thêm tài khoản kiểm duyệt tại đó.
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
- Từng tạo trang `Admin/admin.html` để xem số liệu, tạo tài khoản kiểm duyệt và mở các trang quản trị trong `tai_Spck`; sau đó rút gọn mã trong `Admin/admin.js`. Toàn bộ thư mục `Admin` đã được xóa ngày 16/12/2026.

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

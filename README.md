# ResourceHub

Xem [README_CHANGES.md](README_CHANGES.md) để biết lịch sử thay đổi. Trang đăng ký chỉ tạo tài khoản người dùng thường. Tài khoản Admin đã có sẽ vào trang Kiểm duyệt sau khi đăng nhập; chức năng Kiểm duyệt, Báo cáo và Thống kê nằm trong `tai_Spck` và chỉ hiện với tài khoản có vai trò `moderator`.

1. Phân công công việc:

Công việc của Thái:  Nền tảng và nội dung người dùng

    -Đăng ký, đăng nhập, quản lý cá nhân, kết bạn (auth.js, user.js)
    -storage.js, utils.js, validation.js (nền tảng dùng chung)
    -Bài thảo luận: tạo, sửa, đổi scope, like, bình luận, trả lời, đính kèm media (discussion.js)
    -Trang: index.html, auth.html, discussion.html, user-profile.html


Công việc của Tài: Tài liệu, báo cáo và kiểm duyệt

    - Chia sẻ, tìm kiếm, lọc, sắp xếp, lưu tài liệu (resources.js)
    -Nút báo cáo ở phía giao diện và toàn bộ xử lý báo cáo (reports.js)
    -Hàng chờ kiểm duyệt, mức độ ưu tiên, duyệt, từ chối, yêu cầu sửa, xóa (moderation.js)
    -Thống kê chủ đề và nội dung được quan tâm (statistics.js)
    -Trang: resources.html, moderation.html, reports.html,
    -statistics.html

2. Quy ước làm việc nhóm trên Git & GitHub

    - Không đẩy code trực tiếp vào main: Nhánh main đã được khóa. Mọi thay đổi bắt buộc phải thực hiện trên nhánh cá nhân và tạo Pull Request (PR) khi hoàn thành.

    - Độc lập phạm vi file: Chỉ tạo và chỉnh sửa các file nằm trong danh sách được phân công ở bảng trên. Không tự ý sửa file của thành viên khác để tránh xung đột mã nguồn (Merge Conflict).

3. Hướng dẫn tải và chạy dự án trên VS Code
Bước 1: Tải mã nguồn về máy
    Mở terminal tại thư mục muốn lưu dự án và chạy lệnh:
Bash
    git clone <đường-link-repository-của-nhóm>

Bước 2: Chuyển sang nhánh cá nhân
    Mở thư mục dự án bằng VS Code, bấm vào tên nhánh main ở góc dưới cùng bên trái -> chọn + Create new branch... -> nhập đúng tên nhánh được phân công (ví dụ: feat/auth).

Bước 3: Chạy thử trên trình duyệt
    Cài đặt extension Live Server trong VS Code (nếu chưa có).

Mở file .html thuộc phần việc của bạn -> bấm nút Go Live ở góc dưới cùng bên phải màn hình để chạy và kiểm thử trực tiếp.

Bước 4: Nộp bài (Tạo Pull Request)
    Khi hoàn thành chức năng, mở tab Source Control (Ctrl + Shift + G) trong VS Code -> nhập Commit Message -> bấm Commit -> bấm Publish Branch (hoặc Sync Changes).

    Truy cập repository trên GitHub -> chọn Compare & pull request -> tạo Pull Request gộp từ nhánh cá nhân vào main để nhóm trưởng kiểm tra và duyệt.

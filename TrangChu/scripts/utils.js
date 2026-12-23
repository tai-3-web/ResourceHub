// Xử lý quyền truy cập và điều hướng chung của các trang.
// Trang dành cho khách bắt đầu phiên xem không đăng nhập, kể cả khi trước đó đã dùng tài khoản admin.
if (document.body.dataset.guest === 'true') {
  localStorage.removeItem('currentUser');
}

if (currentUserId() && !currentUser()) {
  localStorage.removeItem('currentUser');
}

function safeText(value) {
  var box = document.createElement('div');
  box.textContent = value == null ? '' : String(value);
  return box.innerHTML;
}

function isModerator() {
  var user = currentUser();
  if (!user) return false;
  return user.role === 'moderator';
}
var moderator = isModerator();

// Trang chủ thành viên cần đăng nhập; khách xem index.html ở thư mục gốc.
if (location.pathname.endsWith('/TrangChu/Html/trangchu.html') && !currentUser()) {
  location.replace('../../index.html');
}

// Đồng bộ liên kết từ tai_Spck, kể cả khi trang còn dùng đường dẫn cũ.
if (location.pathname.includes('/tai_Spck/')) {
  var homeLink = currentUser() ? '../TrangChu/Html/trangchu.html' : '../index.html';
  document.querySelectorAll('a[href^="../TrangChu/"]').forEach(function (link) {
    var target = link.getAttribute('href');
    if (target.indexOf('../TrangChu/Html/') !== 0) {
      target = target.replace('../TrangChu/', '../TrangChu/Html/');
    }
    if (target.endsWith('/index.html') || target.endsWith('/trangchu.html')) {
      link.href = homeLink;
    } else {
      link.href = target;
    }
  });
  document.querySelectorAll('a[href="../LogPage/auth.html"]').forEach(function (link) {
    link.href = '../LogPage/Html/auth.html';
  });
}

// Ẩn các mục cần đăng nhập khi đang xem tài liệu với tư cách khách.
var loginLink = document.getElementById('link-login');
if (loginLink && !currentUser()) {
  var nav = loginLink.parentElement;
  nav.querySelector('a[href$="index.html"]').href = '../index.html';
  nav.querySelector('a[href$="discussion.html"]').href = '../TrangChu/Html/guest-discussion.html';
  nav.querySelector('a[href$="user-profile.html"]').hidden = true;
  nav.querySelector('[data-logout]').hidden = true;
  loginLink.hidden = false;
}

// Chỉ tài khoản moderator được mở các trang quản trị.
var moderatorPages = ['kiemDuyet.html', 'baoCao.html', 'thongKe.html'];
if (moderatorPages.includes(location.pathname.split('/').pop()) && !moderator) {
  document.querySelector('main').hidden = true;
  if (currentUser()) location.replace('../TrangChu/Html/trangchu.html');
  else location.replace('../index.html');
}
document.querySelectorAll('a[href$="kiemDuyet.html"], a[href$="baoCao.html"], a[href$="thongKe.html"]').forEach(function (link) {
  if (!moderator) link.hidden = true;
});
document.querySelectorAll('#link-kiemDuyet').forEach(function (group) {
  group.style.display = moderator ? 'inline-flex' : 'none';
});

// Bấm Đăng xuất thì xóa phiên hiện tại.
document.querySelectorAll('[data-logout]').forEach(function (link) {
  link.addEventListener('click', function () { localStorage.removeItem('currentUser'); });
});

(function () {
  var message = document.getElementById('access-message');
  var content = document.getElementById('admin-content');
  var frame = document.getElementById('admin-frame');
  var pages = {
    kiemDuyet: ['../tai_Spck/kiemDuyet.html', 'Trang kiểm duyệt'],
    baoCao: ['../tai_Spck/baoCao.html', 'Trang báo cáo'],
    thongKe: ['../tai_Spck/thongKe.html', 'Trang thống kê']
  };

  if (!isModerator()) {
    message.innerHTML = '<p>Chỉ tài khoản kiểm duyệt mới xem được trang này. <a href="../LogPage/auth.html">Đăng nhập</a>.</p>';
    return;
  }

  content.hidden = false;
  message.textContent = 'Đang đăng nhập: ' + userName(currentUserId());
  showCounts();
  openPage('kiemDuyet');

  document.getElementById('create-moderator-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var form = event.currentTarget;
    var email = form.elements.email.value.trim().toLowerCase();
    var password = form.elements.password.value;
    var users = getUsers();

    if (!isModerator()) return showMessage('Bạn không có quyền tạo tài khoản kiểm duyệt.');
    if (!validEmail(email)) return showMessage('Email không hợp lệ.');
    if (!validPassword(password)) return showMessage('Mật khẩu cần ít nhất 6 ký tự.');
    if (password !== form.elements.confirmPassword.value) return showMessage('Mật khẩu nhập lại không khớp.');
    if (users.some(function (user) { return user.email.toLowerCase() === email; })) {
      return showMessage('Email này đã được đăng ký.');
    }

    users.push({
      id: dataId('user'), email: email, password: encodePassword(password), passwordEncoded: true,
      name: email.split('@')[0], role: 'moderator', bio: '', friends: [], createdAt: new Date().toISOString()
    });
    saveUsers(users);
    form.reset();
    showMessage('Đã tạo tài khoản kiểm duyệt ' + email + '.');
    showCounts();
  });

  document.querySelector('.tabs').addEventListener('click', function (event) {
    var button = event.target.closest('[data-page]');
    if (button) openPage(button.dataset.page);
  });

  frame.addEventListener('load', showCounts);
  window.addEventListener('focus', showCounts);
  window.addEventListener('storage', function (event) {
    if (event.key === 'currentUser' || event.key === 'users') {
      location.reload();
      return;
    }
    showCounts();
  });

  function showMessage(text) {
    document.getElementById('create-moderator-message').textContent = text;
  }

  function showCounts() {
    if (!isModerator()) {
      location.replace('../LogPage/auth.html');
      return;
    }
    document.getElementById('pending-count').textContent = getPosts().filter(function (post) {
      return post.status === 'pending';
    }).length;
    document.getElementById('report-count').textContent = getReports().filter(function (report) {
      return report.status === 'open';
    }).length;
    document.getElementById('user-count').textContent = getUsers().length;
  }

  function openPage(name) {
    if (!isModerator() || !pages[name]) return;
    frame.src = pages[name][0];
    frame.title = pages[name][1];
    document.getElementById('open-page').href = pages[name][0];
    document.querySelectorAll('.tabs [data-page]').forEach(function (tab) {
      tab.setAttribute('aria-pressed', String(tab.dataset.page === name));
    });
  }
})();

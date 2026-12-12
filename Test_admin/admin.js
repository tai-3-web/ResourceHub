(function () {
  var message = document.getElementById('access-message');
  var content = document.getElementById('admin-content');
  var frame = document.getElementById('admin-frame');
  if (!isModerator()) {
    message.innerHTML = '<p>Chỉ tài khoản kiểm duyệt mới xem được trang này. <a href="../LogPage/auth.html">Đăng nhập</a> bằng tài khoản kiểm duyệt hiện có.</p>';
    return;
  }
  content.hidden = false;
  message.textContent = 'Đang dùng tài khoản: ' + userName(currentUserId());

  document.getElementById('create-moderator-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var result = document.getElementById('create-moderator-message');
    if (!isModerator()) { result.textContent = 'Phiên đăng nhập không có quyền tạo tài khoản kiểm duyệt.'; return; }
    var form = event.currentTarget;
    var email = form.elements.email.value.trim().toLowerCase();
    var password = form.elements.password.value;
    if (!validEmail(email)) { result.textContent = 'Email không hợp lệ.'; return; }
    if (!validPassword(password)) { result.textContent = 'Mật khẩu cần ít nhất 6 ký tự.'; return; }
    if (password !== form.elements.confirmPassword.value) { result.textContent = 'Mật khẩu nhập lại không khớp.'; return; }
    var users = getUsers();
    if (users.some(function (user) { return user.email.toLowerCase() === email; })) { result.textContent = 'Email này đã được đăng ký.'; return; }
    users.push({ id: dataId('user'), email: email, password: encodePassword(password), passwordEncoded: true,
      name: email.split('@')[0], role: 'moderator', bio: '', friends: [], createdAt: new Date().toISOString() });
    saveUsers(users);
    form.reset();
    result.textContent = 'Đã tạo tài khoản kiểm duyệt ' + email + '.';
    renderCounts();
  });

  function renderCounts() {
    if (!isModerator()) { location.reload(); return; }
    document.getElementById('pending-count').textContent = getPosts().filter(function (post) { return post.status === 'pending'; }).length;
    document.getElementById('report-count').textContent = getReports().filter(function (report) { return report.status === 'open'; }).length;
    document.getElementById('user-count').textContent = getUsers().length;
  }

  document.getElementById('create-sample').addEventListener('click', function () {
    if (!isModerator()) return;
    var posts = getPosts();
    posts.push({ id: makeId('post'), userId: currentUserId(), title: 'Bài mẫu kiểm duyệt', topic: 'Khác', content: 'Nội dung mẫu để thử thao tác duyệt, từ chối và yêu cầu sửa.', mediaUrl: '', scope: 'public', status: 'pending', moderatorNote: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), likedBy: [], dislikedBy: [], likes: 0, dislikes: 0 });
    savePosts(posts);
    renderCounts();
    if (!frame.dataset.page || frame.dataset.page === 'kiemDuyet') frame.contentWindow.location.reload();
  });

  var pages = {
    kiemDuyet: { url: '../tai_Spck/kiemDuyet.html', title: 'Trang kiểm duyệt của dự án' },
    baoCao: { url: '../tai_Spck/baoCao.html', title: 'Trang báo cáo của dự án' },
    thongKe: { url: '../tai_Spck/thongKe.html', title: 'Trang thống kê của dự án' }
  };
  document.querySelector('.tabs').addEventListener('click', function (event) {
    var button = event.target.closest('button[data-page]');
    if (!button || !isModerator()) return;
    var page = pages[button.dataset.page];
    frame.src = page.url;
    frame.title = page.title;
    frame.dataset.page = button.dataset.page;
    document.getElementById('open-page').href = page.url;
    document.querySelectorAll('.tabs button').forEach(function (tab) {
      tab.setAttribute('aria-pressed', String(tab === button));
    });
  });

  frame.addEventListener('load', renderCounts);
  window.addEventListener('storage', renderCounts);
  window.addEventListener('focus', renderCounts);
  frame.src = pages.kiemDuyet.url;
  renderCounts();
})();

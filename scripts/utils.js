// Tạo mã riêng cho bài viết và bình luận.
function makeId() {
  return Date.now().toString() + Math.random().toString(36).slice(2, 6);
}

function currentEmail() {
  return localStorage.getItem('currentUser');
}

// Gắn vào liên kết "Đăng xuất" để xóa phiên trước khi chuyển trang.
document.querySelectorAll('[data-logout]').forEach(function (link) {
  link.addEventListener('click', function () {
    localStorage.removeItem('currentUser');
  });
});

function findUser(email) {
  return getUsers().find(function (user) {
    return user.email === email;
  });
}

function userName(email) {
  var user = findUser(email);
  if (user) return user.name || user.email;
  if (email === 'sample1') return 'khangg10779';
  if (email === 'sample2') return 'trangnguyen';
  return email || 'Người dùng';
}

// Chặn ký tự HTML trong nội dung do người dùng nhập.
function safeText(text) {
  var box = document.createElement('div');
  box.textContent = text || '';
  return box.innerHTML;
}

// Người khác chỉ thấy bài đã duyệt và đúng phạm vi hiển thị.
function canView(post, viewerEmail) {
  if (viewerEmail === post.authorId) return true;
  if (post.status !== 'approved') return false;
  if (post.scope === 'Public') return true;
  if (post.scope === 'Only Me' || !viewerEmail) return false;
  var author = findUser(post.authorId);
  return !!author && (author.friends || []).includes(viewerEmail);
}

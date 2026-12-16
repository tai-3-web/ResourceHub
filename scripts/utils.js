function makeId(prefix) { return dataId(prefix || 'item'); }
function currentUserId() { return localStorage.getItem('currentUser'); }
function currentUser() { return getUsers().find(function (user) { return user.id === currentUserId(); }); }
function findUser(idOrEmail) {
  return getUsers().find(function (user) { return user.id === idOrEmail || user.email === idOrEmail; });
}
function userName(id) {
  var user = findUser(id);
  return user ? user.name || user.email : id || 'Người dùng';
}
function safeText(value) {
  var box = document.createElement('div');
  box.textContent = value == null ? '' : String(value);
  return box.innerHTML;
}
function canView(post, viewerId) {
  if (post.userId === viewerId) return true;
  if (post.status !== 'approved') return false;
  if (post.scope === 'public') return true;
  if (post.scope === 'private' || !viewerId) return false;
  var author = findUser(post.userId);
  return !!author && (author.friends || []).includes(viewerId);
}
function isModerator() { return !!currentUser() && currentUser().role === 'moderator'; }
var moderatorPages = ['kiemDuyet.html', 'baoCao.html', 'thongKe.html'];
if (moderatorPages.includes(location.pathname.split('/').pop()) && !isModerator()) {
  document.querySelector('main').hidden = true;
  location.replace('../TrangChu/index.html');
}
document.querySelectorAll('a[href$="kiemDuyet.html"], a[href$="baoCao.html"], a[href$="thongKe.html"]').forEach(function (link) {
  if (!isModerator()) link.hidden = true;
});
document.querySelectorAll('#link-kiemDuyet').forEach(function (group) {
  group.style.display = isModerator() ? 'inline-flex' : 'none';
});
document.querySelectorAll('[data-logout]').forEach(function (link) {
  link.addEventListener('click', function () { localStorage.removeItem('currentUser'); });
});

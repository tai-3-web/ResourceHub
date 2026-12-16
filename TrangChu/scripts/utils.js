function makeId(prefix) { return dataId(prefix || 'item'); }
function currentUserId() { return localStorage.getItem('currentUser'); }
function currentUser() { return getUsers().find(function (user) { return user.id === currentUserId(); }); }
if (currentUserId() && !currentUser()) localStorage.removeItem('currentUser');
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
function isModerator() {
  var user = currentUser();
  return !!user && user.role === 'moderator';
}
var moderator = isModerator();
if (location.pathname.endsWith('/TrangChu/Html/trangchu.html') && !currentUser()) {
  location.replace('../../index.html');
}
if (location.pathname.includes('/tai_Spck/')) {
  var homeLink = currentUser() ? '../TrangChu/Html/trangchu.html' : '../index.html';
  document.querySelectorAll('a[href^="../TrangChu/"]').forEach(function (link) {
    var target = link.getAttribute('href');
    if (target.indexOf('../TrangChu/Html/') !== 0) {
      target = target.replace('../TrangChu/', '../TrangChu/Html/');
    }
    link.href = target.endsWith('/index.html') || target.endsWith('/trangchu.html')
      ? homeLink : target;
  });
  document.querySelectorAll('a[href="../LogPage/auth.html"]').forEach(function (link) {
    link.href = '../LogPage/Html/auth.html';
  });
}
var loginLink = document.getElementById('link-login');
if (loginLink && !currentUser()) {
  var nav = loginLink.parentElement;
  nav.querySelector('a[href$="index.html"]').href = '../index.html';
  nav.querySelector('a[href$="discussion.html"]').href = '../TrangChu/Html/guest-discussion.html';
  nav.querySelector('a[href$="user-profile.html"]').hidden = true;
  nav.querySelector('[data-logout]').hidden = true;
  loginLink.hidden = false;
}
var moderatorPages = ['kiemDuyet.html', 'baoCao.html', 'thongKe.html'];
if (moderatorPages.includes(location.pathname.split('/').pop()) && !moderator) {
  document.querySelector('main').hidden = true;
  location.replace(currentUser() ? '../TrangChu/Html/trangchu.html' : '../index.html');
}
document.querySelectorAll('a[href$="kiemDuyet.html"], a[href$="baoCao.html"], a[href$="thongKe.html"]').forEach(function (link) {
  if (!moderator) link.hidden = true;
});
document.querySelectorAll('#link-kiemDuyet').forEach(function (group) {
  group.style.display = moderator ? 'inline-flex' : 'none';
});
document.querySelectorAll('[data-logout]').forEach(function (link) {
  link.addEventListener('click', function () { localStorage.removeItem('currentUser'); });
});

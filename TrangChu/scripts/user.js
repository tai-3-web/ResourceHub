// Trang cá nhân: hiển thị và sửa thông tin.
var profileForm = document.querySelector('#profile-form');
var userId = currentUserId();

if (!userId) {
  location.href = '../../LogPage/Html/auth.html';
} else if (profileForm) {
  showProfile();
}

function showProfile() {
  var user = findUser(userId);
  if (!user) {
    location.href = '../../LogPage/Html/auth.html';
    return;
  }

  document.querySelector('#displayName').value = user.name || '';
  document.querySelector('#email').value = user.email;
  document.querySelector('#bio').value = user.bio || '';
  document.querySelector('#profile-name').textContent = user.name || user.email;
  document.querySelector('#profile-bio').textContent = user.bio || 'Chưa có giới thiệu';
  document.querySelector('#profile-avatar').textContent = (user.name || user.email)[0].toUpperCase();

  document.querySelector('#post-count').textContent = getPosts().filter(function (post) {
    return post.userId === userId;
  }).length;
  var documents = getDocuments();
  document.querySelector('#resource-count').textContent = documents.filter(function (item) {
    return item.nguoiChiaSe === userId;
  }).length;
  document.querySelector('#saved-count').textContent = documents.filter(function (item) {
    return (item.savedBy || []).includes(userId);
  }).length;

  showFriends();
}

function saveProfile(event) {
  event.preventDefault();
  var name = document.querySelector('#displayName').value.trim();
  var bio = document.querySelector('#bio').value.trim();
  var message = document.querySelector('#profile-message');

  if (!hasText(name)) {
    message.textContent = 'Vui lòng nhập tên hiển thị.';
    return;
  }

  var users = getUsers();
  var user = users.find(function (item) { return item.id === userId; });
  user.name = name;
  user.bio = bio;
  saveUsers(users);
  message.textContent = 'Đã lưu thông tin cá nhân.';
  showProfile();
}

if (profileForm) profileForm.addEventListener('submit', saveProfile);

// Tự cập nhật khi tài khoản khác thao tác ở tab khác trong cùng trình duyệt.
window.addEventListener('storage', function (event) {
  if (!['users', 'friendRequests', 'currentUser'].includes(event.key)) return;
  userId = currentUserId();
  if (!userId) { location.href = '../../LogPage/Html/auth.html'; return; }
  showProfile();
});

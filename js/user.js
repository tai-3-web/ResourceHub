// Trang cá nhân: sửa tên, giới thiệu và kết bạn.
var profileForm = document.querySelector('#profile-form');
var email = currentEmail();

if (!email) {
  location.href = '../LogPage/auth.html';
} else if (profileForm) {
  showProfile();
}

function showProfile() {
  var user = findUser(email);
  if (!user) {
    location.href = '../LogPage/auth.html';
    return;
  }

  document.querySelector('#displayName').value = user.name || '';
  document.querySelector('#email').value = user.email;
  document.querySelector('#bio').value = user.bio || '';
  document.querySelector('#profile-name').textContent = user.name || user.email;
  document.querySelector('#profile-bio').textContent = user.bio || 'Chưa có giới thiệu';
  document.querySelector('#profile-avatar').textContent = (user.name || user.email)[0].toUpperCase();

  document.querySelector('#post-count').textContent = getPosts().filter(function (post) {
    return post.authorId === email;
  }).length;
  document.querySelector('#resource-count').textContent = readData('resources', []).filter(function (item) {
    return item.ownerId === email;
  }).length;
  document.querySelector('#saved-count').textContent = readData('savedResources', []).length;

  showFriends();
}

profileForm && profileForm.addEventListener('submit', function (event) {
  event.preventDefault();
  var name = document.querySelector('#displayName').value.trim();
  var bio = document.querySelector('#bio').value.trim();
  var message = document.querySelector('#profile-message');

  if (!hasText(name)) {
    message.textContent = 'Vui lòng nhập tên hiển thị.';
    return;
  }

  var users = getUsers();
  var user = users.find(function (item) { return item.email === email; });
  user.name = name;
  user.bio = bio;
  saveUsers(users);
  message.textContent = 'Đã lưu thông tin cá nhân.';
  showProfile();
});

function showFriends() {
  var list = document.querySelector('#friends-list');
  var user = findUser(email);
  var others = getUsers().filter(function (item) { return item.email !== email; });

  if (others.length === 0) {
    list.innerHTML = '<li>Chưa có người dùng khác để kết bạn.</li>';
    return;
  }

  list.innerHTML = '';
  others.forEach(function (person) {
    var friend = (user.friends || []).includes(person.email);
    var item = document.createElement('li');
    var label = document.createElement('span');
    var button = document.createElement('button');
    label.textContent = person.name || person.email;
    button.className = 'button';
    button.type = 'button';
    button.textContent = friend ? 'Hủy kết bạn' : 'Kết bạn';
    button.addEventListener('click', function () { changeFriend(person.email); });
    item.append(label, button);
    list.appendChild(item);
  });
}

function changeFriend(friendEmail) {
  var users = getUsers();
  var me = users.find(function (item) { return item.email === email; });
  var friend = users.find(function (item) { return item.email === friendEmail; });
  if (!me || !friend) return;

  me.friends = me.friends || [];
  friend.friends = friend.friends || [];
  var alreadyFriends = me.friends.includes(friendEmail);
  me.friends = alreadyFriends ? me.friends.filter(function (id) { return id !== friendEmail; }) : me.friends.concat(friendEmail);
  friend.friends = alreadyFriends ? friend.friends.filter(function (id) { return id !== email; }) : friend.friends.concat(email);
  saveUsers(users);
  showFriends();
}

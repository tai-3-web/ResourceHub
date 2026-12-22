// Kết bạn, chấp nhận lời mời và hiển thị danh sách bạn.
function friendIds(user, users) {
  // Dữ liệu cũ có thể lưu email thay vì id; đổi về id và bỏ mục trùng.
  var ids = [];
  (user.friends || []).forEach(function (reference) {
    var person = users.find(function (item) {
      return item.id === reference || item.email === reference;
    });
    if (person && person.id && !ids.includes(person.id)) ids.push(person.id);
  });
  return ids;
}

function makeFriendRow(labelText, buttons) {
  var item = document.createElement('li');
  var label = document.createElement('span');
  var actions = document.createElement('div');
  label.textContent = labelText;
  actions.className = 'friend-actions';
  buttons.forEach(function (config) {
    var button = document.createElement('button');
    button.className = 'button';
    button.type = 'button';
    button.textContent = config.label;
    button.addEventListener('click', config.action);
    actions.appendChild(button);
  });
  item.append(label, actions);
  return item;
}

function showFriends() {
  // Đọc dữ liệu mới mỗi lần vẽ để thấy lời mời từ tab/tài khoản khác.
  var users = getUsers();
  var me = users.find(function (item) { return item.id === userId; });
  if (!me) { location.href = '../../LogPage/Html/auth.html'; return; }
  var requests = getFriendRequests();
  showIncomingRequests(users, requests);
  showFriendChoices(users, requests, me);
}

function showIncomingRequests(users, requests) {
  var requestList = document.querySelector('#friend-requests');
  var incoming = requests.filter(function (item) { return item.receiverId === userId; });
  requestList.innerHTML = '';
  if (!incoming.length) requestList.innerHTML = '<li>Chưa có lời mời kết bạn.</li>';
  incoming.forEach(function (request) {
    var sender = users.find(function (item) { return item.id === request.senderId; });
    if (!sender) return;
    requestList.appendChild(makeFriendRow(sender.name || sender.email, [
      { label: 'Chấp nhận', action: function () { respondToFriendRequest(request.id, true); } },
      { label: 'Từ chối', action: function () { respondToFriendRequest(request.id, false); } }
    ]));
  });
}

function showFriendChoices(users, requests, me) {
  var list = document.querySelector('#friends-list');
  var friends = friendIds(me, users);
  var incoming = requests.filter(function (item) { return item.receiverId === userId; });
  var outgoing = requests.filter(function (item) { return item.senderId === userId; });
  list.innerHTML = '';
  var incomingSenderIds = incoming.map(function (request) { return request.senderId; });
  var others = users.filter(function (item) {
    return item.id !== userId && !incomingSenderIds.includes(item.id);
  });
  if (!others.length) list.innerHTML = '<li>Chưa có tài khoản khác trong trình duyệt này.</li>';
  // Mỗi người có một trong ba nút: hủy kết bạn, hủy lời mời hoặc kết bạn.
  others.forEach(function (person) {
    var pending = outgoing.find(function (request) { return request.receiverId === person.id; });
    var buttons;
    if (friends.includes(person.id)) {
      buttons = [{ label: 'Hủy kết bạn', action: function () { removeFriend(person.id); } }];
    } else if (pending) {
      buttons = [{ label: 'Hủy lời mời', action: function () { cancelFriendRequest(pending.id); } }];
    } else {
      buttons = [{ label: 'Kết bạn', action: function () { sendFriendRequest(person.id); } }];
    }
    list.appendChild(makeFriendRow((person.name || person.email) + (pending ? ' · Đang chờ chấp nhận' : ''), buttons));
  });
}

function sendFriendRequest(friendId) {
  if (friendId === userId) return;
  var users = getUsers();
  var me = users.find(function (item) { return item.id === userId; });
  var friend = users.find(function (item) { return item.id === friendId; });
  if (!me || !friend || friendIds(me, users).includes(friendId)) return;
  var requests = getFriendRequests();
  var alreadyRequested = requests.some(function (item) {
    return (item.senderId === userId && item.receiverId === friendId) ||
      (item.senderId === friendId && item.receiverId === userId);
  });
  if (alreadyRequested) return;
  requests.push({
    id: dataId('friendRequest'), senderId: userId, receiverId: friendId,
    createdAt: new Date().toISOString()
  });
  saveFriendRequests(requests);
  showFriends();
}

function respondToFriendRequest(requestId, accepted) {
  var requests = getFriendRequests();
  var request = requests.find(function (item) {
    return item.id === requestId && item.receiverId === userId;
  });
  if (!request) return;
  if (accepted) {
    // Kết bạn phải cập nhật danh sách của cả hai người.
    var users = getUsers();
    var me = users.find(function (item) { return item.id === userId; });
    var sender = users.find(function (item) { return item.id === request.senderId; });
    if (!me || !sender) return;
    me.friends = friendIds(me, users);
    sender.friends = friendIds(sender, users);
    if (!me.friends.includes(sender.id)) me.friends.push(sender.id);
    if (!sender.friends.includes(me.id)) sender.friends.push(me.id);
    saveUsers(users);
  }
  saveFriendRequests(requests.filter(function (item) { return item.id !== requestId; }));
  showFriends();
}

function cancelFriendRequest(requestId) {
  saveFriendRequests(getFriendRequests().filter(function (item) {
    return !(item.id === requestId && item.senderId === userId);
  }));
  showFriends();
}

function removeFriend(friendId) {
  var users = getUsers();
  var me = users.find(function (item) { return item.id === userId; });
  var friend = users.find(function (item) { return item.id === friendId; });
  if (!me || !friend) return;
  me.friends = friendIds(me, users).filter(function (id) { return id !== friendId; });
  friend.friends = friendIds(friend, users).filter(function (id) { return id !== userId; });
  saveUsers(users);
  showFriends();
}

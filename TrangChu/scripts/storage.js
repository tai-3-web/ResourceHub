// Kho dữ liệu chung. Mỗi loại dữ liệu nằm dưới một khóa trong localStorage.
function readData(key, fallback) {
  try {
    var value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function dataId(prefix) {
  var time = Date.now().toString(36);
  var random = Math.random().toString(36).slice(2, 8);
  return prefix + '_' + time + random;
}

function makeId(prefix) {
  return dataId(prefix || 'item');
}

function encodePassword(value) {
  return btoa(unescape(encodeURIComponent(value)));
}
function getUsers() { return readData('users', []); }
function saveUsers(value) { saveData('users', value); }
function getPosts() { return readData('posts', []); }
function savePosts(value) { saveData('posts', value); }
function getComments() { return readData('comments', []); }
function saveComments(value) { saveData('comments', value); }
function getDocuments() { return readData('documents', []); }
function saveDocuments(value) { saveData('documents', value); }
function getReports() { return readData('reports', []); }
function saveReports(value) { saveData('reports', value); }
function getFriendRequests() { return readData('friendRequests', []); }
function saveFriendRequests(value) { saveData('friendRequests', value); }

// Các hàm đọc thông tin người dùng từ localStorage.
function currentUserId() {
  return localStorage.getItem('currentUser');
}

function currentUser() {
  return getUsers().find(function (user) {
    return user.id === currentUserId();
  });
}

function findUser(idOrEmail) {
  return getUsers().find(function (user) {
    return user.id === idOrEmail || user.email === idOrEmail;
  });
}

function userName(id) {
  var user = findUser(id);
  if (user) return user.name || user.email;
  return id || 'Người dùng';
}

// Nếu danh sách cũ chứa email, đổi email đó thành ID người dùng.
function replaceOldUserIds(oldList, userIds) {
  var newList = [];
  for (var oldId of oldList || []) {
    newList.push(userIds[oldId] || oldId);
  }
  return newList;
}

// Chuẩn hóa tài khoản và ghi nhớ email cũ tương ứng với id mới.
function migrateUsers() {
  var users = getUsers();
  var userIds = {};
  // Cần có ID của tất cả mọi người trước khi đổi danh sách bạn bè.
  for (var user of users) {
    if (!user.id) user.id = dataId('user');
    userIds[user.email] = user.id;
  }
  for (var user of users) {
    if (!user.role) user.role = 'user';
    if (!user.createdAt) user.createdAt = new Date().toISOString();
    user.friends = replaceOldUserIds(user.friends, userIds);
    if (user.password && !user.passwordEncoded) {
      user.password = encodePassword(user.password);
      user.passwordEncoded = true;
    }
  }
  saveUsers(users);
  // Chuyển người đang đăng nhập từ email sang id nếu cần.
  var current = localStorage.getItem('currentUser');
  if (userIds[current]) localStorage.setItem('currentUser', userIds[current]);
  return userIds;
}

// Đổi danh sách lượt thích cũ thành danh sách id người dùng.
function migratePostReactions(post, userIds) {
  if (Array.isArray(post.likes)) {
    post.likedBy = replaceOldUserIds(post.likes, userIds);
  } else {
    post.likedBy = post.likedBy || [];
  }
  if (Array.isArray(post.dislikes)) {
    post.dislikedBy = replaceOldUserIds(post.dislikes, userIds);
  } else {
    post.dislikedBy = post.dislikedBy || [];
  }
  post.likes = post.likedBy.length;
  post.dislikes = post.dislikedBy.length;
}

// Chuyển bình luận nằm trong bài viết ra danh sách bình luận riêng.
function migratePostComments(post, comments, userIds) {
  for (var comment of post.comments || []) {
    var alreadySaved = comments.find(function (item) { return item.id === comment.id; });
    if (alreadySaved) continue;
    comments.push({
      id: comment.id || dataId('comment'), postId: post.id,
      userId: userIds[comment.authorId] || comment.authorId, parentId: comment.parentId || null,
      content: comment.content, mediaUrl: comment.mediaUrl || '', createdAt: comment.createdAt || post.createdAt
    });
  }
  delete post.comments;
}

// Đi qua từng bài viết, chuyển lượt thích và bình luận rồi lưu lại.
function migratePosts(userIds) {
  var comments = getComments();
  var posts = getPosts();
  var oldScopes = { Public: 'public', Friends: 'friends', 'Only Me': 'private' };
  for (var post of posts) {
    post.userId = post.userId || userIds[post.authorId] || post.authorId;
    delete post.authorId;
    post.scope = oldScopes[post.scope] || post.scope || 'public';
    post.topic = post.topic || 'Khác';
    migratePostReactions(post, userIds);
    migratePostComments(post, comments, userIds);
  }
  savePosts(posts);
  saveComments(comments);
}

// Cập nhật người chia sẻ và người đã lưu tài liệu.
function migrateDocuments(userIds) {
  var documents = getDocuments();
  for (var item of documents) {
    item.nguoiChiaSe = userIds[item.nguoiChiaSe] || item.nguoiChiaSe;
    item.savedBy = replaceOldUserIds(item.savedBy, userIds);
  }
  saveDocuments(documents);
}

// Chỉ chạy một lần với dữ liệu cũ trong localStorage.
function migrateLocalData() {
  if (localStorage.getItem('schemaVersion') === '2') return;
  // Chuyển lần lượt tài khoản, bài viết và tài liệu.
  var userIds = migrateUsers();
  migratePosts(userIds);
  migrateDocuments(userIds);
  localStorage.setItem('schemaVersion', '2');
}
migrateLocalData();

// Luôn đảm bảo tài khoản quản trị mẫu tồn tại, kể cả khi đã có người dùng khác.
function ensureInitialModerator() {
  var users = getUsers();
  var moderator = users.find(function (user) {
    return user.email && user.email.toLowerCase() === 'admin@gmail.com';
  });
  if (moderator) {
    if (moderator.role !== 'moderator') {
      moderator.role = 'moderator';
      saveUsers(users);
    }
    return;
  }
  users.push({
    id: dataId('user'),
    email: 'admin@gmail.com',
    password: encodePassword('123456'),
    passwordEncoded: true,
    name: 'Admin',
    role: 'moderator',
    bio: '',
    friends: [],
    createdAt: new Date().toISOString()
  });
  saveUsers(users);
}
ensureInitialModerator();

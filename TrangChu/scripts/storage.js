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

// Base64 chỉ đổi cách biểu diễn mật khẩu cho bản demo; đây không phải mã hóa bảo mật.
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

// Chuyển dữ liệu phiên bản cũ một lần; giữ nguyên mọi bản ghi hiện có.
function migrateLocalData() {
  if (localStorage.getItem('schemaVersion') === '2') return;
  var users = getUsers();
  var userIds = {};
  // Tạo id cho người dùng cũ và nhớ email tương ứng với id mới.
  users.forEach(function (user) {
    if (!user.id) user.id = dataId('user');
    userIds[user.email] = user.id;
  });
  users.forEach(function (user) {
    if (!user.role) user.role = 'user';
    if (!user.createdAt) user.createdAt = new Date().toISOString();
    user.friends = (user.friends || []).map(function (friend) { return userIds[friend] || friend; });
    if (user.password && !user.passwordEncoded) {
      user.password = encodePassword(user.password);
      user.passwordEncoded = true;
    }
  });
  saveUsers(users);
  // Chuyển người đang đăng nhập từ email sang id nếu cần.
  var current = localStorage.getItem('currentUser');
  if (userIds[current]) localStorage.setItem('currentUser', userIds[current]);
  var comments = getComments();
  // Chuyển bài viết và bình luận cũ sang cấu trúc hiện tại.
  var posts = getPosts().map(function (post) {
    post.userId = post.userId || userIds[post.authorId] || post.authorId;
    delete post.authorId;
    var oldScopes = { Public: 'public', Friends: 'friends', 'Only Me': 'private' };
    post.scope = oldScopes[post.scope] || post.scope || 'public';
    post.topic = post.topic || 'Khác';
    // Phiên bản cũ lưu danh sách người bấm thích ở likes/dislikes.
    if (Array.isArray(post.likes)) {
      post.likedBy = post.likes.map(function (id) { return userIds[id] || id; });
    } else {
      post.likedBy = post.likedBy || [];
    }
    if (Array.isArray(post.dislikes)) {
      post.dislikedBy = post.dislikes.map(function (id) { return userIds[id] || id; });
    } else {
      post.dislikedBy = post.dislikedBy || [];
    }
    post.likes = post.likedBy.length;
    post.dislikes = post.dislikedBy.length;
    (post.comments || []).forEach(function (comment) {
      if (comments.some(function (item) { return item.id === comment.id; })) return;
      comments.push({ id: comment.id || dataId('comment'), postId: post.id,
        userId: userIds[comment.authorId] || comment.authorId, parentId: comment.parentId || null,
        content: comment.content, mediaUrl: comment.mediaUrl || '', createdAt: comment.createdAt || post.createdAt });
    });
    delete post.comments;
    return post;
  });
  savePosts(posts);
  saveComments(comments);
  // Tài liệu cũ cũng cần đổi người chia sẻ và người đã lưu về id.
  saveDocuments(getDocuments().map(function (item) {
    item.nguoiChiaSe = userIds[item.nguoiChiaSe] || item.nguoiChiaSe;
    item.savedBy = (item.savedBy || []).map(function (id) { return userIds[id] || id; });
    return item;
  }));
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

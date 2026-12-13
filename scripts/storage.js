// Đọc dữ liệu từ trình duyệt. Nếu chưa có thì dùng giá trị mặc định.
function readData(key, defaultValue) {
  try {
    return JSON.parse(localStorage.getItem(key)) || defaultValue;
  } catch (error) {
    return defaultValue;
  }
}

// Lưu dữ liệu vào trình duyệt.
function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getUsers() {
  return readData('users', []);
}

function saveUsers(users) {
  saveData('users', users);
}

function getPosts() {
  return readData('posts', []);
}

function savePosts(posts) {
  saveData('posts', posts);
}

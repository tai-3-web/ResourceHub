// Dùng chung cho đăng ký và đăng nhập.
// Trang đăng ký có ô xác nhận mật khẩu; trang đăng nhập thì không.
var form = document.querySelector('form');
var confirmInput = document.querySelector('#confirm-password');

function showError(input, message) {
  var box = input.parentElement;
  var error = box.querySelector('.error');
  if (!error) {
    error = document.createElement('small');
    error.className = 'error';
    box.appendChild(error);
  }
  error.textContent = message;
}

function clearErrors() {
  form.querySelectorAll('.error').forEach(function (error) {
    error.textContent = '';
  });
}

function registerUser(email, password, emailInput) {
  if (password !== confirmInput.value) {
    return showError(confirmInput, 'Mật khẩu nhập lại không khớp');
  }
  if (findUser(email)) return showError(emailInput, 'Email này đã được đăng ký');

  var users = getUsers();
  users.push({
    id: dataId('user'),
    email: email,
    password: encodePassword(password),
    passwordEncoded: true,
    name: email.split('@')[0],
    role: 'user',
    bio: '',
    friends: [],
    createdAt: new Date().toISOString()
  });
  saveUsers(users);
  alert('Đăng ký thành công!');
  location.href = 'auth.html';
}

function loginUser(email, password, passwordInput) {
  var user = findUser(email);
  if (!user || user.password !== encodePassword(password)) {
    return showError(passwordInput, 'Email hoặc mật khẩu không đúng');
  }
  localStorage.setItem('currentUser', user.id);
  location.href = '../../TrangChu/Html/trangchu.html';
}

form.addEventListener('submit', function (event) {
  // Chặn tải lại trang để tự kiểm tra dữ liệu trước khi lưu.
  event.preventDefault();
  clearErrors();

  var emailInput = document.querySelector('#email');
  var passwordInput = document.querySelector('#password');
  var email = emailInput.value.trim().toLowerCase();
  var password = passwordInput.value;

  if (!validEmail(email)) return showError(emailInput, 'Email không hợp lệ');
  if (!validPassword(password)) return showError(passwordInput, 'Mật khẩu cần ít nhất 6 ký tự');
  if (confirmInput) {
    registerUser(email, password, emailInput);
  } else {
    loginUser(email, password, passwordInput);
  }
});

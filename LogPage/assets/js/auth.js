// Tệp này dùng cho cả trang đăng ký và đăng nhập.
var form = document.querySelector('form');
var isRegisterPage = document.querySelector('#confirm-password') !== null;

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

form.addEventListener('submit', function (event) {
  event.preventDefault();
  clearErrors();

  var emailInput = document.querySelector('#email');
  var passwordInput = document.querySelector('#password');
  var email = emailInput.value.trim().toLowerCase();
  var password = passwordInput.value;

  if (!validEmail(email)) return showError(emailInput, 'Email không hợp lệ');
  if (!validPassword(password)) return showError(passwordInput, 'Mật khẩu cần ít nhất 6 ký tự');

  var users = getUsers();

  if (isRegisterPage) {
    var confirmInput = document.querySelector('#confirm-password');
    var roleInput = document.querySelector('#account-role');
    if (password !== confirmInput.value) {
      return showError(confirmInput, 'Mật khẩu nhập lại không khớp');
    }
    if (!['user', 'moderator'].includes(roleInput.value)) {
      return showError(roleInput, 'Vui lòng chọn loại tài khoản hợp lệ');
    }
    if (findUser(email)) return showError(emailInput, 'Email này đã được đăng ký');

    users.push({
      id: dataId('user'),
      email: email,
      password: encodePassword(password),
      passwordEncoded: true,
      name: email.split('@')[0],
      role: roleInput.value,
      bio: '',
      friends: [],
      createdAt: new Date().toISOString()
    });
    saveUsers(users);
    alert('Đăng ký thành công!');
    location.href = 'auth.html';
    return;
  }

  var user = findUser(email);
  if (!user || user.password !== encodePassword(password)) {
    return showError(passwordInput, 'Email hoặc mật khẩu không đúng');
  }
  localStorage.setItem('currentUser', user.id);
  location.href = user.role === 'moderator' ? '../tai_Spck/kiemDuyet.html' : '../TrangChu/index.html';
});

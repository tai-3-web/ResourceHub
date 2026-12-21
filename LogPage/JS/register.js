// Chỉ dùng cho trang đăng ký.
var form = document.querySelector('form');

function registerUser(email, password, emailInput, confirmInput) {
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

form.addEventListener('submit', function (event) {
  event.preventDefault();
  clearErrors(form);

  var emailInput = form.querySelector('#email');
  var passwordInput = form.querySelector('#password');
  var confirmInput = form.querySelector('#confirm-password');
  var email = emailInput.value.trim().toLowerCase();
  var password = passwordInput.value;

  if (!validEmail(email)) return showError(emailInput, 'Email không hợp lệ');
  if (!validPassword(password)) return showError(passwordInput, 'Mật khẩu cần ít nhất 6 ký tự');
  registerUser(email, password, emailInput, confirmInput);
});

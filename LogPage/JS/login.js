// Chỉ dùng cho trang đăng nhập.
var form = document.querySelector('form');

function loginUser(email, password, passwordInput) {
  var user = findUser(email);
  if (!user || user.password !== encodePassword(password)) {
    return showError(passwordInput, 'Email hoặc mật khẩu không đúng');
  }
  localStorage.setItem('currentUser', user.id);
  location.href = '../../TrangChu/Html/trangchu.html';
}

form.addEventListener('submit', function (event) {
  event.preventDefault();
  clearErrors(form);

  var emailInput = form.querySelector('#email');
  var passwordInput = form.querySelector('#password');
  var email = emailInput.value.trim().toLowerCase();
  var password = passwordInput.value;

  if (!validEmail(email)) return showError(emailInput, 'Email không hợp lệ');
  if (!validPassword(password)) return showError(passwordInput, 'Mật khẩu cần ít nhất 6 ký tự');
  loginUser(email, password, passwordInput);
});

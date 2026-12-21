// Hai trang dùng chung cách hiện và xóa lỗi dưới ô nhập.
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

function clearErrors(form) {
  form.querySelectorAll('.error').forEach(function (error) {
    error.textContent = '';
  });
}

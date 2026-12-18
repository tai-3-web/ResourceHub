// Mỗi nút mở/đóng điều khiển một vùng theo thuộc tính aria-controls.
document.querySelectorAll('[data-toggle-section]').forEach(function (button) {
  var content = document.getElementById(button.getAttribute('aria-controls'));
  if (!content) return;

  button.addEventListener('click', function () {
    var isOpen = button.getAttribute('aria-expanded') === 'true';
    content.hidden = isOpen;
    button.setAttribute('aria-expanded', String(!isOpen));
    button.textContent = isOpen ? button.dataset.openLabel : button.dataset.closeLabel;
  });
});

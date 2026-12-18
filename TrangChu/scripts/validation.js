// Mỗi hàm trả về true khi dữ liệu hợp lệ, false khi không hợp lệ.
function hasText(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validPassword(value) {
  return value.length >= 6;
}

function validUrl(value) {
  if (!value) return true; // Trường liên kết là tùy chọn.
  return /^https?:\/\/\S+$/i.test(value);
}

function validScope(value) {
  return ['public', 'friends', 'private'].includes(value);
}

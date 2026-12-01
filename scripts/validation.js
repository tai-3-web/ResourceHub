// Các hàm kiểm tra ngắn, dùng chung cho nhiều form.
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
  if (!value) return true; // Liên kết ảnh/video không bắt buộc.
  return /^https?:\/\/\S+$/i.test(value);
}

function validScope(value) {
  return ['Public', 'Friends', 'Only Me'].includes(value);
}

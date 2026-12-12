// Tài liệu dùng chung khóa documents và ID tài khoản từ storage.js.
var viewerId = currentUser() ? currentUserId() : null;
var documents = getDocuments();
var list = document.getElementById('list');
var count = document.getElementById('resultCount');
var shareForm = document.getElementById('form-taiLieu');
var search = document.getElementById('timKiemTaiLieu');
var typeFilter = document.getElementById('boLocLoaiTaiLieu');
var scopeFilter = document.getElementById('boLocPhamViChiaSe');
var sort = document.getElementById('sapXep');
var savedOnly = document.getElementById('only-saved');
var sharedOnly = document.getElementById('only-shared');

if (!viewerId) {
  document.querySelector('.header .menu').innerHTML =
    '<a href="../TrangChu/nolog.html">Trang chủ</a>' +
    '<a href="taiLieu.html" aria-current="page">Tài liệu công khai</a>' +
    '<a href="../LogPage/auth.html">Đăng nhập</a>';
  document.getElementById('login-hint').style.display = 'block';
  document.getElementById('share-section').style.display = 'none';
  savedOnly.disabled = true;
  sharedOnly.disabled = true;
}

function canViewDocument(item) {
  if (item.nguoiChiaSe === viewerId) return true;
  if (item.phamViChiaSe === 'public') return true;
  if (item.phamViChiaSe !== 'friends' || !viewerId) return false;
  var author = findUser(item.nguoiChiaSe);
  return !!author && (author.friends || []).includes(viewerId);
}

function showDocuments() {
  var keyword = search.value.trim().toLocaleLowerCase('vi');
  var visible = documents.filter(function (item) {
    return canViewDocument(item) &&
      (typeFilter.value === 'all' || item.loaiTaiLieu === typeFilter.value) &&
      (scopeFilter.value === 'all' || item.phamViChiaSe === scopeFilter.value) &&
      (!savedOnly.checked || (item.savedBy || []).includes(viewerId)) &&
      (!sharedOnly.checked || item.nguoiChiaSe === viewerId) &&
      (item.tenTaiLieu + ' ' + item.moTaTaiLieu).toLocaleLowerCase('vi').includes(keyword);
  });
  visible.sort(function (a, b) {
    if (sort.value === 'name') return a.tenTaiLieu.localeCompare(b.tenTaiLieu, 'vi');
    return (new Date(a.ngayTao) - new Date(b.ngayTao)) * (sort.value === 'oldest' ? 1 : -1);
  });
  count.textContent = 'Tìm thấy ' + visible.length + ' tài liệu';
  list.innerHTML = visible.length ? visible.map(function (item) {
    var saved = (item.savedBy || []).includes(viewerId);
    return '<li class="item"><strong>' + safeText(item.tenTaiLieu) + '</strong><div>' + safeText(item.moTaTaiLieu) +
      '</div><a class="btn-moTaiLieu" href="' + safeText(item.linkTaiLieu) + '" target="_blank" rel="noopener noreferrer">Mở tài liệu</a>' +
      (viewerId ? '<button class="btn-luuTaiLieu" type="button" data-id="' + safeText(item.id) + '">' + (saved ? 'Bỏ lưu' : 'Lưu') + '</button>' : '') + '</li>';
  }).join('') : '<li class="item">Chưa có tài liệu phù hợp.</li>';
}

[search, typeFilter, scopeFilter, sort, savedOnly, sharedOnly].forEach(function (control) {
  control.addEventListener(control === search ? 'input' : 'change', showDocuments);
});

shareForm.addEventListener('submit', function (event) {
  event.preventDefault();
  if (!currentUser()) { location.href = '../LogPage/auth.html'; return; }
  var item = {
    id: dataId('doc'), tenTaiLieu: document.getElementById('tenTaiLieu').value.trim(),
    moTaTaiLieu: document.getElementById('moTaTaiLieu').value.trim(),
    linkTaiLieu: document.getElementById('linkTaiLieu').value.trim(),
    loaiTaiLieu: document.getElementById('loaiTaiLieu').value,
    phamViChiaSe: document.getElementById('phamViChiaSe').value,
    nguoiChiaSe: viewerId, tenNguoiChiaSe: currentUser().name,
    savedBy: [], ngayTao: new Date().toISOString()
  };
  if (!item.tenTaiLieu || !item.moTaTaiLieu || !/^https?:\/\/\S+$/i.test(item.linkTaiLieu)) {
    alert('Vui lòng nhập đủ thông tin và liên kết hợp lệ.'); return;
  }
  documents.push(item);
  saveDocuments(documents);
  shareForm.reset();
  showDocuments();
  alert('Chia sẻ tài liệu thành công!');
});

list.addEventListener('click', function (event) {
  var button = event.target.closest('.btn-luuTaiLieu');
  if (!button || !viewerId) return;
  var item = documents.find(function (entry) { return entry.id === button.dataset.id; });
  if (!item) return;
  item.savedBy = item.savedBy || [];
  item.savedBy = item.savedBy.includes(viewerId)
    ? item.savedBy.filter(function (id) { return id !== viewerId; }) : item.savedBy.concat(viewerId);
  saveDocuments(documents);
  showDocuments();
});
showDocuments();

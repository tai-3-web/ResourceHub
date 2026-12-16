var homeDocuments = document.querySelector('#home-documents');

if (homeDocuments) {
  var viewerId = document.body.dataset.guest === 'true' ? null : currentUserId();
  var documents = getDocuments().filter(function (item) {
    if (item.phamViChiaSe === 'public') return true;
    if (!viewerId) return false;
    if (item.nguoiChiaSe === viewerId) return true;
    var author = findUser(item.nguoiChiaSe);
    return item.phamViChiaSe === 'friends' && !!author &&
      (author.friends || []).includes(viewerId);
  }).sort(function (a, b) {
    return new Date(b.ngayTao || 0) - new Date(a.ngayTao || 0);
  });

  homeDocuments.innerHTML = documents.length ? documents.map(function (item) {
    var url = '';
    try {
      var parsed = new URL(item.linkTaiLieu);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') url = parsed.href;
    } catch (error) { /* Liên kết không hợp lệ sẽ không hiển thị. */ }

    return '<article class="home-document">' +
      '<h3>' + safeText(item.tenTaiLieu) + '</h3>' +
      '<p>' + safeText(item.moTaTaiLieu) + '</p>' +
      (url ? '<a href="' + safeText(url) + '" target="_blank" rel="noopener noreferrer">Mở tài liệu</a>' : '') +
      '</article>';
  }).join('') : '<p class="form-box">Chưa có tài liệu nào.</p>';
}

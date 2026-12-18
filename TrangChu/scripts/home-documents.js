// Hiển thị tài liệu ngay trên trang chủ.
var homeDocuments = document.querySelector('#home-documents');

function canViewHomeDocument(item, viewerId) {
  if (item.phamViChiaSe === 'public') return true;
  if (!viewerId) return false;
  if (item.nguoiChiaSe === viewerId) return true;

  var author = findUser(item.nguoiChiaSe);
  return item.phamViChiaSe === 'friends' && !!author &&
    (author.friends || []).includes(viewerId);
}

function documentUrl(link) {
  try {
    var url = new URL(link);
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
  } catch (error) {
    // Liên kết không hợp lệ sẽ không có nút mở tài liệu.
  }
  return '';
}

function homeDocumentHtml(item) {
  var url = documentUrl(item.linkTaiLieu);
  var openLink = '';
  if (url) {
    openLink = `<a href="${safeText(url)}" target="_blank" rel="noopener noreferrer">Mở tài liệu</a>`;
  }

  return `<article class="home-document">
    <h3>${safeText(item.tenTaiLieu)}</h3>
    <p>${safeText(item.moTaTaiLieu)}</p>
    ${openLink}
  </article>`;
}

function showHomeDocuments() {
  var viewerId = document.body.dataset.guest === 'true' ? null : currentUserId();
  var documents = getDocuments().filter(function (item) {
    return canViewHomeDocument(item, viewerId);
  });
  documents.sort(function (a, b) {
    return new Date(b.ngayTao || 0) - new Date(a.ngayTao || 0);
  });

  if (documents.length) {
    homeDocuments.innerHTML = documents.map(homeDocumentHtml).join('');
  } else {
    homeDocuments.innerHTML = '<p class="form-box">Chưa có tài liệu nào.</p>';
  }
}

if (homeDocuments) showHomeDocuments();

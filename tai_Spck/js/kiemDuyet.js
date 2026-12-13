// Kiểm duyệt các bài thật trong khóa posts.
if (!isModerator()) location.replace('../TrangChu/index.html');
var rows = document.getElementById('data-tbody');
var timeFilter = document.getElementById('timeFilter');
var count = document.getElementById('count-kiemDuyet');
var detail = document.getElementById('hienThiChiTiet');
var selectedPostId = null;

function pendingPosts() {
  return getPosts().filter(function (post) { return post.status === 'pending'; }).sort(function (a, b) {
    return (new Date(a.createdAt) - new Date(b.createdAt)) * (timeFilter.value === 'oldTime' ? 1 : -1);
  });
}
function priorityFor(post) {
  var reports = getReports().filter(function (item) { return item.postId === post.id && item.status === 'open'; });
  return reports.length > 1 ? 'Cao' : reports.length === 1 ? 'Trung bình' : 'Thấp';
}
function renderQueue() {
  var posts = pendingPosts();
  count.textContent = posts.length;
  rows.innerHTML = posts.length ? posts.map(function (post) {
    var priority = priorityFor(post);
    var priorityClass = priority === 'Cao' ? 'cao' : priority === 'Thấp' ? 'thap' : 'trung-binh';
    return '<tr><td>' + safeText(post.title) + '</td><td>' + safeText(userName(post.userId)) +
      '</td><td>' + safeText(post.scope) + '</td><td>' + new Date(post.createdAt).toLocaleString('vi-VN') +
      '</td><td><span class="priority priority-' + priorityClass + '">' + priority + '</span></td>' +
      '<td class="table-actions"><button type="button" class="detail-btn" data-action="detail" data-id="' + safeText(post.id) + '">Xem</button>' +
      '<button type="button" class="approve-btn" data-action="approve" data-id="' + safeText(post.id) + '">Duyệt</button>' +
      '<button type="button" class="reject-btn" data-action="reject" data-id="' + safeText(post.id) + '">Từ chối</button>' +
      '<button type="button" class="detail-btn" data-action="edit" data-id="' + safeText(post.id) + '">Yêu cầu sửa</button></td></tr>';
  }).join('') : '<tr><td colspan="6" class="empty-state">Không có bài viết nào đang chờ kiểm duyệt.</td></tr>';
  if (selectedPostId && !posts.some(function (post) { return post.id === selectedPostId; })) {
    selectedPostId = null;
    detail.innerHTML = '<p>Chọn “Xem” ở một bài viết để đọc nội dung chi tiết.</p>';
  }
}
function showDetail(post) {
  selectedPostId = post.id;
  detail.innerHTML = '<h3>' + safeText(post.title) + '</h3><p><strong>Tác giả:</strong> ' + safeText(userName(post.userId)) +
    '</p><p><strong>Chủ đề:</strong> ' + safeText(post.topic || 'Khác') +
    '</p><p><strong>Phạm vi:</strong> ' + safeText(post.scope) +
    '</p><p><strong>Đăng lúc:</strong> ' + new Date(post.createdAt).toLocaleString('vi-VN') +
    '</p><p>' + safeText(post.content) + '</p>' +
    (post.mediaUrl ? '<p><a href="' + safeText(post.mediaUrl) + '" target="_blank" rel="noopener noreferrer">Media đính kèm</a></p>' : '') +
    (post.moderatorNote ? '<p><strong>Ghi chú:</strong> ' + safeText(post.moderatorNote) + '</p>' : '');
}
rows.addEventListener('click', function (event) {
  var button = event.target.closest('button[data-action]');
  if (!button || !isModerator()) return;
  var posts = getPosts();
  var post = posts.find(function (item) { return item.id === button.dataset.id && item.status === 'pending'; });
  if (!post) return;
  if (button.dataset.action === 'detail') { showDetail(post); return; }
  if (button.dataset.action === 'edit' || button.dataset.action === 'reject') {
    var note = prompt(button.dataset.action === 'edit' ? 'Tác giả cần sửa gì?' : 'Lý do từ chối?');
    if (!note || !note.trim()) return;
    post.moderatorNote = note.trim();
  }
  post.status = button.dataset.action === 'approve' ? 'approved' : button.dataset.action === 'edit' ? 'needs_edit' : 'rejected';
  post.updatedAt = new Date().toISOString();
  savePosts(posts);
  renderQueue();
});
timeFilter.addEventListener('change', renderQueue);
renderQueue();

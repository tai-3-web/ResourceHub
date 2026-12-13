// Xử lý báo cáo thật trong khóa reports.
if (!isModerator()) location.replace('../TrangChu/index.html');
var openTable = document.getElementById('baoCao');
var historyTable = document.getElementById('daBaoCao');

function renderReports() {
  var reports = getReports();
  var posts = getPosts();
  var groups = {};
  reports.filter(function (report) { return report.status === 'open'; }).forEach(function (report) {
    if (!groups[report.postId]) groups[report.postId] = [];
    groups[report.postId].push(report);
  });
  var postIds = Object.keys(groups);
  openTable.innerHTML = postIds.length ? postIds.map(function (id) {
    var post = posts.find(function (item) { return item.id === id; });
    var related = groups[id];
    return '<tr><td>' + safeText(post ? post.title : 'Bài đã xóa') + '</td><td>' + safeText(post ? userName(post.userId) : '-') +
      '</td><td>' + safeText(post ? post.status : 'deleted') + '</td><td>' + related.length +
      '</td><td>' + safeText(related.map(function (item) { return item.reason; }).join('; ')) + '</td><td>' +
      '<button data-action="dismiss" data-id="' + safeText(id) + '">Bỏ qua</button> ' +
      '<button data-action="delete" data-id="' + safeText(id) + '">Xóa bài</button></td></tr>';
  }).join('') : '<tr><td colspan="6">Không có bài viết nào đang bị báo cáo.</td></tr>';
  var handled = reports.filter(function (report) { return report.status !== 'open'; });
  historyTable.innerHTML = handled.length ? handled.map(function (report) {
    var post = posts.find(function (item) { return item.id === report.postId; });
    return '<tr><td>' + safeText(post ? post.title : 'Bài đã xóa') + '</td><td>' + safeText(report.reason) +
      '</td><td>' + safeText(userName(report.reporterId)) + '</td><td>' + new Date(report.createdAt).toLocaleString('vi-VN') +
      '</td><td>' + (report.status === 'dismissed' ? 'Đã bỏ qua' : 'Đã xử lý') + '</td></tr>';
  }).join('') : '<tr><td colspan="5">Chưa có báo cáo đã xử lý.</td></tr>';
}
openTable.addEventListener('click', function (event) {
  var button = event.target.closest('button[data-action]');
  if (!button || !isModerator()) return;
  if (!confirm(button.dataset.action === 'delete' ? 'Xóa bài viết bị báo cáo?' : 'Bỏ qua báo cáo này?')) return;
  var reports = getReports();
  reports.forEach(function (report) {
    if (report.postId === button.dataset.id && report.status === 'open') report.status = button.dataset.action === 'delete' ? 'resolved' : 'dismissed';
  });
  saveReports(reports);
  if (button.dataset.action === 'delete') {
    savePosts(getPosts().filter(function (post) { return post.id !== button.dataset.id; }));
    saveComments(getComments().filter(function (comment) { return comment.postId !== button.dataset.id; }));
  }
  renderReports();
});
renderReports();

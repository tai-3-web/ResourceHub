// Thống kê từ dữ liệu thật, dùng các khóa chung trong storage.js.
if (!isModerator()) location.replace('../TrangChu/index.html');
var posts = getPosts();
var comments = getComments();
var documents = getDocuments();
var reports = getReports();
var openReports = reports.filter(function (item) { return item.status === 'open'; });
document.getElementById('thongKe').innerHTML =
  '<p>Số bài viết: <strong>' + posts.length + '</strong></p>' +
  '<p>Số tài liệu: <strong>' + documents.length + '</strong></p>' +
  '<p>Bài đang bị báo cáo: <strong>' + new Set(openReports.map(function (item) { return item.postId; })).size + '</strong></p>' +
  '<p>Báo cáo đã xử lý: <strong>' + (reports.length - openReports.length) + '</strong></p>';

document.getElementById('top-posts-body').innerHTML = [...posts]
  .sort(function (a, b) { return (b.likes || 0) - (a.likes || 0); }).slice(0, 5)
  .map(function (post, index) {
    return '<tr><td>' + (index + 1) + '</td><td>' + safeText(post.title) + '</td><td>' + safeText(userName(post.userId)) +
      '</td><td>' + (post.likes || 0) + '</td><td>' + comments.filter(function (item) { return item.postId === post.id; }).length + '</td></tr>';
  }).join('') || '<tr><td colspan="5">Chưa có bài viết.</td></tr>';

document.getElementById('top-resources-body').innerHTML = [...documents]
  .sort(function (a, b) { return (b.savedBy || []).length - (a.savedBy || []).length; }).slice(0, 5)
  .map(function (item, index) {
    return '<tr><td>' + (index + 1) + '</td><td>' + safeText(item.tenTaiLieu) + '</td><td>' + safeText(userName(item.nguoiChiaSe)) +
      '</td><td>' + safeText(item.phamViChiaSe) + '</td><td>' + (item.savedBy || []).length + '</td></tr>';
  }).join('') || '<tr><td colspan="5">Chưa có tài liệu.</td></tr>';

var reportGroups = {};
reports.forEach(function (report) {
  if (!reportGroups[report.postId]) reportGroups[report.postId] = [];
  reportGroups[report.postId].push(report);
});
document.getElementById('reported-body').innerHTML = Object.keys(reportGroups)
  .sort(function (a, b) { return reportGroups[b].length - reportGroups[a].length; }).slice(0, 5)
  .map(function (id) {
    var post = posts.find(function (item) { return item.id === id; });
    return '<tr><td>' + safeText(post ? post.title : 'Bài đã xóa') + '</td><td>' + safeText(post ? post.status : 'deleted') +
      '</td><td>' + reportGroups[id].length + '</td><td>' + reportGroups[id].filter(function (item) { return item.status === 'open'; }).length + '</td></tr>';
  }).join('') || '<tr><td colspan="4">Chưa có bài viết bị báo cáo.</td></tr>';

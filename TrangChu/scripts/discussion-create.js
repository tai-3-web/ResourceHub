// Tạo bài mới trên trang Thảo luận.
function submitPost(event) {
  event.preventDefault();
  var title = document.querySelector('#title').value.trim();
  var content = document.querySelector('#content').value.trim();
  var scope = document.querySelector('#scope').value;
  var kind = document.querySelector('#post-kind').value;
  var mediaUrl = document.querySelector('#mediaUrl').value.trim();

  if (!hasText(title) || !hasText(content) || !validScope(scope) || !['knowledge', 'question'].includes(kind) || !validUrl(mediaUrl)) {
    alert('Vui lòng kiểm tra chủ đề, nội dung, phạm vi và liên kết.');
    return;
  }

  var posts = getPosts();
  posts.push({
    id: makeId('post'), userId: currentUserId(), title: title, content: content,
    kind: kind, mediaUrl: mediaUrl, scope: scope,
    status: 'pending', moderatorNote: '', createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(), likes: 0, dislikes: 0, likedBy: [], dislikedBy: [], savedBy: []
  });
  savePosts(posts);
  postForm.reset();
  showPosts();
  alert('Đăng bài thành công! Bài viết đang chờ kiểm duyệt.');
}

if (postForm) postForm.addEventListener('submit', submitPost);

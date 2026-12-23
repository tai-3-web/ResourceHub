// Xử lý bình luận, báo cáo, lượt thích và chỉnh sửa bài.
function submitReport(form) {
  var reason = form.elements.reason.value.trim();
  var reporterId = currentUserId();
  var post = getPosts().find(function (item) { return item.id === form.dataset.post; });
  if (!reporterId || !post || !canView(post, reporterId) ||
      post.userId === reporterId || !reason) return;
  var reports = getReports();
  if (reports.some(function (item) {
    return item.postId === post.id && item.reporterId === reporterId && item.status === 'open';
  })) {
    activeReportPostId = null;
    showPosts();
    return;
  }
  reports.push({ id: makeId('report'), postId: post.id, reporterId: reporterId,
    reason: reason, status: 'open', createdAt: new Date().toISOString() });
  saveReports(reports);
  activeReportPostId = null;
  showPosts();
  alert('Đã gửi báo cáo.');
}

function submitComment(form) {
  var content = form.elements.content.value.trim();
  var mediaUrl = form.elements.mediaUrl.value.trim();
  if (!hasText(content) || !validUrl(mediaUrl)) {
    alert('Vui lòng nhập bình luận và kiểm tra liên kết.');
    return;
  }
  var post = getPosts().find(function (item) { return item.id === form.dataset.post; });
  if (!post) return;
  var comments = getComments();
  comments.push({
    postId: post.id,
    id: makeId('comment'), userId: currentUserId(), content: content,
    mediaUrl: mediaUrl, parentId: form.dataset.parent || null,
    createdAt: new Date().toISOString()
  });
  openComments.add(post.id);
  activeReplyId = null;
  saveComments(comments);
  showPosts();
}

function changePostScope(event) {
  var id = event.target.dataset.scope;
  if (!id || !validScope(event.target.value)) return;
  var posts = getPosts();
  var post = posts.find(function (item) { return item.id === id; });
  if (!post || post.userId !== currentUserId()) return;
  post.scope = event.target.value;
  post.updatedAt = new Date().toISOString();
  savePosts(posts);
  showPosts();
}

function toggleReaction(post, action, userId) {
  post.likedBy = post.likedBy || [];
  post.dislikedBy = post.dislikedBy || [];
  var wasLiked = post.likedBy.includes(userId);
  var wasDisliked = post.dislikedBy.includes(userId);

  // Bỏ lượt chọn cũ trước; bấm lại cùng nút sẽ hủy lượt chọn.
  post.likedBy = post.likedBy.filter(function (id) { return id !== userId; });
  post.dislikedBy = post.dislikedBy.filter(function (id) { return id !== userId; });
  if (action === 'like' && !wasLiked) post.likedBy.push(userId);
  if (action === 'dislike' && !wasDisliked) post.dislikedBy.push(userId);
  post.likes = post.likedBy.length;
  post.dislikes = post.dislikedBy.length;
}

// Mỗi thao tác với bài viết có một hàm riêng để dễ theo dõi.
function editPost(post, posts) {
  if (post.userId !== currentUserId()) return;
  var content = prompt('Sửa nội dung:', post.content);
  if (content === null || !hasText(content)) return;
  post.content = content.trim();
  post.updatedAt = new Date().toISOString();
  if (post.status === 'needs_edit' || post.status === 'rejected') {
    post.status = 'pending';
    post.moderatorNote = '';
  }
  savePosts(posts);
  showPosts();
}

function deletePost(post, posts) {
  if (post.userId !== currentUserId() || !confirm('Xóa bài viết này?')) return;
  var remainingPosts = posts.filter(function (item) { return item.id !== post.id; });
  var remainingComments = getComments().filter(function (item) { return item.postId !== post.id; });
  saveComments(remainingComments);
  savePosts(remainingPosts);
  showPosts();
}

function reactToPost(post, posts, action) {
  var userId = currentUserId();
  if (!userId) return;
  toggleReaction(post, action, userId);
  savePosts(posts);
  showPosts();
}

function savePost(post, posts) {
  var userId = currentUserId();
  if (!userId || !canView(post, userId)) return;
  post.savedBy = post.savedBy || [];
  if (post.savedBy.includes(userId)) {
    post.savedBy = post.savedBy.filter(function (id) { return id !== userId; });
  } else {
    post.savedBy.push(userId);
  }
  savePosts(posts);
  showPosts();
}

function handlePostAction(button, action) {
  var posts = getPosts();
  var post = posts.find(function (item) { return item.id === button.dataset.id; });
  if (!post) return;
  if (action === 'edit') editPost(post, posts);
  if (action === 'delete') deletePost(post, posts);
  if (action === 'like' || action === 'dislike') reactToPost(post, posts, action);
  if (action === 'save') savePost(post, posts);
}

function toggleComments(postId) {
  if (openComments.has(postId)) openComments.delete(postId);
  else openComments.add(postId);
  showPosts();
}

function toggleReply(button) {
  var commentId = button.dataset.comment;
  activeReplyId = activeReplyId === commentId ? null : commentId;
  openComments.add(button.dataset.id);
  showPosts();

  if (!activeReplyId) return;
  var forms = postList.querySelectorAll('.comment-form');
  var replyForm = Array.from(forms).find(function (form) {
    return form.dataset.parent === activeReplyId;
  });
  if (replyForm) replyForm.elements.content.focus();
}

function toggleReport(postId) {
  activeReportPostId = activeReportPostId === postId ? null : postId;
  showPosts();
  if (!activeReportPostId) return;
  var reasonInput = postList.querySelector('.report-form input[name="reason"]');
  if (reasonInput) reasonInput.focus();
}

// Bắt sự kiện ở danh sách để các nút vẫn hoạt động sau khi vẽ lại bài viết.
if (postList) {
  postList.addEventListener('submit', function (event) {
    if (event.target.classList.contains('report-form')) {
      event.preventDefault();
      submitReport(event.target);
    } else if (event.target.classList.contains('comment-form')) {
      event.preventDefault();
      submitComment(event.target);
    }
  });

  postList.addEventListener('change', changePostScope);

  postList.addEventListener('click', function (event) {
    var button = event.target.closest('[data-action]');
    if (!button) return;
    var action = button.dataset.action;
    if (action === 'toggle-comments') {
      toggleComments(button.dataset.id);
    } else if (action === 'reply-comment') {
      toggleReply(button);
    } else if (action === 'report') {
      toggleReport(button.dataset.id);
    } else if (action === 'cancel-report') {
      activeReportPostId = null;
      showPosts();
    } else {
      handlePostAction(button, action);
    }
  });
}

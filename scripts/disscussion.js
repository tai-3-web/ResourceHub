var postForm = document.querySelector('#discussion-form');
var postList = document.querySelector('#discussion-list') || document.querySelector('#posts') || document.querySelector('#guest-posts');
var guestPage = document.body.dataset.guest === 'true';
var openComments = new Set();
var activeReplyId = null;
var activeReportPostId = null;

if (postForm && !currentUserId()) {
  location.href = '../LogPage/auth.html';
} else if (postList) {
  showPosts();
}

function showPosts() {
  var viewer = guestPage ? null : currentUserId();
  var posts = getPosts().filter(function (post) {
    return canView(post, viewer);
  }).reverse();

  postList.innerHTML = '';
  if (posts.length === 0) {
    postList.innerHTML = '<p class="form-box">Chưa có bài viết nào.</p>';
    return;
  }
  posts.forEach(function (post) {
    postList.innerHTML += postHtml(post, viewer);
  });
}

function postHtml(post, viewer) {
  var mine = post.userId === viewer;
  var alreadyReported = viewer && getReports().some(function (report) {
    return report.postId === post.id && report.reporterId === viewer && report.status === 'open';
  });
  var likes = post.likedBy || [];
  var dislikes = post.dislikedBy || [];
  var comments = getComments().filter(function (item) { return item.postId === post.id; });
  var commentsVisible = openComments.has(post.id);
  var media = '';
  if (validUrl(post.mediaUrl) && post.mediaUrl) {
    var mediaLink = safeText(post.mediaUrl);
    media = /\.(png|jpe?g|gif|webp|avif)(\?.*)?$/i.test(post.mediaUrl)
      ? '<a class="post-image" href="' + mediaLink + '" target="_blank" rel="noopener noreferrer"><img src="' + mediaLink + '" alt="Ảnh đính kèm" loading="lazy"></a>'
      : '<a class="media-link" href="' + mediaLink + '" target="_blank" rel="noopener noreferrer">Xem ảnh/video đính kèm</a>';
  }
  var actions = '';

  if (!guestPage && viewer) {
    actions = '<div class="post-toolbar">' +
      '<button class="reaction" type="button" data-action="like" data-id="' + post.id + '" aria-pressed="' + likes.includes(viewer) + '">' +
      '👍 <strong>' + (post.likes || 0) + '</strong></button>' +
      '<button class="reaction" type="button" data-action="dislike" data-id="' + post.id + '" aria-pressed="' + dislikes.includes(viewer) + '">' +
      '👎 <strong>' + (post.dislikes || 0) + '</strong></button>';
  } else {
    actions = '<div class="post-toolbar"><span class="reaction">👍 <strong>' + (post.likes || 0) + '</strong></span>' +
      '<span class="reaction">👎 <strong>' + (post.dislikes || 0) + '</strong></span>';
  }

  var controls = '';
  if (mine && postForm) {
    controls = '<div class="post-controls">' +
      '<button class="button" data-action="edit" data-id="' + post.id + '">Sửa</button>' +
      '<button class="button" data-action="delete" data-id="' + post.id + '">Xóa</button>' +
      '<label>Hiển thị <select data-scope="' + post.id + '">' +
      ['public', 'friends', 'private'].map(function (scope) {
        return '<option value="' + scope + '"' + (scope === post.scope ? ' selected' : '') + '>' + scope + '</option>';
      }).join('') + '</select></label></div>';
  }

  var reportControl = '';
  if (!guestPage && viewer && !mine) {
    reportControl = alreadyReported
      ? '<span class="report-done">Đã báo cáo</span>'
      : '<button class="comment-toggle" type="button" data-action="report" data-id="' + post.id + '">Báo cáo</button>';
  }
  var reportForm = activeReportPostId === post.id && !alreadyReported
    ? '<form class="report-form" data-post="' + post.id + '">' +
      '<label for="report-reason-' + post.id + '">Lý do báo cáo</label>' +
      '<div class="report-form-row"><input id="report-reason-' + post.id + '" name="reason" maxlength="300" placeholder="Nhập lý do báo cáo..." required>' +
      '<button class="button" type="submit">Gửi báo cáo</button>' +
      '<button class="report-cancel" type="button" data-action="cancel-report">Hủy</button></div></form>'
    : '';

  return '<article class="post"><div class="avatar">' + safeText(userName(post.userId).charAt(0).toUpperCase()) + '</div>' +
    '<div class="text"><div class="name"><strong>' + safeText(userName(post.userId)) + '</strong>' +
    '<span>' + new Date(post.createdAt).toLocaleDateString('vi-VN') + '</span></div>' +
    '<p class="muted">#' + safeText(post.title) + ' · ' + safeText(post.topic || 'Khác') + ' · ' + post.scope + ' · ' + post.status + '</p>' +
    (mine && post.moderatorNote ? '<p class="muted">Ghi chú kiểm duyệt: ' + safeText(post.moderatorNote) + '</p>' : '') +
    '<p class="post-content">' + safeText(post.content) + '</p>' + media + controls + actions +
    '<button class="comment-toggle" type="button" data-action="toggle-comments" data-id="' + post.id +
    '" aria-expanded="' + commentsVisible + '" aria-controls="comments-' + post.id + '">' +
    '💬 ' + comments.length + ' bình luận' + (commentsVisible ? ' · Ẩn' : '') + '</button>' +
    reportControl + '</div>' + reportForm +
    '<div id="comments-' + post.id + '" class="comments-panel"' + (commentsVisible ? '' : ' hidden') + '>' +
    (commentsVisible ? (!guestPage && viewer ? commentForm(post.id, '') : '') + renderComments(post, '') : '') +
    '</div></div></article>';
}

function commentForm(postId, parentId) {
  return '<form class="comment-form" data-post="' + postId + '" data-parent="' + parentId + '">' +
    '<span class="comment-avatar" aria-hidden="true">' + safeText(userName(currentUserId()).charAt(0).toUpperCase()) + '</span>' +
    '<div class="comment-compose"><input name="content" placeholder="' + (parentId ? 'Viết câu trả lời...' : 'Viết bình luận...') + '" aria-label="' + (parentId ? 'Viết câu trả lời' : 'Viết bình luận') + '" required>' +
    '<details class="comment-attachment"><summary title="Thêm liên kết ảnh hoặc video" aria-label="Thêm liên kết ảnh hoặc video">📷</summary>' +
    '<input name="mediaUrl" type="url" placeholder="Dán liên kết ảnh/video" aria-label="Liên kết ảnh hoặc video"></details>' +
    '<button class="comment-send" type="submit">Gửi</button></div></form>';
}

function renderComments(post, parentId) {
  return getComments().filter(function (comment) {
    return comment.postId === post.id;
  }).filter(function (comment) {
    return (comment.parentId || '') === parentId;
  }).map(function (comment) {
    var link = '';
    if (validUrl(comment.mediaUrl) && comment.mediaUrl) {
      var mediaLink = safeText(comment.mediaUrl);
      link = /\.(png|jpe?g|gif|webp|avif)(\?.*)?$/i.test(comment.mediaUrl)
        ? '<a class="comment-image" href="' + mediaLink + '" target="_blank" rel="noopener noreferrer"><img src="' + mediaLink + '" alt="Ảnh trong bình luận" loading="lazy"></a>'
        : '<a class="media-link" href="' + mediaLink + '" target="_blank" rel="noopener noreferrer">Xem ảnh/video</a>';
    }
    var replyOpen = activeReplyId === comment.id;
    return '<div class="comment-thread"><div class="comment-row"><span class="comment-avatar" aria-hidden="true">' +
      safeText(userName(comment.userId).charAt(0).toUpperCase()) + '</span><div class="comment-body">' +
      '<div class="comment-bubble"><strong>' + safeText(userName(comment.userId)) + '</strong><p>' + safeText(comment.content) + '</p>' + link + '</div>' +
      '<div class="comment-meta"><time>' + new Date(comment.createdAt || post.createdAt).toLocaleDateString('vi-VN') + '</time>' +
      (!guestPage && currentUserId() ? '<button type="button" data-action="reply-comment" data-id="' + post.id + '" data-comment="' + comment.id + '" aria-expanded="' + replyOpen + '">Trả lời</button>' : '') +
      '</div></div></div>' +
      (replyOpen && !guestPage && currentUserId() ? commentForm(post.id, comment.id) : '') +
      '<div class="comment-replies">' + renderComments(post, comment.id) + '</div></div>';
  }).join('');
}

if (postForm) {
  postForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var title = document.querySelector('#title').value.trim();
    var content = document.querySelector('#content').value.trim();
    var scope = document.querySelector('#scope').value;
    var mediaUrl = document.querySelector('#mediaUrl').value.trim();

    if (!hasText(title) || !hasText(content) || !validScope(scope) || !validUrl(mediaUrl)) {
      alert('Vui lòng kiểm tra chủ đề, nội dung, phạm vi và liên kết.');
      return;
    }

    var posts = getPosts();
    posts.push({
      id: makeId('post'), userId: currentUserId(), title: title, content: content,
      topic: document.querySelector('#topic').value, mediaUrl: mediaUrl, scope: scope,
      status: 'pending', moderatorNote: '', createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(), likes: 0, dislikes: 0, likedBy: [], dislikedBy: []
    });
    savePosts(posts);
    postForm.reset();
    showPosts();
    alert('Đăng bài thành công! Bài viết đang chờ kiểm duyệt.');
  });
}

if (postList) {
  postList.addEventListener('submit', function (event) {
    if (event.target.classList.contains('report-form')) {
      event.preventDefault();
      var reportForm = event.target;
      var reason = reportForm.elements.reason.value.trim();
      var reporterId = currentUserId();
      var reportedPost = getPosts().find(function (item) { return item.id === reportForm.dataset.post; });
      if (!reporterId || !reportedPost || !canView(reportedPost, reporterId) ||
          reportedPost.userId === reporterId || !reason) return;
      var reports = getReports();
      if (reports.some(function (item) {
        return item.postId === reportedPost.id && item.reporterId === reporterId && item.status === 'open';
      })) {
        activeReportPostId = null;
        showPosts();
        return;
      }
      reports.push({ id: makeId('report'), postId: reportedPost.id, reporterId: reporterId,
        reason: reason, status: 'open', createdAt: new Date().toISOString() });
      saveReports(reports);
      activeReportPostId = null;
      showPosts();
      alert('Đã gửi báo cáo.');
      return;
    }
    if (!event.target.classList.contains('comment-form')) return;
    event.preventDefault();
    var form = event.target;
    var content = form.elements.content.value.trim();
    var mediaUrl = form.elements.mediaUrl.value.trim();
    if (!hasText(content) || !validUrl(mediaUrl)) {
      alert('Vui lòng nhập bình luận và kiểm tra liên kết.');
      return;
    }
    var posts = getPosts();
    var post = posts.find(function (item) { return item.id === form.dataset.post; });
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
  });

  postList.addEventListener('change', function (event) {
    var id = event.target.dataset.scope;
    if (!id || !validScope(event.target.value)) return;
    var posts = getPosts();
    var post = posts.find(function (item) { return item.id === id; });
    if (post && post.userId === currentUserId()) {
      post.scope = event.target.value;
      post.updatedAt = new Date().toISOString();
      savePosts(posts);
      showPosts();
    }
  });

  postList.addEventListener('click', function (event) {
    var button = event.target.closest('[data-action]');
    if (!button) return;
    if (button.dataset.action === 'toggle-comments') {
      var id = button.dataset.id;
      if (openComments.has(id)) openComments.delete(id);
      else openComments.add(id);
      showPosts();
      return;
    }
    if (button.dataset.action === 'reply-comment') {
      activeReplyId = activeReplyId === button.dataset.comment ? null : button.dataset.comment;
      openComments.add(button.dataset.id);
      showPosts();
      if (activeReplyId) {
        var replyForm = Array.from(postList.querySelectorAll('.comment-form')).find(function (form) {
          return form.dataset.parent === activeReplyId;
        });
        if (replyForm) replyForm.elements.content.focus();
      }
      return;
    }
    if (button.dataset.action === 'cancel-report') {
      activeReportPostId = null;
      showPosts();
      return;
    }
    if (button.dataset.action === 'report') {
      activeReportPostId = activeReportPostId === button.dataset.id ? null : button.dataset.id;
      showPosts();
      if (activeReportPostId) {
        var reasonInput = postList.querySelector('.report-form input[name="reason"]');
        if (reasonInput) reasonInput.focus();
      }
      return;
    }
    var posts = getPosts();
    var post = posts.find(function (item) { return item.id === button.dataset.id; });
    if (!post) return;
    var action = button.dataset.action;

    if (action === 'edit' && post.userId === currentUserId()) {
      var content = prompt('Sửa nội dung:', post.content);
      if (content === null || !hasText(content)) return;
      post.content = content.trim();
      post.updatedAt = new Date().toISOString();
      if (post.status === 'needs_edit' || post.status === 'rejected') {
        post.status = 'pending';
        post.moderatorNote = '';
      }
    }
    if (action === 'delete' && post.userId === currentUserId()) {
      if (!confirm('Xóa bài viết này?')) return;
      posts = posts.filter(function (item) { return item.id !== post.id; });
      saveComments(getComments().filter(function (item) { return item.postId !== post.id; }));
    }
    if ((action === 'like' || action === 'dislike') && currentUserId()) {
      post.likedBy = post.likedBy || [];
      post.dislikedBy = post.dislikedBy || [];
      var wasLiked = post.likedBy.includes(currentUserId());
      var wasDisliked = post.dislikedBy.includes(currentUserId());
      post.likedBy = post.likedBy.filter(function (id) { return id !== currentUserId(); });
      post.dislikedBy = post.dislikedBy.filter(function (id) { return id !== currentUserId(); });
      if (action === 'like' && !wasLiked) post.likedBy.push(currentUserId());
      if (action === 'dislike' && !wasDisliked) post.dislikedBy.push(currentUserId());
      post.likes = post.likedBy.length;
      post.dislikes = post.dislikedBy.length;
    }
    savePosts(posts);
    showPosts();
  });
}

var postForm = document.querySelector('#discussion-form');
var postList = document.querySelector('#discussion-list') || document.querySelector('#posts') || document.querySelector('#guest-posts');
var guestPage = document.body.dataset.guest === 'true';
var openComments = new Set();
var activeReplyId = null;
var activeReportPostId = null;

// Khách chỉ xem bài công khai; trang có biểu mẫu cần đăng nhập.
if (postForm && !currentUser()) {
  location.href = '../../LogPage/Html/auth.html';
} else if (postList) {
  showPosts();
}

function showPosts() {
  var user = currentUser();
  var viewer = guestPage || !user ? null : user.id;
  var posts = getPosts().filter(function (post) {
    return canView(post, viewer);
  }).reverse();

  if (!posts.length) {
    postList.innerHTML = '<p class="form-box">Chưa có bài viết nào.</p>';
    return;
  }
  postList.innerHTML = posts.map(function (post) {
    return postHtml(post, viewer);
  }).join('');
}

function mediaHtml(mediaUrl, imageClass, imageAlt, linkText) {
  if (!mediaUrl || !validUrl(mediaUrl)) return '';
  var mediaLink = safeText(mediaUrl);
  // Bỏ phần sau dấu ? rồi kiểm tra đuôi file ảnh.
  var path = mediaUrl.split('?')[0].toLowerCase();
  var imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif'];
  var isImage = imageExtensions.some(function (extension) {
    return path.endsWith(extension);
  });
  if (isImage) {
    return '<a class="' + imageClass + '" href="' + mediaLink + '" target="_blank" rel="noopener noreferrer"><img src="' + mediaLink + '" alt="' + imageAlt + '" loading="lazy"></a>';
  }
  return '<a class="media-link" href="' + mediaLink + '" target="_blank" rel="noopener noreferrer">' + linkText + '</a>';
}

// Mỗi phần của một bài viết được tạo bởi một hàm nhỏ.
function reactionHtml(post, viewer) {
  if (!guestPage && viewer) {
    return `<button class="reaction" type="button" data-action="like" data-id="${post.id}" aria-pressed="${(post.likedBy || []).includes(viewer)}">👍 <strong>${post.likes || 0}</strong></button>
      <button class="reaction" type="button" data-action="dislike" data-id="${post.id}" aria-pressed="${(post.dislikedBy || []).includes(viewer)}">👎 <strong>${post.dislikes || 0}</strong></button>`;
  }
  return `<span class="reaction">👍 <strong>${post.likes || 0}</strong></span>
    <span class="reaction">👎 <strong>${post.dislikes || 0}</strong></span>`;
}

function ownerControlsHtml(post, viewer) {
  if (post.userId !== viewer || !postForm) return '';
  var options = ['public', 'friends', 'private'].map(function (scope) {
    var selected = scope === post.scope ? ' selected' : '';
    return `<option value="${scope}"${selected}>${scope}</option>`;
  }).join('');
  return `<div class="post-controls">
    <button class="button" data-action="edit" data-id="${post.id}">Sửa</button>
    <button class="button" data-action="delete" data-id="${post.id}">Xóa</button>
    <label>Hiển thị <select data-scope="${post.id}">${options}</select></label>
  </div>`;
}

function reportActionHtml(post, viewer, mine, alreadyReported) {
  if (guestPage || !viewer || mine) return '';
  if (alreadyReported) return '<span class="report-done">Đã báo cáo</span>';
  return `<button class="comment-toggle" type="button" data-action="report" data-id="${post.id}">Báo cáo</button>`;
}

function reportFormHtml(post, alreadyReported) {
  if (activeReportPostId !== post.id || alreadyReported) return '';
  return `<form class="report-form" data-post="${post.id}">
    <label for="report-reason-${post.id}">Lý do báo cáo</label>
    <div class="report-form-row">
      <input id="report-reason-${post.id}" name="reason" maxlength="300" placeholder="Nhập lý do báo cáo..." required>
      <button class="button" type="submit">Gửi báo cáo</button>
      <button class="report-cancel" type="button" data-action="cancel-report">Hủy</button>
    </div>
  </form>`;
}

function postHtml(post, viewer) {
  var mine = post.userId === viewer;
  var alreadyReported = viewer && getReports().some(function (report) {
    return report.postId === post.id && report.reporterId === viewer && report.status === 'open';
  });
  var comments = getComments().filter(function (item) { return item.postId === post.id; });
  var commentsVisible = openComments.has(post.id);
  var media = mediaHtml(post.mediaUrl, 'post-image', 'Ảnh đính kèm', 'Xem ảnh/video đính kèm');
  var authorName = userName(post.userId);
  var commentsHtml = '';
  if (commentsVisible) {
    if (!guestPage && viewer) commentsHtml = commentForm(post.id, '');
    commentsHtml += renderComments(post, '', comments);
  }

  return `<article class="post">
    <div class="avatar">${safeText(authorName.charAt(0).toUpperCase())}</div>
    <div class="text">
      <div class="name"><strong>${safeText(authorName)}</strong><span>${new Date(post.createdAt).toLocaleDateString('vi-VN')}</span></div>
      <p class="muted">#${safeText(post.title)} · ${safeText(post.topic || 'Khác')} · ${post.scope} · ${post.status}</p>
      ${mine && post.moderatorNote ? `<p class="muted">Ghi chú kiểm duyệt: ${safeText(post.moderatorNote)}</p>` : ''}
      <p class="post-content">${safeText(post.content)}</p>
      ${media}${ownerControlsHtml(post, viewer)}
      <div class="post-toolbar">
        ${reactionHtml(post, viewer)}
        <button class="comment-toggle" type="button" data-action="toggle-comments" data-id="${post.id}" aria-expanded="${commentsVisible}" aria-controls="comments-${post.id}">💬 ${comments.length} bình luận${commentsVisible ? ' · Ẩn' : ''}</button>
        ${reportActionHtml(post, viewer, mine, alreadyReported)}
      </div>
      ${reportFormHtml(post, alreadyReported)}
      <div id="comments-${post.id}" class="comments-panel"${commentsVisible ? '' : ' hidden'}>
        ${commentsHtml}
      </div>
    </div>
  </article>`;
}

function commentForm(postId, parentId) {
  var placeholder = parentId ? 'Viết câu trả lời...' : 'Viết bình luận...';
  var label = parentId ? 'Viết câu trả lời' : 'Viết bình luận';
  return `<form class="comment-form" data-post="${postId}" data-parent="${parentId}">
    <span class="comment-avatar" aria-hidden="true">${safeText(userName(currentUserId()).charAt(0).toUpperCase())}</span>
    <div class="comment-compose">
      <input name="content" placeholder="${placeholder}" aria-label="${label}" required>
      <details class="comment-attachment">
        <summary title="Thêm liên kết ảnh hoặc video" aria-label="Thêm liên kết ảnh hoặc video">📷</summary>
        <input name="mediaUrl" type="url" placeholder="Dán liên kết ảnh/video" aria-label="Liên kết ảnh hoặc video">
      </details>
      <button class="comment-send" type="submit">Gửi</button>
    </div>
  </form>`;
}

function renderComments(post, parentId, comments) {
  // Mỗi lần chỉ vẽ bình luận có parentId khớp; sau đó vẽ tiếp câu trả lời của nó.
  var html = '';
  comments.forEach(function (comment) {
    if ((comment.parentId || '') !== parentId) return;
    var link = mediaHtml(comment.mediaUrl, 'comment-image', 'Ảnh trong bình luận', 'Xem ảnh/video');
    var replyOpen = activeReplyId === comment.id;
    var authorName = userName(comment.userId);
    var canReply = !guestPage && !!currentUserId();
    html += `<div class="comment-thread">
      <div class="comment-row">
        <span class="comment-avatar" aria-hidden="true">${safeText(authorName.charAt(0).toUpperCase())}</span>
        <div class="comment-body">
          <div class="comment-bubble"><strong>${safeText(authorName)}</strong><p>${safeText(comment.content)}</p>${link}</div>
          <div class="comment-meta">
            <time>${new Date(comment.createdAt || post.createdAt).toLocaleDateString('vi-VN')}</time>
            ${canReply ? `<button type="button" data-action="reply-comment" data-id="${post.id}" data-comment="${comment.id}" aria-expanded="${replyOpen}">Trả lời</button>` : ''}
          </div>
        </div>
      </div>
      ${replyOpen && canReply ? commentForm(post.id, comment.id) : ''}
      <div class="comment-replies">${renderComments(post, comment.id, comments)}</div>
    </div>`;
  });
  return html;
}

function submitPost(event) {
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
}

if (postForm) postForm.addEventListener('submit', submitPost);

// Xử lý dữ liệu do người dùng gửi.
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

function handlePostAction(button, action) {
  var posts = getPosts();
  var post = posts.find(function (item) { return item.id === button.dataset.id; });
  if (!post) return;

  if (action === 'edit') {
    if (post.userId !== currentUserId()) return;
    var content = prompt('Sửa nội dung:', post.content);
    if (content === null || !hasText(content)) return;
    post.content = content.trim();
    post.updatedAt = new Date().toISOString();
    if (post.status === 'needs_edit' || post.status === 'rejected') {
      post.status = 'pending';
      post.moderatorNote = '';
    }
  } else if (action === 'delete') {
    if (post.userId !== currentUserId() || !confirm('Xóa bài viết này?')) return;
    posts = posts.filter(function (item) { return item.id !== post.id; });
    saveComments(getComments().filter(function (item) { return item.postId !== post.id; }));
  } else if ((action === 'like' || action === 'dislike') && currentUserId()) {
    toggleReaction(post, action, currentUserId());
  } else return;

  savePosts(posts);
  showPosts();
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

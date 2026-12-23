var postForm = document.querySelector('#discussion-form');
var postList = document.querySelector('#discussion-list') || document.querySelector('#posts') || document.querySelector('#guest-posts');
var discussionSearch = document.querySelector('#discussion-search');
var discussionTypeFilter = document.querySelector('#discussion-type-filter');
var discussionScopeFilter = document.querySelector('#discussion-scope-filter');
var discussionSort = document.querySelector('#discussion-sort');
var discussionOnlySaved = document.querySelector('#discussion-only-saved');
var discussionOnlyShared = document.querySelector('#discussion-only-shared');
var guestPage = document.body.dataset.guest === 'true';
var openComments = new Set();
var activeReplyId = null;
var activeReportPostId = null;

// Chỉ bài đã duyệt và đúng phạm vi chia sẻ mới hiện với người xem.
function canView(post, viewerId) {
  if (post.userId === viewerId) return true;
  if (post.status !== 'approved') return false;
  if (post.scope === 'public') return true;
  if (post.scope === 'private' || !viewerId) return false;
  var author = findUser(post.userId);
  if (!author) return false;
  return (author.friends || []).includes(viewerId);
}

// Khách chỉ xem bài công khai; trang có biểu mẫu cần đăng nhập.
if (postForm && !currentUser()) {
  location.href = '../../LogPage/Html/auth.html';
} else if (postList) {
  showPosts();
}

if (discussionSearch) discussionSearch.addEventListener('input', showPosts);
if (discussionTypeFilter) discussionTypeFilter.addEventListener('change', showPosts);
if (discussionScopeFilter) discussionScopeFilter.addEventListener('change', showPosts);
if (discussionSort) discussionSort.addEventListener('change', showPosts);
if (discussionOnlySaved) discussionOnlySaved.addEventListener('change', showPosts);
if (discussionOnlyShared) discussionOnlyShared.addEventListener('change', showPosts);

// Bài cũ chưa có loại được nhận diện theo tiêu đề và nội dung.
function postKind(post) {
  if (post.kind === 'knowledge' || post.kind === 'question') return post.kind;
  var title = (post.title || '').trim().toLowerCase();
  return title.startsWith('hỏi') || title.includes('?') ? 'question' : 'knowledge';
}

function showPosts() {
  var user = currentUser();
  var viewer = guestPage || !user ? null : user.id;
  var visiblePosts = getPosts().filter(function (post) {
    return canView(post, viewer);
  });
  var posts = visiblePosts.slice();
  if (discussionTypeFilter && discussionTypeFilter.value !== 'all') {
    posts = posts.filter(function (post) {
      return postKind(post) === discussionTypeFilter.value;
    });
  }
  if (discussionScopeFilter && discussionScopeFilter.value !== 'all') {
    posts = posts.filter(function (post) {
      return post.scope === discussionScopeFilter.value;
    });
  }
  if (discussionSearch) {
    var keyword = discussionSearch.value.trim().toLocaleLowerCase('vi');
    if (keyword) posts = posts.filter(function (post) {
      var text = [post.title, post.content].join(' ').toLocaleLowerCase('vi');
      return text.includes(keyword);
    });
  }
  if (discussionOnlySaved && discussionOnlySaved.checked) {
    posts = posts.filter(function (post) {
      return viewer && (post.savedBy || []).includes(viewer);
    });
  }
  if (discussionOnlyShared && discussionOnlyShared.checked) {
    posts = posts.filter(function (post) { return viewer && post.userId === viewer; });
  }
  if (discussionSort && discussionSort.value === 'oldest') {
    posts.sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); });
  } else if (discussionSort && discussionSort.value === 'name') {
    posts.sort(function (a, b) { return (a.title || '').localeCompare(b.title || '', 'vi'); });
  } else {
    posts.sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  }

  if (!posts.length) {
    postList.innerHTML = '<p class="form-box">' +
      (visiblePosts.length ? 'Không tìm thấy bài thảo luận phù hợp.' : 'Chưa có bài viết nào.') + '</p>';
    return;
  }
  postList.innerHTML = posts.map(function (post) {
    return postHtml(post, viewer);
  }).join('');
}

function mediaHtml(mediaUrl, imageClass, imageAlt, linkText) {
  if (!mediaUrl || !validUrl(mediaUrl)) return '';
  var mediaLink = safeText(mediaUrl);
  var path = mediaUrl.split('?')[0].split('#')[0].toLowerCase();
  var imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif'];
  if (imageExtensions.some(function (extension) { return path.endsWith(extension); })) {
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

function saveButtonHtml(post, viewer) {
  if (guestPage || !viewer) return '';
  var saved = (post.savedBy || []).includes(viewer);
  return `<button class="reaction" type="button" data-action="save" data-id="${post.id}" aria-pressed="${saved}">${saved ? 'Đã lưu' : 'Lưu'}</button>`;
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
  var media = mediaHtml(post.mediaUrl, 'post-image', 'Ảnh đính kèm', 'Mở liên kết đính kèm');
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
      <p class="muted">#${safeText(post.title)} · ${postKind(post) === 'question' ? 'Câu hỏi' : 'Kiến thức'} · ${post.scope} · ${post.status}</p>
      ${mine && post.moderatorNote ? `<p class="muted">Ghi chú kiểm duyệt: ${safeText(post.moderatorNote)}</p>` : ''}
      <p class="post-content">${safeText(post.content)}</p>
      ${media}${ownerControlsHtml(post, viewer)}
      <div class="post-toolbar">
        ${reactionHtml(post, viewer)}
        ${saveButtonHtml(post, viewer)}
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

// Vẽ một bình luận; phần bên dưới nó là các câu trả lời.
function renderComment(post, comment, comments) {
  var link = mediaHtml(comment.mediaUrl, 'comment-image', 'Ảnh trong bình luận', 'Xem ảnh/video');
  var replyOpen = activeReplyId === comment.id;
  var authorName = userName(comment.userId);
  var canReply = !guestPage && !!currentUserId();
  return `<div class="comment-thread">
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
}

// Tìm các bình luận nằm ngay dưới parentId, rồi vẽ từng bình luận.
// parentId rỗng là bình luận gốc; parentId là id bình luận thì đó là câu trả lời.
// renderComment gọi lại hàm này để vẽ các cấp trả lời tiếp theo.
function renderComments(post, parentId, comments) {
  var html = '';
  comments.forEach(function (comment) {
    if ((comment.parentId || '') !== parentId) return;
    html += renderComment(post, comment, comments);
  });
  return html;
}

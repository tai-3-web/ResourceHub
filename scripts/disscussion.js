// Xóa bài cũ một lần. Bài đăng sau lần này vẫn được lưu bình thường.
if (localStorage.getItem('postsCleared20261125') !== '1') {
  savePosts([]);
  localStorage.setItem('postsCleared20261125', '1');
}

var postForm = document.querySelector('#discussion-form');
var postList = document.querySelector('#discussion-list') || document.querySelector('#posts') || document.querySelector('#guest-posts');
var guestPage = document.body.dataset.guest === 'true';
var openComments = new Set();
var activeReplyId = null;

if (postForm && !currentEmail()) {
  location.href = '../LogPage/auth.html';
} else if (postList) {
  showPosts();
}

function showPosts() {
  var viewer = guestPage ? null : currentEmail();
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
  var mine = post.authorId === viewer;
  var likes = post.likes || [];
  var dislikes = post.dislikes || [];
  var comments = post.comments || [];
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
      '👍 <strong>' + likes.length + '</strong></button>' +
      '<button class="reaction" type="button" data-action="dislike" data-id="' + post.id + '" aria-pressed="' + dislikes.includes(viewer) + '">' +
      '👎 <strong>' + dislikes.length + '</strong></button>';
  } else {
    actions = '<div class="post-toolbar"><span class="reaction">👍 <strong>' + likes.length + '</strong></span>' +
      '<span class="reaction">👎 <strong>' + dislikes.length + '</strong></span>';
  }

  var controls = '';
  if (mine && postForm) {
    controls = '<div class="post-controls">' +
      '<button class="button" data-action="edit" data-id="' + post.id + '">Sửa</button>' +
      '<button class="button" data-action="delete" data-id="' + post.id + '">Xóa</button>' +
      '<label>Hiển thị <select data-scope="' + post.id + '">' +
      ['Public', 'Friends', 'Only Me'].map(function (scope) {
        return '<option value="' + scope + '"' + (scope === post.scope ? ' selected' : '') + '>' + scope + '</option>';
      }).join('') + '</select></label></div>';
  }

  return '<article class="post"><div class="avatar">' + safeText(userName(post.authorId).charAt(0).toUpperCase()) + '</div>' +
    '<div class="text"><div class="name"><strong>' + safeText(userName(post.authorId)) + '</strong>' +
    '<span>' + new Date(post.createdAt).toLocaleDateString('vi-VN') + '</span></div>' +
    '<p class="muted">#' + safeText(post.title) + ' · ' + post.scope + ' · ' + post.status + '</p>' +
    '<p class="post-content">' + safeText(post.content) + '</p>' + media + controls + actions +
    '<button class="comment-toggle" type="button" data-action="toggle-comments" data-id="' + post.id +
    '" aria-expanded="' + commentsVisible + '" aria-controls="comments-' + post.id + '">' +
    '💬 ' + comments.length + ' bình luận' + (commentsVisible ? ' · Ẩn' : '') + '</button></div>' +
    '<div id="comments-' + post.id + '" class="comments-panel"' + (commentsVisible ? '' : ' hidden') + '>' +
    (commentsVisible ? (!guestPage && viewer ? commentForm(post.id, '') : '') + renderComments(post, '') : '') +
    '</div></div></article>';
}

function commentForm(postId, parentId) {
  return '<form class="comment-form" data-post="' + postId + '" data-parent="' + parentId + '">' +
    '<span class="comment-avatar" aria-hidden="true">' + safeText(userName(currentEmail()).charAt(0).toUpperCase()) + '</span>' +
    '<div class="comment-compose"><input name="content" placeholder="' + (parentId ? 'Viết câu trả lời...' : 'Viết bình luận...') + '" aria-label="' + (parentId ? 'Viết câu trả lời' : 'Viết bình luận') + '" required>' +
    '<details class="comment-attachment"><summary title="Thêm liên kết ảnh hoặc video" aria-label="Thêm liên kết ảnh hoặc video">📷</summary>' +
    '<input name="mediaUrl" type="url" placeholder="Dán liên kết ảnh/video" aria-label="Liên kết ảnh hoặc video"></details>' +
    '<button class="comment-send" type="submit">Gửi</button></div></form>';
}

function renderComments(post, parentId) {
  return (post.comments || []).filter(function (comment) {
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
      safeText(userName(comment.authorId).charAt(0).toUpperCase()) + '</span><div class="comment-body">' +
      '<div class="comment-bubble"><strong>' + safeText(userName(comment.authorId)) + '</strong><p>' + safeText(comment.content) + '</p>' + link + '</div>' +
      '<div class="comment-meta"><time>' + new Date(comment.createdAt || post.createdAt).toLocaleDateString('vi-VN') + '</time>' +
      (!guestPage && currentEmail() ? '<button type="button" data-action="reply-comment" data-id="' + post.id + '" data-comment="' + comment.id + '" aria-expanded="' + replyOpen + '">Trả lời</button>' : '') +
      '</div></div></div>' +
      (replyOpen && !guestPage && currentEmail() ? commentForm(post.id, comment.id) : '') +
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
      id: makeId(), authorId: currentEmail(), title: title, content: content,
      mediaUrl: mediaUrl, scope: scope, status: 'pending',
      createdAt: new Date().toISOString(), likes: [], dislikes: [], comments: []
    });
    savePosts(posts);
    postForm.reset();
    showPosts();
  });
}

if (postList) {
  postList.addEventListener('submit', function (event) {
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
    post.comments = post.comments || [];
    post.comments.push({
      id: makeId(), authorId: currentEmail(), content: content,
      mediaUrl: mediaUrl, parentId: form.dataset.parent,
      createdAt: new Date().toISOString()
    });
    openComments.add(post.id);
    activeReplyId = null;
    savePosts(posts);
    showPosts();
  });

  postList.addEventListener('change', function (event) {
    var id = event.target.dataset.scope;
    if (!id || !validScope(event.target.value)) return;
    var posts = getPosts();
    var post = posts.find(function (item) { return item.id === id; });
    if (post && post.authorId === currentEmail()) {
      post.scope = event.target.value;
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
    var posts = getPosts();
    var post = posts.find(function (item) { return item.id === button.dataset.id; });
    if (!post) return;
    var action = button.dataset.action;

    if (action === 'edit' && post.authorId === currentEmail()) {
      var content = prompt('Sửa nội dung:', post.content);
      if (content === null || !hasText(content)) return;
      post.content = content.trim();
    }
    if (action === 'delete' && post.authorId === currentEmail()) {
      if (!confirm('Xóa bài viết này?')) return;
      posts = posts.filter(function (item) { return item.id !== post.id; });
    }
    if ((action === 'like' || action === 'dislike') && currentEmail()) {
      post.likes = post.likes || [];
      post.dislikes = post.dislikes || [];
      var wasLiked = post.likes.includes(currentEmail());
      var wasDisliked = post.dislikes.includes(currentEmail());
      post.likes = post.likes.filter(function (id) { return id !== currentEmail(); });
      post.dislikes = post.dislikes.filter(function (id) { return id !== currentEmail(); });
      if (action === 'like' && !wasLiked) post.likes.push(currentEmail());
      if (action === 'dislike' && !wasDisliked) post.dislikes.push(currentEmail());
    }
    savePosts(posts);
    showPosts();
  });
}

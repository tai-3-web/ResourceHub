// Dữ liệu mẫu để thử dự án. Xóa thẻ script nạp file này nếu không cần dữ liệu mẫu.
// Tài khoản thường để đăng nhập thử:
// an@example.com / 123456
// binh@example.com / 123456
// chi@example.com / 123456
// dung@example.com / 123456
function seedSampleUsers() {
  if (localStorage.getItem('sampleUsersSeeded') === '1') return;

  var users = getUsers();
  var samples = [
    { email: 'an@example.com', name: 'An' },
    { email: 'binh@example.com', name: 'Bình' }
  ];

  samples.forEach(function (sample) {
    var exists = users.some(function (user) {
      return user.email && user.email.toLowerCase() === sample.email;
    });
    if (exists) return;

    users.push({
      id: dataId('user'),
      email: sample.email,
      password: encodePassword('123456'),
      passwordEncoded: true,
      name: sample.name,
      role: 'user',
      bio: '',
      friends: [],
      createdAt: new Date().toISOString()
    });
  });

  saveUsers(users);
  localStorage.setItem('sampleUsersSeeded', '1');
}
seedSampleUsers();

// Thêm bài mẫu một lần để thử trang chủ và kiểm duyệt.
function seedSamplePosts() {
  // Cờ này ngăn bài mẫu xuất hiện lại sau khi người dùng xóa chúng.
  if (localStorage.getItem('samplePostsSeeded') === '1') return;
  var admin = getUsers().find(function (user) {
    return user.email && user.email.toLowerCase() === 'admin@gmail.com';
  });
  var posts = getPosts();
  var samples = [
    {
      id: 'sample_post_1', title: 'Mẹo ôn tập Lập trình mạng',
      content: 'Mình chia bài học thành từng chủ đề nhỏ và tự làm câu hỏi sau mỗi buổi. Bạn có cách ôn tập nào hiệu quả hơn không?',
      status: 'approved', scope: 'public'
    },
    {
      id: 'sample_post_2', title: 'Hỏi về JavaScript bất đồng bộ',
      content: 'Mình đang tìm hiểu Promise và async/await. Có ví dụ đơn giản nào để phân biệt hai cách dùng này không?',
      status: 'approved', scope: 'public'
    },
    {
      id: 'sample_post_3', title: 'Bài mẫu chờ kiểm duyệt',
      content: 'Bài viết này dùng để thử chức năng duyệt hoặc từ chối bài thảo luận.',
      status: 'pending', scope: 'public'
    }
  ];

  samples.forEach(function (sample, index) {
    if (posts.some(function (post) { return post.id === sample.id; })) return;
    var createdAt = new Date(Date.now() - (samples.length - index) * 3600000).toISOString();
    posts.push({
      id: sample.id, userId: admin.id, title: sample.title,
      content: sample.content, status: sample.status, scope: sample.scope,
      mediaUrl: '', moderatorNote: '', createdAt: createdAt, updatedAt: createdAt,
      likes: 0, dislikes: 0, likedBy: [], dislikedBy: []
    });
  });
  savePosts(posts);
  localStorage.setItem('samplePostsSeeded', '1');
}
seedSamplePosts();

// Thêm tài liệu mẫu một lần; giữ nguyên tài liệu người dùng đã chia sẻ.
function seedSampleDocuments() {
  // Tài liệu mẫu được thêm riêng để vẫn hoạt động nếu bài mẫu đã được tạo trước.
  if (localStorage.getItem('sampleDocumentsSeeded') === '1') return;
  var admin = getUsers().find(function (user) {
    return user.email && user.email.toLowerCase() === 'admin@gmail.com';
  });
  var documents = getDocuments();
  var samples = [
    {
      id: 'sample_document_1', tenTaiLieu: 'Học HTML cơ bản',
      moTaTaiLieu: 'Hướng dẫn tạo nội dung trang web bằng HTML trên MDN.',
      linkTaiLieu: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content',
      loaiTaiLieu: 'document'
    },
    {
      id: 'sample_document_2', tenTaiLieu: 'Hướng dẫn JavaScript',
      moTaTaiLieu: 'Tổng quan cú pháp và các khái niệm JavaScript trên MDN.',
      linkTaiLieu: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
      loaiTaiLieu: 'document'
    },
    {
      id: 'sample_document_3', tenTaiLieu: 'Video học JavaScript cho người mới',
      moTaTaiLieu: 'Video bài giảng JavaScript cơ bản của freeCodeCamp.',
      linkTaiLieu: 'https://www.youtube.com/watch?v=PkZNo7MFNFg',
      loaiTaiLieu: 'video'
    }
  ];

  samples.forEach(function (sample, index) {
    if (documents.some(function (item) { return item.id === sample.id; })) return;
    documents.push({
      id: sample.id, tenTaiLieu: sample.tenTaiLieu,
      moTaTaiLieu: sample.moTaTaiLieu, linkTaiLieu: sample.linkTaiLieu,
      loaiTaiLieu: sample.loaiTaiLieu, phamViChiaSe: 'public',
      nguoiChiaSe: admin.id, tenNguoiChiaSe: admin.name || admin.email,
      savedBy: [], ngayTao: new Date(Date.now() - (samples.length - index) * 3600000).toISOString()
    });
  });
  saveDocuments(documents);
  localStorage.setItem('sampleDocumentsSeeded', '1');
}
seedSampleDocuments();

// Các tình huống bổ sung để thử kết bạn, phân quyền, bình luận và báo cáo.
// Dùng cờ riêng để trình duyệt đã có dữ liệu mẫu cũ vẫn nhận được dữ liệu mới.
function seedSampleScenarios() {
  if (localStorage.getItem('sampleScenariosSeededV3') === '1') return;

  var users = getUsers();

  function sampleUser(id, email, name) {
    var user = users.find(function (item) { return item.email === email; });
    if (user) return user;
    user = {
      id: id, email: email, name: name, password: encodePassword('123456'),
      passwordEncoded: true, role: 'user', bio: '', friends: [],
      createdAt: new Date().toISOString()
    };
    users.push(user);
    return user;
  }

  var an = sampleUser('sample_user_an', 'an@example.com', 'An');
  var binh = sampleUser('sample_user_binh', 'binh@example.com', 'Bình');
  var chi = sampleUser('sample_user_chi', 'chi@example.com', 'Chi');
  var dung = sampleUser('sample_user_dung', 'dung@example.com', 'Dũng');
  // Chi và Dũng là bạn để thử bài/tài liệu chỉ chia sẻ cho bạn bè.
  if (chi.id === 'sample_user_chi' && dung.id === 'sample_user_dung') {
    chi.friends = chi.friends || [];
    dung.friends = dung.friends || [];
    if (!chi.friends.includes(dung.id)) chi.friends.push(dung.id);
    if (!dung.friends.includes(chi.id)) dung.friends.push(chi.id);
  }
  saveUsers(users);

  var requests = getFriendRequests();
  // An có một lời mời từ Chi để thử chấp nhận hoặc từ chối.
  var chiRequestedAn = requests.some(function (item) {
    return item.senderId === chi.id && item.receiverId === an.id;
  });
  if (!chiRequestedAn && !(chi.friends || []).includes(an.id)) {
    requests.push({
      id: 'sample_friend_request_chi_an', senderId: chi.id, receiverId: an.id,
      createdAt: new Date().toISOString()
    });
    saveFriendRequests(requests);
  }

  function addIfMissing(items, sample) {
    if (!items.some(function (item) { return item.id === sample.id; })) items.push(sample);
  }

  // Ảnh mẫu lấy ngay từ dự án nên vẫn hiển thị khi không có Internet.
  var sampleImage = new URL('LogPage/Images/logo.png', document.currentScript.src).href;
  var now = new Date().toISOString();
  var postSamples = [
    { id: 'sample_post_friends', userId: chi.id, title: 'Nhóm bạn cùng ôn tập',
      content: 'Bài này chỉ bạn bè của Chi nhìn thấy. Đăng nhập Dũng để kiểm tra.',
      status: 'approved', scope: 'friends', mediaUrl: '', likedBy: [dung.id] },
    { id: 'sample_post_private', userId: chi.id, title: 'Ghi chú cá nhân',
      content: 'Bài riêng tư này chỉ Chi xem được.',
      status: 'approved', scope: 'private', mediaUrl: '' },
    { id: 'sample_post_needs_edit', userId: an.id, title: 'Bài cần chỉnh sửa',
      content: 'Đăng nhập An để sửa bài rồi gửi kiểm duyệt lại.',
      status: 'needs_edit', scope: 'public', mediaUrl: '', moderatorNote: 'Bổ sung ví dụ cụ thể.' },
    { id: 'sample_post_rejected', userId: binh.id, title: 'Bài đã bị từ chối',
      content: 'Đăng nhập Bình để xem ghi chú và sửa bài.',
      status: 'rejected', scope: 'public', mediaUrl: '', moderatorNote: 'Cần viết rõ nội dung hơn.' },
    { id: 'sample_post_pending_v2', userId: dung.id, title: 'Bài đang chờ duyệt',
      content: 'Đăng nhập quản trị để thử duyệt, từ chối hoặc yêu cầu sửa bài này.',
      status: 'pending', scope: 'public', mediaUrl: '' },
    { id: 'sample_post_image', userId: dung.id, title: 'Bài có ảnh đính kèm',
      content: 'Dùng bài này để thử cách hiển thị ảnh và bình luận.',
      status: 'approved', scope: 'public', mediaUrl: sampleImage, likedBy: [an.id, chi.id] },
    { id: 'sample_post_video', userId: binh.id, title: 'Bài có liên kết video',
      content: 'Dùng bài này để thử nút mở liên kết video.',
      status: 'approved', scope: 'public', mediaUrl: 'https://www.youtube.com/watch?v=PkZNo7MFNFg',
      dislikedBy: [chi.id] }
  ];
  var posts = getPosts();
  postSamples.forEach(function (sample) {
    sample.createdAt = now;
    sample.updatedAt = now;
    sample.moderatorNote = sample.moderatorNote || '';
    sample.likedBy = sample.likedBy || [];
    sample.dislikedBy = sample.dislikedBy || [];
    sample.likes = sample.likedBy.length;
    sample.dislikes = sample.dislikedBy.length;
    addIfMissing(posts, sample);
  });
  savePosts(posts);

  var comments = getComments();
  [
    { id: 'sample_comment_1', postId: 'sample_post_image', parentId: null,
      userId: an.id, content: 'Ảnh này hiển thị rõ rồi!', mediaUrl: '' },
    { id: 'sample_comment_2', postId: 'sample_post_image', parentId: 'sample_comment_1',
      userId: dung.id, content: 'Cảm ơn An nhé.', mediaUrl: '' },
    { id: 'sample_comment_3', postId: 'sample_post_image', parentId: null,
      userId: chi.id, content: 'Mình gửi thêm một ảnh trong bình luận.', mediaUrl: sampleImage }
  ].forEach(function (sample) {
    sample.createdAt = now;
    addIfMissing(comments, sample);
  });
  saveComments(comments);

  var reports = getReports();
  addIfMissing(reports, {
    id: 'sample_report_open', postId: 'sample_post_video', reporterId: an.id,
    reason: 'Báo cáo mẫu để thử chức năng xử lý.', status: 'open', createdAt: now
  });
  addIfMissing(reports, {
    id: 'sample_report_closed', postId: 'sample_post_image', reporterId: binh.id,
    reason: 'Báo cáo mẫu đã được xử lý.', status: 'closed', result: 'Đã bỏ qua',
    postTitle: 'Bài có ảnh đính kèm', createdAt: now
  });
  saveReports(reports);

  var documents = getDocuments();
  var documentSamples = [
    { id: 'sample_document_friends', tenTaiLieu: 'Tài liệu nhóm bạn',
      moTaTaiLieu: 'Chỉ Chi và bạn bè của Chi xem được.', linkTaiLieu: sampleImage,
      loaiTaiLieu: 'document', phamViChiaSe: 'friends', nguoiChiaSe: chi.id, savedBy: [dung.id] },
    { id: 'sample_document_private', tenTaiLieu: 'Tài liệu cá nhân',
      moTaTaiLieu: 'Chỉ Chi xem được.', linkTaiLieu: sampleImage,
      loaiTaiLieu: 'document', phamViChiaSe: 'private', nguoiChiaSe: chi.id, savedBy: [] },
    { id: 'sample_document_image', tenTaiLieu: 'Ảnh minh họa bài học',
      moTaTaiLieu: 'Dùng để thử bộ lọc hình ảnh và chức năng lưu.', linkTaiLieu: sampleImage,
      loaiTaiLieu: 'image', phamViChiaSe: 'public', nguoiChiaSe: dung.id, savedBy: [an.id, chi.id] },
    { id: 'sample_document_video_v2', tenTaiLieu: 'Video JavaScript mẫu',
      moTaTaiLieu: 'Dùng để thử bộ lọc video.', linkTaiLieu: 'https://www.youtube.com/watch?v=PkZNo7MFNFg',
      loaiTaiLieu: 'video', phamViChiaSe: 'public', nguoiChiaSe: binh.id, savedBy: [] },
    { id: 'sample_document_link', tenTaiLieu: 'Liên kết học Web',
      moTaTaiLieu: 'Dùng để thử bộ lọc liên kết.', linkTaiLieu: 'https://developer.mozilla.org/en-US/docs/Web',
      loaiTaiLieu: 'link', phamViChiaSe: 'public', nguoiChiaSe: an.id, savedBy: [binh.id] }
  ];
  documentSamples.forEach(function (sample) {
    sample.tenNguoiChiaSe = users.find(function (user) { return user.id === sample.nguoiChiaSe; }).name;
    sample.ngayTao = now;
    addIfMissing(documents, sample);
  });
  saveDocuments(documents);

  localStorage.setItem('sampleScenariosSeededV3', '1');
}
seedSampleScenarios();

// Bổ sung tài liệu để cả bốn tài khoản mẫu đều thử được bộ lọc phạm vi.
function seedDocumentScopeExamples() {
  if (localStorage.getItem('sampleDocumentScopesSeededV1') === '1') return;

  var users = getUsers();
  function sampleUser(email) {
    return users.find(function (user) { return user.email === email; });
  }
  var an = sampleUser('an@example.com');
  var binh = sampleUser('binh@example.com');
  var chi = sampleUser('chi@example.com');
  var dung = sampleUser('dung@example.com');
  if (!an || !binh || !chi || !dung) return;

  // Hai cặp bạn bè giúp thử tài liệu phạm vi "Bạn bè" từ cả hai phía.
  an.friends = an.friends || [];
  binh.friends = binh.friends || [];
  if (!an.friends.includes(binh.id)) an.friends.push(binh.id);
  if (!binh.friends.includes(an.id)) binh.friends.push(an.id);
  saveUsers(users);

  var image = new URL('LogPage/Images/logo.png', document.currentScript.src).href;
  var documents = getDocuments();
  var samples = [
    { id: 'sample_document_friends_an', owner: an, title: 'Tài liệu An chia sẻ cho bạn bè', scope: 'friends' },
    { id: 'sample_document_friends_binh', owner: binh, title: 'Tài liệu Bình chia sẻ cho bạn bè', scope: 'friends' },
    { id: 'sample_document_friends_dung', owner: dung, title: 'Tài liệu Dũng chia sẻ cho bạn bè', scope: 'friends' },
    { id: 'sample_document_private_an', owner: an, title: 'Tài liệu riêng của An', scope: 'private' },
    { id: 'sample_document_private_binh', owner: binh, title: 'Tài liệu riêng của Bình', scope: 'private' },
    { id: 'sample_document_private_dung', owner: dung, title: 'Tài liệu riêng của Dũng', scope: 'private' }
  ];

  samples.forEach(function (sample) {
    if (documents.some(function (item) { return item.id === sample.id; })) return;
    documents.push({
      id: sample.id, tenTaiLieu: sample.title,
      moTaTaiLieu: sample.scope === 'private' ? 'Chỉ chủ tài liệu xem được.' : 'Chỉ bạn bè xem được.',
      linkTaiLieu: image, loaiTaiLieu: 'document', phamViChiaSe: sample.scope,
      nguoiChiaSe: sample.owner.id, tenNguoiChiaSe: sample.owner.name,
      savedBy: [], ngayTao: new Date().toISOString()
    });
  });
  saveDocuments(documents);
  localStorage.setItem('sampleDocumentScopesSeededV1', '1');
}
seedDocumentScopeExamples();

// Bổ sung loại bài và bài đã lưu cho bộ lọc Thảo luận, kể cả dữ liệu mẫu đã tạo từ trước.
function seedDiscussionFilterExamples() {
  if (localStorage.getItem('sampleDiscussionFiltersSeededV1') === '1') return;

  var users = getUsers();
  var an = users.find(function (user) { return user.email === 'an@example.com'; });
  var chi = users.find(function (user) { return user.email === 'chi@example.com'; });
  var dung = users.find(function (user) { return user.email === 'dung@example.com'; });
  if (!an || !chi || !dung) return;

  var posts = getPosts();
  var examples = [
    { id: 'sample_post_1', kind: 'knowledge', savedBy: [an.id] },
    { id: 'sample_post_2', kind: 'question', savedBy: [an.id] },
    { id: 'sample_post_3', kind: 'knowledge', savedBy: [] },
    { id: 'sample_post_friends', kind: 'knowledge', savedBy: [dung.id] },
    { id: 'sample_post_private', kind: 'knowledge', savedBy: [chi.id] },
    { id: 'sample_post_needs_edit', kind: 'knowledge', savedBy: [] },
    { id: 'sample_post_rejected', kind: 'knowledge', savedBy: [] },
    { id: 'sample_post_pending_v2', kind: 'question', savedBy: [] },
    { id: 'sample_post_image', kind: 'knowledge', savedBy: [an.id, chi.id] },
    { id: 'sample_post_video', kind: 'knowledge', savedBy: [] }
  ];

  examples.forEach(function (example) {
    var post = posts.find(function (item) { return item.id === example.id; });
    if (!post) return; // Không tạo lại bài mẫu mà người dùng đã xóa.
    if (!post.kind) post.kind = example.kind;
    if (!Array.isArray(post.savedBy)) post.savedBy = example.savedBy;
  });

  // Câu hỏi ở ba phạm vi để thử kết hợp các bộ lọc.
  var publicTime = new Date(Date.now() - 10800000).toISOString();
  var friendsTime = new Date(Date.now() - 7200000).toISOString();
  var privateTime = new Date(Date.now() - 3600000).toISOString();
  if (!posts.some(function (post) { return post.id === 'sample_post_question_public'; })) {
    posts.push({
      id: 'sample_post_question_public', userId: an.id,
      title: 'Hỏi cách dùng Promise', content: 'Khi nào nên dùng Promise trong JavaScript?',
      kind: 'question', scope: 'public', status: 'approved',
      mediaUrl: '', moderatorNote: '', likes: 0, dislikes: 0,
      likedBy: [], dislikedBy: [], savedBy: [dung.id],
      createdAt: publicTime, updatedAt: publicTime
    });
  }
  if (!posts.some(function (post) { return post.id === 'sample_post_question_friends'; })) {
    posts.push({
      id: 'sample_post_question_friends', userId: chi.id,
      title: 'Hỏi bạn bè về bài tập Web', content: 'Có ai giúp mình xem lại bài tập Web không?',
      kind: 'question', scope: 'friends', status: 'approved',
      mediaUrl: '', moderatorNote: '', likes: 0, dislikes: 0,
      likedBy: [], dislikedBy: [], savedBy: [dung.id],
      createdAt: friendsTime, updatedAt: friendsTime
    });
  }
  if (!posts.some(function (post) { return post.id === 'sample_post_question_private'; })) {
    posts.push({
      id: 'sample_post_question_private', userId: an.id,
      title: 'Câu hỏi ôn tập riêng', content: 'Mình cần ôn lại phần nào trước kỳ thi?',
      kind: 'question', scope: 'private', status: 'approved',
      mediaUrl: '', moderatorNote: '', likes: 0, dislikes: 0,
      likedBy: [], dislikedBy: [], savedBy: [an.id],
      createdAt: privateTime, updatedAt: privateTime
    });
  }

  savePosts(posts);
  localStorage.setItem('sampleDiscussionFiltersSeededV1', '1');
}
seedDiscussionFilterExamples();

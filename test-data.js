// Dữ liệu mẫu để thử dự án. Xóa thẻ script nạp file này nếu không cần dữ liệu mẫu.
// Tài khoản thường để đăng nhập thử:
// an@example.com / 123456
// binh@example.com / 123456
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
      id: 'sample_post_1', title: 'Mẹo ôn tập Lập trình mạng', topic: 'Lập trình',
      content: 'Mình chia bài học thành từng chủ đề nhỏ và tự làm câu hỏi sau mỗi buổi. Bạn có cách ôn tập nào hiệu quả hơn không?',
      status: 'approved', scope: 'public'
    },
    {
      id: 'sample_post_2', title: 'Hỏi về JavaScript bất đồng bộ', topic: 'Web',
      content: 'Mình đang tìm hiểu Promise và async/await. Có ví dụ đơn giản nào để phân biệt hai cách dùng này không?',
      status: 'approved', scope: 'public'
    },
    {
      id: 'sample_post_3', title: 'Bài mẫu chờ kiểm duyệt', topic: 'Khác',
      content: 'Bài viết này dùng để thử chức năng duyệt hoặc từ chối bài thảo luận.',
      status: 'pending', scope: 'public'
    }
  ];

  samples.forEach(function (sample, index) {
    if (posts.some(function (post) { return post.id === sample.id; })) return;
    var createdAt = new Date(Date.now() - (samples.length - index) * 3600000).toISOString();
    posts.push({
      id: sample.id, userId: admin.id, title: sample.title, topic: sample.topic,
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

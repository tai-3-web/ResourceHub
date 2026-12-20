// Lấy các bài viết đang có trạng thái chờ kiểm duyệt.
let danhSachBaiChoDuyet = getPosts().filter(
  (baiViet) => baiViet.status === "pending",
);

// Lấy các phần tử HTML dùng để hiển thị và lọc danh sách.
const thanBangBaiViet = document.getElementById("data-tbody");
const locThoiGian = document.getElementById("timeFilter");
const phanTuSoLuong = document.getElementById("count-kiemDuyet");
const phanTuChiTiet = document.getElementById("hienThiChiTiet");

// Trả về bản sao danh sách đã sắp xếp theo thời gian đăng.
function layDanhSachBaiDaSapXep() {

  const danhSachBai = [...danhSachBaiChoDuyet];

  if (locThoiGian.value === "oldTime") {
    danhSachBai.sort(
      (baiA, baiB) => new Date(baiA.createdAt) - new Date(baiB.createdAt),
    );
  } else {
    danhSachBai.sort(
      (baiA, baiB) => new Date(baiB.createdAt) - new Date(baiA.createdAt),
    );
  }

  return danhSachBai;
}

// Hiển thị danh sách bài viết đang chờ kiểm duyệt.
function hienThiDanhSachBaiChoDuyet() {
  const danhSachBai = layDanhSachBaiDaSapXep();
  phanTuSoLuong.textContent = danhSachBai.length;

  if (danhSachBai.length === 0) {
    // Hiện thông báo nếu hàng chờ đang trống.
    thanBangBaiViet.innerHTML = `
      <tr>
        <td colspan="4" class="trang-thai-trong">Không có bài viết nào đang chờ kiểm duyệt.</td>
      </tr>
    `;
    phanTuChiTiet.innerHTML = "<p>Không có bài viết được chọn.</p>";
    return;
  }

  // Tạo một dòng cho mỗi bài viết cùng các nút thao tác.
  let html = "";
  danhSachBai.forEach((baiViet) => {
    html += `
      <tr>
        <td>${baiViet.title}</td>
        <td>${userName(baiViet.userId)}</td>
        <td>${new Date(baiViet.createdAt).toLocaleString()}</td>
        <td class="nhom-nut-thao-tac">
          <button class="nut-xem" type="button" onclick="hienThiChiTietBaiViet('${baiViet.id}')">Xem</button>
          <button class="nut-duyet" type="button" onclick="xuLyBaiChoDuyet('${baiViet.id}', 'duyet')">Duyệt</button>
          <button class="nut-tu-choi" type="button" onclick="xuLyBaiChoDuyet('${baiViet.id}', 'tu-choi')">Từ chối</button>
          <button class="nut-yeu-cau-sua" type="button" onclick="yeuCauChinhSuaBaiViet('${baiViet.id}')">Yêu cầu sửa</button>
        </td>
      </tr>
    `;
  });
  thanBangBaiViet.innerHTML = html;
}

// Tìm bài viết theo mã và hiển thị nội dung chi tiết.
function hienThiChiTietBaiViet(maBaiViet) {
  const baiViet = getPosts().find(
    (baiTrongDanhSach) => baiTrongDanhSach.id === maBaiViet,
  );
  if (!baiViet) return;

  // Hiển thị thông tin bài viết và ghi chú kiểm duyệt nếu có.
  let ghiChu = "";
  if (baiViet.moderatorNote) {
    ghiChu = `<p><strong>Ghi chú kiểm duyệt:</strong> ${baiViet.moderatorNote}</p>`;
  }

  phanTuChiTiet.innerHTML = `
    <h3>${baiViet.title}</h3>
    <p><strong>Tác giả:</strong> ${userName(baiViet.userId)}</p>
    <p><strong>Đăng lúc:</strong> ${new Date(baiViet.createdAt).toLocaleString()}</p>
    <p class="noi-dung-bai-viet">${baiViet.content}</p>
    ${ghiChu}
  `;
}

// Lưu yêu cầu chỉnh sửa và chuyển bài viết sang trạng thái cần sửa.
function yeuCauChinhSuaBaiViet(maBaiViet) {
  const danhSachBaiViet = getPosts();
  const baiViet = danhSachBaiViet.find(
    (baiTrongDanhSach) => baiTrongDanhSach.id === maBaiViet,
  );
  if (!baiViet) return;

  // Yêu cầu người kiểm duyệt nhập nội dung cần tác giả chỉnh sửa.
  const noiDungYeuCau = prompt("Bạn muốn tác giả chỉnh sửa nội dung nào?");
  if (noiDungYeuCau === null || noiDungYeuCau.trim() === "") {
    return;
  }

  baiViet.moderatorNote = noiDungYeuCau.trim();
  baiViet.status = "needs_edit";
  savePosts(danhSachBaiViet);

  // Cập nhật hàng chờ vì bài viết này không còn ở trạng thái pending.
  danhSachBaiChoDuyet = danhSachBaiViet.filter(
    (baiTrongDanhSach) => baiTrongDanhSach.status === "pending",
  );
  hienThiDanhSachBaiChoDuyet();
  alert("Đã ghi nhận yêu cầu chỉnh sửa: " + baiViet.moderatorNote);
  hienThiChiTietBaiViet(maBaiViet);
}

// Duyệt hoặc từ chối bài viết, sau đó lưu trạng thái mới.
function xuLyBaiChoDuyet(maBaiViet, thaoTac) {
  const danhSachBaiViet = getPosts();
  const baiViet = danhSachBaiViet.find(
    (baiTrongDanhSach) => baiTrongDanhSach.id === maBaiViet,
  );
  if (baiViet === undefined) {
    return;
  }

  // Chọn trạng thái dựa trên thao tác của người kiểm duyệt.
  if (thaoTac === "duyet") {
    baiViet.status = "approved";
  } else {
    baiViet.status = "rejected";
  }
  baiViet.reviewedAt = new Date().toISOString();

  savePosts(danhSachBaiViet);

  // Cập nhật hàng chờ để bỏ bài viết vừa xử lý.
  danhSachBaiChoDuyet = danhSachBaiViet.filter(
    (baiTrongDanhSach) => baiTrongDanhSach.status === "pending",
  );
  hienThiDanhSachBaiChoDuyet();
}

// Vẽ lại danh sách khi người dùng đổi thứ tự thời gian.
locThoiGian.addEventListener("change", hienThiDanhSachBaiChoDuyet);

// Hiển thị hàng chờ ngay khi trang được mở.
hienThiDanhSachBaiChoDuyet();
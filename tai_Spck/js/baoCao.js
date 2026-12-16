// Lấy hai bảng: báo cáo đang mở và báo cáo đã xử lý.
const bangBaoCao = document.getElementById("baoCao");
const bangBaoCaoDaXuLy = document.getElementById("daBaoCao");

// Vẽ dữ liệu lên cả hai bảng báo cáo.
function hienThiDanhSachBaoCao() {
  const posts = getPosts();
  const reports = getReports();

  const danhSachMo = reports.filter((bc) => bc.status === "open");
  const danhSachDaXuLy = reports.filter((bc) => bc.status !== "open");

  // 1. Vẽ bảng báo cáo đang mở (mỗi báo cáo là 1 dòng).
  if (danhSachMo.length === 0) {
    bangBaoCao.innerHTML =
      '<tr><td colspan="5">Không có bài viết nào đang bị báo cáo.</td></tr>';
  } else {
    let htmlMo = "";
    danhSachMo.forEach((baoCao) => {
      const baiViet = posts.find((post) => post.id === baoCao.postId);

      let tieuDe = "Bài viết không tồn tại";
      let tacGia = "";
      let trangThai = "";

      if (baiViet) {
        tieuDe = baiViet.title;
        tacGia = userName(baiViet.userId);
        trangThai = baiViet.status;
      }

      htmlMo += `
        <tr>
          <td>${safeText(tieuDe)}</td>
          <td>${safeText(tacGia)}</td>
          <td>${safeText(trangThai)}</td>
          <td>${safeText(baoCao.reason)}</td>
          <td>
            <button type="button" onclick="xuLyBaoCao('${baoCao.postId}', 'ignore')">Bỏ qua</button>
            <button type="button" onclick="xuLyBaoCao('${baoCao.postId}', 'delete')">Xóa bài</button>
          </td>
        </tr>
      `;
    });
    bangBaoCao.innerHTML = htmlMo;
  }

  // 2. Vẽ bảng báo cáo đã xử lý.
  if (danhSachDaXuLy.length === 0) {
    bangBaoCaoDaXuLy.innerHTML =
      '<tr><td colspan="5">Chưa có báo cáo nào được xử lý.</td></tr>';
  } else {
    let htmlDaXuLy = "";
    danhSachDaXuLy.forEach((baoCao) => {
      const baiViet = posts.find((post) => post.id === baoCao.postId);

      let tieuDe = "Bài viết đã xóa";
      if (baoCao.postTitle) {
        tieuDe = baoCao.postTitle;
      } else if (baiViet) {
        tieuDe = baiViet.title;
      }

      htmlDaXuLy += `
        <tr>
          <td>${safeText(tieuDe)}</td>
          <td>${safeText(baoCao.reason)}</td>
          <td>${safeText(userName(baoCao.reporterId))}</td>
          <td>${new Date(baoCao.createdAt).toLocaleString()}</td>
          <td>${safeText(baoCao.result)}</td>
        </tr>
      `;
    });
    bangBaoCaoDaXuLy.innerHTML = htmlDaXuLy;
  }
}

// Xử lý khi bấm nút "Bỏ qua" hoặc "Xóa bài".
function xuLyBaoCao(postId, hanhDong) {
  let cauHoi = "Bạn có chắc muốn xóa bài viết này không?";
  let ketQua = "Đã xóa bài";

  if (hanhDong === "ignore") {
    cauHoi = "Bạn có chắc muốn bỏ qua báo cáo này không?";
    ketQua = "Đã bỏ qua";
  }

  if (!confirm(cauHoi)) return;

  const reports = getReports();
  const baiViet = getPosts().find((post) => post.id === postId);

  let tieuDeBaiViet = "";
  if (baiViet) {
    tieuDeBaiViet = baiViet.title;
  }

  // Đóng các báo cáo đang mở của bài viết này.
  reports.forEach((baoCao) => {
    if (baoCao.postId === postId && baoCao.status === "open") {
      baoCao.status = "closed";
      baoCao.result = ketQua;
      baoCao.postTitle = tieuDeBaiViet;
    }
  });
  saveReports(reports);

  // Nếu chọn xóa bài thì lọc bỏ bài viết và bình luận liên quan.
  if (hanhDong === "delete") {
    savePosts(getPosts().filter((post) => post.id !== postId));
    saveComments(getComments().filter((comment) => comment.postId !== postId));
  }

  hienThiDanhSachBaoCao();
}

// Chạy lần đầu khi mở trang.
hienThiDanhSachBaoCao();

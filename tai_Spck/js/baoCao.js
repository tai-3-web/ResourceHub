const bangBaoCao = document.getElementById("baoCao");
const bangBaoCaoDaXuLy = document.getElementById("daBaoCao");

function hienThiDanhSachBaoCao() {
  const posts = getPosts();
  const reports = getReports();

  const danhSachMo = reports.filter((bc) => bc.status === "open");
  const danhSachDaXuLy = reports.filter((bc) => bc.status !== "open");

  if (danhSachMo.length === 0) {
    bangBaoCao.innerHTML =
      '<tr><td colspan="4">Không có bài viết nào đang bị báo cáo.</td></tr>';
  } else {
    let htmlMo = "";
    danhSachMo.forEach((baoCao) => {
      const baiViet = posts.find((post) => post.id === baoCao.postId);

      let tieuDe = "Bài viết không tồn tại";
      let tacGia = "";

      if (baiViet) {
        tieuDe = baiViet.title;
        tacGia = userName(baiViet.userId);
      }

      htmlMo += `
        <tr>
          <td>${tieuDe}</td>
          <td>${tacGia}</td>
          <td>${baoCao.reason}</td>
          <td>
            <button type="button" class="btn-ignore" onclick="xuLyBaoCao('${baoCao.postId}', 'ignore')">Bỏ qua</button>
            <button type="button" class="btn-delete" onclick="xuLyBaoCao('${baoCao.postId}', 'delete')">Xóa bài</button>
          </td>
        </tr>
      `;
    });
    bangBaoCao.innerHTML = htmlMo;
  }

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
          <td>${tieuDe}</td>
          <td>${baoCao.reason}</td>
          <td>${userName(baoCao.reporterId)}</td>
          <td>${new Date(baoCao.createdAt).toLocaleString()}</td>
          <td>${baoCao.result}</td>
        </tr>
      `;
    });
    bangBaoCaoDaXuLy.innerHTML = htmlDaXuLy;
  }
}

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

  reports.forEach((baoCao) => {
    if (baoCao.postId === postId && baoCao.status === "open") {
      baoCao.status = "closed";
      baoCao.result = ketQua;
      baoCao.postTitle = tieuDeBaiViet;
    }
  });
  saveReports(reports);

  if (hanhDong === "delete") {
    savePosts(getPosts().filter((post) => post.id !== postId));
    saveComments(getComments().filter((comment) => comment.postId !== postId));
  }

  hienThiDanhSachBaoCao();
}

hienThiDanhSachBaoCao();

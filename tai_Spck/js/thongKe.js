const danhSachBaiVietMau = [
  { title: "Học HTML cơ bản", author: "Nguyễn An", likes: 25, comments: 8 },
  { title: "Bắt đầu với CSS Flexbox", author: "Trần Bình", likes: 42, comments: 12 },
  { title: "JavaScript cho người mới học", author: "Lê Hà", likes: 35, comments: 10 },
  { title: "Tìm hiểu về LocalStorage", author: "Phạm Minh", likes: 18, comments: 4 },
  { title: "Cách sử dụng Git", author: "Đỗ Lan", likes: 30, comments: 7 },
];

const danhSachTaiLieuMau = [
  { title: "Tài liệu HTML", author: "Nguyễn An", scope: "Công khai", saves: 20 },
  { title: "Học CSS Flexbox", author: "Trần Bình", scope: "Công khai", saves: 35 },
  { title: "JavaScript cơ bản", author: "Lê Hà", scope: "Bạn bè", saves: 15 },
  { title: "Hướng dẫn Git", author: "Đỗ Lan", scope: "Công khai", saves: 28 },
  { title: "Ghi chú LocalStorage", author: "Phạm Minh", scope: "Riêng tư", saves: 9 },
];

const baoCaoMau = [
  {
    title: "Bài viết có nội dung không phù hợp",
    postStatus: "Đã đăng",
    reportCount: 3,
    reporter: "Người dùng 01, Người dùng 02",
    reportedAt: "23/11/2026 09:00",
  },
  {
    title: "Bài viết chứa thông tin sai",
    postStatus: "Đã đăng",
    reportCount: 1,
    reporter: "Người dùng 03",
    reportedAt: "23/11/2026 10:30",
  },
];

let baoCaoChoXuLy = JSON.parse(
  localStorage.getItem("baoCaoChoXuLy") || "null",
);
if (baoCaoChoXuLy === null) {
  baoCaoChoXuLy = baoCaoMau;
  localStorage.setItem("baoCaoChoXuLy", JSON.stringify(baoCaoChoXuLy));
}

const baoCaoDaXuLy = JSON.parse(
  localStorage.getItem("baoCaoDaXuLy") || "[]",
);

const phanTuThongKe = document.getElementById("thongKe");
const thanBaiVietNoiBat = document.getElementById("top-posts-body");
const thanTaiLieuNoiBat = document.getElementById("top-resources-body");
const thanBaiBiBaoCao = document.getElementById("reported-body");

phanTuThongKe.innerHTML = `
  <p>Số bài viết: <strong>${danhSachBaiVietMau.length}</strong></p>
  <p>Số tài liệu: <strong>${danhSachTaiLieuMau.length}</strong></p>
  <p>Bài đang bị báo cáo: <strong>${baoCaoChoXuLy.length}</strong></p>
  <p>Báo cáo đã xử lý: <strong>${baoCaoDaXuLy.length}</strong></p>
`;

const baiVietNoiBat = [...danhSachBaiVietMau]
  .sort((baiA, baiB) => baiB.likes - baiA.likes)
  .slice(0, 5);
thanBaiVietNoiBat.innerHTML = baiVietNoiBat
  .map(
    (baiViet, viTri) => `
      <tr>
        <td>${viTri + 1}</td>
        <td>${baiViet.title}</td>
        <td>${baiViet.author}</td>
        <td>${baiViet.likes}</td>
        <td>${baiViet.comments}</td>
      </tr>
    `,
  )
  .join("");

const taiLieuNoiBat = [...danhSachTaiLieuMau]
  .sort((taiLieuA, taiLieuB) => taiLieuB.saves - taiLieuA.saves)
  .slice(0, 5);
thanTaiLieuNoiBat.innerHTML = taiLieuNoiBat
  .map(
    (taiLieu, viTri) => `
      <tr>
        <td>${viTri + 1}</td>
        <td>${taiLieu.title}</td>
        <td>${taiLieu.author}</td>
        <td>${taiLieu.scope}</td>
        <td>${taiLieu.saves}</td>
      </tr>
    `,
  )
  .join("");

const tatCaBaoCao = [...baoCaoChoXuLy, ...baoCaoDaXuLy];
tatCaBaoCao.sort((baoCaoA, baoCaoB) => baoCaoB.reportCount - baoCaoA.reportCount);

if (tatCaBaoCao.length === 0) {
  thanBaiBiBaoCao.innerHTML =
    '<tr><td colspan="4">Chưa có bài viết bị báo cáo.</td></tr>';
} else {
  thanBaiBiBaoCao.innerHTML = tatCaBaoCao
    .map(
      (baoCao) => `
        <tr>
          <td>${baoCao.title}</td>
          <td>${baoCao.postStatus || "Đã xử lý"}</td>
          <td>${baoCao.reportCount}</td>
          <td>${baoCaoChoXuLy.includes(baoCao) ? baoCao.reportCount : 0}</td>
        </tr>
      `,
    )
    .join("");
}
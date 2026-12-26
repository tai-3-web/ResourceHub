const baiViets = getPosts();
const taiLieus = getDocuments();
const binhLuans = getComments();

const phanTuThongKe = document.getElementById("thongKe");
const thanBaiVietNoiBat = document.getElementById("top-posts-body");
const thanTaiLieuNoiBat = document.getElementById("top-resources-body");

phanTuThongKe.innerHTML = `
  <p>Số bài viết: <strong>${baiViets.length}</strong></p>
  <p>Số tài liệu: <strong>${taiLieus.length}</strong></p>
`;

const baiVietNoiBat = [...baiViets]
  .sort((a, b) => (b.likes || 0) - (a.likes || 0))
  .slice(0, 5);

let htmlBaiViet = "";
baiVietNoiBat.forEach((baiViet, viTri) => {
  const soBinhLuan = binhLuans.filter(
    (bl) => bl.postId === baiViet.id,
  ).length;

  htmlBaiViet += `
    <tr>
      <td>${viTri + 1}</td>
      <td>${baiViet.title}</td>
      <td>${userName(baiViet.userId)}</td>
      <td>${baiViet.likes || 0}</td>
      <td>${soBinhLuan}</td>
    </tr>
  `;
});
thanBaiVietNoiBat.innerHTML = htmlBaiViet;

const taiLieuNoiBat = [...taiLieus]
  .sort((a, b) => (b.savedBy || []).length - (a.savedBy || []).length)
  .slice(0, 5);

let htmlTaiLieu = "";
taiLieuNoiBat.forEach((taiLieu, viTri) => {
  const nguoiChiaSe = taiLieu.tenNguoiChiaSe || userName(taiLieu.nguoiChiaSe);
  const soLuotLuu = (taiLieu.savedBy || []).length;

  htmlTaiLieu += `
    <tr>
      <td>${viTri + 1}</td>
      <td>${taiLieu.tenTaiLieu}</td>
      <td>${nguoiChiaSe}</td>
      <td>${soLuotLuu}</td>
    </tr>
  `;
});
thanTaiLieuNoiBat.innerHTML = htmlTaiLieu;
let danhSachBaiChoDuyet = getPosts().filter(
  (baiViet) => baiViet.status === "pending",
);

const thanBangBaiViet = document.getElementById("data-tbody");
const locThoiGian = document.getElementById("timeFilter");
const phanTuSoLuong = document.getElementById("count-kiemDuyet");
const phanTuChiTiet = document.getElementById("hienThiChiTiet");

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

function hienThiDanhSachBaiChoDuyet() {
  const danhSachBai = layDanhSachBaiDaSapXep();
  phanTuSoLuong.textContent = danhSachBai.length;

  if (danhSachBai.length === 0) {
    thanBangBaiViet.innerHTML = `
      <tr>
        <td colspan="4" class="trang-thai-trong">Không có bài viết nào đang chờ kiểm duyệt.</td>
      </tr>
    `;
    phanTuChiTiet.innerHTML = "<p>Không có bài viết được chọn.</p>";
    return;
  }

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

function hienThiChiTietBaiViet(maBaiViet) {
  const baiViet = getPosts().find(
    (baiTrongDanhSach) => baiTrongDanhSach.id === maBaiViet,
  );
  if (!baiViet) return;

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

function yeuCauChinhSuaBaiViet(maBaiViet) {
  const danhSachBaiViet = getPosts();
  const baiViet = danhSachBaiViet.find(
    (baiTrongDanhSach) => baiTrongDanhSach.id === maBaiViet,
  );
  if (!baiViet) return;

  const noiDungYeuCau = prompt("Bạn muốn tác giả chỉnh sửa nội dung nào?");
  if (noiDungYeuCau === null || noiDungYeuCau.trim() === "") {
    return;
  }

  baiViet.moderatorNote = noiDungYeuCau.trim();
  baiViet.status = "needs_edit";
  savePosts(danhSachBaiViet);

  danhSachBaiChoDuyet = danhSachBaiViet.filter(
    (baiTrongDanhSach) => baiTrongDanhSach.status === "pending",
  );
  hienThiDanhSachBaiChoDuyet();
  alert("Đã ghi nhận yêu cầu chỉnh sửa: " + baiViet.moderatorNote);
  hienThiChiTietBaiViet(maBaiViet);
}

function xuLyBaiChoDuyet(maBaiViet, thaoTac) {
  const danhSachBaiViet = getPosts();
  const baiViet = danhSachBaiViet.find(
    (baiTrongDanhSach) => baiTrongDanhSach.id === maBaiViet,
  );
  if (baiViet === undefined) {
    return;
  }

  if (thaoTac === "duyet") {
    baiViet.status = "approved";
  } else {
    baiViet.status = "rejected";
  }
  baiViet.reviewedAt = new Date().toISOString();

  savePosts(danhSachBaiViet);

  danhSachBaiChoDuyet = danhSachBaiViet.filter(
    (baiTrongDanhSach) => baiTrongDanhSach.status === "pending",
  );
  hienThiDanhSachBaiChoDuyet();
}

locThoiGian.addEventListener("change", hienThiDanhSachBaiChoDuyet);

hienThiDanhSachBaiChoDuyet();
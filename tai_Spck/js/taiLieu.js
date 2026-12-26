const danhSachHienThi = document.getElementById("list");
const phanTuSoKetQua = document.getElementById("resultCount");
const formChiaSe = document.getElementById("form-taiLieu");
const oNhapTimKiem = document.getElementById("timKiemTaiLieu");
const locLoaiTaiLieu = document.getElementById("boLocLoaiTaiLieu");
const locPhamVi = document.getElementById("boLocPhamViChiaSe");
const luaChonSapXep = document.getElementById("sapXep");
const chiHienThiDaLuu = document.getElementById("only-saved");
const chiHienThiDaChiaSe = document.getElementById("only-shared");

let danhSachTaiLieu = getDocuments();

const nguoiDung = currentUser();
const userId = currentUserId();

document.getElementById("share-section").hidden = !userId;
const logHint = document.getElementById("login-hint");
if (userId) {
  logHint.style.display = "none";
} else {
  logHint.style.display = "block";
}

function hienThiDanhSach(danhSach) {
  let html = "";

  danhSach.forEach((taiLieu) => {
    let nutLuu = "";
    if (userId) {
      const daLuu = (taiLieu.savedBy || []).includes(userId);
      let nhanNutLuu = "Lưu";
      if (daLuu) nhanNutLuu = "Đã lưu";
      nutLuu = `<button type="button" class="btn-luuTaiLieu" onclick="luuHoacBoLuuTaiLieu('${taiLieu.id}')">
      ${nhanNutLuu}</button>`;
    }

    html += `<li class="item">
      <strong>${taiLieu.tenTaiLieu}</strong>
      <div>${taiLieu.moTaTaiLieu}</div>
      <a class="btn-moTaiLieu" href="${taiLieu.linkTaiLieu}" target="_blank" rel="noopener noreferrer">Mở tài liệu</a>
      ${nutLuu}
    </li>`;
  });

  danhSachHienThi.innerHTML = html;
  phanTuSoKetQua.textContent = `Tìm thấy ${danhSach.length} kết quả `;
}

function luuHoacBoLuuTaiLieu(idTaiLieu) {
  if (!userId) return;

  const taiLieu = danhSachTaiLieu.find((item) => item.id === idTaiLieu);
  if (!taiLieu) return;

  if (!taiLieu.savedBy) taiLieu.savedBy = [];

  if (taiLieu.savedBy.includes(userId)) {
    taiLieu.savedBy = taiLieu.savedBy.filter((id) => id !== userId);
  } else {
    taiLieu.savedBy.push(userId);
  }

  saveDocuments(danhSachTaiLieu);
  locTaiLieu();
}

function coTheXemTaiLieu(taiLieu) {
  if (userId && taiLieu.nguoiChiaSe === userId) return true;
  if (taiLieu.phamViChiaSe === "public") return true;
  if (!userId || taiLieu.phamViChiaSe !== "friends") return false;

  const nguoiChiaSe = findUser(taiLieu.nguoiChiaSe);
  return !!nguoiChiaSe && (nguoiChiaSe.friends || []).includes(userId);
}

function locTaiLieu() {
  const tuKhoa = oNhapTimKiem.value.toLowerCase();

  const ketQua = danhSachTaiLieu.filter(
    (taiLieu) =>
      coTheXemTaiLieu(taiLieu) &&
      (locLoaiTaiLieu.value === "all" ||
        taiLieu.loaiTaiLieu === locLoaiTaiLieu.value) &&
      (locPhamVi.value === "all" || taiLieu.phamViChiaSe === locPhamVi.value) &&
      (taiLieu.tenTaiLieu.toLowerCase().includes(tuKhoa) ||
        taiLieu.moTaTaiLieu.toLowerCase().includes(tuKhoa)) &&
      (!chiHienThiDaLuu.checked ||
        (userId && (taiLieu.savedBy || []).includes(userId))) &&
      (!chiHienThiDaChiaSe.checked || taiLieu.nguoiChiaSe === userId),
  );

  if (luaChonSapXep.value === "newest") {
    ketQua.sort((a, b) => new Date(b.ngayTao) - new Date(a.ngayTao));
  } else if (luaChonSapXep.value === "oldest") {
    ketQua.sort((a, b) => new Date(a.ngayTao) - new Date(b.ngayTao));
  } else if (luaChonSapXep.value === "name") {
    ketQua.sort((a, b) => a.tenTaiLieu.localeCompare(b.tenTaiLieu, "vi"));
  }

  hienThiDanhSach(ketQua);
}

oNhapTimKiem.addEventListener("input", locTaiLieu);
locLoaiTaiLieu.addEventListener("change", locTaiLieu);
locPhamVi.addEventListener("change", locTaiLieu);
luaChonSapXep.addEventListener("change", locTaiLieu);
chiHienThiDaLuu.addEventListener("change", locTaiLieu);
chiHienThiDaChiaSe.addEventListener("change", locTaiLieu);

formChiaSe.addEventListener("submit", function (suKien) {
  suKien.preventDefault();

  if (!userId || !nguoiDung) {
    alert("Vui lòng đăng nhập để chia sẻ tài liệu.");
    return;
  }

  const taiLieuMoi = {
    id: makeId("taiLieu"),
    tenTaiLieu: document.getElementById("tenTaiLieu").value.trim(),
    moTaTaiLieu: document.getElementById("moTaTaiLieu").value.trim(),
    linkTaiLieu: document.getElementById("linkTaiLieu").value.trim(),
    loaiTaiLieu: document.getElementById("loaiTaiLieu").value,
    phamViChiaSe: document.getElementById("phamViChiaSe").value,
    nguoiChiaSe: userId,
    tenNguoiChiaSe: nguoiDung.name || nguoiDung.email,
    savedBy: [],
    ngayTao: new Date().toISOString(),
  };

  if (
    taiLieuMoi.tenTaiLieu === "" ||
    taiLieuMoi.moTaTaiLieu === "" ||
    taiLieuMoi.linkTaiLieu === ""
  ) {
    alert("Vui lòng nhập đầy đủ thông tin tài liệu.");
    return;
  }

  danhSachTaiLieu.push(taiLieuMoi);
  saveDocuments(danhSachTaiLieu);
  formChiaSe.reset();
  locTaiLieu();
  alert("Chia sẻ tài liệu thành công!");
});

locTaiLieu();

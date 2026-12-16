// =========================================================================
// 1. KHAI BÁO CÁC PHẦN TỬ DOM (Lấy các thẻ HTML để JavaScript điều khiển)
// =========================================================================
const danhSachHienThi = document.getElementById("list");             // Thẻ chứa danh sách tài liệu
const phanTuSoKetQua = document.getElementById("resultCount");       // Thẻ hiển thị "Tìm thấy X kết quả"
const formChiaSe = document.getElementById("form-taiLieu");          // Biểu mẫu thêm tài liệu mới
const oNhapTimKiem = document.getElementById("timKiemTaiLieu");      // Ô nhập từ khóa tìm kiếm
const locLoaiTaiLieu = document.getElementById("boLocLoaiTaiLieu");  // Dropdown lọc theo loại tài liệu
const locPhamVi = document.getElementById("boLocPhamViChiaSe");      // Dropdown lọc theo phạm vi chia sẻ
const luaChonSapXep = document.getElementById("sapXep");             // Dropdown chọn kiểu sắp xếp
const chiHienThiDaLuu = document.getElementById("only-saved");       // Checkbox "Chỉ hiện tài liệu đã lưu"
const chiHienThiDaChiaSe = document.getElementById("only-shared");   // Checkbox "Chỉ hiện tài liệu tôi chia sẻ"

// =========================================================================
// 2. KHỞI TẠO DỮ LIỆU & KIỂM TRA TRẠNG THÁI ĐĂNG NHẬP
// =========================================================================
// Lấy danh sách tài liệu đã lưu từ hàm dùng chung
let danhSachTaiLieu = getDocuments();

// Lấy thông tin người dùng đang đăng nhập (nếu chưa đăng nhập sẽ trả về null/undefined)
const nguoiDung = currentUser();
const userId = nguoiDung ? nguoiDung.id : null;

if (!nguoiDung) {
  const nav = document.querySelector(".header .menu");
  nav.querySelector('a[href$="index.html"]').href = "../TrangChu/nolog.html";
  nav.querySelector('a[href$="discussion.html"]').hidden = true;
  nav.querySelector('a[href$="user-profile.html"]').hidden = true;
  nav.querySelector("[data-logout]").hidden = true;
  document.getElementById("link-login").hidden = false;
}

function coTheXemTaiLieu(taiLieu) {
  if (taiLieu.nguoiChiaSe === userId) return true;
  if (taiLieu.phamViChiaSe === "public") return true;
  if (taiLieu.phamViChiaSe !== "friends" || !userId) return false;
  const nguoiChiaSe = findUser(taiLieu.nguoiChiaSe);
  return !!nguoiChiaSe && (nguoiChiaSe.friends || []).includes(userId);
}

// Phân quyền giao diện theo trạng thái đăng nhập:
// - Chưa đăng nhập (!userId) -> ẩn form chia sẻ tài liệu
document.getElementById("share-section").hidden = !userId;
// - Đã đăng nhập -> ẩn dòng nhắc nhở đăng nhập ("none"), ngược lại hiện ra ("block")
const logHint = document.getElementById("login-hint");
if (userId) {
  logHint.style.display = "none";
} else {
  logHint.style.display = "block";
}

// =========================================================================
// 3. CÁC HÀM XỬ LÝ CHÍNH (FUNCTIONS)
// =========================================================================

// Hàm vẽ danh sách tài liệu ra giao diện HTML
function hienThiDanhSach(danhSach) {
  let html = "";

  danhSach.forEach((taiLieu) => {
    // Chỉ tạo nút "Lưu / Đã lưu" nếu người dùng đã đăng nhập
    let nutLuu = "";
    if (userId) {
      const daLuu = (taiLieu.savedBy || []).includes(userId);
      let nhanNutLuu = "Lưu";
      if (daLuu) nhanNutLuu = "Đã lưu";
      nutLuu = `<button type="button" class="btn-luuTaiLieu" onclick="luuHoacBoLuuTaiLieu('${taiLieu.id}')">${nhanNutLuu}</button>`;
    }

    // Cộng dồn mã HTML của từng tài liệu vào biến html
    html += `<li class="item">
      <strong>${taiLieu.tenTaiLieu}</strong>
      <div>${taiLieu.moTaTaiLieu}</div>
      <a class="btn-moTaiLieu" href="${taiLieu.linkTaiLieu}" target="_blank" rel="noopener noreferrer">Mở tài liệu</a>
      ${nutLuu}
    </li>`;
  });

  // Đổ toàn bộ chuỗi HTML vào danh sách và cập nhật số lượng kết quả
  danhSachHienThi.innerHTML = html;
  phanTuSoKetQua.textContent = `Tìm thấy ${danhSach.length} kết quả `;
}

// Hàm xử lý khi người dùng bấm nút "Lưu" hoặc "Đã lưu"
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

// Hàm lọc và sắp xếp tài liệu theo các điều kiện người dùng chọn
function locTaiLieu() {
  const tuKhoa = oNhapTimKiem.value.toLowerCase();

  // Lọc các tài liệu thỏa mãn đồng thời tất cả điều kiện
  const ketQua = danhSachTaiLieu.filter((taiLieu) =>
    coTheXemTaiLieu(taiLieu) &&
    (locLoaiTaiLieu.value === "all" ||
      taiLieu.loaiTaiLieu === locLoaiTaiLieu.value) &&
    (locPhamVi.value === "all" ||
      taiLieu.phamViChiaSe === locPhamVi.value) &&
    (taiLieu.tenTaiLieu.toLowerCase().includes(tuKhoa) ||
      taiLieu.moTaTaiLieu.toLowerCase().includes(tuKhoa)) &&
    (!chiHienThiDaLuu.checked ||
      (userId && (taiLieu.savedBy || []).includes(userId))) &&
    (!chiHienThiDaChiaSe.checked ||
      taiLieu.nguoiChiaSe === userId)
  );

  // Sắp xếp danh sách đã lọc theo lựa chọn
  if (luaChonSapXep.value === "newest") {
    ketQua.sort((a, b) => new Date(b.ngayTao) - new Date(a.ngayTao));
  } else if (luaChonSapXep.value === "oldest") {
    ketQua.sort((a, b) => new Date(a.ngayTao) - new Date(b.ngayTao));
  } else if (luaChonSapXep.value === "name") {
    ketQua.sort((a, b) => a.tenTaiLieu.localeCompare(b.tenTaiLieu, "vi"));
  }

  hienThiDanhSach(ketQua);
}

// =========================================================================
// 4. LẮNG NGHE SỰ KIỆN TƯƠNG TÁC CỦA NGƯỜI DÙNG
// =========================================================================

// Gọi hàm lọc mỗi khi người dùng nhập từ khóa hoặc thay đổi bộ lọc/sắp xếp
oNhapTimKiem.addEventListener("input", locTaiLieu);
locLoaiTaiLieu.addEventListener("change", locTaiLieu);
locPhamVi.addEventListener("change", locTaiLieu);
luaChonSapXep.addEventListener("change", locTaiLieu);
chiHienThiDaLuu.addEventListener("change", locTaiLieu);
chiHienThiDaChiaSe.addEventListener("change", locTaiLieu);

// Xử lý sự kiện gửi form chia sẻ tài liệu mới
formChiaSe.addEventListener("submit", function (suKien) {
  suKien.preventDefault(); // Ngăn trang web bị tải lại khi bấm nút Submit

  if (!userId || !nguoiDung) {
    alert("Vui lòng đăng nhập để chia sẻ tài liệu.");
    return;
  }

  // Tạo đối tượng tài liệu mới từ dữ liệu người dùng nhập trên form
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

  // Kiểm tra bắt buộc nhập tên và mô tả
  if (taiLieuMoi.tenTaiLieu === "" || taiLieuMoi.moTaTaiLieu === "") {
    alert("Vui lòng nhập tên và mô tả tài liệu.");
    return;
  }

  // Thêm vào mảng, lưu lại dữ liệu, xóa trắng form và vẽ lại danh sách
  danhSachTaiLieu.push(taiLieuMoi);
  saveDocuments(danhSachTaiLieu);
  formChiaSe.reset();
  locTaiLieu();
  alert("Chia sẻ tài liệu thành công!");
});

// =========================================================================
// 5. KHỞI CHẠY BAN ĐẦU
// =========================================================================
locTaiLieu();

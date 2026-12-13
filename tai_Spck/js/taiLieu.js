const danhSachTaiLieuMau = [
  {
    id: "doc_1",
    tenTaiLieu: "Giáo trình Lập trình Web HTML5 & CSS3",
    moTaTaiLieu:
      "Tổng hợp kiến thức nền tảng về cấu trúc HTML ngữ nghĩa và Flexbox/Grid.",
    linkTaiLieu: "https://developer.mozilla.org/vi/docs/Learn",
    loaiTaiLieu: "document",
    phamViChiaSe: "public",
    nguoiChiaSe: "user_demo",
    tenNguoiChiaSe: "Sinh viên Demo",
    savedBy: ["user_demo"],
    ngayTao: "2026-11-18T08:30:00.000Z",
  },
  {
    id: "doc_2",
    tenTaiLieu: "Video hướng dẫn JavaScript DOM & Event Loop",
    moTaTaiLieu:
      "Giải thích chi tiết cách xử lý sự kiện, bất đồng bộ và thao tác DOM thuần.",
    linkTaiLieu: "https://www.youtube.com/watch?v=8aGhZQkoFbQ",
    loaiTaiLieu: "video",
    phamViChiaSe: "public",
    nguoiChiaSe: "user_other_1",
    tenNguoiChiaSe: "Trần Minh Khoa",
    savedBy: ["user_demo"],
    ngayTao: "2026-11-20T14:15:00.000Z",
  },
  {
    id: "doc_3",
    tenTaiLieu: "Sơ đồ kiến trúc Client - Server & LocalStorage",
    moTaTaiLieu: "Hình ảnh minh họa luồng dữ liệu cho báo cáo bài tập lớn.",
    linkTaiLieu: "https://web.dev/learn/",
    loaiTaiLieu: "image",
    phamViChiaSe: "friends",
    nguoiChiaSe: "user_other_2",
    tenNguoiChiaSe: "Lê Thu Hà",
    savedBy: [],
    ngayTao: "2026-11-15T09:00:00.000Z",
  },
  {
    id: "doc_4",
    tenTaiLieu: "Tài liệu tham khảo API LocalStorage MDN",
    moTaTaiLieu: "Ghi chú riêng về giới hạn dung lượng và cách lưu trữ JSON.",
    linkTaiLieu:
      "https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage",
    loaiTaiLieu: "link",
    phamViChiaSe: "private",
    nguoiChiaSe: "user_demo",
    tenNguoiChiaSe: "Sinh viên Demo",
    savedBy: [],
    ngayTao: "2026-11-21T07:45:00.000Z",
  },
];

let danhSachTaiLieu = JSON.parse(localStorage.getItem("documents") || "null");
if (danhSachTaiLieu === null) {
  danhSachTaiLieu = [...danhSachTaiLieuMau];
}

const danhSachHienThi = document.getElementById("list");
const oNhapTimKiem = document.getElementById("timKiemTaiLieu");
const phanTuSoKetQua = document.getElementById("resultCount");
const formChiaSe = document.getElementById("form-taiLieu");

// hiển thị toàn bộ danh sách
function hienThiDanhSach(danhSach) {
  danhSachHienThi.innerHTML = danhSach
    .map(
      (taiLieu) => `
            <li class="item">
                <strong>${taiLieu.tenTaiLieu}</strong>
                <div>${taiLieu.moTaTaiLieu}</div>
                <a class="btn-moTaiLieu" href="${taiLieu.linkTaiLieu}" target="_blank" rel="noopener noreferrer">Mở tài liệu</a>
                <button class="btn-luuTaiLieu" data-id="${taiLieu.id}">
                      ${taiLieu.savedBy.includes("user_demo") ? "Đã lưu" : "Lưu"}
                </button>
            </li>
            `,
    )
    .join("");

  phanTuSoKetQua.textContent = `Tìm thấy ${danhSach.length} kết quả `;
}

hienThiDanhSach(danhSachTaiLieu);

danhSachHienThi.addEventListener("click", function (suKien) {
  if (suKien.target.classList.contains("btn-luuTaiLieu")) {
    const id = suKien.target.dataset.id;

    const taiLieu = danhSachTaiLieu.find((item) => item.id === id);

    if (!taiLieu.savedBy) {
      taiLieu.savedBy = [];
    }

    if (taiLieu.savedBy.includes("user_demo")) {
      taiLieu.savedBy = taiLieu.savedBy.filter((id) => id !== "user_demo");
    } else {
      taiLieu.savedBy.push("user_demo");
    }

    localStorage.setItem("documents", JSON.stringify(danhSachTaiLieu));

    locTaiLieu();
  }
});

// Tìm kiếm bằng từ khóa riêng
// oNhapTimKiem.addEventListener("input", function (suKien) {
//     const tuKhoa = suKien.target.value.toLowerCase();

//     const ketQua = danhSachTaiLieu.filter((taiLieu) =>
//         taiLieu.tenTaiLieu.toLowerCase().includes(tuKhoa) ||
//         taiLieu.moTaTaiLieu.toLowerCase().includes(tuKhoa)
//     );

//     hienThiDanhSach(ketQua);
// });

// kết hợp lọc loại tài liệu với tìm kiếm bằng từ khóa
const locLoaiTaiLieu = document.getElementById("boLocLoaiTaiLieu");
const locPhamVi = document.getElementById("boLocPhamViChiaSe");
const luaChonSapXep = document.getElementById("sapXep");

const chiHienThiDaLuu = document.getElementById("only-saved");
const chiHienThiDaChiaSe = document.getElementById("only-shared");

function locTaiLieu() {
  const tuKhoa = oNhapTimKiem.value.toLowerCase();
  const loaiTaiLieu = locLoaiTaiLieu.value;
  const phamViChiaSe = locPhamVi.value;
  const kieuSapXep = luaChonSapXep.value;

  const chiLuu = chiHienThiDaLuu.checked;
  const chiChiaSe = chiHienThiDaChiaSe.checked;

  const ketQua = danhSachTaiLieu.filter(
    (taiLieu) =>
      (loaiTaiLieu === "all" || taiLieu.loaiTaiLieu === loaiTaiLieu) &&
      (phamViChiaSe === "all" || taiLieu.phamViChiaSe === phamViChiaSe) &&
      (taiLieu.tenTaiLieu.toLowerCase().includes(tuKhoa) ||
        taiLieu.moTaTaiLieu.toLowerCase().includes(tuKhoa)) &&
      (!chiLuu || taiLieu.savedBy.includes("user_demo")) &&
      (!chiChiaSe || taiLieu.nguoiChiaSe === "user_demo"),
  );

  if (kieuSapXep === "newest") {
    ketQua.sort(
      (taiLieuA, taiLieuB) =>
        new Date(taiLieuB.ngayTao) - new Date(taiLieuA.ngayTao),
    );
  } else if (kieuSapXep === "oldest") {
    ketQua.sort(
      (taiLieuA, taiLieuB) =>
        new Date(taiLieuA.ngayTao) - new Date(taiLieuB.ngayTao),
    );
  } else if (kieuSapXep === "name") {
    ketQua.sort((taiLieuA, taiLieuB) =>
      taiLieuA.tenTaiLieu.localeCompare(taiLieuB.tenTaiLieu, "vi"),
    );
  }

  hienThiDanhSach(ketQua);
}

// sắp xếp

oNhapTimKiem.addEventListener("input", locTaiLieu);
locLoaiTaiLieu.addEventListener("change", locTaiLieu);
locPhamVi.addEventListener("change", locTaiLieu);
luaChonSapXep.addEventListener("change", locTaiLieu);
chiHienThiDaLuu.addEventListener("change", locTaiLieu);
chiHienThiDaChiaSe.addEventListener("change", locTaiLieu);

formChiaSe.addEventListener("submit", function (suKien) {
  suKien.preventDefault();

  const taiLieuMoi = {
    id: "taiLieu_" + Date.now(),
    tenTaiLieu: document.getElementById("tenTaiLieu").value.trim(),
    moTaTaiLieu: document.getElementById("moTaTaiLieu").value.trim(),
    linkTaiLieu: document.getElementById("linkTaiLieu").value.trim(),
    loaiTaiLieu: document.getElementById("loaiTaiLieu").value,
    phamViChiaSe: document.getElementById("phamViChiaSe").value,
    nguoiChiaSe: "user_demo",
    tenNguoiChiaSe: "Sinh viên Demo",
    savedBy: [],
    ngayTao: new Date().toISOString(),
  };

  if (taiLieuMoi.tenTaiLieu === "" || taiLieuMoi.moTaTaiLieu === "") {
    alert("Vui lòng nhập tên và mô tả tài liệu.");
    return;
  }

  danhSachTaiLieu.push(taiLieuMoi);
  localStorage.setItem("DS_TaiLieu", JSON.stringify(danhSachTaiLieu));
  formChiaSe.reset();
  locTaiLieu();
  alert("Chia sẻ tài liệu thành công!");
});

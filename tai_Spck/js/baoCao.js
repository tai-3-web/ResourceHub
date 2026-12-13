const khoaLuuBaoCaoChoXuLy = "baoCaoChoXuLy";
const khoaLuuBaoCaoDaXuLy = "baoCaoDaXuLy";

const baoCaoMau = [
  {
    title: "Bài viết có nội dung không phù hợp",
    author: "Nguyễn Văn A",
    postStatus: "Đã đăng",
    reportCount: 3,
    reason: "Nội dung không phù hợp",
    reporter: "Người dùng 01, Người dùng 02",
    reportedAt: "23/11/2026 09:00",
  },
  {
    title: "Bài viết chứa thông tin sai",
    author: "Trần Thị B",
    postStatus: "Đã đăng",
    reportCount: 1,
    reason: "Thông tin chưa chính xác",
    reporter: "Người dùng 03",
    reportedAt: "23/11/2026 10:30",
  },
];

let danhSachBaoCao = JSON.parse(localStorage.getItem(khoaLuuBaoCaoChoXuLy));
if (danhSachBaoCao === null) {
  danhSachBaoCao = baoCaoMau;
  localStorage.setItem(khoaLuuBaoCaoChoXuLy, JSON.stringify(danhSachBaoCao));
}

let danhSachBaoCaoDaXuLy =
  JSON.parse(localStorage.getItem(khoaLuuBaoCaoDaXuLy)) || [];

const bangBaoCao = document.getElementById("baoCao");
const bangBaoCaoDaXuLy = document.getElementById("daBaoCao");

function hienThiDanhSachBaoCao() {
  if (danhSachBaoCao.length === 0) {
    bangBaoCao.innerHTML =
      '<tr><td colspan="6">Không có bài viết nào đang bị báo cáo.</td></tr>';
  } else {
    bangBaoCao.innerHTML = danhSachBaoCao
      .map(
        (baoCao, viTri) => `
          <tr>
            <td>${baoCao.title}</td>
            <td>${baoCao.author}</td>
            <td>${baoCao.postStatus}</td>
            <td>${baoCao.reportCount}</td>
            <td>${baoCao.reason}</td>
            <td>
              <button data-action="ignore" data-index="${viTri}">Bỏ qua</button>
              <button data-action="delete" data-index="${viTri}">Xóa bài</button>
            </td>
          </tr>
        `,
      )
      .join("");
  }

  if (danhSachBaoCaoDaXuLy.length === 0) {
    bangBaoCaoDaXuLy.innerHTML =
      '<tr><td colspan="5">Chưa có báo cáo nào được xử lý.</td></tr>';
  } else {
    bangBaoCaoDaXuLy.innerHTML = danhSachBaoCaoDaXuLy
      .map(
        (baoCao) => `
          <tr>
            <td>${baoCao.title}</td>
            <td>${baoCao.reason}</td>
            <td>${baoCao.reporter}</td>
            <td>${baoCao.reportedAt}</td>
            <td>${baoCao.result}</td>
          </tr>
        `,
      )
      .join("");
  }
}

bangBaoCao.addEventListener("click", function (suKien) {
  const nut = suKien.target.closest("button");
  if (nut === null) {
    return;
  }

  const viTri = Number(nut.dataset.index);
  const baoCao = danhSachBaoCao[viTri];
  if (baoCao === undefined) {
    return;
  }

  let ketQua;
  if (nut.dataset.action === "ignore") {
    if (!confirm("Bạn có chắc muốn bỏ qua báo cáo này không?")) {
      return;
    }
    ketQua = "Đã bỏ qua";
  } else {
    if (!confirm("Bạn có chắc muốn xóa bài viết này không?")) {
      return;
    }
    ketQua = "Đã xóa bài";
  }

  baoCao.result = ketQua;
  danhSachBaoCaoDaXuLy.push(baoCao);
  danhSachBaoCao.splice(viTri, 1);

  localStorage.setItem(khoaLuuBaoCaoChoXuLy, JSON.stringify(danhSachBaoCao));
  localStorage.setItem(khoaLuuBaoCaoDaXuLy, JSON.stringify(danhSachBaoCaoDaXuLy));
  hienThiDanhSachBaoCao();
});

hienThiDanhSachBaoCao();
const KHOA_BAI_CHO_DUYET = "pendingPosts";

const baiChoDuyetMau = [
  {
    id: "post_1",
    title: "Hướng dẫn sử dụng Flexbox trong CSS",
    author: "Nguyễn Minh An",
    scope: "Công khai",
    createdAt: "2026-11-23T14:10:00+07:00",
    priority: "Cao",
    content:
      "Bài viết tổng quan về container, item và các thuộc tính căn chỉnh thường dùng trong Flexbox.",
  },
  {
    id: "post_2",
    title: "Tổng hợp kiến thức về LocalStorage",
    author: "Trần Thu Hà",
    scope: "Bạn bè",
    createdAt: "2026-11-22T09:30:00+07:00",
    priority: "Trung bình",
    content:
      "Hướng dẫn lưu và đọc dữ liệu JSON bằng LocalStorage trong JavaScript.",
  },
  {
    id: "post_3",
    title: "Giới thiệu JavaScript DOM",
    author: "Lê Văn Bình",
    scope: "Công khai",
    createdAt: "2026-11-21T16:45:00+07:00",
    priority: "Thấp",
    content:
      "Các thao tác cơ bản để tìm, tạo, thay đổi và lắng nghe sự kiện trên phần tử DOM.",
  },
];

function khoiTaoDanhSachBaiChoDuyet() {
  const duLieuBaiChoDuyet = localStorage.getItem(KHOA_BAI_CHO_DUYET);

  if (duLieuBaiChoDuyet) {
    try {
      const danhSachBaiDaDoc = JSON.parse(duLieuBaiChoDuyet);
      if (Array.isArray(danhSachBaiDaDoc)) {
        return danhSachBaiDaDoc;
      }
    } catch (loi) {
      console.error("Không thể đọc danh sách bài chờ duyệt:", loi);
    }
  }

  localStorage.setItem(KHOA_BAI_CHO_DUYET, JSON.stringify(baiChoDuyetMau));
  return [...baiChoDuyetMau];
}

let danhSachBaiChoDuyet = khoiTaoDanhSachBaiChoDuyet();

const thanBangBaiViet = document.getElementById("data-tbody");
const locThoiGian = document.getElementById("timeFilter");
const phanTuSoLuong = document.getElementById("count-kiemDuyet");
const phanTuChiTiet = document.getElementById("hienThiChiTiet");

function layDanhSachBaiDaSapXep() {
  let chieuSapXep;

  if (locThoiGian.value === "oldTime") {
    chieuSapXep = 1;
  } else {
    chieuSapXep = -1;
  }

  return [...danhSachBaiChoDuyet].sort(
    (baiA, baiB) =>
      (new Date(baiA.createdAt) - new Date(baiB.createdAt)) * chieuSapXep,
  );
}

function hienThiDanhSachBaiChoDuyet() {
  const danhSachBai = layDanhSachBaiDaSapXep();
  phanTuSoLuong.textContent = danhSachBai.length;

  if (danhSachBai.length === 0) {
    thanBangBaiViet.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">Không có bài viết nào đang chờ kiểm duyệt.</td>
      </tr>
    `;
    phanTuChiTiet.innerHTML = "<p>Không có bài viết được chọn.</p>";
    return;
  }

  thanBangBaiViet.innerHTML = danhSachBai
    .map(
      (baiViet) => `
        <tr>
          <td>${baiViet.title}</td>
          <td>${baiViet.author}</td>
          <td>${baiViet.scope}</td>
          <td>${new Date(baiViet.createdAt).toLocaleString("vi-VN")}</td>
          <td><span class="priority priority-${String(baiViet.priority).toLowerCase()}">${baiViet.priority}</span></td>
          <td class="table-actions">
            <button type="button" class="detail-btn" data-action="detail" data-id="${baiViet.id}">Xem</button>
            <button type="button" class="approve-btn" data-action="approve" data-id="${baiViet.id}">Duyệt</button>
            <button type="button" class="reject-btn" data-action="reject" data-id="${baiViet.id}">Từ chối</button>
            <button type="button" class="detail-btn" data-action="edit" data-id="${baiViet.id}">Yêu cầu sửa</button>
          </td>
        </tr>
      `,
    )
    .join("");
}

function hienThiChiTietBaiViet(maBaiViet) {
  const baiViet = danhSachBaiChoDuyet.find(
    (baiTrongDanhSach) => baiTrongDanhSach.id === maBaiViet,
  );

  if (!baiViet) {
    phanTuChiTiet.innerHTML = "<p>Không tìm thấy bài viết.</p>";
    return;
  }

  phanTuChiTiet.innerHTML = `
    <h3>${baiViet.title}</h3>
    <p><strong>Tác giả:</strong> ${baiViet.author}</p>
    <p><strong>Phạm vi:</strong> ${baiViet.scope}</p>
    <p><strong>Đăng lúc:</strong> ${new Date(baiViet.createdAt).toLocaleString("vi-VN")}</p>
    <p><strong>Ưu tiên:</strong> ${baiViet.priority}</p>
    <p>${baiViet.content}</p>
    ${baiViet.editRequest ? `<p><strong>Yêu cầu chỉnh sửa:</strong> ${baiViet.editRequest}</p>` : ""}
  `;
}

function yeuCauChinhSuaBaiViet(maBaiViet) {
  const baiViet = danhSachBaiChoDuyet.find(
    (baiTrongDanhSach) => baiTrongDanhSach.id === maBaiViet,
  );
  if (baiViet === undefined) {
    return;
  }

  const noiDungYeuCau = prompt("Bạn muốn tác giả chỉnh sửa nội dung nào?");
  if (noiDungYeuCau === null || noiDungYeuCau.trim() === "") {
    return;
  }

  baiViet.editRequest = noiDungYeuCau.trim();
  localStorage.setItem(KHOA_BAI_CHO_DUYET, JSON.stringify(danhSachBaiChoDuyet));
  alert("Đã ghi nhận yêu cầu chỉnh sửa: " + baiViet.editRequest);
  hienThiChiTietBaiViet(maBaiViet);
}

function xuLyBaiChoDuyet(maBaiViet, thaoTac) {
  const baiViet = danhSachBaiChoDuyet.find(
    (baiTrongDanhSach) => baiTrongDanhSach.id === maBaiViet,
  );
  if (baiViet === undefined) {
    return;
  }

  const danhSachBaiDaXuLy = JSON.parse(
    localStorage.getItem("reviewedPosts") || "[]",
  );
  if (thaoTac === "approve") {
    baiViet.status = "approved";
  } else {
    baiViet.status = "rejected";
  }
  baiViet.reviewedAt = new Date().toISOString();

  danhSachBaiDaXuLy.push(baiViet);
  danhSachBaiChoDuyet = danhSachBaiChoDuyet.filter(
    (baiTrongDanhSach) => baiTrongDanhSach.id !== maBaiViet,
  );

  localStorage.setItem(KHOA_BAI_CHO_DUYET, JSON.stringify(danhSachBaiChoDuyet));
  localStorage.setItem("reviewedPosts", JSON.stringify(danhSachBaiDaXuLy));
hienThiDanhSachBaiChoDuyet();
}

thanBangBaiViet.addEventListener("click", (suKien) => {
  const nut = suKien.target.closest("button[data-action]");
  if (!nut) return;

  const thaoTac = nut.dataset.action;
  const maBaiViet = nut.dataset.id;

  if (thaoTac === "detail") {
    hienThiChiTietBaiViet(maBaiViet);
  } else if (thaoTac === "approve") {
    xuLyBaiChoDuyet(maBaiViet, "approve");
  } else if (thaoTac === "reject") {
    xuLyBaiChoDuyet(maBaiViet, "reject");
  } else if (thaoTac === "edit") {
    yeuCauChinhSuaBaiViet(maBaiViet);
  }
});

locThoiGian.addEventListener("change", hienThiDanhSachBaiChoDuyet);

 hienThiDanhSachBaiChoDuyet();

// ============================================================
// 1. CẤU HÌNH & KHỞI TẠO DỮ LIỆU MẪU TRONG LOCALSTORAGE
// ============================================================
const STORAGE_KEY = "documents";

// Lấy thông tin người dùng hiện tại (tương thích nếu bạn đã có trang dangNhap.html)
function getCurrentUser() {
  try {
    const savedUser = JSON.parse(localStorage.getItem("currentUser"));
    if (savedUser && (savedUser.id || savedUser.username)) {
      return {
        id: savedUser.id || savedUser.username,
        name: savedUser.fullName || savedUser.username || "Sinh viên",
      };
    }
  } catch (e) {
    // Bỏ qua nếu chưa có dữ liệu đăng nhập
  }
  // Tài khoản mặc định để test trực tiếp khi chưa đăng nhập
  return { id: "user_demo", name: "Sinh viên Demo" };
}

// Dữ liệu mẫu ban đầu nếu localStorage chưa có khóa "documents"
const SAMPLE_DOCUMENTS = [
  {
    id: "doc_1",
    tenTaiLieu: "Giáo trình Lập trình Web HTML5 & CSS3",
    moTaTaiLieu: "Tổng hợp kiến thức nền tảng về cấu trúc HTML ngữ nghĩa và Flexbox/Grid.",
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
    moTaTaiLieu: "Giải thích chi tiết cách xử lý sự kiện, bất đồng bộ và thao tác DOM thuần.",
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
    linkTaiLieu: "https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage",
    loaiTaiLieu: "link",
    phamViChiaSe: "private",
    nguoiChiaSe: "user_demo",
    tenNguoiChiaSe: "Sinh viên Demo",
    savedBy: [],
    ngayTao: "2026-11-21T07:45:00.000Z",
  },
];

function initStorage() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_DOCUMENTS));
  }
}

function getDocumentsFromStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.error("Lỗi đọc dữ liệu localStorage:", error);
    return [];
  }
}

function saveDocumentsToStorage(docs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
}

// ============================================================
// 2. QUẢN LÝ TRẠNG THÁI BỘ LỌC (FILTER STATE)
// ============================================================
const filterState = {
  keyword: "",
  type: "all",       // 'all' | 'document' | 'video' | 'image' | 'link'
  scope: "all",      // 'all' | 'public' | 'friends' | 'private'
  sortBy: "newest",  // 'newest' | 'oldest' | 'name'
  onlySaved: false,
  onlyShared: false,
};

// Hàm Debounce trì hoãn 300ms khi gõ tìm kiếm
function debounce(fn, delay = 300) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ============================================================
// 3. LUỒNG XỬ LÝ LỌC & SẮP XẾP DỮ LIỆU
// ============================================================
function getFilteredAndSortedDocuments() {
  const currentUser = getCurrentUser();
  const allDocs = getDocumentsFromStorage();

  // Cập nhật tổng số tài liệu gốc
  const tongEl = document.getElementById("so-luong-tong");
  if (tongEl) tongEl.textContent = allDocs.length;

  // Bước 1: Lọc kết hợp toàn bộ điều kiện
  const filtered = allDocs.filter((doc) => {
    // 1.1 Tìm kiếm theo từ khóa (tên hoặc mô tả)
    const kw = filterState.keyword.trim().toLowerCase();
    const matchKeyword =
      !kw ||
      doc.tenTaiLieu.toLowerCase().includes(kw) ||
      doc.moTaTaiLieu.toLowerCase().includes(kw);

    // 1.2 Lọc theo loại tài liệu
    const matchType =
      filterState.type === "all" || doc.loaiTaiLieu === filterState.type;

    // 1.3 Lọc theo phạm vi chia sẻ
    const matchScope =
      filterState.scope === "all" || doc.phamViChiaSe === filterState.scope;

    // 1.4 Checkbox: Chỉ hiển thị tài liệu đã lưu
    const isSaved = Array.isArray(doc.savedBy) && doc.savedBy.includes(currentUser.id);
    const matchSaved = !filterState.onlySaved || isSaved;

    // 1.5 Checkbox: Chỉ hiển thị tài liệu đã chia sẻ bởi người dùng hiện tại
    const isSharedByMe = doc.nguoiChiaSe === currentUser.id;
    const matchShared = !filterState.onlyShared || isSharedByMe;

    return matchKeyword && matchType && matchScope && matchSaved && matchShared;
  });

  // Bước 2: Sắp xếp trên bản sao mảng (không làm thay đổi thứ tự gốc)
  const sorted = [...filtered].sort((a, b) => {
    if (filterState.sortBy === "newest") {
      return new Date(b.ngayTao) - new Date(a.ngayTao);
    }
    if (filterState.sortBy === "oldest") {
      return new Date(a.ngayTao) - new Date(b.ngayTao);
    }
    if (filterState.sortBy === "name") {
      return a.tenTaiLieu.localeCompare(b.tenTaiLieu, "vi");
    }
    return 0;
  });

  return sorted;
}

// ============================================================
// 4. VÒNG PHẢN HỒI (FEEDBACK LOOP) - CẬP NHẬT GIAO DIỆN DOM
// ============================================================
const TYPE_LABELS = {
  document: "Tài liệu",
  video: "Video",
  image: "Hình ảnh",
  link: "Liên kết",
};

const SCOPE_LABELS = {
  public: "Công khai",
  friends: "Bạn bè",
  private: "Riêng tư",
};

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

function renderDocuments() {
  const container = document.getElementById("danhSachTaiLieu");
  const countEl = document.getElementById("so-luong-hien-thi");
  if (!container) return;

  const docs = getFilteredAndSortedDocuments();
  const currentUser = getCurrentUser();

  // Cập nhật bộ đếm số lượng hiển thị
  if (countEl) countEl.textContent = docs.length;

  // Phản hồi khi không có kết quả phù hợp
  if (docs.length === 0) {
    container.innerHTML = `
      <p class="khung-noi-dung" style="text-align: center; color: #666;">
        Không tìm thấy tài liệu nào phù hợp với điều kiện lọc hiện tại.
      </p>
    `;
    return;
  }

  // Vẽ danh sách thẻ tài liệu
  container.innerHTML = docs
    .map((doc) => {
      const isSaved = Array.isArray(doc.savedBy) && doc.savedBy.includes(currentUser.id);
      const isOwner = doc.nguoiChiaSe === currentUser.id;
      const dateFormatted = new Date(doc.ngayTao).toLocaleDateString("vi-VN");

      return `
        <article class="card khung-noi-dung" data-id="${escapeHTML(doc.id)}">
          <div class="card-header">
            <span class="badge badge-type">${TYPE_LABELS[doc.loaiTaiLieu] || doc.loaiTaiLieu}</span>
            <span class="badge badge-scope">${SCOPE_LABELS[doc.phamViChiaSe] || doc.phamViChiaSe}</span>
          </div>

          <h3>${escapeHTML(doc.tenTaiLieu)}</h3>
          <p>${escapeHTML(doc.moTaTaiLieu)}</p>
          <p><small>Người chia sẻ: <strong>${escapeHTML(doc.tenNguoiChiaSe)}</strong> • Ngày đăng: ${dateFormatted}</small></p>

          <div class="card-actions" style="display: flex; gap: 8px; margin-top: 10px;">
            <a href="${escapeHTML(doc.linkTaiLieu)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
              Xem tài liệu
            </a>
            <button type="button" class="btn btn-save" data-action="toggle-save" data-id="${escapeHTML(doc.id)}">
              ${isSaved ? "★ Đã lưu" : "☆ Lưu tài liệu"}
            </button>
            ${
              isOwner
                ? `<button type="button" class="btn btn-delete" data-action="delete" data-id="${escapeHTML(doc.id)}">Xóa</button>`
                : ""
            }
          </div>
        </article>
      `;
    })
    .join("");
}

// ============================================================
// 5. GẮN SỰ KIỆN CHO CÁC THÀNH PHẦN GIAO DIỆN
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  initStorage();

  // 5.1 Tìm kiếm tài liệu (kết hợp Debounce 300ms)
  const searchInput = document.getElementById("timKiemTaiLieu");
  if (searchInput) {
    const handleSearch = debounce((e) => {
      filterState.keyword = e.target.value;
      renderDocuments();
    }, 300);
    searchInput.addEventListener("input", handleSearch);
  }

  // 5.2 Lọc theo loại
  const typeSelect = document.getElementById("boLocLoaiTaiLieu");
  if (typeSelect) {
    typeSelect.addEventListener("change", (e) => {
      filterState.type = e.target.value;
      renderDocuments();
    });
  }

  // 5.3 Lọc theo phạm vi
  const scopeSelect = document.getElementById("boLocPhamViChiaSe");
  if (scopeSelect) {
    scopeSelect.addEventListener("change", (e) => {
      filterState.scope = e.target.value;
      renderDocuments();
    });
  }

  // 5.4 Sắp xếp thứ tự
  const sortSelect = document.getElementById("sapXep");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      filterState.sortBy = e.target.value;
      renderDocuments();
    });
  }

  // 5.5 Checkbox: Chỉ hiển thị tài liệu đã lưu
  const onlySavedCheckbox = document.getElementById("only-saved");
  if (onlySavedCheckbox) {
    onlySavedCheckbox.addEventListener("change", (e) => {
      filterState.onlySaved = e.target.checked;
      renderDocuments();
    });
  }

  // 5.6 Checkbox: Chỉ hiển thị tài liệu đã chia sẻ
  const onlySharedCheckbox = document.getElementById("only-shared");
  if (onlySharedCheckbox) {
    onlySharedCheckbox.addEventListener("change", (e) => {
      filterState.onlyShared = e.target.checked;
      renderDocuments();
    });
  }

  // 5.7 Xử lý Form chia sẻ tài liệu mới -> Lưu vào localStorage
  const shareForm = document.getElementById("form-taiLieu");
  if (shareForm) {
    shareForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const currentUser = getCurrentUser();

      const newDoc = {
        id: "doc_" + Date.now(),
        tenTaiLieu: document.getElementById("tenTaiLieu").value.trim(),
        moTaTaiLieu: document.getElementById("moTaTaiLieu").value.trim(),
        linkTaiLieu: document.getElementById("linkTaiLieu").value.trim(),
        loaiTaiLieu: document.getElementById("loaiTaiLieu").value,
        phamViChiaSe: document.getElementById("phamViChiaSe").value,
        nguoiChiaSe: currentUser.id,
        tenNguoiChiaSe: currentUser.name,
        savedBy: [],
        ngayTao: new Date().toISOString(),
      };

      const docs = getDocumentsFromStorage();
      docs.unshift(newDoc);
      saveDocumentsToStorage(docs);

      shareForm.reset();
      renderDocuments();
    });
  }

  // 5.8 Ủy quyền sự kiện (Event Delegation) cho nút Lưu / Xóa trên từng thẻ
  const listContainer = document.getElementById("danhSachTaiLieu");
  if (listContainer) {
    listContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;

      const docId = btn.dataset.id;
      const action = btn.dataset.action;
      const currentUser = getCurrentUser();
      let docs = getDocumentsFromStorage();

      if (action === "toggle-save") {
        docs = docs.map((doc) => {
          if (doc.id !== docId) return doc;
          const savedBy = Array.isArray(doc.savedBy) ? [...doc.savedBy] : [];
          const idx = savedBy.indexOf(currentUser.id);
          if (idx === -1) {
            savedBy.push(currentUser.id);
          } else {
            savedBy.splice(idx, 1);
          }
          return { ...doc, savedBy };
        });
        saveDocumentsToStorage(docs);
        renderDocuments(); // Cập nhật lại ngay (nếu đang bật checkbox "đã lưu" sẽ tự lọc lại)
      }

      if (action === "delete") {
        if (confirm("Bạn có chắc muốn xóa tài liệu này không?")) {
          docs = docs.filter((doc) => doc.id !== docId);
          saveDocumentsToStorage(docs);
          renderDocuments();
        }
      }
    });
  }

  // Render lần đầu khi tải trang
  renderDocuments();
});
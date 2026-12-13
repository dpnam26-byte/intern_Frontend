// Dia chi API
const API_URL = "https://localhost:7166/api/SanPham";
const API_HOST = "https://localhost:7166";

// Lay token dang nhap
function layToken() {
  return sessionStorage.getItem("token");
}

// Tao header xac thuc
function taoHeaders() {
  return {
    Authorization: "Bearer " + layToken(),
  };
}

// Xu ly loi xac thuc
function kiemTraPhanHoi(response) {
  if (response.status === 401) {
    sessionStorage.clear();
    alert("Phien dang nhap da het han. Vui long dang nhap lai!");
    window.location.replace("dangnhap.html");
    throw new Error("Phien dang nhap het han.");
  }

  if (response.status === 403) {
    throw new Error("Ban khong co quyen thuc hien thao tac nay.");
  }

  return response;
}

// Danh sach san pham
let danhSachSanPham = [];

// San pham dang sua
let maSPDangSua = null;

// Cac phan tu HTML
const bang = document.getElementById("danhSachSanPham");
const modal = document.getElementById("modalSanPham");
const form = document.getElementById("formSanPham");
const btnThem = document.getElementById("btnThem");
const btnHuy = document.getElementById("btnHuy");
const btnDong = document.getElementById("btnDong");
const timKiem = document.getElementById("timKiem");

const inputMaSP = document.getElementById("maSP");
const inputHinhAnh = document.getElementById("hinhAnh");
const anhXemTruoc = document.getElementById("anhXemTruoc");

// Hien thi duong dan anh
function layDuongDanAnh(duongDan) {
  if (!duongDan) {
    return "";
  }

  return API_HOST + duongDan;
}

// Tai danh sach san pham
async function taiDanhSachSanPham() {
  if (!layToken()) {
    window.location.replace("dangnhap.html");
    return;
  }

  try {
    let response = await fetch(API_URL, {
      method: "GET",
      headers: taoHeaders(),
    });

    kiemTraPhanHoi(response);

    if (!response.ok) {
      throw new Error("Khong the tai danh sach san pham.");
    }

    danhSachSanPham = await response.json();

    hienThiSanPham();
  } catch (error) {
    console.error(error);

    if (error.message !== "Phien dang nhap het han.") {
      alert(error.message);
    }
  }
}

// Hien thi san pham
function hienThiSanPham(danhSach = danhSachSanPham) {
  bang.innerHTML = "";

  danhSach.forEach(function (sp) {
    let anh = sp.hinhAnh
      ? `<img src="${layDuongDanAnh(sp.hinhAnh)}"
                    alt="Ảnh sản phẩm"
                    style="width:65px;height:65px;object-fit:cover;border:1px solid #ddd;"
                    onerror="this.style.display='none'">`
      : `<span>Chưa có ảnh</span>`;

    bang.innerHTML += `
      <tr>
        <td>${sp.maSP}</td>
        <td>${anh}</td>
        <td>${sp.tenSP}</td>
        <td>${sp.loaiSP || ""}</td>
        <td>${Number(sp.donGia).toLocaleString("vi-VN")}đ</td>
        <td>${sp.soLuong}</td>
        <td>
          <button class="btn-edit" onclick="suaSanPham(${sp.maSP})">
            Sửa
          </button>

          <button class="btn-delete" onclick="xoaSanPham(${sp.maSP})">
            Xóa
          </button>
        </td>
      </tr>
    `;
  });
}

// Xem truoc anh khi chon
inputHinhAnh.addEventListener("change", function () {
  const file = this.files[0];

  if (!file) {
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Anh khong duoc lon hon 5MB!");
    this.value = "";
    return;
  }

  const dinhDang = ["image/jpeg", "image/png", "image/webp"];

  if (!dinhDang.includes(file.type)) {
    alert("Chi chap nhan anh JPG, PNG hoac WEBP!");
    this.value = "";
    return;
  }

  anhXemTruoc.src = URL.createObjectURL(file);
  anhXemTruoc.hidden = false;
});

// Mo bang them san pham
btnThem.onclick = function () {
  maSPDangSua = null;

  form.reset();

  inputMaSP.disabled = false;

  anhXemTruoc.src = "";
  anhXemTruoc.hidden = true;

  document.getElementById("tieuDeForm").innerText = "Thêm sản phẩm";

  modal.hidden = false;
};

// Dong bang
function dongForm() {
  modal.hidden = true;
  form.reset();

  inputMaSP.disabled = false;

  anhXemTruoc.src = "";
  anhXemTruoc.hidden = true;

  maSPDangSua = null;
}

btnHuy.onclick = dongForm;
btnDong.onclick = dongForm;

// Them hoac sua san pham
form.onsubmit = async function (event) {
  event.preventDefault();

  let maSP = Number(inputMaSP.value);
  let ten = document.getElementById("tenSP").value.trim();
  let loai = document.getElementById("loaiSP").value.trim();
  let gia = Number(document.getElementById("donGia").value);
  let soLuong = Number(document.getElementById("soLuong").value);
  let moTa = document.getElementById("moTa").value.trim();

  // Kiem tra ma san pham khi them
  if (maSPDangSua === null) {
    if (!Number.isInteger(maSP) || maSP <= 0) {
      alert("Ma san pham phai la so nguyen lon hon 0!");
      inputMaSP.focus();
      return;
    }

    let maDaTonTai = danhSachSanPham.some(function (sp) {
      return Number(sp.maSP) === maSP;
    });

    if (maDaTonTai) {
      alert("Ma san pham nay da ton tai! Vui long nhap ma khac.");
      inputMaSP.focus();
      return;
    }
  }

  if (ten === "" || loai === "") {
    alert("Vui long nhap day du thong tin!");
    return;
  }

  if (!Number.isFinite(gia) || gia <= 0) {
    alert("Gia ban khong hop le!");
    return;
  }

  if (!Number.isInteger(soLuong) || soLuong < 0) {
    alert("So luong khong hop le!");
    return;
  }

  // Tao FormData
  let duLieu = new FormData();

  // Chi gui ma khi them san pham
  if (maSPDangSua === null) {
    duLieu.append("MaSP", maSP);
  }

  duLieu.append("TenSP", ten);
  duLieu.append("LoaiSP", loai);
  duLieu.append("DonGia", gia);
  duLieu.append("SoLuong", soLuong);
  duLieu.append("MoTa", moTa);

  if (inputHinhAnh.files.length > 0) {
    duLieu.append("HinhAnh", inputHinhAnh.files[0]);
  }

  let url = API_URL;
  let method = "POST";

  if (maSPDangSua !== null) {
    url = `${API_URL}/${maSPDangSua}`;
    method = "PUT";
  }

  try {
    let response = await fetch(url, {
      method: method,
      headers: taoHeaders(),
      body: duLieu,
    });

    kiemTraPhanHoi(response);

    if (!response.ok) {
      let loi = await response.text();
      throw new Error(loi);
    }

    if (method === "POST") {
      alert("Them san pham thanh cong!");
    } else {
      alert("Cap nhat san pham thanh cong!");
    }

    dongForm();

    await taiDanhSachSanPham();
  } catch (error) {
    console.error(error);
    alert(error.message);
  }
};

// Sua san pham
function suaSanPham(maSP) {
  let sp = danhSachSanPham.find(function (item) {
    return Number(item.maSP) === Number(maSP);
  });

  if (!sp) {
    alert("Khong tim thay san pham!");
    return;
  }

  maSPDangSua = maSP;

  form.reset();

  document.getElementById("tieuDeForm").innerText = "Sửa sản phẩm";

  // Hien thi ma va khoa khong cho sua
  inputMaSP.value = sp.maSP;
  inputMaSP.disabled = true;

  document.getElementById("tenSP").value = sp.tenSP;
  document.getElementById("loaiSP").value = sp.loaiSP || "";
  document.getElementById("donGia").value = sp.donGia;
  document.getElementById("soLuong").value = sp.soLuong;
  document.getElementById("moTa").value = sp.moTa || "";

  // Hien thi anh cu
  if (sp.hinhAnh) {
    anhXemTruoc.src = layDuongDanAnh(sp.hinhAnh);
    anhXemTruoc.hidden = false;
  } else {
    anhXemTruoc.src = "";
    anhXemTruoc.hidden = true;
  }

  modal.hidden = false;
}

// Xoa san pham
async function xoaSanPham(maSP) {
  let xacNhan = confirm("Ban co chac chan muon xoa san pham nay?");

  if (!xacNhan) {
    return;
  }

  try {
    let response = await fetch(`${API_URL}/${maSP}`, {
      method: "DELETE",
      headers: taoHeaders(),
    });

    kiemTraPhanHoi(response);

    if (!response.ok) {
      throw new Error(await response.text());
    }

    alert("Xoa san pham thanh cong!");

    await taiDanhSachSanPham();
  } catch (error) {
    console.error(error);
    alert(error.message);
  }
}

// Tim kiem san pham
timKiem.addEventListener("input", function () {
  let tuKhoa = this.value.toLowerCase();

  let ketQua = danhSachSanPham.filter(function (sp) {
    return sp.tenSP.toLowerCase().includes(tuKhoa);
  });

  hienThiSanPham(ketQua);
});

// Chay chuong trinh
taiDanhSachSanPham();

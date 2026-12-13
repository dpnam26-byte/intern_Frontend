const API_URL = "https://localhost:7166/api/SanPham";

// Hien thi ten nguoi dang nhap
let hoTen = sessionStorage.getItem("hoTen");

document.getElementById("tenNguoiDung").innerText =
  "Xin chào, " + (hoTen || sessionStorage.getItem("tenDangNhap"));

// Lay tong so san pham
async function taiTongSanPham() {
  try {
    let response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: "Bearer " + sessionStorage.getItem("token"),
      },
    });

    if (response.status === 401) {
      sessionStorage.clear();
      window.location.replace("dangnhap.html");
      return;
    }

    if (!response.ok) {
      throw new Error("Khong the tai san pham");
    }

    let danhSachSanPham = await response.json();

    document.getElementById("tongSanPham").innerText =
      danhSachSanPham.length.toLocaleString("vi-VN");
  } catch (error) {
    console.error(error);

    document.getElementById("tongSanPham").innerText = "Lỗi tải dữ liệu";
  }
}

// Chay chuong trinh
taiTongSanPham();

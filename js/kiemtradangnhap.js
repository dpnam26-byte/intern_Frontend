// Kiem tra dang nhap
function kiemTraDangNhap() {
  const token = sessionStorage.getItem("token");

  if (!token) {
    window.location.replace("dangnhap.html");
    return false;
  }

  return true;
}

// Kiem tra quyen Admin
function laAdmin() {
  return sessionStorage.getItem("quyen") === "Admin";
}

// Kiem tra khi tai trang
kiemTraDangNhap();

// Xu ly khi nguoi dung bam nut Back
window.addEventListener("pageshow", function () {
  kiemTraDangNhap();
});

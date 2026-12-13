function dangXuat() {
  if (confirm("Bạn có chắc chắn muốn đăng xuất không?")) {
    sessionStorage.clear();
    window.location.href = "dangnhap.html";
  }
}

const API_URL = "https://localhost:7166/api/TaiKhoan/dang-nhap";

const form = document.getElementById("formDangNhap");
const thongBao = document.getElementById("thongBao");
const btnDangNhap = document.getElementById("btnDangNhap");

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const tenDangNhap = document.getElementById("tenDangNhap").value.trim();
  const matKhau = document.getElementById("matKhau").value;

  thongBao.textContent = "";
  btnDangNhap.disabled = true;
  btnDangNhap.textContent = "ĐANG KIỂM TRA...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tenDangNhap: tenDangNhap,
        matKhau: matKhau,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        typeof data === "string"
          ? data
          : "Tên đăng nhập hoặc mật khẩu không chính xác.",
      );
    }

    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("maTK", data.maTK);
    sessionStorage.setItem("tenDangNhap", data.tenDangNhap);
    sessionStorage.setItem("hoTen", data.hoTen || "");
    sessionStorage.setItem("quyen", data.quyen);

    thongBao.style.color = "green";
    thongBao.textContent = "Đăng nhập thành công!";

    setTimeout(function () {
      window.location.href = "index.html";
    }, 700);
  } catch (error) {
    thongBao.style.color = "#e74c3c";
    thongBao.textContent = error.message;
  } finally {
    btnDangNhap.disabled = false;
    btnDangNhap.textContent = "ĐĂNG NHẬP";
  }
});

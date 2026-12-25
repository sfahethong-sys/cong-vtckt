# Trang Cổng VTCKT

Trang đăng nhập và chọn phân hệ, chạy trên GitHub Pages. Chỉ có giao diện: tài khoản và dữ liệu nằm ở Apps Script và Google Sheet.

- `cau-hinh.js`: nơi duy nhất cần sửa, dán đường dẫn `/exec` của Apps Script Cổng.
- `quan-tri.html`: ứng dụng quản trị cho điện thoại, dùng chung mã với trang Cổng.
- `logo-nen-dam.png`, `logo-nen-trang.png`, `bieu-tuong-*.png`: logo và biểu tượng của Viện.
- Không đưa vào kho này: danh sách sinh viên, mật khẩu, mã kích hoạt, mã kết nối phân hệ.
- Dùng subdomain: Settings › Pages › Custom domain, sau đó cập nhật địa chỉ ở Sheet `VTCKT_Cong`, menu VTCKT › 2. Khai địa chỉ Cổng.

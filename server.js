const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();

// 1. Cấu hình Middleware
app.use(cors()); // Cho phép FE truy cập vào BE không bị lỗi CORS
app.use(express.json()); // Đọc dữ liệu JSON từ FE gửi lên

// 2. Cấu hình kết nối MySQL (Mặc định của XAMPP)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'quanlykhachsan'
});

db.connect((err) => {
  if (err) {
    console.error('❌ Kết nối MySQL thất bại:', err);
    return;
  }
  console.log('✅ Đã kết nối thành công tới CSDL MySQL!');
});

// ==================== 3. CÁC ĐƯỜNG API ĐƠN GIẢN ====================

// 🔹 API 1: Xử lý Đăng nhập (Login siêu thô sơ)
app.post('/api/login', (req, res) => {
  const { manv, matkhau } = req.body;
  const sql = "SELECT * FROM nhanvien WHERE manv = ? AND matkhau = ?";

  db.query(sql, [manv, matkhau], (err, results) => {
    if (err) return res.status(500).json({ error: "Lỗi Server" });

    if (results.length > 0) {
      // Đăng nhập thành công, trả về thông tin nhân viên đầu tiên tìm thấy
      res.json({ success: true, user: results[0] });
    } else {
      res.status(401).json({ success: false, message: "Sai tài khoản hoặc mật khẩu!" });
    }
  });
});

// 🔹 API 2: Lấy danh sách nhân viên về hiển thị lên Bảng (Read)
app.get('/api/nhanvien', (req, res) => {
  const sql = "SELECT manv, hoten, sdt, email, catruc FROM nhanvien";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// 🔹 API 3: Thêm nhân viên mới từ Form của FE vào Database (Create)
app.post('/api/nhanvien', (req, res) => {
  const { manv, hoten, sdt, email, catruc, matkhau } = req.body;
  const sql = "INSERT INTO nhanvien (manv, hoten, sdt, email, catruc, matkhau) VALUES (?, ?, ?, ?, ?, ?)";

  db.query(sql, [manv, hoten, sdt, email, catruc, matkhau || '123456'], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    // Trả về đúng object vừa thêm để FE cập nhật state
    res.json({ manv, hoten, sdt, email, catruc });
  });
});

// 🔹 API 4: Xóa nhân viên theo mã (Delete)
app.delete('/api/nhanvien/:manv', (req, res) => {
  const { manv } = req.params;
  const sql = "DELETE FROM nhanvien WHERE manv = ?";

  db.query(sql, [manv], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: "Đã xóa nhân viên thành công!" });
  });
});

// 1. API Lấy toàn bộ khách hàng từ MySQL đổ về FE
app.get('/api/khachhang', (req, res) => {
  db.query('SELECT * FROM khachhang', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// 2. API Thêm khách hàng (Lưu dữ liệu vào MySQL)
app.post('/api/khachhang', (req, res) => {
  const { makh, hoten, cccd, sdt, email, gioitinh, diachi, ngaysinh } = req.body;
  const sql = `INSERT INTO khachhang (makh, hoten, cccd, sdt, email, gioitinh, diachi, ngaysinh) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(sql, [makh, hoten, cccd, sdt, email, gioitinh, diachi, ngaysinh], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Thêm khách hàng thành công!', makh });
  });
});

// 3. API Xóa khách hàng vĩnh viễn theo Mã
app.delete('/api/khachhang/:makh', (req, res) => {
  const { makh } = req.params;
  db.query('DELETE FROM khachhang WHERE makh = ?', [makh], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Đã xóa khách hàng thành công!' });
  });
});

// ===================================================================

// 4. Chạy Server ở cổng 5000
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server BE đang chạy mượt mà ở cổng http://localhost:${PORT}`);
});
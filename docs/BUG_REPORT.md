# Báo Cáo Lỗi Phần Mềm (Bug Report) — HW06 API Testing

> **Hệ thống kiểm thử:** EShop Backend (`http://localhost:3000`)  
> **Sinh viên thực hiện:** 23120285  
> **Trang GitHub Issues:** [https://github.com/KozKhoa/TestingSoftware-HW06/issues](https://github.com/KozKhoa/TestingSoftware-HW06/issues)

---

## Tổng hợp 11 Lỗi Phát Hiện (Đã báo cáo trên GitHub Issues)

![Trang GitHub Issues KozKhoa/TestingSoftware-HW06](screenshots/github_issues_page.png)

| Bug ID | Endpoint | Mức độ | Tiêu đề ngắn | Test Cases phát hiện | GitHub Issue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | `POST /api/register` | **Critical** | Lưu và trả về mật khẩu dạng plaintext (`SEC-01`) | `REG-30`, `REG-EXT-04` | [Issue #1](https://github.com/KozKhoa/TestingSoftware-HW06/issues/1) |
| **BUG-02** | `POST /api/register` | **High** | Cho phép đăng ký trùng Email nhiều lần (`FR-01`) | `REG-13`, `REG-34`, `REG-EXT-01`, `REG-EXT-02`, `DDT-08` | [Issue #2](https://github.com/KozKhoa/TestingSoftware-HW06/issues/2) |
| **BUG-03** | `POST /api/register` | **High** | Thiếu validate định dạng Email và mật khẩu mạnh (`FR-01`) | `REG-07`–`12`, `REG-17`–`24`, `REG-EXT-03`, `DDT-05`–`07` | [Issue #3](https://github.com/KozKhoa/TestingSoftware-HW06/issues/3) |
| **BUG-04** | `POST /api/register` | **Medium** | Chấp nhận `name` rỗng, `null`, mảng `[]`, chuỗi 5000 ký tự và XSS (`SEC-04`) | `REG-03`–`06`, `REG-25`, `REG-28`, `REG-31`, `REG-EXT-06` | [Issue #4](https://github.com/KozKhoa/TestingSoftware-HW06/issues/4) |
| **BUG-05** | `POST /api/checkout` | **Critical** | Tin tưởng `total_amount` từ client — lỗ hổng thao túng giá `1 ₫` (`FR-08`) | `CHK-07`–`11`, `CHK-13`–`14`, `CHK-EXT-01`, `CHK-EXT-06` | [Issue #5](https://github.com/KozKhoa/TestingSoftware-HW06/issues/5) |
| **BUG-06** | `POST /api/checkout` | **High** | Không xóa giỏ hàng sau khi checkout thành công (`FR-08`) | `CHK-24`, `CHK-26`, `CHK-EXT-02` | [Issue #6](https://github.com/KozKhoa/TestingSoftware-HW06/issues/6) |
| **BUG-07** | `POST /api/checkout` | **High** | Cho phép checkout khi giỏ hàng hoàn toàn trống (`FR-08`) | `CHK-23`, `CHK-EXT-05` | [Issue #7](https://github.com/KozKhoa/TestingSoftware-HW06/issues/7) |
| **BUG-08** | `POST /api/checkout` | **Medium** | Thiếu validate `shipping_address` và lưu thô payload XSS (`SEC-04`) | `CHK-16`–`22`, `CHK-28`–`29`, `CHK-EXT-04` | [Issue #8](https://github.com/KozKhoa/TestingSoftware-HW06/issues/8) |
| **BUG-09** | `POST /api/admin/coupons` | **Critical** | Thiếu kiểm tra `role='admin'` — User thường tạo được mã Admin (`SEC-03`, `FR-12`) | `CPN-05`, `CPN-EXT-01` | [Issue #9](https://github.com/KozKhoa/TestingSoftware-HW06/issues/9) |
| **BUG-10** | `POST /api/admin/coupons` | **High** | Thiếu validate `type`, `discount_value`, `expired_at` & bẫy JS falsy `0 \|\| 1` (`FR-17`) | `CPN-08`–`15`, `CPN-17`–`19`, `CPN-21`–`22`, `CPN-24`–`32`, `CPN-EXT-02`, `CPN-EXT-03`, `CPN-EXT-05` | [Issue #10](https://github.com/KozKhoa/TestingSoftware-HW06/issues/10) |
| **BUG-11** | `POST /api/admin/coupons` | **Medium** | Trùng `code` trả HTTP `500` và làm lộ `SQLITE_CONSTRAINT` (`Schema`) | `CPN-07`, `CPN-35`, `CPN-EXT-04` | [Issue #11](https://github.com/KozKhoa/TestingSoftware-HW06/issues/11) |

---

## Chi tiết Bằng chứng Thực thi (Screenshots từ Newman)

### 1. Nhóm lỗi `POST /api/register` (BUG-01 → BUG-04)
- **Nguyên nhân gốc (`eshop-sut/backend/server.js:20-30`, `database.js:50-61`):** Hàm xử lý chèn thẳng `name, email, password` vào SQLite mà không băm mật khẩu (`bcrypt`), không đặt `UNIQUE(email)` và không kiểm tra bất kỳ ràng buộc đầu vào nào.
- **Đặc biệt (AI bỏ sót):** `REG-EXT-04` chứng minh qua phản hồi `POST /api/login` rằng mật khẩu `"Password123!"` bị lưu và trả về nguyên bản.

![Evidence Register Bugs](screenshots/bug_register_sec01_validation.png)

### 2. Nhóm lỗi `POST /api/checkout` (BUG-05 → BUG-08)
- **Nguyên nhân gốc (`eshop-sut/backend/server.js:297-309`):** Server lưu trực tiếp `req.body.total_amount` mà không đọc `userCarts[userId]`, không kiểm tra giỏ trống và không gán `userCarts[userId] = []` sau khi tạo đơn.
- **Đặc biệt (AI bỏ sót):** `CHK-EXT-01` chuỗi 3 bước (`POST /api/cart` → `POST /api/checkout` với `total_amount: 1` → `GET /api/orders/:id`) chứng minh đơn hàng thực sự lưu `total_amount = 1` cho iPhone giá `30,000,000 ₫`. `CHK-EXT-02` xác nhận `GET /api/cart` vẫn giữ nguyên toàn bộ sản phẩm.

![Evidence Checkout Bugs](screenshots/bug_checkout_tampering_cart.png)

### 3. Nhóm lỗi `POST /api/admin/coupons` (BUG-09 → BUG-11)
- **Nguyên nhân gốc (`eshop-sut/backend/server.js:457-481`):** Chỉ gắn `authenticateToken` (chỉ kiểm tra chữ ký JWT hợp lệ), không kiểm tra `req.user.role === 'admin'`; dùng `max_uses_per_user || 1` khiến `0` bị ép thành `1`; và trả `res.status(500).json({ error: err.message })` làm lộ tên bảng/cột SQLite khi trùng `code`.

![Evidence Coupon Bugs](screenshots/bug_coupon_sec03_role_500.png)

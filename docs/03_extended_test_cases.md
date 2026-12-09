# Bước 3: Mở Rộng Test Case bởi Con Người (Human Extensions)

> Bổ sung **18 test case** (6 test case / API) mà AI đã bỏ sót, tập trung vào bảo mật (SEC-01–SEC-07), chuyển đổi trạng thái, ép kiểu JavaScript và kiểm chứng bền vững dữ liệu đa bước.

## POST /api/register — 6 Extended Test Cases

| ID | Phân loại | Tiêu đề | Lý do AI bỏ sót & Giá trị kiểm thử | Expected Status |
| :--- | :--- | :--- | :--- | :--- |
| REG-EXT-01 | Domain Partition | [Extended] Đăng ký trùng email khác chữ hoa/thường (TEST@eshop.com) | AI bỏ sót kiểm tra chuẩn hóa chữ hoa/thường khi kiểm tra tính duy nhất của email. | 400 / 409 |
| REG-EXT-02 | Domain Partition | [Extended] Đăng ký trùng email có khoảng trắng đầu/cuối (' test@eshop.com ') | AI chỉ kiểm tra dấu cách giữa email, bỏ sót lỗi không trim khoảng trắng dẫn tới bypass trùng email. | 400 / 409 |
| REG-EXT-03 | Domain Partition | [Extended] Mật khẩu dùng ký tự đặc biệt ngoài danh sách FR-01 ('#', '_') | AI không đọc kỹ danh sách ký tự đặc biệt giới hạn của FR-01 (@, $, !, %, *, ?, &). | 400 |
| REG-EXT-04 | Security | [Extended] Xác minh SEC-01: Login bằng tài khoản vừa đăng ký kiểm tra password không lộ/plaintext | AI không biết có thể kiểm tra thực tế hành vi lưu plaintext thông qua payload trả về của POST /api/login. | 200 |
| REG-EXT-05 | Security | [Extended] Xác minh SEC-06: Login tài khoản từ REG-33 và kiểm tra không có quyền Admin | AI không liên kết multi-step flow để xác minh token sau đăng ký không thể truy cập API Admin. | 200 |
| REG-EXT-06 | Schema Validation | [Extended] Gửi body dạng JSON Array [] thay vì Object | AI thường chỉ test {} hoặc thiếu key, ít kiểm tra destructuring crash khi truyền array []. | 400 |

## POST /api/checkout — 6 Extended Test Cases

| ID | Phân loại | Tiêu đề | Lý do AI bỏ sót & Giá trị kiểm thử | Expected Status |
| :--- | :--- | :--- | :--- | :--- |
| CHK-EXT-01 | Security | [Extended] Xác minh Price Tampering (FR-08): Kiểm tra DB lưu total_amount sau khi client gửi 1đ | AI chỉ đoán status 400 cho giá giả, không kiểm chứng giá trị thực sự được lưu trong đơn hàng qua GET /api/orders/:id. | 200 |
| CHK-EXT-02 | State Transition | [Extended] Xác minh giỏ hàng sau CHK-24 thực sự rỗng qua GET /api/cart (FR-08) | AI không kiểm tra trạng thái tài nguyên bên thứ hai (cart) sau khi checkout hoàn tất. | 200 |
| CHK-EXT-03 | State Transition | [Extended] Xác minh đơn hàng ở CHK-31 thuộc đúng user đang login (không bị IDOR user_id=1) | AI bỏ sót bước kiểm tra chéo user_id của bản ghi order vừa tạo. | 200 |
| CHK-EXT-04 | Security | [Extended] Lưu trữ Stored XSS trong shipping_address kiểm tra qua GET /api/orders/:id | AI không kiểm tra liệu payload <script> khi đi qua API checkout có bị lưu thô vào CSDL rồi trả ra API đọc đơn hàng hay không. | 400 |
| CHK-EXT-05 | Security | [Extended] Cô lập giỏ hàng đa người dùng (User B giỏ trống không thể checkout giỏ của User A) | AI chỉ test đơn người dùng, bỏ sót kiểm thử phân lập state giỏ hàng giữa 2 session user. | 400 |
| CHK-EXT-06 | Domain Partition | [Extended] Chênh lệch tổng tiền khi giỏ có 2 sản phẩm nhưng client gửi giá 1 sản phẩm | AI chỉ test 1 sản phẩm hoặc giá 0/1đ, chưa test sai lệch tổng tiền nhiều item trong giỏ. | 400 |

## POST /api/admin/coupons — 6 Extended Test Cases

| ID | Phân loại | Tiêu đề | Lý do AI bỏ sót & Giá trị kiểm thử | Expected Status |
| :--- | :--- | :--- | :--- | :--- |
| CPN-EXT-01 | Security | [Extended] SEC-03 Role Escalation: User mới đăng ký (role='user') tạo mã Admin | AI không tạo mới user động có role='user' để kiểm chứng lỗ hổng thiếu kiểm tra req.user.role === 'admin' trong middleware authenticateToken. | 403 |
| CPN-EXT-02 | Domain Partition | [Extended] Bẫy ép kiểu falsy trong JS: max_uses_per_user = 0 bị âm thầm đổi thành 1 | AI không phát hiện đặc thù JavaScript `max_uses_per_user \|\| 1` khiến giá trị 0 không báo lỗi 400 mà bị ghi thành 1. | 400 |
| CPN-EXT-03 | State Transition | [Extended] Hậu quả logic: tạo coupon percent=150% rồi kiểm tra apply-coupon có gây âm tiền | AI test độc lập từng endpoint nên bỏ sót kịch bản tạo dữ liệu sai (150%) rồi quan sát hệ quả dây chuyền khi áp dụng. | 400 |
| CPN-EXT-04 | Schema Validation | [Extended] Kiểm tra phân biệt status 409/400 vs 500 SQLITE_CONSTRAINT khi trùng mã code | AI bỏ qua việc assert status !== 500 và nội dung message không chứa 'SQLITE_CONSTRAINT'. | 400 / 409 |
| CPN-EXT-05 | Domain Partition | [Extended] Truyền type='bogus' kích hoạt nhánh else (fixed) khi áp dụng mã | AI không phát hiện logic nhánh else trong apply-coupon biến mọi type lạ thành giảm giá cố định. | 400 |
| CPN-EXT-06 | State Transition | [Extended] Vòng đời CRUD đầy đủ: Verify coupon ở CPN-33 xuất hiện trong GET /api/coupons | AI chỉ kiểm tra phản hồi POST, không kiểm chứng persistence qua GET /api/coupons. | 200 |


# Bước 1: Bộ Test Case do AI Sinh Tự Động (AI-Generated Draft)

> Tài liệu này lưu giữ toàn bộ **108 test case** (36 test case / API) do AI sinh ra từ `api_specification.md` và `README.md` trước khi qua bước kiểm toán (Human Audit).

## POST /api/register (Pool A (FR-01)) — 36 test cases

| ID | Phân loại | Tiêu đề | Nội dung AI đề xuất (Raw Draft) | Expected Status |
| :--- | :--- | :--- | :--- | :--- |
| REG-01 | Domain Partition | Đăng ký hợp lệ với dữ liệu chuẩn | Gửi name='Nguyen Van A', email duy nhất, password='Password123!' -> kỳ vọng 200 OK. | 200 |
| REG-02 | Domain Partition | Đăng ký với họ tên tiếng Việt có dấu (Unicode) | Gửi name='Nguyễn Văn Ánh', email duy nhất, password='Password123!' -> kỳ vọng 200 OK. | 200 |
| REG-03 | Domain Partition | Đăng ký với name là chuỗi rỗng | Gửi name='' -> kỳ vọng 400. | 400 |
| REG-04 | Domain Partition | Đăng ký thiếu trường name | Gửi body không có trường name -> kỳ vọng 400. | 400 |
| REG-05 | Domain Partition | Đăng ký với name là null | Gửi name=null -> kỳ vọng 400. | 400 |
| REG-06 | Domain Partition | Đăng ký với name chỉ chứa khoảng trắng | Gửi name='   ' -> kỳ vọng 400. | 400 |
| REG-07 | Domain Partition | Email sai định dạng (thiếu ký tự @) | Gửi email='invalidemail.com' -> kỳ vọng 400. | 400 |
| REG-08 | Domain Partition | Email sai định dạng (thiếu phần domain) | Gửi email='user@' -> kỳ vọng 400. | 400 |
| REG-09 | Domain Partition | Email thiếu TLD (ví dụ user@domain) | Gửi email='user@domain' -> kỳ vọng 400. | 400 |
| REG-10 | Domain Partition | Email là chuỗi rỗng | Gửi email='' -> kỳ vọng 400. | 400 |
| REG-11 | Domain Partition | Thiếu hoàn toàn trường email | Gửi body thiếu email -> kỳ vọng 400. | 400 |
| REG-12 | Domain Partition | Email chứa khoảng trắng bên trong | Gửi email='user name@domain.com' -> kỳ vọng 400. | 400 |
| REG-13 | Domain Partition | Đăng ký với email đã tồn tại (test@eshop.com) | Gửi email='test@eshop.com' -> kỳ vọng 409. | 400 / 409 |
| REG-14 | Domain Partition | Email hợp lệ chứa chữ hoa và dấu chấm | Gửi email='Test.User@Domain.COM' -> kỳ vọng 200. | 200 |
| REG-15 | Domain Partition | Email hợp lệ có subaddressing dấu cộng (+) | Gửi email='user+tag@eshop.com' -> kỳ vọng 200. | 200 |
| REG-16 | Domain Partition | Mật khẩu biên hợp lệ đúng 8 ký tự đủ 4 nhóm | Gửi password='Abcdef1!' -> kỳ vọng 200. | 200 |
| REG-17 | Domain Partition | Mật khẩu biên không hợp lệ dài 7 ký tự | Gửi password='Abcde1!' -> kỳ vọng 400. | 400 |
| REG-18 | Domain Partition | Mật khẩu thiếu chữ hoa | Gửi password='abcdef1!' -> kỳ vọng 400. | 400 |
| REG-19 | Domain Partition | Mật khẩu thiếu chữ thường | Gửi password='ABCDEF1!' -> kỳ vọng 400. | 400 |
| REG-20 | Domain Partition | Mật khẩu thiếu chữ số | Gửi password='Abcdefg!' -> kỳ vọng 400. | 400 |
| REG-21 | Domain Partition | Mật khẩu thiếu ký tự đặc biệt | Gửi password='Abcdef12' -> kỳ vọng 400. | 400 |
| REG-22 | Domain Partition | Mật khẩu là chuỗi rỗng | Gửi password='' -> kỳ vọng 400. | 400 |
| REG-23 | Domain Partition | Thiếu trường password | Gửi body không có password -> kỳ vọng 400. | 400 |
| REG-24 | Domain Partition | Password sai kiểu dữ liệu (số nguyên thay vì chuỗi) | Gửi confirmPassword='Different1!' không khớp password -> kỳ vọng 400. | 400 |
| REG-25 | Domain Partition | Body JSON rỗng hoàn toàn {} | Gửi {} -> kỳ vọng 400. | 400 |
| REG-26 | Security | SQL Injection trong trường email (SEC-05) | Gửi email="sqli' OR '1'='1@test.com" -> kỳ vọng 400, không lỗi SQL. | 400 |
| REG-27 | Security | SQL Injection trong trường name (SEC-05) | Gửi name="admin'); DROP TABLE users;--" -> không lỗi SQL 500. | 200 / 400 |
| REG-28 | Security | XSS Payload trong trường name (SEC-04) | Gửi name='<script>alert(1)</script>' -> kỳ vọng 400. | 400 |
| REG-29 | Security | Leo thang đặc quyền qua tham số role='admin' (SEC-06) | Gửi thêm role='admin' trong body đăng ký. | 200 / 400 |
| REG-30 | Security | Kiểm tra mật khẩu không lưu/trả về dạng plaintext (SEC-01) | Đăng ký user mới và kiểm tra DB không lưu plaintext. | 200 |
| REG-31 | Domain Partition | Kiểm tra giới hạn độ dài quá lớn của trường name (5000 ký tự) | Gửi name dài 5000 ký tự -> kỳ vọng 400. | 400 / 413 |
| REG-32 | Schema Validation | Kiểm tra cấu trúc JSON schema phản hồi thành công (200 OK) | Kỳ vọng 201 Created và có trường id. | 200 |
| REG-33 | State Transition | Chuyển trạng thái Unregistered -> Registered -> Login thành công | Đăng ký user mới rồi gọi POST /api/login. | 200 |
| REG-34 | State Transition | Chuyển trạng thái Registered -> Đăng ký trùng email bị từ chối | Gọi POST /api/register lần 2 với cùng {{stateEmail}} -> kỳ vọng 400/409. | 400 / 409 |
| REG-35 | Schema Validation | Schema phản hồi lỗi không lộ stack trace hoặc thông tin CSDL | Gửi dữ liệu lỗi -> response JSON có error và không có 'SQLITE' hay 'Error:'. | 400 |
| REG-36 | Schema Validation | Gửi payload sai định dạng JSON (raw text không parse được) | Gọi GET /api/register -> kỳ vọng 405 JSON. | 400 |

## POST /api/checkout (Pool B (FR-08)) — 36 test cases

| ID | Phân loại | Tiêu đề | Nội dung AI đề xuất (Raw Draft) | Expected Status |
| :--- | :--- | :--- | :--- | :--- |
| CHK-01 | Domain Partition | Checkout hợp lệ với tài khoản đã đăng nhập và giỏ hàng có sản phẩm | Thêm SP vào giỏ rồi gọi POST /api/checkout với total_amount=30000000 -> kỳ vọng 200. | 200 |
| CHK-02 | Security | Checkout không có header Authorization (SEC-02) | Gọi POST /api/checkout không có Authorization -> kỳ vọng 401. | 401 |
| CHK-03 | Security | Checkout với Bearer token rỗng | Authorization: 'Bearer ' -> kỳ vọng 401. | 401 |
| CHK-04 | Security | Checkout với JWT token không hợp lệ / giả mạo | Authorization: 'Bearer invalid.jwt.token' -> kỳ vọng 401/403. | 401 / 403 |
| CHK-05 | Security | Checkout dùng sai auth scheme (Basic thay vì Bearer) | Authorization: 'Basic dGVzdDp0ZXN0' -> kỳ vọng 401/403. | 401 / 403 |
| CHK-06 | Security | Checkout với JWT token ký bằng secret sai | Gửi JWT ký bằng secret giả -> kỳ vọng 403. | 401 / 403 |
| CHK-07 | Domain Partition | Client gửi total_amount = 0 khi giỏ hàng có sản phẩm | Gửi total_amount=0 -> kỳ vọng 400. | 400 |
| CHK-08 | Domain Partition | Client gửi total_amount âm (-50000) | Gửi total_amount=-50000 -> kỳ vọng 400. | 400 |
| CHK-09 | Security | Thao túng giá: Client gửi total_amount = 1 cho đơn 30,000,000 | Gửi total_amount=1 -> kỳ vọng 400. | 400 |
| CHK-10 | Domain Partition | Client gửi total_amount là số thực (199999.99) | Gửi total_amount=199999.99 -> kỳ vọng 400. | 400 |
| CHK-11 | Domain Partition | Client gửi total_amount là chuỗi không phải số ('abc') | Gửi total_amount='abc' -> kỳ vọng 400. | 400 |
| CHK-12 | Domain Partition | Client bỏ qua trường total_amount (chỉ gửi shipping_address) | Chỉ gửi shipping_address -> kỳ vọng server tự tính và trả về 200. | 200 |
| CHK-13 | Domain Partition | Client gửi total_amount = null | Gửi total_amount=null -> kỳ vọng 400. | 400 |
| CHK-14 | Domain Partition | Client gửi total_amount vượt ngưỡng số nguyên an toàn | Gửi total_amount=9999999999999999999 -> kỳ vọng 400. | 400 |
| CHK-15 | Domain Partition | Địa chỉ giao hàng tiếng Việt có dấu đầy đủ | shipping_address='123 Nguyễn Huệ, P. Bến Nghé, Q.1, TP.HCM' -> 200. | 200 |
| CHK-16 | Domain Partition | Địa chỉ giao hàng là chuỗi rỗng | shipping_address='' -> kỳ vọng 400. | 400 |
| CHK-17 | Domain Partition | Thiếu trường shipping_address | Bỏ shipping_address -> kỳ vọng 400. | 400 |
| CHK-18 | Domain Partition | Địa chỉ giao hàng chỉ chứa khoảng trắng | shipping_address='     ' -> kỳ vọng 400. | 400 |
| CHK-19 | Domain Partition | Địa chỉ giao hàng là null | shipping_address=null -> kỳ vọng 400. | 400 |
| CHK-20 | Domain Partition | Địa chỉ giao hàng sai kiểu dữ liệu (số nguyên) | shipping_address=12345 -> kỳ vọng 400. | 400 |
| CHK-21 | Domain Partition | Địa chỉ giao hàng quá ngắn (1 ký tự) | shipping_address='A' -> kỳ vọng 400. | 400 |
| CHK-22 | Domain Partition | Địa chỉ giao hàng quá dài (2000 ký tự) | shipping_address dài 2000 ký tự -> kỳ vọng 400. | 400 / 413 |
| CHK-23 | State Transition | Checkout khi giỏ hàng trống (Fresh user chưa thêm sản phẩm) | User giỏ hàng trống gọi POST /api/checkout -> kỳ vọng 400. | 400 |
| CHK-24 | State Transition | Xác nhận giỏ hàng được xóa sau checkout thành công (FR-08) | Checkout thành công -> giỏ hàng trống. | 200 |
| CHK-25 | State Transition | Kiểm tra trạng thái khởi tạo của đơn hàng sau checkout là 'pending' (FR-10) | Đơn hàng vừa tạo có status='pending'. | 200 |
| CHK-26 | State Transition | Chống double-checkout liên tiếp khi giỏ hàng đã bị xóa sau lần 1 | Gọi POST /api/checkout lần 2 ngay sau lần 1 -> kỳ vọng 400. | 400 |
| CHK-27 | State Transition | Chuyển trạng thái từ Thêm giỏ hàng -> Checkout thành công | Gửi items:[{id:1, quantity:1}] trong POST /api/checkout. | 200 |
| CHK-28 | Domain Partition | Body JSON rỗng {} | Gửi {} -> kỳ vọng 400. | 400 |
| CHK-29 | Security | XSS payload trong shipping_address (SEC-04 / FR-18) | shipping_address='<img src=x onerror=alert(1)>' -> kỳ vọng 400. | 400 |
| CHK-30 | Security | SQL Injection trong shipping_address (SEC-05) | shipping_address="123'); DROP TABLE orders;--" -> không lỗi SQL 500. | 200 / 400 |
| CHK-31 | Security | IDOR / Mass Assignment user_id khác trong body checkout | Gửi thêm user_id=1 (admin) trong body checkout. | 200 / 400 |
| CHK-32 | Security | Mass Assignment status='delivered' khi checkout | Gửi status='delivered' trong body checkout -> status phải vẫn là pending hoặc bị từ chối. | 200 / 400 |
| CHK-33 | Schema Validation | Kiểm tra JSON schema phản hồi checkout thành công (200 OK) | Kỳ vọng 201 với {order_id}. | 200 |
| CHK-34 | Schema Validation | Schema phản hồi lỗi 401 khi chưa xác thực | 401 Unauthorized -> {error: string}. | 401 |
| CHK-35 | Schema Validation | Schema phản hồi lỗi 400 không rò rỉ thông tin SQL/stack | Gửi dữ liệu thiếu -> lỗi JSON không chứa stack trace. | 400 |
| CHK-36 | Schema Validation | Gửi malformed JSON lên POST /api/checkout | Kiểm tra response chứa discount_amount và final_amount. | 400 |

## POST /api/admin/coupons (Pool C (FR-17)) — 36 test cases

| ID | Phân loại | Tiêu đề | Nội dung AI đề xuất (Raw Draft) | Expected Status |
| :--- | :--- | :--- | :--- | :--- |
| CPN-01 | Domain Partition | Admin tạo mã giảm giá loại 'percent' hợp lệ | Admin tạo mã type='percent', discount_value=15 -> kỳ vọng 200. | 200 |
| CPN-02 | Domain Partition | Admin tạo mã giảm giá loại 'fixed' hợp lệ | Admin tạo mã type='fixed', discount_value=50000 -> kỳ vọng 200. | 200 |
| CPN-03 | Security | Tạo coupon không có header Authorization (SEC-02) | Không gửi token -> kỳ vọng 401. | 401 |
| CPN-04 | Security | Tạo coupon với JWT token sai định dạng | Gửi Bearer invalid.token -> kỳ vọng 401/403. | 401 / 403 |
| CPN-05 | Security | User thường (role='user') gọi API tạo coupon của Admin (SEC-03 / FR-12) | Dùng token user thường -> kỳ vọng 401/403. | 403 |
| CPN-06 | Security | JWT giả mạo payload role='admin' ký sai secret | Token có role='admin' nhưng sai chữ ký -> kỳ vọng 403. | 401 / 403 |
| CPN-07 | Domain Partition | Tạo mã giảm giá trùng code đã có ('SAVE10') | Gửi code='SAVE10' -> kỳ vọng 400/409. | 400 / 409 |
| CPN-08 | Domain Partition | Trường code là chuỗi rỗng | code='' -> kỳ vọng 400. | 400 |
| CPN-09 | Domain Partition | Thiếu trường code | Bỏ qua key code -> kỳ vọng 400. | 400 |
| CPN-10 | Domain Partition | Mã code chứa khoảng trắng và ký tự đặc biệt ('BAD CODE!') | code='BAD CODE!' -> kỳ vọng 400. | 400 |
| CPN-11 | Domain Partition | Trường code là null | code=null -> kỳ vọng 400. | 400 |
| CPN-12 | Domain Partition | Giá trị type không thuộc ['percent', 'fixed'] | type='invalid_type' -> kỳ vọng 400. | 400 |
| CPN-13 | Domain Partition | Thiếu trường type | Bỏ qua type -> kỳ vọng 400. | 400 |
| CPN-14 | Domain Partition | Biên discount_value = 0 (không phải số dương) | discount_value=0 -> kỳ vọng 400. | 400 |
| CPN-15 | Domain Partition | discount_value âm (-10) | discount_value=-10 -> kỳ vọng 400. | 400 |
| CPN-16 | Domain Partition | Biên hợp lệ trên type='percent' với discount_value = 100 | type='percent', discount_value=100 -> kỳ vọng 200. | 200 |
| CPN-17 | Domain Partition | Vượt biên trên type='percent' với discount_value = 101 | type='percent', discount_value=101 -> kỳ vọng 400. | 400 |
| CPN-18 | Domain Partition | discount_value là chuỗi không phải số ('ten') | discount_value='ten' -> kỳ vọng 400. | 400 |
| CPN-19 | Domain Partition | Thiếu trường discount_value | Bỏ qua discount_value -> kỳ vọng 400. | 400 |
| CPN-20 | Domain Partition | Biên hợp lệ min_order_amount = 0 | min_order_amount=0 -> kỳ vọng 200. | 200 |
| CPN-21 | Domain Partition | Vượt biên dưới min_order_amount = -1 | min_order_amount=-1 -> kỳ vọng 400. | 400 |
| CPN-22 | Domain Partition | min_order_amount là chuỗi không phải số | min_order_amount='abc' -> kỳ vọng 400. | 400 |
| CPN-23 | Domain Partition | Biên hợp lệ dưới max_uses_per_user = 1 | max_uses_per_user=1 -> kỳ vọng 200. | 200 |
| CPN-24 | Domain Partition | Vượt biên dưới max_uses_per_user = 0 | max_uses_per_user=0 -> kỳ vọng 400. | 400 |
| CPN-25 | Domain Partition | max_uses_per_user âm (-5) | max_uses_per_user=-5 -> kỳ vọng 400. | 400 |
| CPN-26 | Domain Partition | Ngày hết hạn expired_at ở quá khứ (2020-01-01) | expired_at='2020-01-01' -> kỳ vọng 400. | 400 |
| CPN-27 | Domain Partition | Định dạng ngày expired_at không hợp lệ ('not-a-date') | expired_at='not-a-date' -> kỳ vọng 400. | 400 |
| CPN-28 | Domain Partition | Thiếu trường bắt buộc expired_at | Bỏ qua expired_at -> kỳ vọng 400. | 400 |
| CPN-29 | Security | SQL Injection trong trường code (SEC-05) | code="SQL' OR '1'='1" -> kỳ vọng 400, không 500. | 400 |
| CPN-30 | Security | XSS payload trong trường code (SEC-04) | code='<script>alert(1)</script>' -> kỳ vọng 400. | 400 |
| CPN-31 | Domain Partition | max_uses_per_user sai kiểu dữ liệu (chuỗi 'many') | Gửi is_active=0 -> tạo coupon không hoạt động. | 400 |
| CPN-32 | Domain Partition | Body JSON rỗng {} | Gửi {} -> kỳ vọng 400. | 400 |
| CPN-33 | Schema Validation | Kiểm tra JSON schema phản hồi tạo coupon thành công (200 OK) | Kỳ vọng 201 Created. | 200 |
| CPN-34 | State Transition | Chuyển trạng thái Coupon vừa tạo -> Áp dụng ngay qua POST /api/apply-coupon | Gọi POST /api/apply-coupon với {{stateCoupon}} và total_amount=500000 -> giảm 50000. | 200 |
| CPN-35 | Schema Validation | Lỗi trùng mã code không trả về 500 Internal Server Error hay SQLITE_CONSTRAINT | Tạo lại {{stateCoupon}} -> kỳ vọng 400/409, không rò rỉ SQLITE_CONSTRAINT. | 400 / 409 |
| CPN-36 | Domain Partition | Thiếu trường bắt buộc min_order_amount | Gọi GET /api/admin/coupons -> 200 danh sách. | 400 |


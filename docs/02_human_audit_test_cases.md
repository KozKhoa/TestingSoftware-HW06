# Bước 2: Kiểm Toán và Hiệu Chỉnh Test Case (Human Audit)

> Sinh viên (MSSV: 23120285) rà soát toàn bộ **108 test case** do AI sinh, gắn nhãn `VALID` / `INVALID` / `INCOMPLETE`, giải thích lý do và hiệu chỉnh lại.

## Thống kê kết quả Audit

- **Tổng số test case AI sinh:** 108
- **VALID:** 88
- **INCOMPLETE (đã bổ sung/chuẩn hóa):** 14
- **INVALID (đã loại bỏ lỗi sai spec & thay thế):** 6

## POST /api/register (VALID: 28, INCOMPLETE: 6, INVALID: 2)

| ID | Trạng thái Audit | Lý do & Nội dung hiệu chỉnh của con người | Expected (Sau hiệu chỉnh) |
| :--- | :--- | :--- | :--- |
| REG-01 | **VALID** | Đầy đủ name, email hợp lệ, password mạnh theo FR-01 và kiểm tra schema trả về. | 200 |
| REG-02 | **VALID** | Kiểm tra hỗ trợ UTF-8 hợp lệ cho tên người dùng Việt Nam. | 200 |
| REG-03 | **INCOMPLETE** | AI chỉ kiểm tra HTTP 400, thiếu kiểm tra cấu trúc JSON error và xác nhận không tạo user rỗng. | 400 |
| REG-04 | **VALID** | Họ tên là trường bắt buộc theo FR-01. | 400 |
| REG-05 | **VALID** | Kiểm tra kiểu dữ liệu không hợp lệ (null) cho trường bắt buộc name. | 400 |
| REG-06 | **VALID** | Chuỗi toàn khoảng trắng không phải họ tên hợp lệ. | 400 |
| REG-07 | **VALID** | FR-01 yêu cầu email đúng định dạng user@domain.com. | 400 |
| REG-08 | **VALID** | Phân vùng email không hợp lệ thiếu tên miền sau @. | 400 |
| REG-09 | **VALID** | Định dạng chuẩn yêu cầu tên miền có đuôi TLD. | 400 |
| REG-10 | **VALID** | Email là bắt buộc theo FR-01. | 400 |
| REG-11 | **VALID** | Kiểm tra bắt buộc có trường email trong JSON body. | 400 |
| REG-12 | **VALID** | Địa chỉ email không được phép chứa dấu cách. | 400 |
| REG-13 | **INCOMPLETE** | AI chỉ ghi nhận lỗi 409 nhưng không kiểm tra cả 400/409 và thông báo lỗi JSON hợp lệ. | 400 / 409 |
| REG-14 | **VALID** | RFC 5322 cho phép chữ hoa và dấu chấm ở local-part. | 200 |
| REG-15 | **VALID** | Phân vùng hợp lệ mở rộng cho email có ký tự '+'. | 200 |
| REG-16 | **VALID** | Giá trị biên dưới hợp lệ (8 ký tự, hoa/thường/số/đặc biệt). | 200 |
| REG-17 | **VALID** | Giá trị biên dưới không hợp lệ (< 8 ký tự theo FR-01). | 400 |
| REG-18 | **VALID** | FR-01 bắt buộc ít nhất 1 chữ hoa. | 400 |
| REG-19 | **VALID** | FR-01 bắt buộc ít nhất 1 chữ thường. | 400 |
| REG-20 | **VALID** | FR-01 bắt buộc ít nhất 1 chữ số. | 400 |
| REG-21 | **VALID** | FR-01 bắt buộc ít nhất 1 ký tự đặc biệt trong nhóm @ $ ! % * ? &. | 400 |
| REG-22 | **VALID** | Mật khẩu rỗng vi phạm điều kiện bắt buộc và độ dài tối thiểu. | 400 |
| REG-23 | **VALID** | Mật khẩu là tham số bắt buộc của endpoint. | 400 |
| REG-24 | **INVALID** | AI ban đầu sinh test confirmPassword không khớp cho API /api/register, nhưng api_specification.md §1.1 chỉ định nghĩa 3 trường name, email, password (confirmPassword chỉ có ở UI). Đã sửa thành test kiểu dữ liệu password là number. | 400 |
| REG-25 | **VALID** | Kiểm tra từ chối request thiếu toàn bộ tham số bắt buộc. | 400 |
| REG-26 | **VALID** | Kiểm tra SEC-05: không lỗi SQL 500 và từ chối email không hợp lệ. | 400 |
| REG-27 | **VALID** | Parameterized query phải giữ an toàn bảng users khi name chứa payload SQL. | 200 / 400 |
| REG-28 | **INCOMPLETE** | AI chỉ kiểm tra status 200/400, chưa kiểm tra dữ liệu trả về hoặc từ chối script tag. | 400 |
| REG-29 | **INCOMPLETE** | AI chỉ assert status 200 hoặc 400 mà không kiểm tra role thực tế của tài khoản sau đăng ký. | 200 / 400 |
| REG-30 | **INCOMPLETE** | AI chỉ viết ghi chú chung chung 'kiểm tra DB hash', không có bước gọi API xác thực lại sau đăng ký. Đã bổ sung chuỗi verify qua POST /api/login. | 200 |
| REG-31 | **VALID** | Kiểm tra DoS/overflow đầu vào với chuỗi cực dài. | 400 / 413 |
| REG-32 | **INCOMPLETE** | AI kỳ vọng HTTP 201 Created, nhưng api_specification.md §1.1 quy định rõ 200 OK với {message, id}. Đã sửa status 200 và kiểm tra kiểu dữ liệu từng trường. | 200 |
| REG-33 | **VALID** | Kiểm chứng trạng thái tài khoản mới tạo có thể đăng nhập ngay. | 200 |
| REG-34 | **VALID** | Sau khi email đã đăng ký ở REG-33, gọi lại cùng email phải bị chặn. | 400 / 409 |
| REG-35 | **VALID** | Phản hồi lỗi phải là JSON chuẩn có key error, không chứa SQLITE/stack trace. | 400 |
| REG-36 | **INVALID** | AI sinh test GET /api/register kỳ vọng 405 Method Not Allowed dạng JSON, không phù hợp với đặc tả Express mặc định (trả 404 HTML). Đã sửa thành gửi JSON malformed để kiểm tra xử lý lỗi body-parser. | 400 |

## POST /api/checkout (VALID: 29, INCOMPLETE: 5, INVALID: 2)

| ID | Trạng thái Audit | Lý do & Nội dung hiệu chỉnh của con người | Expected (Sau hiệu chỉnh) |
| :--- | :--- | :--- | :--- |
| CHK-01 | **VALID** | Đáp ứng đủ điều kiện đăng nhập, giỏ hàng có sản phẩm và địa chỉ giao hàng hợp lệ. | 200 |
| CHK-02 | **VALID** | FR-08 & SEC-02: chỉ người dùng đã đăng nhập mới được thanh toán. | 401 |
| CHK-03 | **VALID** | Kiểm tra phân tích header 'Bearer ' rỗng. | 401 |
| CHK-04 | **VALID** | JWT sai chữ ký phải bị từ chối với 401 hoặc 403. | 401 / 403 |
| CHK-05 | **VALID** | Middleware chỉ chấp nhận Bearer token. | 401 / 403 |
| CHK-06 | **VALID** | Token hợp lệ cấu trúc nhưng sai chữ ký phải bị từ chối. | 401 / 403 |
| CHK-07 | **INCOMPLETE** | AI chỉ kiểm tra status 400, bỏ sót quy tắc FR-08: hoặc từ chối 400, hoặc nếu thành công 200 thì server phải tự tính lại total_amount từ giỏ hàng (không được lưu 0). | 400 |
| CHK-08 | **VALID** | Tổng tiền thanh toán không bao giờ được âm. | 400 |
| CHK-09 | **VALID** | FR-08 quy định không chấp nhận total_amount từ client để tránh gian lận giá. | 400 |
| CHK-10 | **VALID** | Tiền VNĐ (₫) trong hệ thống dùng số nguyên dương. | 400 |
| CHK-11 | **VALID** | Sai kiểu dữ liệu cho trường số tiền. | 400 |
| CHK-12 | **VALID** | Nếu server tự tính từ giỏ hàng, request phải thành công với tổng tiền đúng (hoặc từ chối 400 nếu bắt buộc), không được lưu NULL. | 200 |
| CHK-13 | **VALID** | Không được lưu total_amount=NULL vào bảng orders. | 400 |
| CHK-14 | **VALID** | Kiểm tra giới hạn biên trên cho tổng tiền. | 400 |
| CHK-15 | **VALID** | Hỗ trợ ký tự UTF-8 tiếng Việt cho địa chỉ giao hàng. | 200 |
| CHK-16 | **VALID** | Địa chỉ giao hàng là thông tin bắt buộc khi đặt hàng. | 400 |
| CHK-17 | **VALID** | Không thể giao hàng khi thiếu địa chỉ. | 400 |
| CHK-18 | **VALID** | Chuỗi khoảng trắng không phải địa chỉ hợp lệ. | 400 |
| CHK-19 | **VALID** | Kiểm tra null validation cho shipping_address. | 400 |
| CHK-20 | **VALID** | shipping_address phải là string. | 400 |
| CHK-21 | **VALID** | Biên dưới không hợp lệ cho địa chỉ giao hàng thực tế. | 400 |
| CHK-22 | **VALID** | Kiểm tra biên trên độ dài chuỗi địa chỉ. | 400 / 413 |
| CHK-23 | **VALID** | Không thể tạo đơn hàng nếu giỏ hàng đang trống. | 400 |
| CHK-24 | **INCOMPLETE** | AI chỉ test POST /api/checkout 200 mà quên bước gọi GET /api/cart kiểm tra giỏ hàng rỗng. Đã gắn cờ lưu order để kiểm tra ở bước kế tiếp. | 200 |
| CHK-25 | **INCOMPLETE** | AI không gọi GET /api/orders/:id để xác minh status === 'pending'. Đã sửa thành request kiểm tra chi tiết đơn hàng vừa tạo ở CHK-24. | 200 |
| CHK-26 | **VALID** | Sau CHK-24, giỏ hàng phải trống nên checkout lần 2 ngay lập tức phải bị từ chối 400. | 400 |
| CHK-27 | **INVALID** | AI ban đầu truyền mảng items trực tiếp vào body POST /api/checkout, sai đặc tả §4.3 (chỉ nhận total_amount và shipping_address, items lấy từ POST /api/cart). Đã sửa lại theo đúng luồng spec. | 200 |
| CHK-28 | **VALID** | Thiếu dữ liệu đặt hàng phải bị từ chối. | 400 |
| CHK-29 | **INCOMPLETE** | AI chỉ kiểm tra status, không kiểm tra từ chối hoặc sanitize XSS. | 400 |
| CHK-30 | **VALID** | Đảm bảo parameterized query không gây lỗi 500 hoặc phá bảng orders. | 200 / 400 |
| CHK-31 | **VALID** | Đơn hàng phải gắn với req.user.id từ JWT, không theo user_id giả mạo trong body. | 200 / 400 |
| CHK-32 | **VALID** | Client không được phép tạo đơn hàng trực tiếp ở trạng thái delivered (bỏ qua FR-10). | 200 / 400 |
| CHK-33 | **INCOMPLETE** | AI kỳ vọng HTTP 201 và key order_id (snake_case), nhưng thực tế API trả 200 OK và key orderId (camelCase). Đã sửa khớp với đặc tả thực tế. | 200 |
| CHK-34 | **VALID** | Phải trả JSON có thuộc tính error. | 401 |
| CHK-35 | **VALID** | Đảm bảo không lộ chi tiết kỹ thuật khi dữ liệu không hợp lệ. | 400 |
| CHK-36 | **INVALID** | AI kỳ vọng response checkout có discount_amount và final_amount (đó là schema của /api/apply-coupon). Đã sửa thành test malformed JSON -> 400. | 400 |

## POST /api/admin/coupons (VALID: 31, INCOMPLETE: 3, INVALID: 2)

| ID | Trạng thái Audit | Lý do & Nội dung hiệu chỉnh của con người | Expected (Sau hiệu chỉnh) |
| :--- | :--- | :--- | :--- |
| CPN-01 | **VALID** | Đầy đủ các trường bắt buộc của FR-17 với token Admin hợp lệ. | 200 |
| CPN-02 | **VALID** | Phân vùng hợp lệ cho loại giảm giá cố định (fixed). | 200 |
| CPN-03 | **VALID** | Endpoint Admin bắt buộc phải xác thực JWT. | 401 |
| CPN-04 | **VALID** | Token rác phải bị từ chối. | 401 / 403 |
| CPN-05 | **INCOMPLETE** | AI ghi 401 hoặc 403; nhưng theo chuẩn HTTP & SEC-03, user đã xác thực hợp lệ nhưng thiếu quyền phải trả chính xác 403 Forbidden. | 403 |
| CPN-06 | **VALID** | Kiểm tra xác minh chữ ký JWT ở backend. | 401 / 403 |
| CPN-07 | **VALID** | FR-17 yêu cầu code phải duy nhất; trả lỗi 400/409, không trả 500. | 400 / 409 |
| CPN-08 | **VALID** | code là trường bắt buộc theo FR-17. | 400 |
| CPN-09 | **VALID** | Không có code không thể tạo coupon. | 400 |
| CPN-10 | **VALID** | Mã giảm giá phải hợp lệ dạng alphanumeric. | 400 |
| CPN-11 | **VALID** | Không chấp nhận code=null. | 400 |
| CPN-12 | **VALID** | FR-17 chỉ hỗ trợ 2 loại percent và fixed. | 400 |
| CPN-13 | **VALID** | type là trường bắt buộc theo FR-17. | 400 |
| CPN-14 | **VALID** | FR-17 quy định discount_value phải là số dương (> 0). | 400 |
| CPN-15 | **VALID** | Giá trị giảm âm có thể làm tăng tiền đơn hàng khi checkout. | 400 |
| CPN-16 | **VALID** | Giảm tối đa 100% là biên trên hợp lệ. | 200 |
| CPN-17 | **VALID** | Phần trăm giảm giá > 100% gây âm final_amount. | 400 |
| CPN-18 | **VALID** | Sai kiểu dữ liệu cho discount_value. | 400 |
| CPN-19 | **VALID** | discount_value là bắt buộc theo FR-17. | 400 |
| CPN-20 | **VALID** | FR-17 quy định min_order_amount >= 0. | 200 |
| CPN-21 | **VALID** | min_order_amount không được âm (< 0). | 400 |
| CPN-22 | **VALID** | Sai kiểu dữ liệu cho min_order_amount. | 400 |
| CPN-23 | **VALID** | FR-17 quy định max_uses_per_user >= 1. | 200 |
| CPN-24 | **INCOMPLETE** | AI chỉ kiểm tra 400 nhưng chưa lưu ý lỗi tiềm ẩn ép kiểu `0 \|\| 1` trong JS biến 0 thành 1 thay vì báo lỗi. | 400 |
| CPN-25 | **VALID** | Số lượt dùng tối đa không thể âm. | 400 |
| CPN-26 | **VALID** | Không hợp lý khi tạo mới mã giảm giá đã hết hạn từ quá khứ. | 400 |
| CPN-27 | **VALID** | Chuỗi ngày sai định dạng gây lỗi so sánh Date khi apply-coupon. | 400 |
| CPN-28 | **VALID** | FR-17 yêu cầu expired_at là trường bắt buộc. | 400 |
| CPN-29 | **VALID** | Parameterized query phải ngăn chặn lỗi SQL 500. | 400 |
| CPN-30 | **VALID** | Mã giảm giá chứa thẻ script phải bị từ chối. | 400 |
| CPN-31 | **INVALID** | AI truyền is_active=0 kỳ vọng tạo mã bị khóa, nhưng api_specification.md §6.4 không có trường is_active trong request body. Đã sửa thành test kiểu dữ liệu sai cho max_uses_per_user. | 400 |
| CPN-32 | **VALID** | Thiếu toàn bộ trường bắt buộc. | 400 |
| CPN-33 | **INCOMPLETE** | AI kỳ vọng HTTP 201 Created, nhưng API EShop trả 200 OK với {message: 'Coupon created', id: <number>}. Đã chuẩn hóa theo spec. | 200 |
| CPN-34 | **VALID** | Xác nhận mã giảm giá tạo ở CPN-33 có hiệu lực ngay trong luồng nghiệp vụ. | 200 |
| CPN-35 | **VALID** | Lỗi nghiệp vụ trùng khóa phải trả 400/409 sạch sẽ. | 400 / 409 |
| CPN-36 | **INVALID** | AI sinh nhầm request GET /api/admin/coupons (không tồn tại trong api_specification.md; danh sách mã là GET /api/coupons). Đã thay bằng test thiếu min_order_amount theo FR-17. | 400 |


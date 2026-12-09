# Kiểm Toán Tài Liệu OpenAPI (`docs/openapi.yaml`)

> Chuyển đổi đặc tả API EShop từ `eshop-sut/api_specification.md` sang chuẩn **OpenAPI 3.0.3** (`docs/openapi.yaml`) và kiểm toán đối chiếu với tài liệu nghiệp vụ `eshop-sut/README.md`.

## Các điểm kiểm toán đã bổ sung / sửa lỗi so với tài liệu gốc

| STT | Endpoint | Thiếu sót trong `api_specification.md` gốc | Biện pháp kiểm toán trong `docs/openapi.yaml` |
| :--- | :--- | :--- | :--- |
| 1 | `POST /api/register` | Không mô tả mã lỗi `400`/`409`, không ghi ràng buộc độ dài `name` và regex mật khẩu mạnh của `FR-01`. | Bổ sung `pattern` mật khẩu mạnh, `minLength`/`maxLength`, và schema `400`/`409` `ErrorResponse`. |
| 2 | `POST /api/checkout` | Không ghi chú yêu cầu `FR-08` (backend tự tính lại `total_amount` từ giỏ hàng) và thiếu phản hồi `401`/`400`. | Bổ sung `security: bearerAuth`, `required: [shipping_address]`, mô tả `FR-08` & `FR-10`, các mã lỗi `400`/`401`. |
| 3 | `POST /api/admin/coupons` | Không nêu rõ mã lỗi `403` cho user thường (`SEC-03`/`FR-12`) và enum `type: [percent, fixed]`, giới hạn `min_order_amount >= 0`, `max_uses_per_user >= 1`. | Chuẩn hóa `enum`, `minimum` theo `FR-17`, và bổ sung đầy đủ `400`, `401`, `403`, `409`. |
| 4 | Toàn bộ API | Thiếu khai báo header `X-Student-Id` phục vụ kiểm thử học phần. | Bổ sung `components.parameters.StudentIdHeader` tham chiếu vào 3 API mục tiêu. |

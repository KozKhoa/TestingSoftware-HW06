# Danh Sách Tính Năng Postman & Newman Đã Sử Dụng

1. **Collections & Nested Folders:** Tổ chức phân cấp rõ ràng trong `postman/EShop_HW06_Collection.json` (`00 - Setup & Authentication`, `01 - Pool A: POST /api/register`, `02 - Pool B: POST /api/checkout`, `03 - Pool C: POST /api/admin/coupons`).
2. **Environments & Variables:** Sử dụng `postman/EShop_Local_Environment.json` (`baseUrl`, `studentId`, `userEmail`, `adminEmail`, `userToken`, `adminToken`, `freshUserToken`, `lastOrderId`, `tamperOrderId`, `stateCoupon`) kết hợp Collection Variables (`studentId`).
3. **Collection-level Pre-request Script:** Tự động gắn header `X-Student-Id: 23120285` vào mọi request qua `pm.request.headers.upsert(...)` và in log kiểm chứng ra Console.
4. **Request-level Pre-request Scripts & `pm.sendRequest()`:** Sinh dữ liệu động không trùng (`dynEmail`, `dynCoupon`, `stateEmail`) và gọi API phụ trợ (`POST /api/cart`, `POST /api/checkout`) để thiết lập trạng thái trước khi test chính chạy.
5. **Chai Assertions & Collection-level Test Scripts:** Kiểm tra đồng bộ header `X-Student-Id`, thời gian phản hồi `< 2000ms`, mã HTTP status, và thông điệp lỗi không rò rỉ `SQLITE_`/stack trace.
6. **JSON Schema Validation (`tv4`):** Kiểm chứng cấu trúc phản hồi thành công khớp chính xác schema (`message`, `id`/`orderId`, kiểu `integer`/`string`, không chứa `password`).
7. **Data-Driven Testing (Collection Runner / CSV):** Chạy `postman/EShop_Register_DDT_Collection.json` kết hợp file dữ liệu `postman/data/register-ddt.csv` (8 bộ dữ liệu biên & tương đương) qua `pm.iterationData.get(...)`.
8. **Request Chaining:** Lưu biến từ bước trước (`SETUP-01`..`04`, `REG-33` → `REG-EXT-05`, `CHK-24` → `CHK-25`, `CPN-33` → `CPN-34` → `CPN-EXT-06`) để kiểm thử luồng trạng thái đa bước.
9. **Newman CLI & `htmlextra` Reporter:** Tự động hóa chạy bộ kiểm thử trên CLI và xuất báo cáo HTML tương tác (`reports/newman-report.html`, `reports/newman-ddt-report.html`), tích hợp vào GitHub Actions CI/CD.

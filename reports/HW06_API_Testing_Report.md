# BÁO CÁO BÀI TẬP THỰC HÀNH HW06: KIỂM THỬ API (API TESTING)

- **Môn học:** Kiểm thử phần mềm
- **Mã bài tập:** HW06-AI
- **Sinh viên thực hiện:** 23120285 (`@KozKhoa`)
- **Hệ thống kiểm thử (SUT):** EShop Backend API (`http://localhost:3000`) — [ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut)
- **Repository nộp bài:** [https://github.com/KozKhoa/TestingSoftware-HW06](https://github.com/KozKhoa/TestingSoftware-HW06)
- **Ngày hoàn thành:** 2026-12-09

---

## 1. Lựa Chọn 3 API Kiểm Thử (Không Trùng Nhóm)

Các thành viên khác trong nhóm đã lựa chọn:
- **Thành viên 1:** `POST /api/login` (Pool A), `POST /api/apply-coupon` (Pool B), `PUT /api/admin/orders/:id/status` (Pool C).
- **Thành viên 2:** `PUT /api/users/me` (Pool A), `PUT /api/orders/:id/cancel` (Pool B), `POST /api/products` (Pool C).

Do đó, bài làm chọn **3 API hoàn toàn riêng biệt**, mỗi Pool 1 API:

| Pool | Feature | Endpoint lựa chọn | Lý do & Trọng tâm kiểm thử |
| :--- | :--- | :--- | :--- |
| **Pool A** | FR-01: Đăng ký tài khoản | `POST /api/register` | Phân vùng tham số `name`, `email`, `password` (mật khẩu mạnh), kiểm tra trùng email, bảo mật `SEC-01` (plaintext), `SEC-04` (XSS), `SEC-05` (SQLi), `SEC-06` (leo thang `role='admin'`). |
| **Pool B** | FR-08: Thanh toán (Checkout) | `POST /api/checkout` | Kiểm chứng quy tắc tính lại `total_amount` phía server (chống price tampering), xác thực JWT (`SEC-02`), giỏ hàng trống, xóa giỏ sau checkout, khởi tạo trạng thái `pending` (`FR-10`), `shipping_address` XSS (`SEC-04`). |
| **Pool C** | FR-17: Quản lý Mã giảm giá | `POST /api/admin/coupons` | Kiểm tra kiểm soát truy cập Admin (`FR-12`, `SEC-03`), phân vùng `code`, `type`, `discount_value`, `min_order_amount`, `expired_at`, `max_uses_per_user`, trùng mã `409` vs `500`, và chuyển trạng thái sang `POST /api/apply-coupon`. |

---

## 2. Quy Trình AI-First: Generate → Audit → Extend

### 2.1. Bước 1: Sinh Test Case theo Từng Bước với AI (Generate)
- Áp dụng chiến lược **AI-First theo từng bước** dựa trên `eshop-sut/api_specification.md` và `eshop-sut/README.md`:
  1. Trích xuất tham số, kiểu dữ liệu, ràng buộc nghiệp vụ (`FR-01`, `FR-08`, `FR-12`, `FR-17`) và yêu cầu bảo mật (`SEC-01`–`SEC-07`).
  2. Sinh **36 test cases / API** (tổng **108 test cases**) bao phủ đủ 4 nhóm: Domain Partitions, State Transitions, Security, và Schema Validation.
- Chi tiết toàn bộ bản nháp thô: [`docs/01_ai_generated_test_cases.md`](../docs/01_ai_generated_test_cases.md).

### 2.2. Bước 2: Kiểm Toán bởi Con Người (Human Audit)
Mỗi test case do AI sinh đều được rà soát và gắn nhãn `VALID` / `INVALID` / `INCOMPLETE`:

| API Endpoint | AI Generated | `VALID` | `INCOMPLETE` | `INVALID` | Điểm hiệu chỉnh tiêu biểu |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `POST /api/register` | 36 | 28 | 6 | 2 | Loại bỏ `confirmPassword` không có trong spec backend (`REG-24`); sửa `201` thành `200 OK` (`REG-32`); thay `GET /api/register` bằng malformed JSON (`REG-36`); bổ sung verify `SEC-01` & `SEC-06`. |
| `POST /api/checkout` | 36 | 29 | 5 | 2 | Loại bỏ `items` array khỏi body spec (`CHK-27`) và schema `discount_amount` nhầm với `/apply-coupon` (`CHK-36`); sửa `201`/`order_id` thành `200`/`orderId` (`CHK-33`); bổ sung verify cart & `pending`. |
| `POST /api/admin/coupons` | 36 | 31 | 3 | 2 | Loại bỏ `is_active` khỏi request body (`CPN-31`) và `GET /api/admin/coupons` sai route (`CPN-36`); siết `401/403` thành đúng `403` cho user thường (`CPN-05`); lưu ý bẫy `0 \|\| 1` (`CPN-24`). |
| **Tổng cộng** | **108** | **88** | **14** | **6** | **100% test cases đã được chuẩn hóa trước khi chạy.** |

Chi tiết từng case: [`docs/02_human_audit_test_cases.md`](../docs/02_human_audit_test_cases.md).

### 2.3. Bước 3: Mở Rộng bởi Con Người (Human Extensions)
Bổ sung **18 test cases** (6 cases / API) tập trung vào các kịch bản AI bỏ sót do đặc thù ngữ nghĩa ngôn ngữ và phụ thuộc đa endpoint ([`docs/03_extended_test_cases.md`](../docs/03_extended_test_cases.md)):
- **`POST /api/register` (`REG-EXT-01`..`06`):** Bypass trùng email khác chữ hoa (`TEST@eshop.com`) và khoảng trắng đầu/cuối; ký tự đặc biệt ngoài allowlist (`#`); xác minh `SEC-01` qua `POST /api/login` (`user.password` plaintext); chuỗi kiểm tra `role='user'` sau đăng ký; gửi body mảng JSON `[]`.
- **`POST /api/checkout` (`CHK-EXT-01`..`06`):** Chuỗi 3 bước kiểm chứng price tampering `1 ₫` lưu trong `orders` (`GET /api/orders/:id`); kiểm tra `GET /api/cart` còn item sau checkout; kiểm tra ownership `user_id` chống IDOR; Stored XSS `shipping_address`; cô lập giỏ hàng 2 user; chênh lệch giá nhiều item.
- **`POST /api/admin/coupons` (`CPN-EXT-01`..`06`):** Leo thang đặc quyền từ user mới (`SEC-03`); bẫy JavaScript falsy `max_uses_per_user = 0 || 1`; `percent = 150%`; lỗi `500 SQLITE_CONSTRAINT` khi trùng `BIGBUY`; `type = "bogus"` kích hoạt nhánh `else` tính thành `fixed`; kiểm chứng persistence qua `GET /api/coupons`.

---

## 3. Thực Thi Kiểm Thử với Postman & Newman

### 3.1. Bằng chứng Header `X-Student-Id: 23120285` & Tính năng Postman
- Collection-level Pre-request Script tự động gắn `X-Student-Id: 23120285` vào **100% request** gửi tới `http://localhost:3000`, đồng thời Collection Test Script khẳng định header tồn tại trên mỗi request.
- Đầy đủ danh sách tính năng Postman đã khai thác xem tại [`docs/POSTMAN_FEATURES.md`](../docs/POSTMAN_FEATURES.md).

![Pre-request X-Student-Id Evidence](../docs/screenshots/pre_request_x_student_id.png)

### 3.2. Kết quả Chạy Newman Toàn Bộ (126 API Test Cases + 4 Setup)
- **Tổng số item thực thi:** 130 items (162 HTTP requests tính cả `pm.sendRequest()` trong Pre-request), **516 assertions** (349 passed, 167 failed), thời gian chạy `2.8s` trên `http://localhost:3000`.
- **Kết quả theo API:**
  - `POST /api/register` (42 cases): **12 Passed**, **30 Failed**.
  - `POST /api/checkout` (42 cases): **18 Passed**, **24 Failed**.
  - `POST /api/admin/coupons` (42 cases): **11 Passed**, **31 Failed**.
  - Setup & Authentication (4 requests): **4 Passed**, **0 Failed**.
- **Data-Driven Testing (`register-ddt.csv` — 8 iterations):** **3 Passed** (`DDT-01`–`03`), **5 Failed** (`DDT-04`–`08`).

![Newman HTML Summary](../docs/screenshots/newman_summary.png)
![Newman DDT Summary](../docs/screenshots/newman_ddt_summary.png)

File kết quả chi tiết: [`reports/newman-report.html`](newman-report.html), [`reports/newman-ddt-report.html`](newman-ddt-report.html), [`reports/HW06_API_TestCases.xlsx`](HW06_API_TestCases.xlsx).

---

## 4. Báo Cáo Lỗi & GitHub Issues (11 Lỗi Thật)

Tất cả **85 test cases fail** đều bắt nguồn từ **11 lỗi thật** trong mã nguồn EShop (`eshop-sut/backend/server.js`, `database.js`), đã được báo cáo kèm ảnh chụp màn hình lên GitHub Issues:

1. **[Issue #1](https://github.com/KozKhoa/TestingSoftware-HW06/issues/1) [BUG-01][Critical]:** `POST /api/register` lưu và trả về mật khẩu plaintext (`SEC-01`).
2. **[Issue #2](https://github.com/KozKhoa/TestingSoftware-HW06/issues/2) [BUG-02][High]:** `POST /api/register` cho phép đăng ký trùng email (`FR-01`).
3. **[Issue #3](https://github.com/KozKhoa/TestingSoftware-HW06/issues/3) [BUG-03][High]:** `POST /api/register` thiếu validate email và chính sách mật khẩu mạnh (`FR-01`).
4. **[Issue #4](https://github.com/KozKhoa/TestingSoftware-HW06/issues/4) [BUG-04][Medium]:** `POST /api/register` chấp nhận `name` rỗng, `null`, mảng `[]`, chuỗi 5000 ký tự và XSS (`SEC-04`).
5. **[Issue #5](https://github.com/KozKhoa/TestingSoftware-HW06/issues/5) [BUG-05][Critical]:** `POST /api/checkout` tin tưởng `total_amount` từ client — lỗ hổng thao túng giá `1 ₫` (`FR-08`).
6. **[Issue #6](https://github.com/KozKhoa/TestingSoftware-HW06/issues/6) [BUG-06][High]:** `POST /api/checkout` không xóa giỏ hàng sau khi đặt hàng (`FR-08`).
7. **[Issue #7](https://github.com/KozKhoa/TestingSoftware-HW06/issues/7) [BUG-07][High]:** `POST /api/checkout` cho phép đặt hàng khi giỏ hàng trống (`FR-08`).
8. **[Issue #8](https://github.com/KozKhoa/TestingSoftware-HW06/issues/8) [BUG-08][Medium]:** `POST /api/checkout` thiếu validate `shipping_address` và lưu thô XSS (`SEC-04`).
9. **[Issue #9](https://github.com/KozKhoa/TestingSoftware-HW06/issues/9) [BUG-09][Critical]:** `POST /api/admin/coupons` không kiểm tra `role='admin'` — User thường tạo được mã Admin (`SEC-03`, `FR-12`).
10. **[Issue #10](https://github.com/KozKhoa/TestingSoftware-HW06/issues/10) [BUG-10][High]:** `POST /api/admin/coupons` thiếu validate `type`, `discount_value`, `expired_at` & dính bẫy `0 || 1` (`FR-17`).
11. **[Issue #11](https://github.com/KozKhoa/TestingSoftware-HW06/issues/11) [BUG-11][Medium]:** `POST /api/admin/coupons` trả HTTP `500` và làm lộ `SQLITE_CONSTRAINT` khi trùng `code`.

Chi tiết đầy đủ và ảnh minh họa xem tại [`docs/BUG_REPORT.md`](../docs/BUG_REPORT.md).

---

## 5. Tích Hợp CI/CD (GitHub Actions + Newman)

Pipeline [`.github/workflows/api-tests.yml`](../.github/workflows/api-tests.yml) tự động clone EShop SUT, khởi động server cổng `3000`, chạy Newman và lưu HTML report artifact:
- **Sample Commit 1 (All Passing):** [`5256fa5`](https://github.com/KozKhoa/TestingSoftware-HW06/commit/5256fa5ac2b928db6a5d6ec702edd7264fb6494f) → [Run #48223082975](https://github.com/KozKhoa/TestingSoftware-HW06/actions/runs/48223082975) (**SUCCESS**, 55 requests, 176 assertions, 0 failed).
- **Sample Commit 2 (Single Failure):** [`386581a`](https://github.com/KozKhoa/TestingSoftware-HW06/commit/386581ad2daf3b6dfe58127a5d9f42e4cc7ba0dd) → [Run #48223166488](https://github.com/KozKhoa/TestingSoftware-HW06/actions/runs/48223166488) (**FAILURE**, 56 requests, 180 assertions, 2 failed thuộc đúng 1 test case `CPN-EXT-01`).

Chi tiết xem tại [`docs/CICD_REPORT.md`](../docs/CICD_REPORT.md).

---

## 6. Agent Skill: AI-Driven API Test Generator (G9.5) & OpenAPI Audit

- **Agent Skill:** [`.agents/skills/api-test-generator/SKILL.md`](../.agents/skills/api-test-generator/SKILL.md)
- **Script thực thi Python:** [`.agents/skills/api-test-generator/scripts/generate_api_tests.py`](../.agents/skills/api-test-generator/scripts/generate_api_tests.py) (chạy thử nghiệm cho `POST /api/register` sinh tự động 31 base test cases và xuất Postman collection).
- **Video Demo YouTube:** [https://youtu.be/zm008Vzu8dY](https://youtu.be/zm008Vzu8dY)
- **Tài liệu thiết kế & Pseudocode:** [`docs/AGENT_SKILL_DESIGN.md`](../docs/AGENT_SKILL_DESIGN.md).
- **OpenAPI 3.0.3 & Kiểm toán:** [`docs/openapi.yaml`](../docs/openapi.yaml) & [`docs/OPENAPI_AUDIT.md`](../docs/OPENAPI_AUDIT.md).

![Sơ đồ kiến trúc Agent Skill tự vẽ (23120285)](../docs/screenshots/agent_skill_architecture_self_drawn.png)

---

## 7. Đánh Giá Phê Phán AI (AI Critique)

*(Trích nguyên văn từ [`docs/AI_CRITIQUE.md`](../docs/AI_CRITIQUE.md) — 245 từ)*

Trong bài tập kiểm thử API cho hệ thống EShop, công cụ AI giúp tăng tốc việc sinh 108 test case ban đầu và chuyển đổi sang Postman JSON. Tuy nhiên, kết quả thô của AI vẫn có nhiều điểm sai, thiên lệch và thiếu sót. Cụ thể, AI đã **ảo giác đặc tả** khi tạo test kiểm tra `confirmPassword` cho `POST /api/register` và mảng `items` cho `POST /api/checkout` dù backend không định nghĩa các trường này; đồng thời kỳ vọng sai mã `201 Created` thay vì `200 OK` hoặc gộp `401/403` làm mờ ranh giới xác thực và phân quyền. AI cũng bỏ sót các lỗi thực tế nghiêm trọng như mật khẩu lưu plaintext qua `POST /api/login`, lỗ hổng leo thang đặc quyền `role='user'` tạo mã Admin (`SEC-03`), thao túng giá `total_amount = 1 ₫` khi kiểm tra chéo đơn hàng, giỏ hàng không xóa sau checkout, và bẫy ép kiểu `max_uses_per_user = 0 || 1` trong JavaScript. Nguyên nhân cốt lõi là mô hình chỉ sinh test theo từng endpoint độc lập mà thiếu suy luận phụ thuộc trạng thái đa API và ngữ nghĩa thực thi của mã nguồn nền. Bài học rút ra là **AI chỉ là trợ lý bản nháp, không thay thế kiểm toán**: con người phải đối chiếu đặc tả gốc theo nhãn `VALID/INVALID/INCOMPLETE` và tự bổ sung chuỗi kiểm thử nhiều bước để bắt lỗi bảo mật sâu.

---

## 8. Phụ lục (Appendices)

- **AI Audit Report:** [`docs/[AI-02] - FIT@HCMUS - AI Audit Report_Vn.docx`](../docs/%5BAI-02%5D%20-%20FIT@HCMUS%20-%20AI%20Audit%20Report_Vn.docx) và [`AI_LOG.md`](../AI_LOG.md)
- **Git Commit Log:** [`docs/git_commit_log.txt`](../docs/git_commit_log.txt)

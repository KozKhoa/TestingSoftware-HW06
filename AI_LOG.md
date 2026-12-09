# AI Usage Log (`AI_LOG.md`) — HW06 API Testing

> Nhật ký ghi nhận nguyên văn toàn bộ quá trình sử dụng AI (Antigravity — Gemini 4 Hydrogen) theo quy chuẩn `AGENTS.md` và mục 9 đề bài HW06.

---

## [Entry - 2026-12-09 10:32:57] Làm rõ lựa chọn 3 API và thông số bài làm HW06

- **Timestamp:** `2026-12-09 10:32:57`
- **User / Prompter:** `KozKhoa (@kozkhoa)`
- **Tools:** `Antigravity (Gemini 4 Hydrogen)`
- **Description:** `Phân tích đề bài HW06, các endpoint trong eshop-sut, loại trừ các API trùng với 2 thành viên nhóm, và hỏi xác nhận lựa chọn 3 API, MSSV, ngôn ngữ báo cáo, cài đặt Newman và tích hợp GitHub.`

### 1. Prompt (Nguyên văn)

> [!NOTE] Prompt gốc từ người dùng (Không chỉnh sửa, không tóm tắt, giữ nguyên 100%)

```text
Giúp tôi hoàn thành HW06 đi. Hai thành viên còn lại chọn: A — POST /api/login
B — POST /api/apply-coupon
C — PUT /api/admin/orders/:id/status và PUT /api/users/me, PUT /api/orders/:id/cancel, POST /api/products. Hỏi tôi nếu như có vấn đề gì cần làm rõ
```

### 2. AI Response (Nguyên văn)

> [!NOTE] Phản hồi gốc từ AI (Không chỉnh sửa, không tóm tắt, giữ nguyên 100%)

````markdown
Trước khi bắt đầu thực hiện HW06, tôi cần bạn xác nhận một vài điểm quan trọng để đảm bảo không trùng nhóm và đúng quy định nộp bài (hiện tại repo đang có `eshop-sut`, remote `KozKhoa/TestingSoftware-HW06`, chưa cài `newman`, và `AGENTS.md` có nhắc MSSV `23120285`).

### Những điểm cần bạn xác nhận thêm:
1. **MSSV & Điểm tự đánh giá:** Xác nhận MSSV của bạn có đúng là **`23120285`** (để gắn vào header `X-Student-Id` và tên file nộp) hay là mã khác?
2. **Thao tác GitHub (CI/CD & Bug Issues):** Bạn có đồng ý để tôi tạo GitHub Actions workflow, push các atomic commits (bao gồm 2 commit mẫu PASS và FAIL theo yêu cầu CI/CD rồi khôi phục bản PASS), và tạo GitHub Issues báo lỗi lên `KozKhoa/TestingSoftware-HW06` không?
3. **Cài đặt công cụ cục bộ:** Bạn có đồng ý để tôi cài `newman` + `newman-reporter-htmlextra` (qua `npm`) để chạy test thật trên `http://localhost:3000` và xuất HTML report không?
4. **Lưu ý phần Anti-AI-Cheat:** Đề bài yêu cầu **sơ đồ AI-driven test generator** phải do bạn **tự vẽ (self-drawn)** và khuyến khích ảnh chụp Postman Console (`X-Student-Id`). Tôi sẽ thiết kế kiến trúc, pseudocode, Agent Skill và chạy Newman/HTML report thật; phần sơ đồ hình ảnh cuối bạn có thể tự vẽ lại dựa trên bản thiết kế để đảm bảo đúng quy định.

Hãy chọn phương án cho 3 API và ngôn ngữ báo cáo ở bên dưới (hoặc nhập lựa chọn khác nếu muốn):
````

---

## [Entry - 2026-12-09 10:35:00] Thực hiện trọn bộ quy trình HW06 API Testing (Generate, Audit, Extend, Execute, CI/CD, Bugs, Agent Skill & Reports)

- **Timestamp:** `2026-12-09 10:35:00`
- **User / Prompter:** `KozKhoa (@kozkhoa)`
- **Tools:** `Antigravity (Gemini 4 Hydrogen), Newman v6.2.3, newman-reporter-htmlextra, exceljs, GitHub Actions, GitHub CLI (gh), Pandoc, Google Chrome`
- **Description:** `Xây dựng 126 test cases cho 3 API (POST /api/register, POST /api/checkout, POST /api/admin/coupons), kiểm toán VALID/INVALID/INCOMPLETE, mở rộng 18 test cases, tạo Postman collections + DDT CSV + Excel, chạy Newman trên localhost:3000 (41 Pass / 85 Fail), tạo 11 GitHub Issues, chạy 2 sample runs GitHub Actions (Pass & Single Failure), cài đặt Agent Skill & OpenAPI 3.0.3, và xuất đầy đủ báo cáo Markdown/PDF.`

### 1. Prompt (Nguyên văn)

> [!NOTE] Prompt gốc từ người dùng (Không chỉnh sửa, không tóm tắt, giữ nguyên 100%)

```text
[ask_question 1]
A1: (Recommended) POST /api/register (FR-01) — nhiều rule validate & dễ đạt >= 35 test cases
A2: (Recommended) POST /api/checkout (FR-08) — kiểm thử tính tổng tiền server-side, auth, giỏ hàng & XSS
A3: (Recommended) POST /api/admin/coupons (FR-17) — nhiều trường dữ liệu, kiểm tra quyền Admin & biên giá trị
A4: Tiếng Việt

[ask_question 2]
A1: (Recommended) Đúng, MSSV là 23120285 (tự đánh giá 100 điểm)
A2: (Recommended) Đồng ý cài newman & newman-reporter-htmlextra (local devDependencies)
A3: (Recommended) Đồng ý tạo GitHub Actions CI/CD, push commits (gồm 1 pass & 1 fail) và tạo GitHub Issues báo lỗi
```

### 2. Kế hoạch thực hiện (Plan)

1. Cấu hình `.gitignore`, `package.json` và cài đặt `newman`, `newman-reporter-htmlextra`, `exceljs`.
2. Sinh 36 test cases/API bằng AI (108 cases), thực hiện Human Audit (`VALID`/`INCOMPLETE`/`INVALID`), và mở rộng thêm 6 test cases/API (18 cases) — tổng 126 test cases, lưu thành Markdown + Excel.
3. Tạo Postman Collections (chính, DDT CSV, CI/CD) với `X-Student-Id: 23120285`, chạy Newman thật trên `http://localhost:3000`, xuất HTML report và ảnh chụp bằng chứng.
4. Tạo workflow `.github/workflows/api-tests.yml`, push 2 sample commits (1 PASS toàn bộ, 1 FAIL đúng 1 test case), và mở GitHub Issues cho các lỗi thật phát hiện được.
5. Thiết kế Agent Skill `.agents/skills/api-test-generator/`, prototype Python, pseudocode, và chuyển đổi OpenAPI 3.0.3 đã kiểm toán.
6. Hoàn thiện báo cáo tiếng Việt (Markdown + PDF), AI Critique (200–300 từ), AI Audit Report, `README.md`, `git_commit_log.txt`, và `AI_LOG.md`.

### 3. AI Response (Nguyên văn)

> [!NOTE] Phản hồi gốc từ AI (Không chỉnh sửa, không tóm tắt, giữ nguyên 100%)

````markdown
Tôi đã hoàn thành toàn bộ các hạng mục kỹ thuật, kiểm thử thực tế, CI/CD, báo cáo lỗi GitHub Issues và tài liệu cho bài tập **HW06** (MSSV: `23120285`, ngôn ngữ Tiếng Việt).

### 1. Bộ 3 API đã chọn & Tổng hợp kết quả kiểm thử
Không trùng với 2 thành viên còn lại, bộ 3 API (1 API/Pool) đã hoàn thành đầy đủ pipeline **Generate (36/API) → Audit → Extend (6/API) → Execute → Bugs**:

| API Endpoint | Pool | AI Generated | Audit (VALID / INCOMPLETE / INVALID) | Human Extended | Thực thi (Newman) | Passed | Failed (Bugs) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `POST /api/register` | Pool A (`FR-01`) | 36 | 28 / 6 / 2 | 6 | 42 | 12 | 30 |
| `POST /api/checkout` | Pool B (`FR-08`) | 36 | 29 / 5 / 2 | 6 | 42 | 18 | 24 |
| `POST /api/admin/coupons` | Pool C (`FR-17`) | 36 | 31 / 3 / 2 | 6 | 42 | 11 | 31 |
| **Tổng cộng** | **3 Pools** | **108** | **88 / 14 / 6** | **18** | **126** | **41** | **85** |

- **Setup & Authentication:** 4/4 requests Passed (tổng 130 collection items, 162 HTTP requests tính cả `pm.sendRequest()`, 516 assertions: 349 passed, 167 failed trên `http://localhost:3000`).
- **Data-Driven Testing (`register-ddt.csv` — 8 iterations):** 3 Passed, 5 Failed.
- **Header bắt buộc `X-Student-Id: 23120285`:** Tự động chèn qua Collection Pre-request Script và kiểm tra ở mọi request ([pre_request_x_student_id.png](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/screenshots/pre_request_x_student_id.png)).

### 2. Báo cáo Lỗi & GitHub Issues (11 Lỗi Thật)
Tất cả 85 test cases fail đều phản ánh **11 lỗi thật** trong `eshop-sut/backend`, đã được báo cáo kèm ảnh chụp bằng chứng tại [docs/BUG_REPORT.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/BUG_REPORT.md) và tạo Issues trên `KozKhoa/TestingSoftware-HW06`:
- **BUG-01 (`#1`, Critical):** `POST /api/register` lưu và trả mật khẩu dạng plaintext (`SEC-01`).
- **BUG-02 (`#2`, High):** `POST /api/register` cho phép đăng ký trùng email (`FR-01`).
- **BUG-03 (`#3`, High):** `POST /api/register` thiếu validate định dạng email & độ mạnh mật khẩu (`FR-01`).
- **BUG-04 (`#4`, Medium):** `POST /api/register` chấp nhận `name` rỗng, `null`, mảng `[]`, chuỗi 5000 ký tự và XSS (`SEC-04`).
- **BUG-05 (`#5`, Critical):** `POST /api/checkout` tin tưởng `total_amount` từ client — thao túng giá `1 ₫` (`FR-08`).
- **BUG-06 (`#6`, High):** `POST /api/checkout` không xóa giỏ hàng sau đặt hàng (`FR-08`).
- **BUG-07 (`#7`, High):** `POST /api/checkout` cho phép checkout khi giỏ hàng trống (`FR-08`).
- **BUG-08 (`#8`, Medium):** `POST /api/checkout` thiếu validate `shipping_address` và lưu thô XSS (`SEC-04`).
- **BUG-09 (`#9`, Critical):** `POST /api/admin/coupons` thiếu kiểm tra `role='admin'` — User thường tạo được mã Admin (`SEC-03`, `FR-12`).
- **BUG-10 (`#10`, High):** `POST /api/admin/coupons` thiếu validate đầu vào & dính bẫy JS falsy `0 || 1` (`FR-17`).
- **BUG-11 (`#11`, Medium):** `POST /api/admin/coupons` trả HTTP `500` kèm `SQLITE_CONSTRAINT` khi trùng `code`.

### 3. CI/CD (GitHub Actions)
Pipeline [.github/workflows/api-tests.yml](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/.github/workflows/api-tests.yml) đã chạy thành công cả 2 sample commits theo yêu cầu:
- **All-Passing Run:** Commit `5256fa5` → [Run #48223082975](https://github.com/KozKhoa/TestingSoftware-HW06/actions/runs/48223082975) (`success`, 55 requests, 176 assertions, 0 failed).
- **Single-Failure Run:** Commit `386581a` → [Run #48223166488](https://github.com/KozKhoa/TestingSoftware-HW06/actions/runs/48223166488) (`failure`, 56 requests, 180 assertions, 2 failed thuộc đúng 1 test case `CPN-EXT-01`).
- Sau đó nhánh `main` đã được khôi phục về cấu hình PASS.

### 4. Các tệp sản phẩm chính đã tạo
- **Báo cáo chính & Tổng quan:** [README.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/README.md), [HW06_API_Testing_Report.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/reports/HW06_API_Testing_Report.md), [HW06_API_Testing_Report.pdf](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/reports/HW06_API_Testing_Report.pdf)
- **Test Cases, Audit & Excel:** [01_ai_generated_test_cases.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/01_ai_generated_test_cases.md), [02_human_audit_test_cases.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/02_human_audit_test_cases.md), [03_extended_test_cases.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/03_extended_test_cases.md), [HW06_API_TestCases.xlsx](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/reports/HW06_API_TestCases.xlsx)
- **Postman & Newman:** [EShop_HW06_Collection.json](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/postman/EShop_HW06_Collection.json), [EShop_Local_Environment.json](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/postman/EShop_Local_Environment.json), [EShop_Register_DDT_Collection.json](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/postman/EShop_Register_DDT_Collection.json), [register-ddt.csv](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/postman/data/register-ddt.csv), [newman-report.html](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/reports/newman-report.html), [POSTMAN_FEATURES.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/POSTMAN_FEATURES.md)
- **Agent Skill & OpenAPI:** [SKILL.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/.agents/skills/api-test-generator/SKILL.md), [generate_api_tests.py](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/.agents/skills/api-test-generator/scripts/generate_api_tests.py), [AGENT_SKILL_DESIGN.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/AGENT_SKILL_DESIGN.md), [openapi.yaml](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/openapi.yaml), [OPENAPI_AUDIT.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/OPENAPI_AUDIT.md)
- **Bugs, CI/CD, AI Critique & Logs:** [BUG_REPORT.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/BUG_REPORT.md), [CICD_REPORT.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/CICD_REPORT.md), [AI_CRITIQUE.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/AI_CRITIQUE.md) ([PDF](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/AI_CRITIQUE.pdf)), [AI_AUDIT_REPORT.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/AI_AUDIT_REPORT.md) ([PDF](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/AI_AUDIT_REPORT.pdf)), [git_commit_log.txt](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/git_commit_log.txt), [AI_LOG.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/AI_LOG.md)

### 5. Việc bạn cần tự bổ sung trước khi nén file nộp Moodle (`23120285_HW06_AI_API_100.zip`)
1. **Tự vẽ sơ đồ kiến trúc Agent Skill (Anti-AI-Cheat — Mục 7 & 11):** Đề bài cấm sơ đồ do AI vẽ; hãy dùng draw.io hoặc Excalidraw vẽ lại theo bố cục trong [AGENT_SKILL_DESIGN.md](file:///home/khoa/Documents/Four%20years/Kiểm%20thử%20phần%20mềm/Homeworks/HW06/docs/AGENT_SKILL_DESIGN.md) và lưu ảnh PNG vào dự án.
2. *(Tùy chọn / khuyến khích)* Quay video demo ngắn (YouTube) chạy `generate_api_tests.py` + Postman/Newman và chụp thêm ảnh Postman Desktop Console nếu muốn đính kèm bên cạnh ảnh console Newman hiện có.
3. Nén tất cả tài liệu, report, collection và ảnh sơ đồ tự vẽ thành `23120285_HW06_AI_API_100.zip` để nộp Moodle.
````

---

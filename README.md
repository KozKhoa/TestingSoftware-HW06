# HW06 – API Testing: EShop Backend (MSSV: 23120285)

> **Sinh viên:** 23120285 (`@KozKhoa`)  
> **Repository:** [https://github.com/KozKhoa/TestingSoftware-HW06](https://github.com/KozKhoa/TestingSoftware-HW06)  
> **SUT:** [EShop](https://github.com/ttbhanh/eshop-sut) (`http://localhost:3000`)  
> **3 API được chọn (không trùng nhóm):**
> - **Pool A:** `POST /api/register` (FR-01 — Đăng ký tài khoản)
> - **Pool B:** `POST /api/checkout` (FR-08 — Thanh toán đơn hàng)
> - **Pool C:** `POST /api/admin/coupons` (FR-17 — Quản lý mã giảm giá Admin)

---

## 1. Bảng Tự Đánh Giá (Self-Assessment Table)

| STT | Tiêu chí | Điểm tự đánh giá | Ghi chú minh chứng |
| :--- | :--- | :---: | :--- |
| 1 | API 1 (`POST /api/register`) — full pipeline (generate + audit + extend + execute + bugs) | 30 | 36 AI + 6 Extended = 42 test cases; chạy Newman + DDT CSV; 4 bug reports |
| 2 | API 2 (`POST /api/checkout`) — full pipeline (same criteria) | 30 | 36 AI + 6 Extended = 42 test cases; kiểm chứng price tampering & cart; 4 bug reports |
| 3 | API 3 (`POST /api/admin/coupons`) — full pipeline (same criteria) | 30 | 36 AI + 6 Extended = 42 test cases; kiểm chứng SEC-03 & JS `0 \|\| 1`; 3 bug reports |
| 4 | Agent Skills (AI-driven test generator — G9.5) | 10 | `.agents/skills/api-test-generator/`, script Python, pseudocode, OpenAPI audit |
| | **Tổng cộng (Total)** | **100** | Đầy đủ CI/CD, GitHub Issues, Newman HTML, Excel, AI Audit & AI Critique |

---

## 2. Báo Cáo Tóm Tắt Kiểm Thử (Test Summary Report)

- **Số lượng API kiểm thử:** **3 API** (mỗi Pool 1 API: `POST /api/register`, `POST /api/checkout`, `POST /api/admin/coupons`).
- **Tổng số test cases AI sinh (Generate):** **108** (36 test cases / API).
  - Kết quả Human Audit: **88 VALID**, **14 INCOMPLETE** (đã bổ sung/chuẩn hóa), **6 INVALID** (đã sửa đúng đặc tả).
- **Số test cases con người mở rộng (Extend):** **18** (6 test cases / API).
- **Tổng số test cases thực thi (Executed):** **126** API test cases (+ 4 Setup/Auth requests = 130 collection items; bổ sung 8 iterations Data-Driven CSV cho `POST /api/register`).
- **Kết quả thực thi trên EShop SUT (`http://localhost:3000`):**
  - **Passed:** **41** API test cases (+ 4 Setup = 45 items; 349 assertions).
  - **Failed:** **85** API test cases (167 assertions — 100% phản ánh lỗi thật của SUT).
  - **DDT (`register-ddt.csv`):** 8 iterations — 3 Passed, 5 Failed.
- **Số lượng lỗi phát hiện (Bugs):** **11 lỗi thật** (3 Critical, 5 High, 3 Medium) — đã báo cáo đầy đủ tại [GitHub Issues](https://github.com/KozKhoa/TestingSoftware-HW06/issues) và [`docs/BUG_REPORT.md`](docs/BUG_REPORT.md).

| API Endpoint | Pool | AI Generated | Audit (V / Inc / Inv) | Human Extended | Executed | Passed | Failed |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `POST /api/register` | Pool A | 36 | 28 / 6 / 2 | 6 | 42 | 12 | 30 |
| `POST /api/checkout` | Pool B | 36 | 29 / 5 / 2 | 6 | 42 | 18 | 24 |
| `POST /api/admin/coupons` | Pool C | 36 | 31 / 3 / 2 | 6 | 42 | 11 | 31 |
| **Tổng cộng** | **3 Pools** | **108** | **88 / 14 / 6** | **18** | **126** | **41** | **85** |

---

## 3. Liên kết Tài liệu & Hiện vật Nộp bài

- **Báo cáo chính:** [`reports/HW06_API_Testing_Report.md`](reports/HW06_API_Testing_Report.md) ([PDF](reports/HW06_API_Testing_Report.pdf))
- **Bộ Test Cases & Audit:** [`docs/01_ai_generated_test_cases.md`](docs/01_ai_generated_test_cases.md) | [`docs/02_human_audit_test_cases.md`](docs/02_human_audit_test_cases.md) | [`docs/03_extended_test_cases.md`](docs/03_extended_test_cases.md) | [`reports/HW06_API_TestCases.xlsx`](reports/HW06_API_TestCases.xlsx)
- **Postman & Newman:** [`postman/EShop_HW06_Collection.json`](postman/EShop_HW06_Collection.json) | [`postman/EShop_Local_Environment.json`](postman/EShop_Local_Environment.json) | [`postman/EShop_Register_DDT_Collection.json`](postman/EShop_Register_DDT_Collection.json) | [`reports/newman-report.html`](reports/newman-report.html) | [`docs/POSTMAN_FEATURES.md`](docs/POSTMAN_FEATURES.md)
- **Báo cáo lỗi (Bug Report):** [`docs/BUG_REPORT.md`](docs/BUG_REPORT.md) & [GitHub Issues (#1–#11)](https://github.com/KozKhoa/TestingSoftware-HW06/issues)
- **CI/CD Report:** [`docs/CICD_REPORT.md`](docs/CICD_REPORT.md) | [Workflow](.github/workflows/api-tests.yml)
- **Agent Skill & OpenAPI:** [`.agents/skills/api-test-generator/SKILL.md`](.agents/skills/api-test-generator/SKILL.md) | [`docs/AGENT_SKILL_DESIGN.md`](docs/AGENT_SKILL_DESIGN.md) | [Sơ đồ tự vẽ](docs/screenshots/agent_skill_architecture_self_drawn.png) | [Video Demo YouTube](https://youtu.be/zm008Vzu8dY) | [`docs/openapi.yaml`](docs/openapi.yaml)
- **AI Critique & AI Audit Report:** [`docs/AI_CRITIQUE.md`](docs/AI_CRITIQUE.md) ([PDF](docs/AI_CRITIQUE.pdf)) | [`docs/[AI-02] - FIT@HCMUS - AI Audit Report_Vn.docx`](docs/%5BAI-02%5D%20-%20FIT@HCMUS%20-%20AI%20Audit%20Report_Vn.docx) | [`AI_LOG.md`](AI_LOG.md)
- **Git Commit Log:** [`docs/git_commit_log.txt`](docs/git_commit_log.txt)

---

## 4. Hướng dẫn chạy nhanh cục bộ

```bash
# 1. Cài đặt Newman và dependencies
npm install

# 2. Khởi chạy EShop backend ở terminal khác (port 3000)
cd eshop-sut/backend && npm install && node server.js

# 3. Chạy toàn bộ 126 test cases + 4 setup và xuất HTML report
npm run test:api

# 4. Chạy Data-Driven Testing cho POST /api/register
npm run test:ddt
```

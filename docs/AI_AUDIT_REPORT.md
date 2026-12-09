# AI Audit Report (Mandatory Appendix) — HW06

## 1. AI Usage Declaration

> **I use AI tools for the following tasks:**
> - Step-by-step test case generation (domain partitions, state transitions, security `SEC-01`–`SEC-07`, schema validation) from `api_specification.md` and `README.md`.
> - Converting reviewed test cases into Postman v2.1 collections, DDT CSV datasets, and OpenAPI 3.0.3 YAML (`docs/openapi.yaml`).
> - Structuring the `api-test-generator` Agent Skill prototype (`generate_api_tests.py`), GitHub Actions CI/CD workflow, and Markdown/Excel reports.
> - **Human Review & Verification:** Every AI-generated test case (108 cases) was manually audited (`VALID`: 88, `INCOMPLETE`: 14, `INVALID`: 6), corrected against the specification, extended with 18 human-designed cases, and executed via Newman against live `http://localhost:3000`.

---

## 2. Tools Declared

| Tool / Platform | Role in HW06 |
| :--- | :--- |
| **Antigravity (Gemini 4 Hydrogen)** | Step-by-step test case synthesis, script generation, Newman orchestration, CI/CD & bug report authoring |
| **Postman / Newman v6.2.3 + `newman-reporter-htmlextra`** | Automated API execution with `X-Student-Id: 23120285`, `tv4` JSON schema checks, and HTML reporting |
| **GitHub Actions & GitHub CLI (`gh`)** | Continuous integration runs (pass & single-failure) and filing 11 bug issues |
| **Node.js v22 (`exceljs`) & Python 3** | Generating Excel workbook (`HW06_API_TestCases.xlsx`) and Agent Skill prototype |

---

## 3. Interaction Audit Log Summary

Toàn bộ log nguyên văn Prompt và AI Response theo đúng định dạng bắt buộc được ghi tại [`AI_LOG.md`](../AI_LOG.md) ở thư mục gốc repository. Tóm tắt các phiên tương tác chính:

1. **Interaction 1 — Clarify API Selection & Project Setup**
   - **AI Tool:** Antigravity (Gemini 4 Hydrogen)
   - **Date and Time:** `2026-12-09 10:32:57 +07:00`
   - **Prompt:** Yêu cầu hoàn thành HW06 với lựa chọn của 2 thành viên còn lại (`POST /api/login`, `POST /api/apply-coupon`, `PUT /api/admin/orders/:id/status` và `PUT /api/users/me`, `PUT /api/orders/:id/cancel`, `POST /api/products`) và hỏi làm rõ các vấn đề cần thiết.
   - **AI Output:** Phân tích các endpoint còn lại trên 3 Pool, đề xuất bộ 3 API không trùng (`POST /api/register`, `POST /api/checkout`, `POST /api/admin/coupons`), xác nhận MSSV `23120285`, ngôn ngữ báo cáo tiếng Việt, cài đặt Newman, tích hợp GitHub Actions & Issues.

2. **Interaction 2 — Step-by-Step Pipeline Execution (Generate → Audit → Extend → Execute → CI/CD → Skill → Reports)**
   - **AI Tool:** Antigravity (Gemini 4 Hydrogen)
   - **Date and Time:** `2026-12-09 10:35:00 +07:00`
   - **Prompt:** Xác nhận chọn `POST /api/register`, `POST /api/checkout`, `POST /api/admin/coupons`, ngôn ngữ Tiếng Việt, MSSV `23120285`, cài `newman`, cấu hình GitHub Actions CI/CD (pass + fail runs) và tạo GitHub Issues.
   - **AI Output:** Sinh 108 test cases, xuất tài liệu kiểm toán (`VALID`/`INCOMPLETE`/`INVALID`), bổ sung 18 test cases mở rộng, xây dựng Postman collections & DDT CSV, chạy Newman thật trên `http://localhost:3000` (41 Passed / 85 Failed, bắt 11 lỗi thật), báo cáo 11 GitHub Issues (#1–#11), chạy thành công 2 sample commits trên GitHub Actions (`#48223082975` & `#48223166488`), xây dựng Agent Skill & OpenAPI 3.0.3, và xuất đầy đủ báo cáo Markdown/PDF/Excel.

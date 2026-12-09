# Báo Cáo Tích Hợp CI/CD (GitHub Actions + Newman) — HW06

> **Repository:** [https://github.com/KozKhoa/TestingSoftware-HW06](https://github.com/KozKhoa/TestingSoftware-HW06)  
> **Workflow File:** [`.github/workflows/api-tests.yml`](../.github/workflows/api-tests.yml)

---

## 1. Cấu hình Pipeline (`.github/workflows/api-tests.yml`)

Pipeline tự động kích hoạt trên mọi sự kiện `push` và `pull_request` vào nhánh `main`:
1. **Checkout & Setup:** Checkout mã nguồn HW06 và cài đặt Node.js 22 (`actions/setup-node@v4`), sau đó chạy `npm ci` để cài `newman` và `newman-reporter-htmlextra`.
2. **Khởi chạy SUT Backend:** Clone `https://github.com/ttbhanh/eshop-sut.git` vào `/tmp/eshop-sut` (do thư mục `eshop-sut` được ignore trong `.gitignore`), cài dependencies và khởi chạy `node server.js` ở cổng `3000`, polling `curl -sf http://localhost:3000/api/products` tới khi sẵn sàng.
3. **Thực thi Newman:** Chạy bộ kiểm thử với header `X-Student-Id: 23120285` và xuất báo cáo HTML.
4. **Lưu Artifact:** Upload file `reports/newman-ci-report.html` lên GitHub Actions (`if: always()`).

---

## 2. Hai Sample Commits Minh Họa (Pass & Single Failure)

| Mẫu chạy | Commit SHA | Lệnh thực thi | Kết quả Pipeline | Liên kết GitHub Actions Run |
| :--- | :--- | :--- | :--- | :--- |
| **Run 1: Toàn bộ API test PASS** | [`5256fa5`](https://github.com/KozKhoa/TestingSoftware-HW06/commit/5256fa5ac2b928db6a5d6ec702edd7264fb6494f) | `npm run test:ci-pass` (4 Setup + 41 CI Passing Tests) | **SUCCESS** (55 requests, 176 assertions, **0 failed**) | [Run #48223082975](https://github.com/KozKhoa/TestingSoftware-HW06/actions/runs/48223082975) |
| **Run 2: Đúng 1 test case FAIL** | [`386581a`](https://github.com/KozKhoa/TestingSoftware-HW06/commit/386581ad2daf3b6dfe58127a5d9f42e4cc7ba0dd) | `npm run test:ci-fail` (bật `CI Security Regression Gate` — `CPN-EXT-01`) | **FAILURE** (56 requests, 180 assertions, **2 failed thuộc 1 test case `CPN-EXT-01`**) | [Run #48223166488](https://github.com/KozKhoa/TestingSoftware-HW06/actions/runs/48223166488) |

> Sau khi ghi nhận kết quả Run 2, commit [`3306e52`](https://github.com/KozKhoa/TestingSoftware-HW06/commit/3306e52) đã khôi phục workflow về `npm run test:ci-pass` để giữ trạng thái nhánh `main` ổn định.

### Trang GitHub Actions (Lịch sử chạy PASS & FAIL)
![GitHub Actions History](screenshots/github_actions_page.png)

### Ảnh minh họa Run 1 (All Passing)
![CI/CD Pass Run](screenshots/cicd_pass_run.png)

### Ảnh minh họa Run 2 (1 Failing Test Case — `CPN-EXT-01`)
![CI/CD Fail Run](screenshots/cicd_fail_run.png)

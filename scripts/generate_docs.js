const fs = require("fs");
const path = require("path");
const { TEST_CASES } = require("./test_catalog");

const docsDir = path.join(__dirname, "..", "docs");
fs.mkdirSync(docsDir, { recursive: true });

const apis = ["POST /api/register", "POST /api/checkout", "POST /api/admin/coupons"];

function esc(val) {
  if (val === undefined || val === null) return "-";
  return String(val).replace(/\|/g, "\\|").replace(/\n/g, " ");
}

// 1. Generate 01_ai_generated_test_cases.md
let md1 = `# Bước 1: Bộ Test Case do AI Sinh Tự Động (AI-Generated Draft)\n\n`;
md1 += `> Tài liệu này lưu giữ toàn bộ **108 test case** (36 test case / API) do AI sinh ra từ \`api_specification.md\` và \`README.md\` trước khi qua bước kiểm toán (Human Audit).\n\n`;
for (const api of apis) {
  const aiCases = TEST_CASES.filter((t) => t.api === api && t.source === "AI-Generated");
  md1 += `## ${api} (${aiCases[0].pool}) — ${aiCases.length} test cases\n\n`;
  md1 += `| ID | Phân loại | Tiêu đề | Nội dung AI đề xuất (Raw Draft) | Expected Status |\n`;
  md1 += `| :--- | :--- | :--- | :--- | :--- |\n`;
  for (const t of aiCases) {
    md1 += `| ${t.id} | ${t.category} | ${esc(t.title)} | ${esc(t.aiDraft)} | ${t.expectedStatus.join(" / ")} |\n`;
  }
  md1 += `\n`;
}
fs.writeFileSync(path.join(docsDir, "01_ai_generated_test_cases.md"), md1);

// 2. Generate 02_human_audit_test_cases.md
let md2 = `# Bước 2: Kiểm Toán và Hiệu Chỉnh Test Case (Human Audit)\n\n`;
md2 += `> Sinh viên (MSSV: 23120285) rà soát toàn bộ **108 test case** do AI sinh, gắn nhãn \`VALID\` / \`INVALID\` / \`INCOMPLETE\`, giải thích lý do và hiệu chỉnh lại.\n\n`;

const validCount = TEST_CASES.filter((t) => t.auditStatus === "VALID").length;
const incompleteCount = TEST_CASES.filter((t) => t.auditStatus === "INCOMPLETE").length;
const invalidCount = TEST_CASES.filter((t) => t.auditStatus === "INVALID").length;
md2 += `## Thống kê kết quả Audit\n\n`;
md2 += `- **Tổng số test case AI sinh:** ${validCount + incompleteCount + invalidCount}\n`;
md2 += `- **VALID:** ${validCount}\n`;
md2 += `- **INCOMPLETE (đã bổ sung/chuẩn hóa):** ${incompleteCount}\n`;
md2 += `- **INVALID (đã loại bỏ lỗi sai spec & thay thế):** ${invalidCount}\n\n`;

for (const api of apis) {
  const aiCases = TEST_CASES.filter((t) => t.api === api && t.source === "AI-Generated");
  const v = aiCases.filter((t) => t.auditStatus === "VALID").length;
  const inc = aiCases.filter((t) => t.auditStatus === "INCOMPLETE").length;
  const inv = aiCases.filter((t) => t.auditStatus === "INVALID").length;
  md2 += `## ${api} (VALID: ${v}, INCOMPLETE: ${inc}, INVALID: ${inv})\n\n`;
  md2 += `| ID | Trạng thái Audit | Lý do & Nội dung hiệu chỉnh của con người | Expected (Sau hiệu chỉnh) |\n`;
  md2 += `| :--- | :--- | :--- | :--- |\n`;
  for (const t of aiCases) {
    md2 += `| ${t.id} | **${t.auditStatus}** | ${esc(t.auditReason)} | ${t.expectedStatus.join(" / ")} |\n`;
  }
  md2 += `\n`;
}
fs.writeFileSync(path.join(docsDir, "02_human_audit_test_cases.md"), md2);

// 3. Generate 03_extended_test_cases.md
let md3 = `# Bước 3: Mở Rộng Test Case bởi Con Người (Human Extensions)\n\n`;
md3 += `> Bổ sung **18 test case** (6 test case / API) mà AI đã bỏ sót, tập trung vào bảo mật (SEC-01–SEC-07), chuyển đổi trạng thái, ép kiểu JavaScript và kiểm chứng bền vững dữ liệu đa bước.\n\n`;

for (const api of apis) {
  const extCases = TEST_CASES.filter((t) => t.api === api && t.source === "Human-Extended");
  md3 += `## ${api} — ${extCases.length} Extended Test Cases\n\n`;
  md3 += `| ID | Phân loại | Tiêu đề | Lý do AI bỏ sót & Giá trị kiểm thử | Expected Status |\n`;
  md3 += `| :--- | :--- | :--- | :--- | :--- |\n`;
  for (const t of extCases) {
    md3 += `| ${t.id} | ${t.category} | ${esc(t.title)} | ${esc(t.auditReason)} | ${t.expectedStatus.join(" / ")} |\n`;
  }
  md3 += `\n`;
}
fs.writeFileSync(path.join(docsDir, "03_extended_test_cases.md"), md3);

console.log("Generated docs 01, 02, 03 successfully. Total cases:", TEST_CASES.length);

const ExcelJS = require("exceljs");
const path = require("path");
const { TEST_CASES } = require("./test_catalog");
const newmanResult = require("../reports/newman-full-result.json");

async function main() {
  const execById = new Map();
  const seen = new Map();
  for (const ex of newmanResult.run.executions) {
    seen.set(ex.cursor.position, ex);
  }
  for (const ex of seen.values()) {
    const id = ex.item.name.split(" — ")[0];
    const fails = (ex.assertions || []).filter((a) => a.error);
    execById.set(id, {
      actualCode: ex.response ? ex.response.code : "ERR",
      status: fails.length > 0 ? "FAIL" : "PASS",
      detail: fails.length > 0 ? fails.map((f) => f.error.message).join("; ") : "All assertions passed"
    });
  }

  const wb = new ExcelJS.Workbook();
  wb.creator = "23120285";
  wb.created = new Date();

  // Sheet 1: Summary
  const sumSheet = wb.addWorksheet("Summary");
  sumSheet.columns = [
    { header: "API Endpoint", key: "api", width: 28 },
    { header: "Pool / Feature", key: "pool", width: 18 },
    { header: "AI Generated", key: "ai", width: 14 },
    { header: "VALID", key: "valid", width: 10 },
    { header: "INCOMPLETE", key: "inc", width: 14 },
    { header: "INVALID", key: "inv", width: 10 },
    { header: "Human Extended", key: "ext", width: 16 },
    { header: "Total Executed", key: "total", width: 16 },
    { header: "Passed", key: "pass", width: 10 },
    { header: "Failed (Bugs)", key: "fail", width: 14 }
  ];
  sumSheet.getRow(1).font = { bold: true };

  const apis = ["POST /api/register", "POST /api/checkout", "POST /api/admin/coupons"];
  let gAi = 0, gV = 0, gInc = 0, gInv = 0, gExt = 0, gTot = 0, gPass = 0, gFail = 0;

  for (const api of apis) {
    const list = TEST_CASES.filter((t) => t.api === api);
    const ai = list.filter((t) => t.source === "AI-Generated");
    const v = ai.filter((t) => t.auditStatus === "VALID").length;
    const inc = ai.filter((t) => t.auditStatus === "INCOMPLETE").length;
    const inv = ai.filter((t) => t.auditStatus === "INVALID").length;
    const ext = list.filter((t) => t.source === "Human-Extended").length;
    const pass = list.filter((t) => (execById.get(t.id) || {}).status === "PASS").length;
    const fail = list.filter((t) => (execById.get(t.id) || {}).status === "FAIL").length;
    sumSheet.addRow({ api, pool: list[0].pool, ai: ai.length, valid: v, inc, inv, ext, total: list.length, pass, fail });
    gAi += ai.length; gV += v; gInc += inc; gInv += inv; gExt += ext; gTot += list.length; gPass += pass; gFail += fail;
  }
  const totRow = sumSheet.addRow({ api: "TOTAL", pool: "3 Pools", ai: gAi, valid: gV, inc: gInc, inv: gInv, ext: gExt, total: gTot, pass: gPass, fail: gFail });
  totRow.font = { bold: true };

  // Sheet 2: All Test Cases
  const tcSheet = wb.addWorksheet("All Test Cases (126)");
  tcSheet.columns = [
    { header: "ID", key: "id", width: 13 },
    { header: "API", key: "api", width: 24 },
    { header: "Pool", key: "pool", width: 15 },
    { header: "Category", key: "category", width: 18 },
    { header: "Source", key: "source", width: 16 },
    { header: "Title", key: "title", width: 45 },
    { header: "Audit Status", key: "auditStatus", width: 16 },
    { header: "Audit / Extension Reasoning", key: "auditReason", width: 55 },
    { header: "Expected HTTP", key: "expected", width: 15 },
    { header: "Actual HTTP", key: "actual", width: 13 },
    { header: "Result", key: "result", width: 10 },
    { header: "Execution Detail", key: "detail", width: 48 }
  ];
  tcSheet.getRow(1).font = { bold: true };

  for (const tc of TEST_CASES) {
    const ex = execById.get(tc.id) || { actualCode: "-", status: "-", detail: "-" };
    const row = tcSheet.addRow({
      id: tc.id,
      api: tc.api,
      pool: tc.pool,
      category: tc.category,
      source: tc.source,
      title: tc.title,
      auditStatus: tc.auditStatus,
      auditReason: tc.auditReason,
      expected: tc.expectedStatus.join(" / "),
      actual: ex.actualCode,
      result: ex.status,
      detail: ex.detail
    });
    if (ex.status === "PASS") {
      row.getCell("result").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD4EDDA" } };
    } else if (ex.status === "FAIL") {
      row.getCell("result").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8D7DA" } };
    }
  }

  const outPath = path.join(__dirname, "..", "reports", "HW06_API_TestCases.xlsx");
  await wb.xlsx.writeFile(outPath);
  console.log("Generated Excel:", outPath);
}

main().catch((e) => { console.error(e); process.exit(1); });

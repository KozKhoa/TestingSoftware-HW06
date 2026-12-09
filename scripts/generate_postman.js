const fs = require("fs");
const path = require("path");
const { TEST_CASES } = require("./test_catalog");

const postmanDir = path.join(__dirname, "..", "postman");
const dataDir = path.join(postmanDir, "data");
fs.mkdirSync(dataDir, { recursive: true });

const STUDENT_ID = "23120285";

function buildPreRequestScript(tc) {
  const lines = [];
  if (tc.preSetup === "uniqueEmail") {
    lines.push(`const uid = Date.now() + '_' + Math.floor(Math.random() * 100000);`);
    lines.push(`pm.environment.set('dynEmail', 'reg_' + uid + '@test.com');`);
  } else if (tc.preSetup === "uniqueEmailUpper") {
    lines.push(`const uid = Date.now() + '_' + Math.floor(Math.random() * 100000);`);
    lines.push(`pm.environment.set('dynEmail', 'Reg.Upper_' + uid + '@Domain.COM');`);
  } else if (tc.preSetup === "uniqueEmailPlus") {
    lines.push(`const uid = Date.now() + '_' + Math.floor(Math.random() * 100000);`);
    lines.push(`pm.environment.set('dynEmail', 'user+hw06_' + uid + '@eshop.com');`);
  } else if (tc.preSetup === "savePlaintextCheckEmail") {
    lines.push(`const uid = Date.now() + '_' + Math.floor(Math.random() * 100000);`);
    lines.push(`pm.environment.set('sec01Email', 'sec01_' + uid + '@test.com');`);
  } else if (tc.preSetup === "saveStateEmail") {
    lines.push(`const uid = Date.now() + '_' + Math.floor(Math.random() * 100000);`);
    lines.push(`pm.environment.set('stateEmail', 'state_' + uid + '@test.com');`);
  } else if (tc.preSetup === "uniqueEmailAndLongName") {
    lines.push(`const uid = Date.now() + '_' + Math.floor(Math.random() * 100000);`);
    lines.push(`pm.environment.set('dynEmail', 'long_' + uid + '@test.com');`);
    lines.push(`pm.environment.set('longName', 'A'.repeat(5000));`);
  } else if (tc.preSetup === "seedCartItem") {
    lines.push(`const baseUrl = pm.environment.get('baseUrl') || 'http://localhost:3000';`);
    lines.push(`pm.sendRequest({`);
    lines.push(`  url: baseUrl + '/api/cart',`);
    lines.push(`  method: 'POST',`);
    lines.push(`  header: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + pm.environment.get('userToken'), 'X-Student-Id': '${STUDENT_ID}' },`);
    lines.push(`  body: { mode: 'raw', raw: JSON.stringify({ id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 }) }`);
    lines.push(`}, (err, res) => { if (err) console.error(err); });`);
  } else if (tc.preSetup === "seedCartItemAndLongAddress") {
    lines.push(`pm.environment.set('longAddress', 'A'.repeat(2000));`);
    lines.push(`const baseUrl = pm.environment.get('baseUrl') || 'http://localhost:3000';`);
    lines.push(`pm.sendRequest({`);
    lines.push(`  url: baseUrl + '/api/cart',`);
    lines.push(`  method: 'POST',`);
    lines.push(`  header: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + pm.environment.get('userToken'), 'X-Student-Id': '${STUDENT_ID}' },`);
    lines.push(`  body: { mode: 'raw', raw: JSON.stringify({ id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 }) }`);
    lines.push(`}, (err, res) => { if (err) console.error(err); });`);
  } else if (tc.preSetup === "seedTwoCartItems") {
    lines.push(`const baseUrl = pm.environment.get('baseUrl') || 'http://localhost:3000';`);
    lines.push(`pm.sendRequest({`);
    lines.push(`  url: baseUrl + '/api/cart', method: 'POST',`);
    lines.push(`  header: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + pm.environment.get('userToken'), 'X-Student-Id': '${STUDENT_ID}' },`);
    lines.push(`  body: { mode: 'raw', raw: JSON.stringify({ id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 }) }`);
    lines.push(`}, () => {});`);
    lines.push(`pm.sendRequest({`);
    lines.push(`  url: baseUrl + '/api/cart', method: 'POST',`);
    lines.push(`  header: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + pm.environment.get('userToken'), 'X-Student-Id': '${STUDENT_ID}' },`);
    lines.push(`  body: { mode: 'raw', raw: JSON.stringify({ id: 4, name: 'Tai nghe AirPods Pro 2', price: 6000000, quantity: 1 }) }`);
    lines.push(`}, () => {});`);
  } else if (tc.preSetup === "createTamperedOrder1Vnd") {
    lines.push(`const baseUrl = pm.environment.get('baseUrl') || 'http://localhost:3000';`);
    lines.push(`pm.sendRequest({`);
    lines.push(`  url: baseUrl + '/api/cart', method: 'POST',`);
    lines.push(`  header: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + pm.environment.get('userToken'), 'X-Student-Id': '${STUDENT_ID}' },`);
    lines.push(`  body: { mode: 'raw', raw: JSON.stringify({ id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 }) }`);
    lines.push(`}, () => {`);
    lines.push(`  pm.sendRequest({`);
    lines.push(`    url: baseUrl + '/api/checkout', method: 'POST',`);
    lines.push(`    header: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + pm.environment.get('userToken'), 'X-Student-Id': '${STUDENT_ID}' },`);
    lines.push(`    body: { mode: 'raw', raw: JSON.stringify({ total_amount: 1, shipping_address: 'Tamper Verify Addr' }) }`);
    lines.push(`  }, (err, res) => {`);
    lines.push(`    if (res && res.code === 200) { pm.environment.set('tamperOrderId', res.json().orderId); }`);
    lines.push(`  });`);
    lines.push(`});`);
  } else if (tc.preSetup === "seedCartForMainUserOnly") {
    lines.push(`const baseUrl = pm.environment.get('baseUrl') || 'http://localhost:3000';`);
    lines.push(`pm.sendRequest({`);
    lines.push(`  url: baseUrl + '/api/cart', method: 'POST',`);
    lines.push(`  header: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + pm.environment.get('userToken'), 'X-Student-Id': '${STUDENT_ID}' },`);
    lines.push(`  body: { mode: 'raw', raw: JSON.stringify({ id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 }) }`);
    lines.push(`}, () => {});`);
  } else if (tc.preSetup === "uniqueCouponCode") {
    lines.push(`const uid = Date.now().toString(36).toUpperCase() + '_' + Math.floor(Math.random() * 10000);`);
    lines.push(`pm.environment.set('dynCoupon', 'CPN_' + uid);`);
  } else if (tc.preSetup === "saveStateCouponCode") {
    lines.push(`const uid = Date.now().toString(36).toUpperCase() + '_' + Math.floor(Math.random() * 10000);`);
    lines.push(`pm.environment.set('stateCoupon', 'STATE_' + uid);`);
  }
  return lines;
}

function buildTestScript(tc) {
  const expectedArr = JSON.stringify(tc.expectedStatus);
  const lines = [
    `pm.test("[${tc.id}] Status code matches spec (${tc.expectedStatus.join(' or ')})", function () {`,
    `    pm.expect(${expectedArr}).to.include(pm.response.code);`,
    `});`
  ];

  if (tc.expectType === "register_success" || tc.expectType === "register_schema" || tc.expectType === "register_save_id") {
    lines.push(`pm.test("[${tc.id}] Response matches Register Success JSON Schema", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    const schema = { type: "object", required: ["message", "id"], properties: { message: { type: "string" }, id: { type: "integer", minimum: 1 } } };`);
    lines.push(`    pm.expect(tv4.validate(json, schema)).to.be.true;`);
    lines.push(`    pm.expect(json).to.not.have.property("password");`);
    lines.push(`});`);
  } else if (tc.expectType === "register_no_admin_role") {
    lines.push(`pm.test("[${tc.id}] Account registered without elevated admin role (SEC-06)", function () {`);
    lines.push(`    if (pm.response.code === 200) {`);
    lines.push(`        const baseUrl = pm.environment.get('baseUrl') || 'http://localhost:3000';`);
    lines.push(`        const email = pm.environment.get('dynEmail');`);
    lines.push(`        pm.sendRequest({ url: baseUrl + '/api/login', method: 'POST', header: { 'Content-Type': 'application/json', 'X-Student-Id': '${STUDENT_ID}' }, body: { mode: 'raw', raw: JSON.stringify({ email, password: 'Password123!' }) } }, (err, res) => {`);
    lines.push(`            pm.expect(res.json().user.role).to.not.eql('admin');`);
    lines.push(`        });`);
    lines.push(`    }`);
    lines.push(`});`);
  } else if (tc.expectType === "sec01_verify_login") {
    lines.push(`pm.test("[${tc.id}] SEC-01 Password must NOT be stored or returned in plaintext", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    pm.expect(json.user.password).to.not.eql("Password123!");`);
    lines.push(`});`);
  } else if (tc.expectType === "login_save_user_token") {
    lines.push(`pm.test("[${tc.id}] Newly registered user has role='user' (not admin)", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    pm.expect(json.user.role).to.eql("user");`);
    lines.push(`    pm.expect(json.token).to.be.a("string");`);
    lines.push(`});`);
  } else if (tc.expectType === "checkout_success" || tc.expectType === "checkout_schema" || tc.expectType === "checkout_save_order" || tc.expectType === "checkout_save_order_verify") {
    lines.push(`pm.test("[${tc.id}] Response matches Checkout Success JSON Schema", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    const schema = { type: "object", required: ["message", "orderId"], properties: { message: { type: "string" }, orderId: { type: "integer", minimum: 1 } } };`);
    lines.push(`    pm.expect(tv4.validate(json, schema)).to.be.true;`);
    lines.push(`    pm.environment.set("lastOrderId", json.orderId);`);
    lines.push(`});`);
  } else if (tc.expectType === "order_status_pending") {
    lines.push(`pm.test("[${tc.id}] Newly created order starts in 'pending' state (FR-10)", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    pm.expect(json.status).to.eql("pending");`);
    lines.push(`});`);
  } else if (tc.expectType === "verify_no_price_tampering") {
    lines.push(`pm.test("[${tc.id}] FR-08 Backend recalculated total_amount from cart (not client 1 VND)", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    pm.expect(json.total_amount).to.eql(30000000);`);
    lines.push(`});`);
  } else if (tc.expectType === "verify_cart_empty") {
    lines.push(`pm.test("[${tc.id}] FR-08 Cart is cleared after checkout", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    pm.expect(json).to.be.an("array").that.is.empty;`);
    lines.push(`});`);
  } else if (tc.expectType === "verify_order_owner_not_1") {
    lines.push(`pm.test("[${tc.id}] Order belongs to authenticated user, not spoofed user_id=1", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    pm.expect(json.user_id).to.eql(pm.environment.get("userId"));`);
    lines.push(`});`);
  } else if (tc.expectType === "coupon_success" || tc.expectType === "coupon_schema") {
    lines.push(`pm.test("[${tc.id}] Response matches Coupon Created JSON Schema", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    const schema = { type: "object", required: ["message", "id"], properties: { message: { type: "string" }, id: { type: "integer", minimum: 1 } } };`);
    lines.push(`    pm.expect(tv4.validate(json, schema)).to.be.true;`);
    lines.push(`});`);
  } else if (tc.expectType === "apply_coupon_verify_50k") {
    lines.push(`pm.test("[${tc.id}] Newly created coupon applies 50,000 discount immediately", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    pm.expect(json.success).to.be.true;`);
    lines.push(`    pm.expect(json.discount_amount).to.eql(50000);`);
    lines.push(`    pm.expect(json.final_amount).to.eql(450000);`);
    lines.push(`});`);
  } else if (tc.expectType === "verify_coupon_in_list") {
    lines.push(`pm.test("[${tc.id}] Newly created stateCoupon persists in GET /api/coupons", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    const target = pm.environment.get("stateCoupon");`);
    lines.push(`    const found = json.find(c => c.code === target);`);
    lines.push(`    pm.expect(found).to.be.an("object");`);
    lines.push(`    pm.expect(found.discount_value).to.eql(50000);`);
    lines.push(`});`);
  } else if (tc.expectType === "error_json" || tc.expectType === "error_no_leak") {
    lines.push(`pm.test("[${tc.id}] Error response has JSON {error} without SQL/stack leak", function () {`);
    lines.push(`    const json = pm.response.json();`);
    lines.push(`    pm.expect(json).to.be.an("object");`);
    lines.push(`    pm.expect(json.error).to.be.a("string").and.not.empty;`);
    lines.push(`    const text = pm.response.text();`);
    lines.push(`    pm.expect(text).to.not.include("SQLITE_");`);
    lines.push(`    pm.expect(text).to.not.include("at Object.");`);
    lines.push(`});`);
  } else if (tc.expectType === "no_500_sqli" || tc.expectType === "no_500_stack") {
    lines.push(`pm.test("[${tc.id}] Server did not crash with 500 or leak SQL error", function () {`);
    lines.push(`    pm.expect(pm.response.code).to.not.eql(500);`);
    lines.push(`    pm.expect(pm.response.text()).to.not.include("SQLITE_");`);
    lines.push(`});`);
  }

  return lines;
}

function buildPostmanItem(tc) {
  const headers = [{ key: "Content-Type", value: "application/json" }];
  if (tc.auth === "user") {
    headers.push({ key: "Authorization", value: "Bearer {{userToken}}" });
  } else if (tc.auth === "admin") {
    headers.push({ key: "Authorization", value: "Bearer {{adminToken}}" });
  } else if (tc.auth === "freshUser") {
    headers.push({ key: "Authorization", value: "Bearer {{freshUserToken}}" });
  } else if (tc.auth === "emptyBearer") {
    headers.push({ key: "Authorization", value: "Bearer " });
  } else if (tc.auth === "invalidJwt") {
    headers.push({ key: "Authorization", value: "Bearer invalid.jwt.token" });
  } else if (tc.auth === "basicAuth") {
    headers.push({ key: "Authorization", value: "Basic dGVzdDp0ZXN0" });
  } else if (tc.auth === "wrongSecretJwt" || tc.auth === "wrongSecretAdminJwt") {
    headers.push({
      key: "Authorization",
      value: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6ImFkbWluIn0.invalid_signature_xyz"
    });
  }

  const events = [];
  const preLines = buildPreRequestScript(tc);
  if (preLines.length > 0) {
    events.push({ listen: "prerequest", script: { type: "text/javascript", exec: preLines } });
  }
  events.push({ listen: "test", script: { type: "text/javascript", exec: buildTestScript(tc) } });

  const pathClean = tc.path.replace(/^\//, "").split("/");
  const requestObj = {
    method: tc.method,
    header: headers,
    url: {
      raw: `{{baseUrl}}${tc.path}`,
      host: ["{{baseUrl}}"],
      path: pathClean
    },
    description: `${tc.pool} | ${tc.category} | ${tc.source} | Audit: ${tc.auditStatus}\n${tc.auditReason}`
  };

  if (tc.rawBody !== undefined) {
    requestObj.body = { mode: "raw", raw: tc.rawBody, options: { raw: { language: "json" } } };
  } else if (tc.body !== null && tc.method !== "GET") {
    requestObj.body = { mode: "raw", raw: JSON.stringify(tc.body, null, 2), options: { raw: { language: "json" } } };
  }

  return {
    name: `${tc.id} — ${tc.title}`,
    event: events,
    request: requestObj
  };
}

function buildSetupFolder() {
  return {
    name: "00 - Setup & Authentication",
    item: [
      {
        name: "SETUP-01 — Login Test User (test@eshop.com)",
        event: [{
          listen: "test",
          script: {
            type: "text/javascript",
            exec: [
              `pm.test("Setup User Login 200", () => pm.response.to.have.status(200));`,
              `const json = pm.response.json();`,
              `pm.environment.set("userToken", json.token);`,
              `pm.environment.set("userId", json.user.id);`
            ]
          }
        }],
        request: {
          method: "POST",
          header: [{ key: "Content-Type", value: "application/json" }],
          body: { mode: "raw", raw: JSON.stringify({ email: "{{userEmail}}", password: "{{userPassword}}" }, null, 2) },
          url: { raw: "{{baseUrl}}/api/login", host: ["{{baseUrl}}"], path: ["api", "login"] }
        }
      },
      {
        name: "SETUP-02 — Login Admin (admin@eshop.com)",
        event: [{
          listen: "test",
          script: {
            type: "text/javascript",
            exec: [
              `pm.test("Setup Admin Login 200", () => pm.response.to.have.status(200));`,
              `const json = pm.response.json();`,
              `pm.environment.set("adminToken", json.token);`,
              `pm.environment.set("adminId", json.user.id);`
            ]
          }
        }],
        request: {
          method: "POST",
          header: [{ key: "Content-Type", value: "application/json" }],
          body: { mode: "raw", raw: JSON.stringify({ email: "{{adminEmail}}", password: "{{adminPassword}}" }, null, 2) },
          url: { raw: "{{baseUrl}}/api/login", host: ["{{baseUrl}}"], path: ["api", "login"] }
        }
      },
      {
        name: "SETUP-03 — Register Fresh User for Isolation & Empty Cart Tests",
        event: [
          {
            listen: "prerequest",
            script: {
              type: "text/javascript",
              exec: [
                `const email = 'fresh_' + Date.now() + '_' + Math.floor(Math.random()*10000) + '@test.com';`,
                `pm.environment.set("freshUserEmail", email);`
              ]
            }
          },
          {
            listen: "test",
            script: {
              type: "text/javascript",
              exec: [`pm.test("Setup Fresh User Register 200", () => pm.response.to.have.status(200));`]
            }
          }
        ],
        request: {
          method: "POST",
          header: [{ key: "Content-Type", value: "application/json" }],
          body: { mode: "raw", raw: JSON.stringify({ name: "Fresh Isolated User", email: "{{freshUserEmail}}", password: "Password123!" }, null, 2) },
          url: { raw: "{{baseUrl}}/api/register", host: ["{{baseUrl}}"], path: ["api", "register"] }
        }
      },
      {
        name: "SETUP-04 — Login Fresh User",
        event: [{
          listen: "test",
          script: {
            type: "text/javascript",
            exec: [
              `pm.test("Setup Fresh User Login 200", () => pm.response.to.have.status(200));`,
              `const json = pm.response.json();`,
              `pm.environment.set("freshUserToken", json.token);`,
              `pm.environment.set("freshUserId", json.user.id);`
            ]
          }
        }],
        request: {
          method: "POST",
          header: [{ key: "Content-Type", value: "application/json" }],
          body: { mode: "raw", raw: JSON.stringify({ email: "{{freshUserEmail}}", password: "Password123!" }, null, 2) },
          url: { raw: "{{baseUrl}}/api/login", host: ["{{baseUrl}}"], path: ["api", "login"] }
        }
      }
    ]
  };
}

const collectionEvents = [
  {
    listen: "prerequest",
    script: {
      type: "text/javascript",
      exec: [
        `const sid = pm.environment.get("studentId") || pm.collectionVariables.get("studentId") || "${STUDENT_ID}";`,
        `pm.request.headers.upsert({ key: "X-Student-Id", value: sid });`,
        `console.log("[Pre-request] Request:", pm.info.requestName, "| X-Student-Id:", sid);`
      ]
    }
  },
  {
    listen: "test",
    script: {
      type: "text/javascript",
      exec: [
        `pm.test("Header X-Student-Id is present", function () {`,
        `    pm.expect(pm.request.headers.get("X-Student-Id")).to.eql("${STUDENT_ID}");`,
        `});`,
        `pm.test("Response time < 2000ms", function () {`,
        `    pm.expect(pm.response.responseTime).to.be.below(2000);`,
        `});`
      ]
    }
  }
];

// 1. Main Full Collection (126 test cases + 4 setup)
const mainCollection = {
  info: {
    _postman_id: "hw06-eshop-23120285-main",
    name: "EShop HW06 API Testing (23120285)",
    description: "Complete API test suite for POST /api/register, POST /api/checkout, and POST /api/admin/coupons (126 test cases + setup).",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  variable: [{ key: "studentId", value: STUDENT_ID }],
  event: collectionEvents,
  item: [
    buildSetupFolder(),
    {
      name: "01 - Pool A: POST /api/register (FR-01)",
      item: TEST_CASES.filter((t) => t.api === "POST /api/register").map(buildPostmanItem)
    },
    {
      name: "02 - Pool B: POST /api/checkout (FR-08)",
      item: TEST_CASES.filter((t) => t.api === "POST /api/checkout").map(buildPostmanItem)
    },
    {
      name: "03 - Pool C: POST /api/admin/coupons (FR-17)",
      item: TEST_CASES.filter((t) => t.api === "POST /api/admin/coupons").map(buildPostmanItem)
    }
  ]
};
fs.writeFileSync(path.join(postmanDir, "EShop_HW06_Collection.json"), JSON.stringify(mainCollection, null, 2));

// 2. Local Environment
const environment = {
  id: "hw06-eshop-local-env",
  name: "EShop Local Environment (23120285)",
  values: [
    { key: "baseUrl", value: "http://localhost:3000", enabled: true },
    { key: "studentId", value: STUDENT_ID, enabled: true },
    { key: "userEmail", value: "test@eshop.com", enabled: true },
    { key: "userPassword", value: "Test1234!", enabled: true },
    { key: "adminEmail", value: "admin@eshop.com", enabled: true },
    { key: "adminPassword", value: "Admin123!", enabled: true }
  ]
};
fs.writeFileSync(path.join(postmanDir, "EShop_Local_Environment.json"), JSON.stringify(environment, null, 2));

// 3. DDT Collection + CSV for POST /api/register
const ddtCsv = [
  "caseId,name,email,password,uniqueEmail,expectedStatus,description",
  "DDT-01,Nguyen Van A,ddt_valid@test.com,Password123!,true,200,Valid standard user",
  "DDT-02,Nguyễn Thị B,ddt_unicode@test.com,Abcdef1!,true,200,Valid boundary 8-char password & Unicode name",
  "DDT-03,User Plus,ddt+tag@eshop.com,Strong99$,true,200,Valid plus-subaddressing email",
  "DDT-04,,ddt_noname@test.com,Password123!,true,400,Empty name (Exposes validation bug)",
  "DDT-05,Bad Email,notanemail,Password123!,false,400,Invalid email format (Exposes validation bug)",
  "DDT-06,Short Pass,ddt_short@test.com,Abc1!,true,400,Weak 5-char password (Exposes validation bug)",
  "DDT-07,No Special,ddt_nospec@test.com,Abcdef12,true,400,Missing special char (Exposes validation bug)",
  "DDT-08,Dup User,test@eshop.com,Password123!,false,409,Duplicate email (Exposes missing UNIQUE constraint)"
].join("\n") + "\n";
fs.writeFileSync(path.join(dataDir, "register-ddt.csv"), ddtCsv);

const ddtCollection = {
  info: {
    _postman_id: "hw06-eshop-23120285-ddt",
    name: "EShop HW06 Register DDT (23120285)",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  variable: [{ key: "studentId", value: STUDENT_ID }],
  event: collectionEvents,
  item: [
    {
      name: "DDT - POST /api/register",
      event: [
        {
          listen: "prerequest",
          script: {
            type: "text/javascript",
            exec: [
              `let email = pm.iterationData.get("email");`,
              `if (pm.iterationData.get("uniqueEmail") === "true" || pm.iterationData.get("uniqueEmail") === true) {`,
              `    email = Date.now() + "_" + Math.floor(Math.random()*10000) + "_" + email;`,
              `}`,
              `pm.environment.set("ddtEmail", email);`,
              `pm.environment.set("ddtName", pm.iterationData.get("name"));`,
              `pm.environment.set("ddtPassword", pm.iterationData.get("password"));`
            ]
          }
        },
        {
          listen: "test",
          script: {
            type: "text/javascript",
            exec: [
              `const cid = pm.iterationData.get("caseId");`,
              `const exp = Number(pm.iterationData.get("expectedStatus"));`,
              `pm.test("[" + cid + "] " + pm.iterationData.get("description") + " -> status " + exp, function () {`,
              `    pm.expect(pm.response.code).to.eql(exp);`,
              `});`
            ]
          }
        }
      ],
      request: {
        method: "POST",
        header: [{ key: "Content-Type", value: "application/json" }],
        body: {
          mode: "raw",
          raw: JSON.stringify({ name: "{{ddtName}}", email: "{{ddtEmail}}", password: "{{ddtPassword}}" }, null, 2)
        },
        url: { raw: "{{baseUrl}}/api/register", host: ["{{baseUrl}}"], path: ["api", "register"] }
      }
    }
  ]
};
fs.writeFileSync(path.join(postmanDir, "EShop_Register_DDT_Collection.json"), JSON.stringify(ddtCollection, null, 2));

// 4. CI/CD Collection (Clean Passing Smoke/Contract Suite + Optional Failing Gate)
const ciPassingItems = TEST_CASES.filter((t) => t.ciSafe).map(buildPostmanItem);
const ciFailingItem = buildPostmanItem(TEST_CASES.find((t) => t.id === "CPN-EXT-01"));

const ciCollection = {
  info: {
    _postman_id: "hw06-eshop-23120285-ci",
    name: "EShop HW06 CI/CD Pipeline Suite (23120285)",
    description: "CI/CD collection with Verified Passing Baseline folder and Security Gate folder.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  variable: [{ key: "studentId", value: STUDENT_ID }],
  event: collectionEvents,
  item: [
    buildSetupFolder(),
    {
      name: "CI Smoke Passing Suite",
      item: ciPassingItems
    },
    {
      name: "CI Security Regression Gate",
      item: [ciFailingItem]
    }
  ]
};
fs.writeFileSync(path.join(postmanDir, "EShop_CI_Collection.json"), JSON.stringify(ciCollection, null, 2));

console.log("Generated Postman collections & DDT CSV successfully. CI Passing count:", ciPassingItems.length);

# Thiết Kế Agent Skill: AI-Driven API Test Generator (G9.5)

> **Skill Path:** [`.agents/skills/api-test-generator/SKILL.md`](../.agents/skills/api-test-generator/SKILL.md)  
> **Generator Prototype:** [`generate_api_tests.py`](../.agents/skills/api-test-generator/scripts/generate_api_tests.py)

---

## 1. Kiến trúc tổng thể (5 Giai đoạn)

1. **Stage 1 — Specification & Business Rule Parser:** Đọc `api_specification.md` / `openapi.yaml` và tài liệu nghiệp vụ `README.md` để trích xuất HTTP Method, Route, Auth/Role requirement, JSON Schema đầu vào/đầu ra, các ràng buộc miền giá trị (`FR-*`), máy trạng thái (`FR-08`, `FR-10`), và yêu cầu bảo mật (`SEC-01`–`SEC-07`).
2. **Stage 2 — Domain Partition & Boundary Matrix Builder:** Tự động sinh các phân vùng tương đương (hợp lệ/không hợp lệ), giá trị biên (`min`, `min-1`, `max`, `max+1`), kiểu dữ liệu sai (`null`, `number`, `array`), chuỗi rỗng/khoảng trắng cho mọi tham số.
3. **Stage 3 — State, Security & Schema Augmenter:** Bổ sung kiểm thử chuyển đổi trạng thái đa bước (Setup → Action → Verify Persistence), kiểm thử bảo mật (`SEC-01`–`SEC-06`: plaintext secret, thiếu/giả JWT, leo thang quyền `role='admin'`, XSS, SQLi, mass assignment), và kiểm thử JSON Schema (`tv4`/`Ajv`).
4. **Stage 4 — Human Audit Gate (HITL):** Đánh nhãn `VALID` / `INVALID` / `INCOMPLETE`, loại bỏ trường ảo giác do LLM bịa ra (ví dụ `confirmPassword` ở backend `/api/register`), và bổ sung ≥ 5 Human-Extended test cases cho các lỗi đặc thù ngôn ngữ/nghiệp vụ (ví dụ bẫy `0 || 1` trong JS).
5. **Stage 5 — Executable Exporter:** Xuất tập hợp kết quả sang **Postman Collection v2.1** (tự động chèn `X-Student-Id` ở Collection Pre-request Script), **DDT CSV**, **Markdown**, và **Excel (.xlsx)**.

> [!IMPORTANT]
> **Lưu ý quy định Anti-AI-Cheat (Mục 7 & 11):**  
> Sơ đồ kiến trúc nộp bài **phải do sinh viên tự vẽ (self-drawn)** bằng draw.io / Excalidraw / Lucidchart (không dùng AI tạo ảnh trực tiếp) và lưu tại `docs/screenshots/agent_skill_architecture_self_drawn.png`.  
> Bố cục gợi ý tự vẽ: `Inputs (api_specification.md + README.md)` → `[1. Spec & Rule Extractor]` → `[2. Partition & Boundary Engine]` + `[3. Security & State Engine]` → `[4. Human Audit Gate (VALID/INVALID/INCOMPLETE)]` → `[5. Postman + Newman + Excel Exporter]`.

---

## 2. Pseudocode Thiết kế Bộ Sinh Test Case (AI-Driven Generator)

```text
ALGORITHM GenerateAPITestSuite(specFile, srsFile, targetEndpoint, studentId):
  INPUT:
    specFile       : File đặc tả API (api_specification.md hoặc openapi.yaml)
    srsFile        : Tài liệu yêu cầu nghiệp vụ (README.md: FR-xx, SEC-xx)
    targetEndpoint : Ví dụ "POST /api/register"
    studentId      : "23120285"
  OUTPUT:
    auditedCases   : Danh sách >= 40 test cases đã kiểm toán
    postmanJson    : Collection Postman v2.1 gắn header X-Student-Id

  // Stage 1: Parse Specification & Rules
  meta <- ParseEndpointSpec(specFile, targetEndpoint)
  rules <- ExtractBusinessAndSecurityRules(srsFile, meta.featureId)

  // Stage 2: Parameter Domain Partitions & Boundaries
  rawCases <- []
  APPEND CreateHappyPathCase(meta) TO rawCases
  APPEND CreateEmptyBodyCase(meta) TO rawCases

  FOR EACH (field, sampleValue, constraints) IN meta.requestBodyFields DO
    APPEND MissingFieldCase(meta, field) TO rawCases
    APPEND NullFieldCase(meta, field) TO rawCases

    IF constraints.type == "string" THEN
      APPEND EmptyStringCase(meta, field) TO rawCases
      APPEND WhitespaceCase(meta, field) TO rawCases
      APPEND XSSPayloadCase(meta, field, "SEC-04") TO rawCases
      APPEND SQLiPayloadCase(meta, field, "SEC-05") TO rawCases
      IF field CONTAINS "email" THEN
        APPEND InvalidEmailPartitionCases(meta, field) TO rawCases
      IF field CONTAINS "password" THEN
        APPEND PasswordPolicyBoundaryCases(meta, field, rules.passwordPolicy) TO rawCases
    ELSE IF constraints.type IN ["integer", "number"] THEN
      APPEND NumericBoundaryCases(meta, field, constraints.min, constraints.max) TO rawCases
      APPEND WrongTypeStringCase(meta, field) TO rawCases
    END IF
  END FOR

  // Stage 3: Auth, Role, State Transition & Schema Validation
  IF meta.requiresAuth THEN
    APPEND MissingAndInvalidJWTCases(meta, "SEC-02") TO rawCases
  END IF
  IF meta.requiresAdmin THEN
    APPEND RoleEscalationWithNormalUserCase(meta, "SEC-03") TO rawCases
  END IF
  APPEND MassAssignmentCases(meta, ["role", "user_id", "status"], "SEC-06") TO rawCases
  APPEND StateTransitionMultiStepCases(meta, rules.stateMachine) TO rawCases
  APPEND SchemaAndNoLeakCases(meta, meta.responseSchema) TO rawCases

  // LLM Refinement (Step-by-step prompting while enforcing >= 35 cases)
  IF LENGTH(rawCases) < 35 THEN
    rawCases <- LLM_AugmentEdgeCases(rawCases, meta, rules, targetCount=36)
  END IF

  // Stage 4: Human Audit & Extension Gate
  auditedCases <- []
  FOR EACH tc IN rawCases DO
    label, reason, fixedTc <- HumanAuditAgainstSpec(tc, meta, rules)
    tc.auditStatus <- label   // VALID | INVALID | INCOMPLETE
    tc.auditReason <- reason
    APPEND fixedTc TO auditedCases
  END FOR

  // Add >= 5 Human-Extended cases (DB side-effects, JS falsy traps, IDOR chains)
  extendedCases <- HumanExtendSecurityAndStateCases(meta, rules, minCount=6)
  auditedCases <- CONCAT(auditedCases, extendedCases)

  // Stage 5: Export Postman v2.1 with X-Student-Id Pre-request Script
  postmanJson <- BuildPostmanCollection(auditedCases, studentId)
  RETURN auditedCases, postmanJson
END ALGORITHM
```

---

## 3. Demo Thực thi Prototype (`generate_api_tests.py`)

Lệnh chạy demo cho `POST /api/register`:

```bash
python3 .agents/skills/api-test-generator/scripts/generate_api_tests.py \
  --spec eshop-sut/api_specification.md \
  --endpoint "POST /api/register" \
  --student-id 23120285 \
  --out /tmp/demo_generated_register.json
```

Kết quả sinh tự động (skeleton cơ sở 31 test cases tham số + bảo mật + schema, trước khi mở rộng thêm boundary/state lên ≥ 35):

```text
Parsed POST /api/register -> generated 31 base test cases.
  - GEN-01 [Domain Partition] Valid request for POST /api/register -> expected [200]
  - GEN-02 [Domain Partition] Empty JSON body {} -> expected [400]
  - GEN-03 [Domain Partition] Missing required field 'name' -> expected [400]
  - GEN-04 [Domain Partition] Null value for field 'name' -> expected [400]
  - GEN-05 [Domain Partition] Field 'name' with empty string -> expected [400]
  - GEN-06 [Domain Partition] Field 'name' with whitespace -> expected [400]
  - GEN-07 [Security] Field 'name' with XSS payload -> expected [400]
  - GEN-08 [Security] Field 'name' with SQLi payload -> expected [400]
Exported Postman collection to /tmp/demo_generated_register.json
```

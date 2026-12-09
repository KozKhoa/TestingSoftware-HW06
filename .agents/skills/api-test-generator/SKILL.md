---
name: api-test-generator
description: Generates, audits, and exports structured API test suites (Domain Partitions, State Transitions, Security SEC-01–SEC-07, Schema Validation) and Postman v2.1 collections from an API specification and SRS.
---

# API Test Generator Skill (EShop HW06 — G9.5)

## When to Use
Use this skill whenever asked to generate comprehensive API test cases, Postman collections, or audit matrices for a REST API endpoint from `api_specification.md`, `README.md` (SRS), or `openapi.yaml`.

## 5-Stage Generation Pipeline

### Stage 1: Specification & Rule Extraction
1. Read the API specification (`api_specification.md` / `openapi.yaml`) to extract:
   - HTTP Method, Path, Auth requirement (`Bearer JWT`, Role requirement).
   - Request parameters (path, query, body fields, types, examples).
   - Expected success/error response schemas and HTTP status codes.
2. Read the Business SRS (`README.md`) to extract:
   - Domain constraints (e.g., password regex, `price > 0`, `min_order_amount >= 0`).
   - State machine rules (e.g., FR-08 cart clearing, FR-10 order transitions).
   - Security rules (`SEC-01` through `SEC-07`).

### Stage 2: Equivalence Partitioning & Boundary Matrix
For **every** input parameter, generate cases covering:
- **Valid Equivalence Classes:** standard, Unicode, boundary min/max valid.
- **Invalid Equivalence Classes:** empty string, missing key, `null`, wrong JSON type (`number` vs `string`, `array` vs `object`), invalid format, boundary min-1 / max+1, duplicate uniqueness conflict.

### Stage 3: State Transition, Security & Schema Cases
1. **State Transitions:** pre-condition setup, post-condition persistence verification (`GET` after `POST`/`PUT`), idempotency/double-submission checks.
2. **Security (`SEC-01`–`SEC-07`):**
   - `SEC-01`: Plaintext secret leakage check in follow-up login/profile response.
   - `SEC-02`: Missing, empty, malformed, wrong-scheme, and invalid-signature JWT.
   - `SEC-03`: Role escalation (normal `user` token calling `admin` endpoint -> expect `403`).
   - `SEC-04`: Stored/reflected XSS payload rejection/escaping.
   - `SEC-05`: SQL Injection payloads must never cause HTTP `500` or `SQLITE_` leaks.
   - `SEC-06`: Mass assignment (`role: "admin"`, `user_id: 1`, `status: "delivered"`).
3. **Schema Validation:** Exact JSON keys, types via `tv4`/`Ajv`, no sensitive/internal DB error leakage.
4. Target **>= 35 test cases** per endpoint.

### Stage 4: Human-in-the-Loop Audit Gate
Never treat raw AI output as final:
- Verify every generated test case against the *actual* API spec (reject hallucinated fields like `confirmPassword` or wrong endpoints).
- Label each case `VALID`, `INCOMPLETE`, or `INVALID` and apply corrections.
- Add >= 5 human-extended multi-step/edge-case tests (e.g., JS falsy coercion `0 || 1`, cross-endpoint side effects).

### Stage 5: Export Executable Suite
Run `scripts/generate_api_tests.py` or build Postman v2.1 JSON ensuring:
- Collection-level Pre-request Script injects `X-Student-Id: <StudentID>` on every request.
- Dynamic unique tokens/emails/codes prevent dirty-DB flakiness across Newman runs.

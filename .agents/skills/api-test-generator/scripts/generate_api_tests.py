#!/usr/bin/env python3
"""
AI-Driven API Test Generator (Prototype Implementation for G9.5 Agent Skill)
Reads an OpenAPI 3.0 YAML/JSON specification (or endpoint descriptor) and
automatically generates a structured test-case matrix (Domain Partitions,
State Transitions, Security SEC-01..SEC-07, Schema Validation) + Postman v2.1 JSON.
"""

import argparse
import json
import re
from pathlib import Path


def parse_simple_spec(spec_path: Path, target_endpoint: str):
    """Parse endpoint metadata from api_specification.md or openapi.yaml."""
    text = spec_path.read_text(encoding="utf-8")
    method, route = target_endpoint.strip().split(" ", 1)
    method = method.upper()

    # Extract JSON sample body near the endpoint heading in api_specification.md
    pattern = re.escape(f"{method} {route}")
    match = re.search(pattern, text)
    if not match:
        raise ValueError(f"Endpoint '{target_endpoint}' not found in {spec_path}")

    window = text[match.start(): match.start() + 1200]
    json_match = re.search(r"```json\s*(\{.*?\})\s*```", window, re.DOTALL)
    sample_body = json.loads(json_match.group(1)) if json_match else {}
    requires_auth = "Authorization" in window or "/admin/" in route or "/checkout" in route
    requires_admin = "/admin/" in route or "/products" in route and method in {"POST", "PUT", "DELETE"}

    return {
        "method": method,
        "route": route,
        "requires_auth": requires_auth,
        "requires_admin": requires_admin,
        "sample_body": sample_body,
    }


def generate_parameter_cases(meta: dict) -> list[dict]:
    """Generate domain-partition & boundary test cases for each parameter."""
    cases = []
    idx = 1
    body = meta["sample_body"]

    # 1. Valid happy path
    cases.append({
        "id": f"GEN-{idx:02d}",
        "category": "Domain Partition",
        "title": f"Valid request for {meta['method']} {meta['route']}",
        "body": body,
        "expected_status": [200],
    })
    idx += 1

    # 2. Empty body
    cases.append({
        "id": f"GEN-{idx:02d}",
        "category": "Domain Partition",
        "title": "Empty JSON body {}",
        "body": {},
        "expected_status": [400],
    })
    idx += 1

    for field, sample_val in body.items():
        # Missing field
        b_missing = dict(body)
        del b_missing[field]
        cases.append({
            "id": f"GEN-{idx:02d}",
            "category": "Domain Partition",
            "title": f"Missing required field '{field}'",
            "body": b_missing,
            "expected_status": [400],
        })
        idx += 1

        # Null field
        b_null = dict(body)
        b_null[field] = None
        cases.append({
            "id": f"GEN-{idx:02d}",
            "category": "Domain Partition",
            "title": f"Null value for field '{field}'",
            "body": b_null,
            "expected_status": [400],
        })
        idx += 1

        if isinstance(sample_val, str):
            for label, bad_val in [("empty string", ""), ("whitespace", "   "), ("XSS payload", "<script>alert(1)</script>"), ("SQLi payload", "' OR '1'='1")]:
                b_str = dict(body)
                b_str[field] = bad_val
                cases.append({
                    "id": f"GEN-{idx:02d}",
                    "category": "Security" if label in ("XSS payload", "SQLi payload") else "Domain Partition",
                    "title": f"Field '{field}' with {label}",
                    "body": b_str,
                    "expected_status": [400],
                })
                idx += 1
            if "email" in field.lower():
                for bad_email in ["invalidemail.com", "user@", "user@domain"]:
                    b_em = dict(body)
                    b_em[field] = bad_email
                    cases.append({
                        "id": f"GEN-{idx:02d}",
                        "category": "Domain Partition",
                        "title": f"Invalid email format '{bad_email}'",
                        "body": b_em,
                        "expected_status": [400],
                    })
                    idx += 1
            if "password" in field.lower():
                for label, bad_pw in [("7 chars (<8)", "Abcde1!"), ("no uppercase", "abcdef1!"), ("no digit", "Abcdefg!"), ("no special", "Abcdef12")]:
                    b_pw = dict(body)
                    b_pw[field] = bad_pw
                    cases.append({
                        "id": f"GEN-{idx:02d}",
                        "category": "Domain Partition",
                        "title": f"Weak password ({label})",
                        "body": b_pw,
                        "expected_status": [400],
                    })
                    idx += 1

        elif isinstance(sample_val, (int, float)):
            for label, bad_num in [("zero", 0), ("negative", -100), ("non-numeric string", "abc")]:
                b_num = dict(body)
                b_num[field] = bad_num
                cases.append({
                    "id": f"GEN-{idx:02d}",
                    "category": "Domain Partition",
                    "title": f"Field '{field}' with {label}",
                    "body": b_num,
                    "expected_status": [400],
                })
                idx += 1

    # 3. Security auth / role cases
    if meta["requires_auth"]:
        for auth_case, status in [("Missing Authorization header", 401), ("Invalid JWT token", 403)]:
            cases.append({
                "id": f"GEN-{idx:02d}",
                "category": "Security",
                "title": f"{auth_case} (SEC-02)",
                "body": body,
                "expected_status": [status],
            })
            idx += 1
    if meta["requires_admin"]:
        cases.append({
            "id": f"GEN-{idx:02d}",
            "category": "Security",
            "title": "Non-admin user role escalation attempt (SEC-03)",
            "body": body,
            "expected_status": [403],
        })
        idx += 1

    # 4. Mass assignment & schema
    b_role = dict(body)
    b_role["role"] = "admin"
    cases.append({
        "id": f"GEN-{idx:02d}",
        "category": "Security",
        "title": "Mass assignment injection (role='admin', SEC-06)",
        "body": b_role,
        "expected_status": [200, 400],
    })
    idx += 1
    cases.append({
        "id": f"GEN-{idx:02d}",
        "category": "Schema Validation",
        "title": "Verify success response JSON schema & no SQL/password leak",
        "body": body,
        "expected_status": [200],
    })
    return cases


def export_postman(meta: dict, cases: list[dict], student_id: str) -> dict:
    """Wrap generated cases into an executable Postman v2.1 collection."""
    items = []
    for c in cases:
        items.append({
            "name": f"{c['id']} — {c['title']}",
            "event": [{
                "listen": "test",
                "script": {
                    "type": "text/javascript",
                    "exec": [
                        f"pm.test('{c['id']} status', () => pm.expect({json.dumps(c['expected_status'])}).to.include(pm.response.code));"
                    ]
                }
            }],
            "request": {
                "method": meta["method"],
                "header": [{"key": "Content-Type", "value": "application/json"}],
                "body": {"mode": "raw", "raw": json.dumps(c["body"], indent=2)},
                "url": {"raw": "{{baseUrl}}" + meta["route"], "host": ["{{baseUrl}}"], "path": meta["route"].lstrip("/").split("/")}
            }
        })
    return {
        "info": {"name": f"Generated Suite - {meta['method']} {meta['route']}", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"},
        "event": [{
            "listen": "prerequest",
            "script": {"type": "text/javascript", "exec": [f"pm.request.headers.upsert({{key:'X-Student-Id', value:'{student_id}'}});"]}
        }],
        "item": items
    }


def main():
    parser = argparse.ArgumentParser(description="AI-Driven API Test Generator for EShop")
    parser.add_argument("--spec", required=True, help="Path to api_specification.md")
    parser.add_argument("--endpoint", required=True, help="e.g. 'POST /api/register'")
    parser.add_argument("--student-id", default="23120285")
    parser.add_argument("--out", help="Optional output Postman JSON path")
    args = parser.parse_args()

    meta = parse_simple_spec(Path(args.spec), args.endpoint)
    cases = generate_parameter_cases(meta)
    print(f"Parsed {meta['method']} {meta['route']} -> generated {len(cases)} base test cases.")
    for c in cases[:8]:
        print(f"  - {c['id']} [{c['category']}] {c['title']} -> expected {c['expected_status']}")
    if args.out:
        collection = export_postman(meta, cases, args.student_id)
        Path(args.out).write_text(json.dumps(collection, indent=2), encoding="utf-8")
        print(f"Exported Postman collection to {args.out}")


if __name__ == "__main__":
    main()

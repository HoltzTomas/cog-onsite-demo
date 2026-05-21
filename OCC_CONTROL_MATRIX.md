# OCC Control Matrix

This file simulates the kind of compliance-oriented testing guidance a Bank of America team would give Devin before asking it to improve coverage.

Devin should not invent compliance requirements. It should use this matrix, existing tests, production code, and coverage reports to identify useful tests.

## Auth service controls

| Control ID | Critical path | Required behavior | Evidence expected |
| --- | --- | --- | --- |
| AUTH-001 | Invalid customer identity | Requests with malformed `customerId` values are denied before calling the external auth provider. | Unit test proving denial, no provider call, and audit event emission. |
| AUTH-002 | Missing device identity | Requests with empty or whitespace-only `deviceId` values are denied. | Unit test proving validation failure and denial. |
| AUTH-003 | Invalid network metadata | Requests with malformed IPv4 addresses are denied. | Unit tests for out-of-range, non-numeric, and missing-octet addresses. |
| AUTH-004 | MFA challenge | Provider challenge decisions return `mfa_required` and preserve the provider reason code. | Unit test proving response status and challenge audit event. |
| AUTH-005 | Provider denial | Provider deny decisions return `denied` and preserve the provider reason code. | Unit test proving response status and denied audit event. |
| AUTH-006 | Provider outage | Provider timeouts or exceptions fail closed with `AUTH_PROVIDER_UNAVAILABLE`. | Unit test proving fail-closed response and error audit event. |
| AUDIT-001 | Audit event completeness | Success, challenge, denial, validation failure, and provider-error outcomes emit audit events. | Unit tests asserting audit event type and reason. |
| PII-001 | Customer ID redaction | Audit events never write raw customer IDs. | Unit tests proving masking behavior for normal and short identifiers. |
| PII-002 | Device/session redaction | Audit events never write raw device or session identifiers. | Unit tests asserting redacted `deviceId` and `sessionId`. |
| PII-003 | IP redaction | Audit events never write full IP addresses. | Unit tests for valid and malformed IP redaction. |

## Prioritization guidance

1. Prefer tests that prove named control behavior over tests that only increase line coverage.
2. Prefer branch coverage on validation, error handling, and audit behavior.
3. Do not change production behavior just to satisfy coverage.
4. If production behavior appears inconsistent with this matrix, stop and call it out in the PR notes instead of silently changing behavior.

# Testing Standards

This file simulates internal testing guidance from a BofA engineering team.

Devin should use this file together with `OCC_CONTROL_MATRIX.md`, existing tests, and coverage output.

## General standards

- Follow the existing test framework and style in each service.
- Keep PRs small and reviewable.
- Prefer behavior-focused tests over implementation-detail tests.
- Use mocks for external dependencies such as auth providers, audit sinks, queues, databases, or third-party APIs.
- Do not introduce network calls or real credentials in unit tests.
- Do not log secrets, tokens, raw PII, or full customer identifiers.
- Do not change production behavior unless the ticket explicitly asks for it or the current behavior is untestable.

## Auth service standards

- Use Vitest for TypeScript tests.
- Mock `AuthProvider` and `AuditLogger`.
- Assert both customer-facing response and audit evidence for compliance-critical paths.
- For invalid input, assert that the external auth provider is not called.
- For provider failures, assert fail-closed behavior.
- For audit tests, assert redacted values rather than raw request values.

## Coverage standards

- Coverage percentage alone is not sufficient.
- Branch coverage matters most for:
  - validation
  - authentication decisions
  - error handling
  - PII redaction
  - audit event emission
- PR descriptions should include:
  - scenarios added
  - coverage delta
  - commands run
  - any behavior questions or risks

## Review standards

Human reviewers should confirm:

- Tests match the expected business/control behavior.
- Mocks represent plausible dependency behavior.
- Assertions would fail if the critical control regressed.
- The PR did not widen the production blast radius.

Devin Review can be used as an additional reviewer for static review feedback, but it does not replace engineering, security, or architecture approval.

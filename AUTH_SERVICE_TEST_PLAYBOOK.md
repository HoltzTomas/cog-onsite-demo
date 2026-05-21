# Auth Service Test Coverage Playbook

This playbook simulates the artifact a BofA engineer would create after using Ask Devin to understand `services/auth-service`.

The purpose is to encode the team's testing conventions so Devin writes tests the way BofA engineers expect, rather than guessing from coverage alone.

## When to use this playbook

Use this playbook when adding or improving unit tests for `services/auth-service`.

## Source material Devin must inspect first

1. `OCC_CONTROL_MATRIX.md`
2. `TESTING_STANDARDS.md`
3. `services/auth-service/src/**/*.ts`
4. `services/auth-service/tests/**/*.ts`
5. Output from `npm run test:coverage`

## Procedure

1. Read the target module and list exported functions/classes.
2. Read existing tests to learn naming, mocking style, and assertion style.
3. Map uncovered branches to the relevant control IDs in `OCC_CONTROL_MATRIX.md`.
4. Prioritize compliance-critical behavior over raw coverage percentage.
5. Add tests using Vitest and the existing `describe` / `it` style.
6. Mock `AuthProvider` with `vi.fn()`; never call a real auth service.
7. Mock `AuditLogger` with `vi.fn()`; never write to a real audit sink.
8. For invalid requests, assert the auth provider is not called.
9. For provider errors, assert fail-closed behavior.
10. For audit assertions, verify redacted values rather than raw PII.
11. Run `npm test`, `npm run test:coverage`, `npm run typecheck`, and `npm run lint`.
12. Open a PR with scenarios added, coverage delta, commands run, and risk notes.

## Specifications

- Framework: Vitest with TypeScript.
- Mocking: object literals that satisfy `AuthProvider` and `AuditLogger`, with `vi.fn()` for behavior.
- Assertions: prefer exact response objects and `toHaveBeenCalledWith` for audit evidence.
- Naming: `describe("AuthService")` and behavior-focused `it("...")` blocks.
- Coverage target: meaningful coverage of named controls; 90%+ branch coverage for `authService.ts` and `validation.ts` is preferred.

## Required test areas

- Invalid `customerId` denies the request before provider evaluation.
- Empty `deviceId` denies the request.
- Malformed IP addresses deny the request.
- Invalid `mfaToken` denies the request.
- Provider `CHALLENGE` returns `mfa_required`.
- Provider `DENY` returns `denied`.
- Provider exception returns `denied` with `AUTH_PROVIDER_UNAVAILABLE`.
- Audit events are emitted for success, challenge, denial, validation failure, and provider error.
- Audit payloads redact customer ID, device ID, session ID, and IP address.

## Forbidden actions

- Do not call real SSO, MFA, LDAP, audit, database, queue, or third-party services.
- Do not add credentials, tokens, or environment-specific secrets.
- Do not change production behavior just to increase coverage.
- Do not add brittle tests that assert private implementation details.
- Do not chase line coverage if the test does not map to a business/control behavior.

## PR expectations

Each PR should include:

- Control IDs covered.
- Test scenarios added.
- Coverage before/after.
- Commands run.
- Any behavior questions for security or architecture reviewers.

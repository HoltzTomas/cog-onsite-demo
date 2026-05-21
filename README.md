# BofA Devin Demo Monorepo

This repository is a lightweight, interview-ready simulation of a Bank of America-style engineering environment for a Devin executive pitch.

The demo is intentionally scoped around a conservative first use case:

> Improve test coverage on compliance-critical paths before asking Devin to touch higher-risk customer-facing digital banking code.

## Repo structure

```text
services/
  auth-service/                 TypeScript service used in the live demo
  transaction-service-java/     Java placeholder service for monorepo context
  audit-service-python/         Python placeholder service for monorepo context
```

## Primary demo service

`services/auth-service` simulates a retail banking authentication service.

It includes:

- Request validation
- External auth provider dependency
- Audit logging dependency
- PII redaction helpers
- A small happy-path test suite
- Simulated customer guidance in `AUTH_SERVICE_TEST_PLAYBOOK.md`, `OCC_CONTROL_MATRIX.md`, and `TESTING_STANDARDS.md`
- Intentional coverage gaps around:
  - Invalid input
  - MFA challenge
  - Auth provider denial
  - Auth provider outage
  - Audit-event redaction edge cases

This creates a natural Devin task: add meaningful tests and compliance evidence without changing production behavior.

## Recommended Devin workflow

Use the playbook-based flow:

1. Start with `ASK_DEVIN_DISCOVERY_PROMPT.md` so an engineer can use Ask Devin to understand the service, existing tests, controls, and coverage gaps.
2. Review or refine `AUTH_SERVICE_TEST_PLAYBOOK.md` to encode BofA-specific testing standards.
3. Use `DEVIN_PROMPT.md` to have Devin execute the playbook and open a small PR.
4. Review CI, Devin Review feedback, and human reviewer feedback.
5. Refine the playbook before scaling to more services.

## Setup

```bash
npm install
npm test
npm run test:coverage
npm run typecheck
npm run lint
```

## Executive demo flow

1. Show the monorepo structure.
2. Show `ASK_DEVIN_DISCOVERY_PROMPT.md` as the discovery step an engineer runs before asking Devin to code.
3. Show `AUTH_SERVICE_TEST_PLAYBOOK.md` as the reusable BofA-specific testing procedure.
4. Show the sparse tests in `services/auth-service/tests`.
5. Run coverage and show weak branch/function coverage.
6. Ask Devin to execute the playbook and increase coverage on compliance-critical paths.
7. Watch Devin inspect the code, add tests, run validation, and prepare a PR.
8. Position the PR as audit-friendly evidence: test scenarios, coverage delta, CI output, Devin Review/static review, and human review.

## Why this use case

For a bank, the first Devin use case should build trust.

This demo avoids starting with customer-facing production behavior. Instead, Devin starts by adding tests and evidence around critical behavior:

- Authentication
- PII redaction
- Audit logging
- Error handling
- Data validation

Once Devin proves it can operate safely inside existing SDLC controls, the natural expansion is Angular migration, downstream build validation, and cloud migration support.

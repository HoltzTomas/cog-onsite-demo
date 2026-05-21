# Prompt to Use During the Demo

```text
Increase test coverage for services/auth-service compliance-critical paths.

Use AUTH_SERVICE_TEST_PLAYBOOK.md as the primary procedure.

Use OCC_CONTROL_MATRIX.md, TESTING_STANDARDS.md, existing tests, production code, and the coverage report as supporting sources of truth. Do not invent compliance requirements.

Focus on invalid input, auth provider denial, MFA challenge, auth provider unavailable errors, PII redaction, and audit logging behavior.

Before editing, identify which control IDs and existing code branches are under-tested. Use the existing Vitest framework and mocking conventions.

Do not change production behavior unless required for testability. If production behavior appears inconsistent with the playbook or control matrix, call it out in the PR notes instead of silently changing behavior. Keep the PR small and reviewable.

Run npm test, npm run test:coverage, npm run typecheck, and npm run lint. Then open a PR with the test scenarios added, coverage delta, commands run, and risk notes.
```

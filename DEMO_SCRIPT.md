# 10–15 Minute Demo Script

## Minute 0–1 — Executive context

Say:

> “I’m going to start Devin in the lowest-risk, highest-trust part of the BofA roadmap: compliance-critical test coverage. We are not asking Devin to change customer-facing digital banking behavior on day one. We are asking it to create evidence.”

Show:

- `README.md`
- `services/`
- `ASK_DEVIN_DISCOVERY_PROMPT.md`
- `AUTH_SERVICE_TEST_PLAYBOOK.md`
- `DEMO_TICKET.md`

## Minute 1–3 — Start with Ask Devin discovery

Show:

- `ASK_DEVIN_DISCOVERY_PROMPT.md`

Say:

> “The first step is not codegen. The engineer uses Ask Devin to understand the service, dependencies, existing tests, controls, and coverage gaps. The output is a testing strategy.”

## Minute 3–4 — Show the playbook

Show:

- `AUTH_SERVICE_TEST_PLAYBOOK.md`

Say:

> “The engineer then turns that strategy into a playbook: testing framework, mock strategy, required edge cases, forbidden actions, and PR expectations. Devin executes the playbook; it does not invent the testing policy.”

## Minute 4–6 — Show the gap

Run:

```bash
npm run test:coverage
```

Say:

> “The happy path is tested, but branch coverage is weak around invalid inputs, provider failures, challenge/deny flows, and audit logging. The important part is that those gaps map back to named controls.”

## Minute 6–7 — Prompt Devin

Use `DEVIN_PROMPT.md`.

Say:

> “Notice the constraints: use the playbook, use the control matrix, use existing tests, use coverage, do not invent requirements, do not change production behavior silently, and produce a reviewable PR. This is controlled autonomy.”

## Minute 7–10 — Investigation and edits

Narrate while Devin works:

> “This is not autocomplete. Devin is following a BofA-approved playbook while reading controls, testing standards, package scripts, tests, mocks, source code, and coverage output. Then it makes a plan and edits.”

Expected changes:

- More cases in `authService.test.ts`
- More cases in `pii.test.ts`
- Possibly `validation.test.ts`

## Minute 10–12 — Validation

Run or show Devin running:

```bash
npm test
npm run test:coverage
npm run typecheck
npm run lint
```

Say:

> “The output is reviewable evidence: commands run, coverage delta, and concrete scenarios. Humans still approve the PR.”

## Minute 12–14 — PR review

Show PR summary.

Say:

> “This is the unit of enterprise value: not AI code in production, but a small, auditable PR that increases confidence in a regulated path.”

Mention:

> “Devin Review can be part of this loop as another reviewer, but it does not replace BofA engineering, security, or architecture approval.”

## Minute 14–15 — Scale and expansion

Say:

> “Once BofA sees 10–20 PRs like this across auth, transaction, PII, and audit services, we have earned the right to move to Angular migration. The same operating model applies: small slices, CI, downstream validation, and human review.”

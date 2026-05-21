# Playbook-Based Demo Flow

This is the recommended executive demo flow.

The story is not “ask Devin to increase coverage.” The story is:

> “A BofA engineer uses Devin to understand a service, encode testing standards into a playbook, and then lets Devin execute that playbook through small PRs.”

## Step 1 — Ask Devin to understand the service

Show `ASK_DEVIN_DISCOVERY_PROMPT.md`.

Talk track:

> “We start with Ask Devin, not code generation. The engineer asks Devin to inspect the service, existing tests, control matrix, testing standards, and coverage output. The output is a testing strategy, not a diff.”

What this demonstrates:

- Repo understanding.
- Existing test pattern discovery.
- Human-in-the-loop planning.
- Control-aware reasoning.

## Step 2 — Engineer reviews and turns strategy into a playbook

Show `AUTH_SERVICE_TEST_PLAYBOOK.md`.

Talk track:

> “The engineer remains in control. They decide the testing framework, mock strategy, required edge cases, forbidden actions, and PR expectations. The playbook captures that guidance so Devin can repeat the work consistently.”

What this demonstrates:

- Playbooks as reusable operating procedures.
- BofA-specific conventions.
- Reduced variance across many Devin sessions.

## Step 3 — Identify coverage gaps

Run:

```bash
npm run test:coverage
```

Talk track:

> “Now Devin has a feedback loop: coverage report, named controls, and a playbook. It can prioritize under-tested branches that matter to compliance.”

What this demonstrates:

- Shell execution.
- Coverage parsing.
- Evidence-based prioritization.

## Step 4 — Launch the implementation session

Show `DEVIN_PROMPT.md`.

Talk track:

> “Now we give Devin a bounded implementation task: use the playbook, improve coverage for named controls, do not change production behavior silently, and open a PR with evidence.”

What this demonstrates:

- Natural-language tasking.
- Constraint-following.
- Autonomous code editing.

## Step 5 — Review the PR

Show PR #1:

```text
https://github.com/HoltzTomas/cog-onsite-demo/pull/1
```

Talk track:

> “This is the enterprise artifact: a small PR with tests, coverage delta, validation commands, CI, and a reviewer checklist.”

What this demonstrates:

- PR creation.
- CI monitoring.
- Human review.
- Devin Review as an additional control.

## Step 6 — Scale the pattern

Talk track:

> “If BofA likes the first PR, we do not manually repeat all instructions. We reuse and refine the playbook, then launch more sessions across auth, transaction, audit, and PII services.”

Scaling path:

1. One service, one playbook, one PR.
2. Iterate based on reviewer feedback.
3. Launch multiple Devin sessions with the same playbook.
4. Convert repeated learnings into skills/playbooks.
5. Expand to Angular migration once trust is established.

## Why this is stronger than a simple coverage demo

The simple demo says:

> “Devin can write tests.”

The playbook demo says:

> “BofA can operationalize Devin safely: engineers define standards, Devin executes, CI and review gate output, and the organization scales the pattern.”

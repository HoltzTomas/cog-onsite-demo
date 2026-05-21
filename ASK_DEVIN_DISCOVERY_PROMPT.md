# Ask Devin Discovery Prompt

Use this before asking Devin to write tests.

The goal is for an engineer to understand the microservice and create or refine a playbook before launching broader coverage work.

```text
Analyze services/auth-service as if you are onboarding to this BofA-style monorepo.

Use README.md, OCC_CONTROL_MATRIX.md, TESTING_STANDARDS.md, package.json, existing tests, and production code.

Answer:
1. What does this service do?
2. What are the main dependencies and boundaries?
3. What testing framework and mocking style does it use today?
4. Which files/functions are compliance-critical?
5. Which edge cases should be tested based on the control matrix and code branches?
6. Which tests already exist, and what style should new tests follow?
7. What should a service-specific test coverage playbook require?
8. What should Devin avoid changing?

Do not write code yet. Produce a concise testing strategy and recommended playbook outline.
```

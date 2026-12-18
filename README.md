# Customer Onboarding Workflow

An accessible, full-stack sample project by **Venkata Lakshmi Kothapalli** (Full Stack Developer) that models a finance/insurance customer-onboarding flow with **fictional sample data only** — no real customer, employer, or proprietary data.

![Architecture diagram](docs/architecture.svg)

## Features
- 4-step wizard: Personal → Contact → Coverage → Review, with a stepper (`aria-current="step"`) and progress bar
- Per-step validation before advancing, plus full re-validation on submit — the server never trusts the client
- Rules: required names, applicant 18+, valid email, 10-digit phone, ZIP format, contact preference, coverage type (Life / Disability / Retirement / Annuity), coverage amount $1,000–$2,000,000, explicit consent on review
- Accessible forms (WCAG): every field labelled, `aria-invalid` + `aria-describedby` inline errors, a `role="alert"` error summary that receives focus, visible focus, live-region submission result, errors in text — never color-only
- Back navigation preserves entered values; review step summarizes everything before consent
- REST API with JSON validation and a payload-size guard; submitted sample applications get `APP-####` IDs
- Shared onboarding logic (`lib/onboarding.js`) used by the API and covered by tests

## Tech stack
React.js, TypeScript, JavaScript (ES6+), HTML5, CSS3, Node.js (built-in `http` REST API), REST APIs, WCAG accessibility. Tests use Node's built-in test runner; the same logic is structured for Jest / React Testing Library in a larger app.

## Architecture / flowchart
```mermaid
flowchart LR
  A[React + TypeScript wizard<br/>stepper · progress · error summary] -->|POST /api/validate-step| B[Node.js REST API]
  B --> C[Onboarding logic<br/>per-step + full validation]
  A -->|POST /api/onboarding| B
  C --> D[(Fictional sample<br/>applications)]
  C --> E[Automated tests]
  C -->|field errors or APP id| A
```

## Run it (zero install)
```bash
node server/server.js
# open http://localhost:3003
```
The Node server serves a demo page (`public/index.html`) plus the API, so it runs with no dependencies. The React/TypeScript source for the same wizard lives in `src/` (`App.tsx`, `components/OnboardingWizard.tsx`, `types.ts`).

Try it: leave a name blank, enter an under-18 date of birth, or an invalid email to see the error summary; then complete all four steps with fictional details to get a sample `APP-####` ID.

## API
- `POST /api/validate-step` — `{ "step": "contact", "values": { ... } }` → `{ valid, errors }` (200 / 422)
- `POST /api/onboarding` — full application → `201 { ok, application }` or `422 { ok: false, errors }`
- `GET /api/applications` — fictional sample applications
- `GET /api/options` — coverage types, contact preferences, steps
- `GET /api/health` — `{ status: "ok", sampleDataOnly: true }`

## Tests
```bash
npm test   # node --test tests/onboarding.test.js
```
Covers each step's validation, the 18th-birthday boundary, email/phone/ZIP rules, coverage amount range, consent, full submission, invalid submission, and progress percentages.

## What this demonstrates
Multi-step form state management in React with TypeScript types, client + server validation from one shared rule set, REST API design with proper status codes, and accessible form patterns (error summary, inline errors, stepper semantics) — patterns used in enterprise finance/insurance onboarding.

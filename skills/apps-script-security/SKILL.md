---
name: apps-script-security
description: Threat-model, audit, harden, or review Google Apps Script code and deployments. Covers authentication, server-side authorization, OAuth scopes, execution identity, triggers, Class A-D secret classification and the 13 Script Properties rules (R1-R13 - zero literal secrets, memoized helpers, masking, allowlists, stateless HMAC sessions, lockout), input/output validation, XSS, formula injection, webhook verification, audit logs, and abuse controls. Do not perform unauthorized offensive testing or expose live secrets.
---

# Apps Script Security

## Goal

Find realistic security failures, explain their impact and evidence, and implement minimal verifiable mitigations without breaking the intended deployment model.

## Scope and safety

Confirm that the repository or deployment is authorized for review. Use synthetic inputs and non-destructive checks. Never retrieve, print, commit, or echo live credentials or private records.

## Inputs to establish

- Entry points, actors, roles, tenants, assets, and trust boundaries.
- Web-app execution identity, access audience, and trigger owners.
- Manifest OAuth scopes and sensitive/restricted data use.
- Storage locations for configuration, secrets, sessions, and audit data.
- External callers, webhooks, APIs, and browser content.

## Workflow

1. Map assets, entry points, identities, data flows, and trust boundaries.
2. Review `appsscript.json`, deployment settings, trigger ownership, and public functions.
3. Trace authentication and authorization for every protected action. UI visibility is not authorization.
4. Check input schema, canonicalization, output encoding, formula injection, and safe error handling.
5. Check secrets, OAuth scope minimization, token lifecycle, and logging redaction.
6. Review external requests for allowlists, TLS, signature verification, timeouts, non-2xx handling, retries, and SSRF-like URL control.
7. Review Sheets/Drive sharing, tenant filters, locks, state transitions, and audit integrity.
8. Rank findings by exploitability and impact, fix the highest-value issues, and add regression tests.
9. State residual risk and deployment actions that code changes cannot enforce.

## Core controls

- Authorize on the server using a trusted actor identity and requested resource.
- Use least-privilege OAuth scopes, especially for published apps.
- Store server secrets in Script Properties or an approved secret manager, never client HTML or Sheets; enforce Class A–D classification and the 13 Script Properties rules (R1–R13) in [references/secrets-script-properties-r1-r13.md](references/secrets-script-properties-r1-r13.md) (memoized access, masking `ABCD••••••xyz`, endpoint allowlists, stateless HMAC sessions, 500 KB store limit).
- Validate against allowlisted schemas and encode at the output context.
- Prefix or otherwise neutralize untrusted spreadsheet values that can become formulas.
- Use stable request IDs and safe error codes; do not expose stacks or raw upstream bodies.
- Rate-limit or meter abusive operations where Apps Script's platform model permits a reliable control.

## Optional static backend audit

Run `node scripts/audit-gs.mjs <file-or-directory>` from this skill directory to scan `.gs`/`.js` files and `appsscript.json` manifests (hardcoded secrets, public Drive sharing, `eval`, reflected HTML XSS, `e.headers` misuse, missing `muteHttpExceptions`, service calls in loops, timing-unsafe compares, broad OAuth scopes, legacy Rhino runtime). Add `--json` or `--strict` (fails on P1). Treat output as candidate signals and verify each in context.

## Adversarial audit discipline

Never report raw guesses as confirmed vulnerabilities, and never declare an app "safe" after reading only part of the codebase. Follow [references/adversarial-audit-workflow.md](references/adversarial-audit-workflow.md):

1. Build a **Coverage Ledger** listing `appsscript.json`, every `doGet`/`doPost`, every public top-level function without a trailing `_`, triggers, Script Properties, Drive sharing, and external DB rules.
2. Run an **Adversarial Disproof Pass** on every candidate finding before reporting, classifying each strictly as **`CONFIRMED`**, **`NEEDS_VALIDATION`** (e.g., deployment/console settings outside source), or **`REJECTED`**.

## Finding format

For each `CONFIRMED` or `NEEDS_VALIDATION` finding provide status, severity, affected boundary, evidence, realistic scenario, impact, remediation, verification, and residual risk.

## References

- [references/security-checklist.md](references/security-checklist.md) — detailed threat-model and production security control set.
- [references/secrets-script-properties-r1-r13.md](references/secrets-script-properties-r1-r13.md) — Class A–D secret classification, 13 mandatory Script Properties rules (R1–R13), constant-time comparison, masking, and stateless HMAC session patterns.
- [references/adversarial-audit-workflow.md](references/adversarial-audit-workflow.md) — Coverage Ledger, Adversarial Disproof Pass (`CONFIRMED / NEEDS_VALIDATION / REJECTED`), and static `audit-gs.mjs` workflow.

## Santriverse delivery

Inside Santriverse/SantriHub, open the report with "Santriverse menemukan N hal (X risiko tinggi)", explain each finding in plain Indonesian for non-programmers, and close with "Santriverse merekomendasikan memperbaiki yang Tinggi sekarang. Mau diimplementasikan semuanya, atau pilih nomor tertentu?"

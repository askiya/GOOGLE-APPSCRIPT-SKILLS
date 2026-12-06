---
name: apps-script-debugging-migration
description: Diagnose Google Apps Script failures and migrate legacy projects safely. Use for runtime errors, authorization and scope failures, trigger problems, quota/timeouts, web-app deployment mismatches, Spreadsheet schema drift, external API failures, Rhino-to-V8 cleanup, deprecated services, and controlled refactors. Diagnose from evidence before changing behavior, and preserve a rollback path for migrations.
---

# Apps Script Debugging and Migration

## Goal

Find the smallest evidence-supported root cause, implement or plan a controlled fix, and verify the actual execution context without masking the symptom with broad retries or rewrites.

## Inputs to establish

- Exact error, time, execution type, function, deployment/version, and affected accounts.
- Reproduction steps and whether the editor, trigger, test deployment, and production differ.
- Recent code, manifest, scope, owner, sharing, schema, or provider changes.
- Logs and safe correlation context without credentials or personal data.
- Legacy runtime/features and required compatibility.

## Systematic debugging workflow (4-Phase Iron Law)

**Iron Law — No fix without root cause:** never edit production `.gs` or HTML code based on guesswork ("shotgun debugging"). Prove the root cause from evidence first (Execution Log, deployment version, request payload, stack trace).

1. **Phase 1 — Reproduce & gather evidence:** capture exact error, execution identity (editor vs trigger vs web app), deployed version vs source diff, and minimal failing input.
2. **Phase 2 — Isolate & trace root cause:** classify the layer (input, auth/authz, quota/runtime, concurrency, schema drift, deployment mismatch, external API), compare a working path against the failing path, and trace preconditions upstream instead of wrapping errors in broad `try/catch`.
3. **Phase 3 — Test one minimal hypothesis:** form ranked hypotheses and run the cheapest single discriminating check; change only one variable at a time.
4. **Phase 4 — Regression test, then fix:** write or define a failing regression check that reproduces the bug, apply the smallest coherent fix, and re-verify in the real execution context.

**3-Strike Escape Hatch:** if **3 consecutive fix attempts fail**, **STOP immediately** — do not attempt a 4th speculative patch. Step back, question the underlying architecture or platform assumption (e.g., GAS `doPost` header limit, iframe permissions policy, stale deployment version, Sheets lock contention), and report the evidence to the user before proceeding.

## Migration workflow

1. Inventory deprecated syntax, services, manifests, libraries, scopes, triggers, and deployments.
2. Capture current behavior with tests and representative fixtures.
3. Migrate in checkpoints that keep the project runnable.
4. Apps Script projects must use the supported V8 runtime; remove Rhino-only assumptions and test V8 differences.
5. Separate mechanical conversion from behavior change.
6. Verify authorization, time zones, serialization, enumeration behavior, and global function discovery.
7. Test in a separate project/deployment and define rollback before production promotion.

## Common traps

- Editor success does not prove trigger or web-app identity behavior.
- `clasp push` does not automatically move a versioned deployment to new code.
- A new service call can require reauthorization and manifest scope changes.
- Reordered/missing headers can make valid code read the wrong data.
- Repeated retries can multiply a non-idempotent side effect.
- Catching and returning every exception can erase the evidence needed to debug.

## Required output

Return reproduction/context, evidence, ranked hypotheses, confirmed root cause, fix or migration steps, regression verification, deployment actions, rollback, and residual uncertainty.

## Reference

Read [references/diagnostic-runbook.md](references/diagnostic-runbook.md) for targeted checks.

## Santriverse delivery

Inside Santriverse/SantriHub, follow the `apps-script-builder` flow: present recommendations as "Santriverse merekomendasikan …, karena …", report findings as numbered items with risk or impact in plain Indonesian, and close the step with "Santriverse menemukan penyebabnya: … Perbaiki sekarang?" and show the evidence (log, error, reproduction).

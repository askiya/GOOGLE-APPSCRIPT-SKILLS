---
name: apps-script-performance
description: Diagnose and optimize slow, quota-heavy, or timeout-prone Google Apps Script code for both HTML Service and decoupled REST web apps. Covers Sheets batching, contiguous-row updates, CacheX chunking past the 100KB CacheService limit, versioned cache invalidation, Lease Cache instead of long LockService holds, SWR + 1-call bootstrap/batch (Instant UX PRO), idempotent reqId writes, continuation triggers, UrlFetch batching, and measured before/after capacity planning. Do not optimize from intuition alone; measure first and preserve correctness and Data Suci.
---

# Apps Script Performance

## Goal

Reduce elapsed time, service calls, quota consumption, and failure probability while preserving correctness and producing evidence that the bottleneck improved.

## Inputs to establish

- Slow entry point and realistic input size.
- Current duration, call counts, failure mode, and relevant logs.
- Services called inside loops.
- Concurrency, locks, cache, triggers, and external APIs.
- Required freshness, consistency, ordering, and completion window.

## Workflow

1. Reproduce or instrument the slow path with synthetic or sanitized data.
2. Break time into service I/O, external HTTP, computation, serialization, and client/server round trips.
3. Remove alternating reads/writes; batch rectangular Sheets operations.
4. Build lookup maps and transform in memory.
5. Batch independent external requests when safe and supported.
6. Add cache only with a clear key, scope, TTL, invalidation, sensitivity, and miss path.
7. Paginate UI reads and chunk background work.
8. Add checkpoints and continuation only after making each batch idempotent.
9. Reduce lock duration and never wait on network work inside a critical section.
10. Re-measure and report before/after evidence plus remaining capacity risks.

## Optimization order

Prefer, in order:

1. eliminate unnecessary work;
2. reduce service round trips;
3. batch and index;
4. cache safe repeated reads;
5. split work across resumable executions;
6. change storage or architecture when the workload no longer fits.

## Correctness constraints

- Do not cache authorization decisions without a carefully bounded identity-aware policy.
- Do not make writes parallel when ordering or uniqueness requires serialization.
- Do not retry non-idempotent operations blindly.
- Do not hardcode quota numbers; verify the current official quota page.
- Do not report improvement from toy data only when production scale is the problem.

## High-scale production patterns (500+ active users)

When optimizing a live app or building decoupled REST UX, consult [references/scale-turbo-and-instant-ux.md](references/scale-turbo-and-instant-ux.md):

- **Data Suci:** optimize read/write mechanics without altering sheet schemas or breaking existing `/exec` contracts.
- **CacheX chunking & versioned invalidation:** split payloads >50 KB into `__chunks:N` to bypass the 100 KB `CacheService` cap and invalidate via `ver_global` / `ver_u_<email>`.
- **Lease Cache over long LockService:** never hold `LockService` during email/WA blasts or network I/O; use short-lived cache leases and contiguous row writes.
- **Instant UX PRO (REST):** combine login + initial bootstrap into 1 call, serve SWR `localStorage` cache (0 ms perceived load), keep read paths write-free, and require `reqId` idempotency keys on retries.

## Required output

Return the bottleneck evidence, prioritized changes, code modifications, before/after metrics, quota/capacity notes, tests, and residual risks.

## References

- [references/performance-playbook.md](references/performance-playbook.md) — profiling methodology, measurement fields, and core batching/caching rules.
- [references/scale-turbo-and-instant-ux.md](references/scale-turbo-and-instant-ux.md) — Scale Turbo patterns (500+ users, Data Suci, CacheX chunking, Lease Cache, contiguous writes) and 10 Instant UX PRO principles for decoupled REST web apps.

## Santriverse delivery

Inside Santriverse/SantriHub, follow the `apps-script-builder` flow: present recommendations as "Santriverse merekomendasikan …, karena …", report findings as numbered items with risk or impact in plain Indonesian, and close the step with "Santriverse merekomendasikan N optimasi: … Terapkan sekarang?"

---
name: apps-script-security-reliability
description: Make Google Apps Script web apps and automations production-safe under load. Maps 44 server reliability and security topics (rate limiting, throttling, caching, timeouts, exponential backoff, idempotency, health checks, queues, race conditions and deadlocks, N+1 calls, missing indexes, connection pools, JWT, CORS, SSL/TLS, DDoS, SQL and formula injection, hardcoded credentials, JSON payloads, WebSocket, seeders, query builders, memory/OOM, CI/CD, monitoring, and more) to their Apps Script equivalents such as LockService, CacheService, quotas, batching, UrlFetchApp.fetchAll, and continuation triggers, and marks the topics that do not apply. Use when building, reviewing, or hardening an Apps Script or hybrid project for real users.
---

# Apps Script Security & Reliability

## Goal

Keep an Apps Script app correct, safe, and responsive when many people use it at once, using the platform's own tools instead of server patterns that Apps Script cannot run.

## When to use

- Before launching a web app, webhook, or trigger-driven automation to real users.
- When an app shows `Lock timeout`, `Service invoked too many times`, `Exceeded maximum execution time`, duplicate rows, slow pages, or wrong totals under load.
- When a member asks for a security or "biar kuat / tidak down" review.

Use `apps-script-security` for the full threat model, OAuth scopes, and the Script Properties rules R1–R13; use `apps-script-performance` for deep speed work; use `apps-script-hybrid-stack` when a Cloudflare Worker, Supabase, Firebase, Turso, or Neon layer is part of the design.

## Workflow

1. Map entry points (`doGet`, `doPost`, `google.script.run` functions, triggers), execution identity, data stores (Sheets, Drive, Properties, Cache, JDBC, external DB), and external calls.
2. Walk the topic map in [references/topic-map.md](references/topic-map.md). For each topic, record **applies**, **applies via equivalent**, or **not applicable** with the reason. Server-only topics (Docker, Kubernetes, gRPC, TCP ports, disk I/O) are not applicable to Apps Script itself; they apply only to a hybrid layer.
3. Collect evidence for every finding: file and line, execution log, quota error, or a failing test. Without evidence, mark it `NEEDS_VALIDATION`.
4. Fix high-risk findings first with the smallest change, then add a regression check (see `apps-script-testing`).
5. State residual risk that code cannot remove: daily quotas, simultaneous-execution limits, 6-minute runtime, and deployment access settings.

## Non-negotiable rules

- Wrap every contested read-modify-write on Sheets, Properties, or counters in `LockService` with a bounded `tryLock`/`waitLock`, and keep the locked section short.
- Read and write Sheets in batches (`getValues`/`setValues`); never call `getValue`, `openById`, or `UrlFetchApp.fetch` inside a per-row loop.
- Call external APIs with `muteHttpExceptions: true`, check the status code, retry only transient errors (429, 5xx) with exponential backoff and jitter, and stop well before the 6-minute limit.
- Make every write endpoint and trigger idempotent: a request ID or unique key checked under a lock.
- Keep secrets in Script Properties, never in code, HTML, or Sheets.
- Validate every `e.parameter` and `e.postData.contents` value: type, length, allowlist, and maximum payload size.
- Never set `validateHttpsCertificates: false`, and never run load or DDoS tests against systems the member does not own.

## Finding format

For each finding: number, status (`CONFIRMED` / `NEEDS_VALIDATION`), risk (High/Medium/Low), topic, location, plain-language problem, real impact, fix, and how to verify it.

## References

- [references/topic-map.md](references/topic-map.md) — all 44 topics with the Apps Script equivalent, check, fix, and verification, plus the list of non-applicable topics and when they apply in a hybrid stack.

## Santriverse delivery

Inside Santriverse/SantriHub, open the report with "Santriverse menemukan N hal (X risiko tinggi)", explain each finding in plain Indonesian for non-programmers, list non-applicable topics briefly so the member knows they were checked, and close with "Santriverse merekomendasikan memperbaiki yang Tinggi sekarang. Mau diimplementasikan semuanya, atau pilih nomor tertentu?"

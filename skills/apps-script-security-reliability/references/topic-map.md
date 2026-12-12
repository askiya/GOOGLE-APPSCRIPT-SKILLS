# Topic map: server reliability and security in Apps Script

Each topic lists the **Apps Script equivalent**, how to **check** for it, the **fix**, and how to **verify** it. Quota and limit values change: confirm current numbers in the official Apps Script quotas page before quoting them to a member.

## 1. Security

### SQL injection (and formula injection)
- **Equivalent:** Sheets has no SQL, but user text that starts with `=`, `+`, `-`, or `@` becomes a formula (formula injection). SQL applies when the project uses `Jdbc` or an external database.
- **Check:** `setValue`/`setValues` with raw user input; `Jdbc` `createStatement().executeQuery('... ' + input)`; Supabase/PostgREST URLs built by string concatenation.
- **Fix:** prefix risky cells with `'` or reject them; use `conn.prepareStatement('... WHERE id = ?')` with `setString`; build query strings with `encodeURIComponent` and allowlisted column names.
- **Verify:** the input `=IMPORTXML("http://x","//a")` is stored as plain text; `' OR 1=1 --` returns no rows.

### Hardcoded credentials and environment variables
- **Equivalent:** Apps Script has no `.env`; Script Properties are the environment.
- **Check:** literal keys, tokens, passwords, or webhook URLs in `.gs`/`.html`; secrets in a Sheet; `PropertiesService` values logged.
- **Fix:** follow R1–R13 in `apps-script-security` (`references/secrets-script-properties-r1-r13.md`): memoized getter, masking, rotation after any leak. Keep non-secret config (sheet names, feature flags) in one `CONFIG` object.
- **Verify:** a search for `sk_`, `AKIA`, `Bearer `, and `password` across the project finds no literals.

### JWT
- **Equivalent:** applies when Apps Script issues or verifies tokens (stateless sessions, Supabase/Firebase tokens).
- **Check:** tokens without `exp`; signature compared with `==`; algorithm taken from the token header.
- **Fix:** sign HS256 with `Utilities.computeHmacSha256Signature` and a secret from Script Properties; fix the algorithm on the server; require `exp` (short-lived) and `iss`/`aud`; compare in constant time; never place personal data in the payload. Verify third-party JWTs against their published keys, or let the provider's API verify them.
- **Verify:** a token with an altered payload, `alg: none`, or an expired `exp` is rejected.

### CORS policy
- **Equivalent:** an Apps Script web app cannot set CORS headers or answer preflight `OPTIONS` requests.
- **Check:** a browser on another domain calling `fetch(webAppUrl, { headers: { 'Content-Type': 'application/json' } })` fails with a CORS error.
- **Fix:** from another domain, send simple requests (`POST` with `Content-Type: text/plain`, then parse JSON on the server), or put a Cloudflare Worker in front that sets an origin allowlist (see `apps-script-hybrid-stack`). CORS is not authorization: still check identity in `doPost`.
- **Verify:** an allowed origin works; the server still rejects a request without a valid session.

### SSL/TLS
- **Equivalent:** web apps are always served over HTTPS by Google.
- **Check:** `UrlFetchApp` options with `validateHttpsCertificates: false`; calls to `http://` endpoints that carry data.
- **Fix:** keep certificate validation on; call HTTPS endpoints only; use TLS (`?ssl=true` or the driver equivalent) for JDBC.
- **Verify:** a search for `validateHttpsCertificates` and `http://` finds nothing that carries data.

### DDoS attack mitigation
- **Equivalent:** Google absorbs network floods, but a public web app (`Anyone`) can be driven into its daily quota and simultaneous-execution limit, which takes the app down for everyone.
- **Check:** public `doGet`/`doPost` endpoints that do expensive work (Sheets writes, emails, AI calls) without a gate.
- **Fix:** require a session or signed token before expensive work; serve public pages from cache; for public APIs, put a Cloudflare Worker in front (WAF, rate limiting, caching); restrict the web app audience when possible.
- **Verify:** settings are reviewed; never run a flood test.

### Rate limiting
- **Equivalent:** the web app event object carries no client IP, so limit by account, session, or token.
- **Check:** login, OTP, password reset, form submit, and messaging endpoints with no limit.
- **Fix:** a `CacheService` counter per key, updated under `LockService`, with a fixed window; return a clear "try again in N minutes" message.

  ```js
  function hit_(key, max, windowSec) {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) return false;
    try {
      const c = CacheService.getScriptCache(), n = Number(c.get(key) || 0) + 1;
      c.put(key, String(n), windowSec);
      return n <= max;
    } finally { lock.releaseLock(); }
  }
  ```
- **Verify:** the request after the limit within the window is refused.

### Throttling
- **Equivalent:** daily quotas (emails, URL fetches, trigger runtime) and per-service call rates.
- **Check:** bulk sends in one execution; `Service invoked too many times`; `MailApp` sends without `MailApp.getRemainingDailyQuota()`.
- **Fix:** process in batches from a queue sheet on a time-driven trigger; space calls with `Utilities.sleep`; check remaining quota before sending; give each user or tenant a fair share.
- **Verify:** a 1,000-row send finishes across several runs without quota errors.

### JSON and payload
- **Equivalent:** `e.postData.contents`, `e.parameter` (always strings), `google.script.run` arguments.
- **Check:** `JSON.parse` without try/catch; no size limit; whole objects written to Sheets; Cache values over 100 KB; Property values over 9 KB.
- **Fix:** reject oversized bodies early; parse in try/catch and return a safe error; validate fields with an allowlist (type, length, enum); copy known fields only; split large cache values into chunks.
- **Verify:** malformed JSON and an extra `role: "admin"` field are both rejected.

## 2. Resilience

### Timeouts
- **Equivalent:** about 6 minutes per execution (30 seconds for custom functions); the `UrlFetchApp` timeout is fixed by Google and cannot be configured.
- **Check:** long loops with no time budget; `Exceeded maximum execution time` in the Executions log.
- **Fix:** track elapsed time, stop at about 4.5 minutes, save a checkpoint in Script Properties, and continue with a one-off time-driven trigger; keep `google.script.run` calls short and move heavy work to triggers.
- **Verify:** a job over 10,000 rows finishes across several runs without losing or duplicating rows.

### Exponential backoff
- **Check:** `UrlFetchApp.fetch` without `muteHttpExceptions`; retries with no delay or no limit; 4xx responses retried.
- **Fix:**

  ```js
  function fetchRetry_(url, opt) {
    for (let n = 0; n < 5; n++) {
      const r = UrlFetchApp.fetch(url, Object.assign({ muteHttpExceptions: true }, opt));
      const code = r.getResponseCode();
      if (code < 500 && code !== 429) return r;
      Utilities.sleep(Math.min(32000, 1000 * Math.pow(2, n)) * (0.5 + Math.random()));
    }
    throw new Error('Layanan luar tidak merespons, coba lagi nanti.');
  }
  ```
  Retry only idempotent calls, and also back off on `Service invoked too many times`.
- **Verify:** an endpoint that fails twice then succeeds is handled; a 400 is not retried.

### Idempotency
- **Check:** form double-submit, webhook redelivery, and trigger reruns that append rows.
- **Fix:** the client sends a request ID (`Utilities.getUuid()` made in the browser); the server checks it in a `requestId` column or in `CacheService` under a lock before writing, and stores it with the row. For webhooks, store the provider's event ID.
- **Verify:** the same request sent twice in parallel creates one row.

### Health check
- **Equivalent:** a lightweight `doGet` route plus the Executions dashboard.
- **Fix:** `?action=health` returns `{ ok: true }` after opening the main spreadsheet, without data or version details; an external uptime monitor calls it; a daily trigger emails the owner if the error-log sheet has new rows.
- **Verify:** an invalid spreadsheet ID makes health return `ok: false`.

### Message queue and queue
- **Equivalent:** a queue sheet (`id`, `payload`, `status`, `attempts`, `updatedAt`) processed by a time-driven trigger.
- **Fix:** the request appends a job and returns at once; the trigger claims a batch under a lock, marks rows `PROCESSING`, and then sets `DONE` or `FAILED` with an attempt count; rows over the attempt limit go to `DEAD` for review. Jobs must be idempotent.
- **Verify:** stop the trigger, add jobs, re-enable it: every job runs exactly once.

### Distributed transaction
- **Equivalent:** Sheets has no transactions or rollback, and a write to Sheets plus an external API (payment, WhatsApp, Supabase) cannot be committed together.
- **Fix:** write a `PENDING` row first, call the external service, then update the status; a reconciliation trigger retries or flags rows stuck in `PENDING`; payments are confirmed only by a verified webhook.
- **Verify:** an error after the external call leaves a `PENDING` row that reconciliation resolves.

### WebSocket
- **Equivalent:** not supported by Apps Script.
- **Fix:** poll with `google.script.run` every few seconds, served from `CacheService`, and back off when the tab is hidden; for true realtime, use Firebase or Supabase Realtime in a hybrid stack.
- **Verify:** 50 open tabs stay within quota during a normal hour.

## 3. Data (Sheets, Properties, JDBC)

### N+1 query problem
- **Equivalent:** `getValue()`/`setValue()` per row, `openById` per item, or `UrlFetchApp.fetch` per item inside a loop.
- **Fix:** one `getValues()` and one `setValues()` per range; open each spreadsheet once; use `UrlFetchApp.fetchAll` for parallel calls.
- **Verify:** execution time stays flat as rows grow; the Executions log shows a few service calls, not one per row.

### Missing database indexes
- **Equivalent:** Sheets has no indexes, so a lookup scans the whole sheet.
- **Fix:** build an `id → rowIndex` map from one `getValues()` per execution; use `TextFinder` for single lookups; cache the map in `CacheService` (chunked) and invalidate it on writes; move to a real database (see `apps-script-hybrid-stack`) once a sheet passes tens of thousands of rows or needs complex queries. With JDBC or an external database, index the columns used in filters.
- **Verify:** lookups stay fast on a copy loaded with realistic volume.

### Database index fragmentation
- **Equivalent:** not applicable to Sheets. The closest problem is sheet bloat (blank rows, heavy formatting, volatile formulas, nearing the 10 million cell limit).
- **Fix:** archive old rows to a yearly spreadsheet, trim empty rows and columns, replace volatile formulas with values written by scripts.

### Database connection pool exhausts and leaked connections
- **Equivalent:** not applicable to Sheets. Applies to `Jdbc` (Cloud SQL, MySQL, PostgreSQL), where connections count against the database's limit.
- **Fix:** open one connection per execution, close statements, result sets, and the connection in `finally`; never open a connection per row; prefer a pooled HTTPS API (Supabase REST) in a hybrid stack.
- **Verify:** active connections on the database return to baseline after errors.

### Deadlock and race condition
- **Equivalent:** concurrent executions (several users, or a trigger and a user at once) reading and writing the same rows or counters.
- **Check:** read → compute → write without a lock; "next invoice number" computed from the last row; nested locks of different types.
- **Fix:** `LockService.getScriptLock()` (or `getDocumentLock()`) around the whole read-modify-write; `tryLock` with a timeout and a friendly retry message; one lock type per flow, never nested (that is how Apps Script code deadlocks itself); keep slow external calls outside the locked section.
- **Verify:** 20 parallel submissions produce 20 unique, consecutive numbers.

### Database deadlock storm
- **Equivalent:** lock contention storms: many executions waiting on one script lock until they hit `Lock timeout` together.
- **Fix:** shorten the locked section; move bulk work to the queue trigger; split locks by resource where it is safe (document lock per file); add jitter to client retries.
- **Verify:** at peak use, the error-log sheet shows no burst of `Lock timeout` errors.

### Database seeder
- **Equivalent:** a `setup_()` function that creates sheets, headers, and reference data.
- **Fix:** make it idempotent (create only what is missing); refuse to clear existing data unless an explicit flag is set; use synthetic sample data only; make the first admin account come from the installer and force a password change.
- **Verify:** running setup twice changes nothing the second time.

### Query builder
- **Equivalent:** a single repository layer (see `apps-script-sheets-data-layer`) that applies filters, tenant scoping, and column allowlists in one place; for JDBC, prepared statements.
- **Fix:** every read and write goes through repository functions that always apply the tenant or owner filter; an empty filter never means "all rows" for update or delete.
- **Verify:** a test with an empty filter cannot change another tenant's rows.

## 4. Resources

### Caching
- **Equivalent:** `CacheService` (values up to 100 KB, TTL up to 6 hours; entries may be evicted early) and `PropertiesService` for durable small values.
- **Fix:** `getScriptCache()` for shared data and `getUserCache()` for personal data, never the reverse; include the tenant in keys; set a TTL; invalidate on writes; chunk large values; always treat a cache miss as normal.
- **Verify:** two users never see each other's cached data; edits appear after invalidation.

### Memory leak and OOM
- **Equivalent:** there is no long-lived process, so classic leaks do not apply; one execution can still run out of memory by loading huge ranges or files.
- **Fix:** read only the needed columns and rows (`getRange(row, col, numRows, numCols)`), process in pages, avoid building giant strings for exports (write to Drive in parts), and clear large arrays in long loops.
- **Verify:** a full-size export succeeds without a memory error.

### Disk I/O bottleneck and disk write latency spikes
- **Equivalent:** not applicable (no disk). The closest problem is Sheets write latency.
- **Fix:** batch writes, avoid `SpreadsheetApp.flush()` in loops, limit volatile formulas and conditional formatting on large ranges.

### TCP port exhausted
- **Equivalent:** not applicable; Google manages the network. The analogous limit is the `UrlFetchApp` daily quota: see Throttling.

### Concurrent map writes
- **Equivalent:** not applicable (each execution is single-threaded). Concurrency happens between executions: see Deadlock and race condition.

### Unchecked type assertions
- **Equivalent:** JavaScript has no assertions, but data arrives loosely typed: `e.parameter` is always a string, `getValues()` returns a mix of `Date`, number, string, and boolean.
- **Fix:** convert and validate explicitly (`Number(x)` with an `isFinite` check, `instanceof Date`, trimmed strings) at the boundary; never trust client-sent types.
- **Verify:** `amount=abc` is rejected instead of writing `NaN`.

## 5. Infrastructure

### Load balancing, reverse proxies, API gateways
- **Equivalent:** not applicable to Apps Script itself; Google runs the front door. In a hybrid stack, a Cloudflare Worker acts as reverse proxy and API gateway (auth check, rate limit, CORS, caching, request ID) in front of the web app: see `apps-script-hybrid-stack`.

### CI/CD
- **Equivalent:** `clasp` plus GitHub Actions.
- **Fix:** keep code in Git; run tests (`apps-script-testing`) and lint on each pull request; deploy with `clasp push` and `clasp deploy` from the main branch with credentials stored in GitHub Secrets; never commit `.clasprc.json`; keep the previous deployment version for rollback. See `apps-script-clasp-deployment`.
- **Verify:** a failing test blocks the deploy job.

### Docker, Kubernetes, gRPC
- **Equivalent:** not applicable to Apps Script. They apply only to a separate service in a hybrid design (Monorepo skill `santriverse-security-reliability`).

### Log aggregation and monitoring
- **Equivalent:** `console.log`/`console.error` (Cloud Logging when the script uses a standard Google Cloud project), the Executions dashboard, and an error-log sheet.
- **Fix:** log structured objects with a request ID and action name; redact secrets and personal data; write caught errors to an error-log sheet; a daily trigger sends a summary to email or Telegram; enable failure notifications for triggers.
- **Verify:** a forced error appears in the log with its request ID and triggers an alert, with no secret values in it.

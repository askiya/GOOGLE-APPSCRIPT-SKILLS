---
name: apps-script-auth
description: Implement login, sessions, roles, and per-record permissions for Google Apps Script web apps. Use when an app needs users to sign in (Google account or app-managed username/password), role-based menus and actions, "ustadz only sees own class" style ownership rules, logout, session expiry, login rate limiting, or password reset. Use apps-script-security for a full audit and apps-script-saas for multi-tenant isolation.
---

# Apps Script Auth

## Goal

Every server function knows who the caller is and what they may do, decided on the server from trusted data. The UI only reflects that decision.

## Choose the identity model first

| Model | Use when | Key limit |
|---|---|---|
| **Google account** (`Session.getActiveUser()`) | Users have Google accounts, ideally in one Workspace domain | The email can be empty depending on deployment ("Execute as") and account type. Verify in a test deployment. |
| **App-managed login** (username + password, session token) | Users without Google accounts (siswa, pelanggan) or a consumer-Gmail owner deploying "Execute as: Me" | You own password storage, sessions, rate limits, and reset. |
| **External provider** (Firebase Auth, Supabase Auth) | Public sign-up, many users, social login, strict requirements | More moving parts; see `apps-script-hybrid-stack`. |

Explain the trade-off to the member and record the choice in `PRD.md` or the architecture notes.

## Workflow

1. Write the authorization matrix: role × action × resource (including ownership, e.g. "own halaqah only").
2. Pick the identity model and deployment settings (Execute as, Who has access). With "Execute as: User accessing", every user needs access to the data files; usually prefer "Execute as: Me" and enforce access in code.
3. Store users in a dedicated sheet that is not shared: `id, username/email, name, role, active, hash, salt, iterations, updatedAt`.
4. Implement one guard, `requireUser_(token, allowedRoles)`, and call it first in every server function exposed to `google.script.run` or `doPost`.
5. Re-read role and `active` from the users sheet (or a short cache) on each request; never trust role, user id, or email sent by the client.
6. Enforce ownership in the query itself (filter rows by the caller), not only by hiding buttons.
7. Add login rate limiting, generic error messages, logout, and session expiry.
8. Add an admin bootstrap path that does not ship a default password.
9. Test: anonymous, wrong role, other user's record, expired session, disabled user, brute force.

## Rules

- Passwords: never stored or logged in plain text. Apps Script has no bcrypt/argon2; use salted, iterated HMAC-SHA256 as described in the reference, and say plainly that a dedicated auth provider is stronger for public apps.
- Session tokens: random (`Utilities.getUuid()`), stored server-side in `CacheService` with an expiry, sent by the client as a function argument. Never in URLs, never in a sheet visible to users.
- Same error for unknown user and wrong password ("Username atau password salah").
- Do not put role checks only in HTML/JS; the server re-checks every call.
- Use `LockService` for writes to the users sheet.

## Santriverse delivery

Inside Santriverse/SantriHub, present the identity-model choice as "Santriverse merekomendasikan login <model> untuk aplikasi ini, karena … Setuju?" and report gaps as numbered findings with risk levels.

## Required output

Identity model and deployment settings, authorization matrix, users sheet schema, guard implementation, login/logout/reset flows, rate limiting, client token handling, tests, and residual risks.

## Reference

Read [references/auth-patterns.md](references/auth-patterns.md) for code patterns.

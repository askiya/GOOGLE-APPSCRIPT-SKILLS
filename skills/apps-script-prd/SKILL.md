---
name: apps-script-prd
description: Turn an idea for a Google Apps Script app (school, shop, attendance, inventory, internal tools) into a short, decision-ready PRD before any architecture or code. Use when a member starts a new Apps Script project, describes an app idea, or asks for a PRD, requirements, MVP scope, user roles, or a Sheets data inventory. Do not use to design file structure or write code; hand off to apps-script-architect after the PRD is approved.
---

# Apps Script PRD

## Goal

Produce a one-page `PRD.md` that a member can read in five minutes and that removes the decisions an Apps Script build cannot guess: who uses the app, what they must be able to do in version one, what data lives in which sheet, and which platform limits matter.

## Inputs to establish

Ask at most five questions, only the ones that change the design. Assume safe defaults for the rest and list them as assumptions.

1. Who uses it, and which roles exist (admin, staff, guru, siswa, pelanggan)?
2. What are the three to five things each role must do in version one?
3. What data is stored, roughly how many rows per month, and is any of it personal or sensitive?
4. Which device is used most (HP Android, laptop, tablet), and is the internet reliable?
5. Must users log in with a Google account, or with a username/password the app manages?

## Workflow

1. Restate the idea in one sentence and confirm it before writing.
2. Ask the open questions from the list above in one message.
3. Draft the PRD with [references/prd-template.md](references/prd-template.md).
4. Inventory the data as sheets (one sheet per entity) with key columns and estimated rows.
5. Check platform fit: execution time, quotas, concurrent writers, row counts, offline needs, and public access. Flag anything that suggests a hybrid or monorepo stack.
6. Mark MVP versus later, and write explicit out-of-scope items.
7. Present the PRD and stop at the gate; do not start architecture until the member approves.

## Platform-fit warnings

Raise these early, in plain language:

- Custom domain, no Google iframe, fast mobile PWA, or modern frontend (Next.js/Vite/Astro): recommend `apps-script-hybrid-stack` (Combo 1 Decoupled PWA or Combo 6 Modern Frontend + GAS REST API).
- More than roughly 50,000 rows in one sheet, relational JOINs, realtime live screens, or many simultaneous writers: recommend `apps-script-hybrid-stack` (Combo 2 Supabase Relational, Combo 3 Firebase Realtime, or Combo 5 Turso/Neon).
- High public traffic (>1,000 visitors/day) or many public images: recommend `apps-script-hybrid-stack` (Combo 4 Cloudflare Pages + Worker/KV + R2).
- Public sign-up, payments, or strict uptime promises: plan `apps-script-auth`, `apps-script-security`, and possibly `apps-script-hybrid-stack` or Monorepo.
- Full offline use: Apps Script HTML Service has limited PWA support; see `apps-script-pwa` + `apps-script-hybrid-stack`.
- Long batch jobs (documents, emails >6 min): plan continuation via `apps-script-automation` or `apps-script-hybrid-stack` (Combo 5 Upstash QStash).

Verify current quotas in the official documentation rather than quoting numbers from memory.

## Santriverse delivery

When the work runs through Santriverse or SantriHub (MCP `santri-skills`), speak as Santriverse and end every step with a short choice:

- "Santriverse perlu tahu dulu: …?" for the questions.
- "Santriverse sudah menyusun PRD dengan N fitur MVP. Ada yang mau diubah, atau lanjut ke desain UI/UX?" at the gate.

## Required output

`PRD.md` containing: summary, roles and permissions, MVP features per role, main flows, data inventory (sheets and columns), non-functional needs (device, volume, privacy, availability), platform-fit notes, assumptions, out of scope, and success criteria.

## Reference

Read [references/prd-template.md](references/prd-template.md) for the template and a filled example.

---
name: apps-script-documents
description: Generate documents and PDFs from Google Docs, Slides, or Sheets templates with Apps Script, such as invoices, receipts, report cards (rapor), certificates, letters, and ID cards. Supports dynamic template placeholder scanning ({{...}}) to auto-build input forms, multi-slot official approval (Google Auth + PIN), immutable TERBIT status with PDF SHA-256 hash and public HMAC QR verification, Drive folder organization, least-privilege sharing, and bulk checkpoint generation. Do not use for general Sheets data modeling; see apps-script-sheets-data-layer.
---

# Apps Script Documents

## Goal

Turn rows of data into correct, consistently formatted documents and PDFs, reliably for one document or thousands, without leaking personal data or timing out.

## Inputs to establish

- Document type, template owner, and who edits the template (non-programmers usually).
- Source of each field (sheet and column), formatting rules (dates, Rupiah, terbilang), and images.
- Output: PDF only or editable copy too, file naming, folder structure, who may open the files.
- Volume per run and whether generation is on demand (one click) or bulk (a whole class).
- Delivery: download link, email attachment, or both.

## Workflow

1. Choose the template engine: Docs for letters/rapor/invoices, Slides for certificates/cards with precise layout, Sheets for tabular reports.
2. Define placeholders as `{{nama_field}}` and keep a field map in code that matches sheet headers, not column letters.
3. Format values on the server before inserting: dates with an explicit time zone and Indonesian month names, currency, empty values.
4. Generate: copy template → fill → save and close → export PDF → store → optionally trash the temporary copy.
5. Make bulk runs idempotent: write the result (status, file id/link, timestamp) back to the source row and skip rows already done.
6. Stay inside execution limits: process in chunks, checkpoint the next index, and continue with a time-based trigger.
7. Apply least-privilege sharing: files private by default; share only with the intended recipient.
8. Verify with a sample containing long names, special characters (`$`, `&`, quotes), missing optional fields, and images.
9. For dynamic official correspondence/certificates (non-programmer templates + approval + public QR authenticity), apply the **Doc Engine** pattern in [references/doc-engine-scanner-approval.md](references/doc-engine-scanner-approval.md): scan `{{...}}` placeholders to auto-generate forms, enforce Google Auth + 6-digit PIN approval (with 5-attempt/15-min lockout), freeze issued documents (`TERBIT = Beku`) with PDF SHA-256 hash, and embed HMAC QR verification.

## Rules

- Docs `replaceText` treats the search as a regular expression: escape placeholder text before searching.
- Call `saveAndClose()` on Docs/Slides before exporting, or the PDF may miss the latest changes.
- Never put personal data in file names that are shared widely; prefer ids plus a short name.
- Do not make generated files "anyone with the link" when they contain personal data.
- Sheets-to-PDF with page settings relies on an export URL that is not an official API; isolate it and test after Google changes.
- Verify quotas (Drive, Mail, execution time) in the official documentation for the account type.

## Santriverse delivery

Inside Santriverse/SantriHub, propose the engine and layout as "Santriverse merekomendasikan template Google Docs untuk rapor ini, karena … Setuju?" and report bulk-run results with counts (berhasil, dilewati, gagal) and a retry option.

## Required output

Template plan (engine, placeholders, field map), generation service, formatting helpers, storage and sharing rules, bulk/continuation design, delivery, tests with edge-case data, and operational notes for template editors.

## References

- [references/document-recipes.md](references/document-recipes.md) — core Docs/Slides/Sheets code patterns and bulk checkpoints.
- [references/doc-engine-scanner-approval.md](references/doc-engine-scanner-approval.md) — dynamic `{{...}}` template scanner, auto form builder, `DE_*` additive schema, Google Auth + PIN approval, immutable `TERBIT` hash, and HMAC QR verification.

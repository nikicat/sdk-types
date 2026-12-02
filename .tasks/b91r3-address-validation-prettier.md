---
status: todo
tags: [unsmell-20261126-110432, style]
---

# addressValidation.ts is prettier-formatted

## Goal

Finding b2-9 (run 2026-11-26); catalog row: restated code (formatting).

Where: src/crosschain/addressValidation.ts:5-39 (`RECIPIENT_ADDRESS_PATTERNS`).

Smell: Rows of the pattern table are not formatted by .prettierrc (printWidth 120); `prettier --check` fails on the file
(still true at 8d1dba4).

Fix: Run prettier on the file.

Done when the fix is in, or the smell is consciously dropped.

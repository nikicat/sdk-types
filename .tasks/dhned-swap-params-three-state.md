---
status: todo
tags: [unsmell-20261126-110432, types]
---

# SwapExactInParams has no three-state fields

## Goal

Finding b5-27 (run 2026-11-26); catalog row: algebraic blindness.

Where: src/crosschain/types.ts:806-809 (`SwapExactInParams.signature` and `limits`).

Smell: `signature` and `limits` use `?: T | null`, and their comments explain the three states ("undefined = fall back
to legacy …; null = no …").

Fix: A union, such as `signature?: { kind: 'legacy' } | { kind: 'none' } | { kind: 'signed'; value: string }`, or the
legacy fallback goes with the deprecated `Symbiosis` (Tqrmch).

Done when the fix is in, or the smell is consciously dropped.

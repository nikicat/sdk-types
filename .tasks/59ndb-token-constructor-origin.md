---
status: todo
tags: [unsmell-20261130-141623, tokens]
---

# TokenConstructor has no field that Token drops

## Goal

Finding b4-17 (run 2026-11-30); catalog row: speculative generality.

Where: src/entities/token.ts:26 (`TokenConstructor.origin`), :27-30 and :51-54 (the `attributes` type, twice).

Smell: `TokenConstructor.origin` is accepted but `Token` never stores or reads it, and the `attributes` type literal is
written twice (`TokenConstructor` and `Token`).

Fix: Drop `origin` from `TokenConstructor` (or store it, if consumers read it), and name the attributes type once.

Done when the fix is in, or the smell is consciously dropped.

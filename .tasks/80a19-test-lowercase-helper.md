---
status: todo
tags: [unsmell-20261130-141623, tests]
---

# The tests share one lowercase-address helper

## Goal

Finding recheck3-1 (run 2026-11-30); catalog row: duplicated knowledge.

Where: src/crosschain/deployment.test.ts:53 (`lower`) and src/crosschain/symbiosis.test.ts:137 (inline conversion).

Smell: One test conversion is written twice, in two files: the inline `` `0x${…toLowerCase()}` `` is `lower`'s body.

Fix: Move `lower` into a shared fixture under src/testing/ and use it in both tests.

Done when the fix is in, or the smell is consciously dropped.

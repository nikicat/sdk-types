---
status: todo
tags: [docs, unsmell]
---

# Unsmell 2026-12-07: confirmed doc smells in old code

Found by the unsmell run 20261207-200137 (`.git/unsmell/20261207-200137`, local only) on lines that the address-types
change did not touch, so the run planned them instead of fixing them.

## Goal

- src/addresses.ts, `ChainAddress`: its doc ends "for a Map key or an error message", which lists the type's uses
  (restated code, finding b1-29). Fix: "An address on its chain, written as `chainId:address`."

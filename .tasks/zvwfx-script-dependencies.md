---
status: todo
tags: [unsmell-20261126-110432, build]
---

# The scripts' dependencies are declared

## Goal

Finding b8-22 (run 2026-11-26); catalog row: speculative generality (unused dependency), undeclared dependency.

Where: package.json:58 (devDependency `ethers`); scripts/pool-audit/audit.ts:10; scripts/shared/onchain.ts:1.

Smell: scripts/pool-audit/audit.ts imports `@ethersproject/units`, which no manifest entry declares; it resolves only as
a transitive dependency. At the run `ethers` was imported nowhere; since then scripts/shared/onchain.ts imports its
`BigNumber` type, which `@ethersproject/bignumber` also gives.

Fix: package.json declares `@ethersproject/units` as a devDependency, and drops `ethers` if nothing else needs it.

Done when the fix is in, or the smell is consciously dropped.

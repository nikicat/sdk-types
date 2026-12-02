---
status: todo
tags: [deployment]
---

# A deployed chain finds a token by its address alone

## Goal

Found by svc-symbiosis-api's task Trdyrn, step 2 (2026-11-26). The API keeps `findToken(address, chainId)`: the
deployment's first token at an address on a chain, of any origin. Its three callers (revert requests, stuck
transactions, the explorer's transactions) have an address but no `chainFromId`, so `deployment.token(token)` does not
fit. Done when `DeployedChain` has a method for it and the API can drop its own search.

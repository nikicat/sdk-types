---
status: todo
tags: [unsmell-20261127-125751, unsmell-20261130-141623, docs]
---

# trade.ts's docs state only what the signatures lack

## Goal

Findings recheck2-8 (run 2026-11-27) and b5-21 (run 2026-11-30); catalog row: restated code.

Where: src/entities/trade.ts:15-20 (`computePriceImpact`), :34-39 and the comparator's `//` comments, :113-115 (field
docs of `Trade`), :142-153 (`exactIn`, `exactOut`), :200-218 (`minimumAmountOut`, `maximumAmountIn`).

Smell: `@param` lines name their parameters back, field docs read their names back ("The route of the trade"), `//`
comments narrate the branches, "Get …" forms, and "must have same input and output token" states a precondition as
"must". The invariant codes 'INPUT_CURRENCY' and 'OUTPUT_CURRENCY' say "currency", a type sdk-types does not have.

Fix: Delete the `@param` lines and the narrating comments; keep each doc's own fact ("assuming no slippage", the sign of
the price impact, the rounding of the slippage amounts) and name errors in the "Errors when" form. Renaming the
invariant codes changes messages that consumers see, so it needs the user's decision.

Done when the fix is in, or the smell is consciously dropped.

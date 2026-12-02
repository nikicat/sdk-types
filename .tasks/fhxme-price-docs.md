---
status: todo
tags: [unsmell-20261127-125751, unsmell-20261130-141623, docs]
---

# price.ts's docs state the units and the rounding

## Goal

Findings recheck2-9 (run 2026-11-27) and b5-21 (run 2026-11-30); catalog row: narrating doc comment.

Where: src/entities/fractions/price.ts:12-14 (trailing comments on `baseToken`, `quoteToken`, `scalar`), :28, :58.

Smell: Trailing sentence comments sit on the fields ("input i.e. denominator"). "denominator and numerator _must_ be
raw" is a precondition phrased as "must". "performs floor division on overflow" is misleading: `quote` always rounds
down.

Fix: Each fact becomes a doc on its own line: the unit of `denominator` and `numerator` (raw amounts, in the tokens'
smallest units), and that `quote` rounds down. The narration goes.

Done when the fix is in, or the smell is consciously dropped.

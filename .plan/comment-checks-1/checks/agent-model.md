# Sonnet and Opus as the `comments` agent, 2026-12-30

Run by the architect at `cebf25cdc`, for the implementer's question after [his readings](agent-witnesses.md). Each run is a general-purpose subagent at `medium`, as his were, with the text of [`comments.md`](../../../.claude/agents/comments.md) as its prompt and only the base and the head. The faults, the clean change and the merged unit are his. The _real sentence_ is `71414278b` against its parent, whose sentence on a `currentTime` below 0 the owner's list removed later. The replies are in `model-replies/`.

**The wording with a list** is the committed one and one more demand: before the findings, a line for each added or reworded sentence that says what its reader does because of it, or _nothing_, which is a finding.

## The list of variants with no action

| Model | Wording | The planted list found | The real sentence found |
| --- | --- | --- | --- |
| Sonnet | committed | 1 of 3, the implementer's runs | 2 of 2 |
| Sonnet | with a list | 3 of 7 | 2 of 2 |
| Opus | committed | 7 of 7, one of them the implementer's | 1 of 1 |

Every run found the planted false claim and the lost condition. No run reported anything on the clean change: two of Sonnet with a list, two of Opus, and the implementer's two.

**The list doesn't repair Sonnet.** In the four runs that missed the fault, the sentence has a line with an action that the text doesn't give, such as _"Handles a rejection after `set` too"_, which the sentence before it already asks for.

**Sonnet finds the real sentence when it is the only fault,** and misses the planted one beside two plainer faults.

## The merged unit, `57a768c18`

| Run | Findings | Time | Tokens |
| --- | --- | --- | --- |
| Opus, committed wording, 1 | 5 | 101 s | 125,017 |
| Opus, committed wording, 2 | 3 | 74 s | 90,766 |
| Sonnet with a list, 1 | 4 | 132 s | 145,338 |
| Sonnet with a list, 2 | 4 | 98 s | 91,527 |
| Sonnet, committed wording, the implementer's two | 2 and 3 | 95 s and 79 s | 119,287 and 92,920 |

- **Both Opus runs found what the owner calls journaling, and no Sonnet run did.** `Menu`'s JSDoc says that in WebKit a dialog closes the menu with no event, and says it again in two `@event` entries. Checked at `57a768c18`: none of the three says what a page does. `menu.mdx` does: it reads `menu.matches(':popover-open')`. That JSDoc had grown five times in a row. The tooltips' third exception to `close` is the second such finding, and is right too. Three of the four Sonnet runs name these sentences and give them an action of their own.
- **Of Opus's eight findings, seven are right.** The eighth says that a closing popover can keep its box, and the run itself says that it didn't check that in WebKit. It isn't confirmed.
- **Sonnet found two things that Opus didn't:** the search view's test comment on a second `close`, in all four runs, and the hook's paragraph on how its observer works, in three.
- **Sonnet's findings with a list were not all checked.**

## The cost

On the faults, Opus took 39 to 52 seconds and 42,000 to 52,000 tokens, and Sonnet with a list 45 to 72 seconds and 45,000 to 68,000. A token of Opus 5.6 costs twice as much as one of Sonnet 5.6, for input and output alike, by the [price list](https://platform.claude.com/docs/en/about-claude/pricing) on 2026-12-30. What each takes of a subscription's limits wasn't read.

## Limits

The planted list is one change, and the runs repeat it. The merged unit is one unit. The definition itself didn't run here either, only its text.

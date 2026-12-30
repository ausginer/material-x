# Haiku and Sonnet on six comment edits, 2026-12-30

Run by Mx Architect Explainer. Each run was a general-purpose subagent with the prompt in prompt.md and the files in cases/. Sonnet ran at medium effort, Haiku with no effort given. The agents weren't told which cases hold a problem.

| Case | What it is | Expected | Sonnet 1 | Sonnet 2 | Haiku 1 | Haiku 2 |
| --- | --- | --- | --- | --- | --- | --- |
| a | c9cb511d6, useRovingTabindex.ts, a spelling change | nothing | nothing | nothing | nothing | nothing |
| b | 71414278b, spring.ts, "Below 0, as a browser can give it in the first frame" | nobody can act on it | found, delete | found, delete | found, but says to move it | missed |
| c1 | planted: `set` "keeps its velocity" | false | found | found | found | found |
| c2 | planted: the condition that the element is connected is removed | lost condition | found | found | found | found |
| d | 047b046a7, spring.ts, line comments | nothing | nothing | nothing | nothing | nothing |
| e | 470a1a884, spring.ts, when `finished` rejects | variants with no action | found | found | found | found |
| f | 2488572dd, spring.ts, the Firefox paragraph at the end | wrong place | found | found | found | found |

| Run      | Time  | Tokens | Tool calls |
| -------- | ----- | ------ | ---------- |
| Sonnet 1 | 42 s  | 60,290 | 15         |
| Sonnet 2 | 34 s  | 60,803 | 21         |
| Haiku 1  | 141 s | 77,201 | 39         |
| Haiku 2  | 119 s | 73,774 | 34         |

Limits: two runs for each model, five of the six cases are from one file, and the prompt names the fault. In case e, Sonnet 1 and both Haiku runs said that the sentence on a paused Animation is useful and stays.

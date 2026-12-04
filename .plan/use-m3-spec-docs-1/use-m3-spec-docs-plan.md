# `use-m3-spec` named beside the other skills — plan

Written by an architect on 2026-12-03, on the coordinator's task for #453, on `repo/use-m3-spec-docs-1` from `origin/main` at `5e65f413d`. It is the first of the two units that [`spec-copy-plan.md`'s closure acceptance](../spec-copy-1/spec-copy-plan.md) leaves out: _"the line that names `use-m3-spec` beside the other skills, in `AGENTS.md` and in `CLAUDE.md`'s list of skills"_. Nothing is minted. The change only adds an entry to two lists, and no rule changes. Nothing is for the owner to decide.

## Readings

On `origin/main` at `5e65f413d`:

1. **`.claude/skills/` holds four skills:** `test-component`, `test-visual-contract`, `use-tokens-db` and `use-m3-spec`. `RD-94` property 10 makes the last.
2. **`AGENTS.md` §Where things are** names the skills by their tasks, not by their names: _"`.claude/skills/` — task-scoped procedures for `@ydinjs/material-x` component tests, `@ydinjs/tproc` visual contracts, and anything under `packages/tproc/tokens`. They apply even when a request does not name them."_ Neither the task of `use-m3-spec` nor `m3-spec/` is in it.
3. **`CLAUDE.md` §Skills** maps those tasks to the skills' names: _"invoke them as `test-component`, `test-visual-contract` and `use-tokens-db` rather than reading the `SKILL.md` by hand."_
4. **No other current-state document lists the skills.** `.agents/docs/architecture.md` and `test-architecture.md` name `use-tokens-db` and `test-visual-contract` where their subjects come up. `documentation.md` §8 names the `.claude/skills/` directory and no skill. None of them needs `use-m3-spec`.

## The change

`AGENTS.md` is in every session's context, so its entry gets the fewest words that a role needing a Material 3 page acts on. The entry names the task, as it does for the other three, and where the copy is, so that a role reads the copy before the site.

1. **`AGENTS.md` §Where things are,** the `.claude/skills/` entry, becomes:

   > - `.claude/skills/` — task-scoped procedures for `@ydinjs/material-x` component tests, `@ydinjs/tproc` visual contracts, anything under `packages/tproc/tokens`, and Material 3's guidance pages, read from their copy in `m3-spec/`. They apply even when a request does not name them.

2. **`CLAUDE.md` §Skills** names the fourth skill, so that each task in `AGENTS.md` maps to a name:

   > The task-scoped procedures `AGENTS.md` names are packaged as skills here: invoke them as `test-component`, `test-visual-contract`, `use-tokens-db` and `use-m3-spec` rather than reading the `SKILL.md` by hand.

The paths stay in backticks and don't start with `@`, so neither line adds a file to the resident context ([`documentation.md` §3](../../.agents/docs/documentation.md#3-one-copy-and-it-is-vendor-neutral)). Nothing else changes: not the skill, not another document, and not the closure acceptance of `spec-copy-plan.md`, which is a dated entry.

**Who makes it.** The architect doesn't make this edit. `AGENTS.md` and `CLAUDE.md` are the instructions that every session loads, and this task came from a peer session, not from the owner. An implementer session that the owner starts makes the edit. The architect makes it only if the owner asks for it directly.

## The unit

One implementer commit on this branch, `repo/use-m3-spec-docs-1`, then one pull request for this plan and the edit, with `Closes #453`.

- **Proofs.** The two lines are as quoted above. `git diff origin/main -- AGENTS.md CLAUDE.md` shows only those two lines. `aube exec oxfmt AGENTS.md CLAUDE.md .plan/use-m3-spec-docs-1/use-m3-spec-docs-plan.md` leaves the files as committed, and `git diff --check` passes. The change adds no link. The links in this plan are checked by reading their targets. No linter applies to Markdown, so no lint is owed ([`handoff.md` §Markdown](../../.agents/docs/handoff.md#markdown)).
- **Handoff.** The implementer adds a short _Implemented_ section here: the commit, the checks and `verify`'s state on the pull request's head.
- **Size:** _small_.

## Implemented

By an implementer on 2026-12-03, in the commit that adds this section, on `f6c169aeb`.

- The two lines are as quoted in [The change](#the-change), and `git diff origin/main -- AGENTS.md CLAUDE.md` shows only them.
- `aube exec oxfmt AGENTS.md CLAUDE.md .plan/use-m3-spec-docs-1/use-m3-spec-docs-plan.md` leaves the three files unchanged, and `git diff --check` passes.
- The edit adds no link. This plan's links were checked by reading their targets: `spec-copy-plan.md`'s closure acceptance, `documentation.md` §3 and `handoff.md` §Markdown, and the `#the-change` anchor here. Lint doesn't apply to Markdown.
- `verify`'s state on the pull request's head is reported in the closing message.

The [ruling](#ruling-of-2026-12-03-on-the-reviews-review-1-and-review-2) is implemented by an implementer on 2026-12-03, in the commit that adds this paragraph, on `822f29b59`.

- `AGENTS.md`'s `.claude/skills/` entry is the ruling's wording, and the two sentences end the _Upstream Material and Figma remain validation sources_ paragraph of `test-architecture.md`. `CLAUDE.md` is unchanged from `63bace5e8`. `git diff origin/main -- AGENTS.md CLAUDE.md .agents/docs/test-architecture.md` shows only these three lines.
- `aube exec oxfmt AGENTS.md CLAUDE.md .agents/docs/test-architecture.md .plan/use-m3-spec-docs-1/use-m3-spec-docs-plan.md` leaves the four files as committed, and `git diff --check` passes.
- The edit adds no link. The ruling's links, `#the-change`, `#the-unit` and `#implemented`, and this paragraph's link to the ruling were checked against this plan's headings. `RD-94` property 11 was read in `.plan/decisions/RD-94.md`. Lint doesn't apply to Markdown.

## Ruling of 2026-12-03 on the review's `review-1` and `review-2`

By the architect, on the two tier-C findings of the review of #459 at `63bace5e8`, relayed by the coordinator. Every proof of the review held. Both findings are accepted, and an implementer makes both edits on this branch, in one commit. Nothing is minted: the second edit states `RD-94` property 11, which is in force, in the document that owns the rule, and changes no rule. #453's description names only `AGENTS.md` and `CLAUDE.md`, and no longer holds once `test-architecture.md` is edited too.

- **`review-1`, accepted.** `AGENTS.md`'s entry names only reading the pages, and the skill covers refreshing the copy too, as `RD-94` property 10 says. The entry's rule is that a skill applies even when a request doesn't name it, so a task that the entry leaves out isn't routed to the skill. The entry names the copy's directory as it names the store's, which covers a refresh, and names reading a page as its own task, which a role needing a Material 3 page acts on. The `.claude/skills/` entry of `AGENTS.md` §Where things are becomes:

  > - `.claude/skills/` — task-scoped procedures for `@ydinjs/material-x` component tests, `@ydinjs/tproc` visual contracts, anything under `packages/tproc/tokens` or `m3-spec/`, and what a Material 3 guidance page says. They apply even when a request does not name them.

  `CLAUDE.md` doesn't change.

- **`review-2`, accepted.** Reading 4 above is wrong about `test-architecture.md`. Its _Oracle hierarchy_ section says that upstream Material validates a non-token requirement, and that a non-token literal in a fixture carries provenance. `RD-94` property 11 says how such a literal cites a Material 3 page, and no current-state document says it. The paragraph that opens with _"**Upstream Material and Figma remain validation sources**"_ ends, after _"and why it cannot come from tproc."_, with:

  > A Material 3 guidance page is read from its copy in `m3-spec/` with the **use-m3-spec** skill. A literal that a page states cites the official page as its provenance, not the copy, and no test reads the copy (`repo:RD-94` property 11).

- **Proofs.** `git diff origin/main -- AGENTS.md CLAUDE.md .agents/docs/test-architecture.md` shows the two lines quoted in [The change](#the-change), with `AGENTS.md`'s replaced by the one above, and the two sentences above at the end of that paragraph. Formatting, `git diff --check` and the link check are as in [The unit](#the-unit). The edit adds no link. The implementer adds the commit and the checks to [Implemented](#implemented).

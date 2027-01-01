# Documentation model

A document's home is decided by **what makes it wrong**, not by what it is about.

Four things go wrong in four different ways. Mixing them makes a reader diff a policy against itself to find the current rule, lets copies of a convention drift, and lets decision narrative outweigh a published type surface.

| Kind | Answers | Goes wrong when | Home |
| --- | --- | --- | --- |
| **Convention** | What do I write? | someone decides to write it differently | `.agents/docs/`, `CONTRIBUTING.md` Part I |
| **Policy** | What may I spend, and what must I prove? | a measurement falsifies it | `CONTRIBUTING.md` Part II |
| **Operation** | How do I run things here? | the tooling changes | `AGENTS.md`, `CLAUDE.md`, `.agents/docs/`, `.claude/` |
| **Record** | Why is it like this? | never — it is what happened | `packages/*/.plan/`, `.plan/` |

The record is the only one of the four that is **append-only**. The other three are **current-state**: they are rewritten in place, and their rules do not carry what they used to say. A closing change record, kept apart from the rules, is the one exception; this document's is §9.

That single asymmetry produces every rule below.

---

## 1. Current-state documents state the current state

A rulebook that keeps its withdrawn rules asks the reader to compute the rule before applying it. That is a cost paid on every read, by every reader, to serve one reader who wanted to know what changed — and that reader has a record.

- **No strikethrough.** A struck sentence is a claim the reader must first determine is false.
- **No dates on rules.** A rule is in force or it is not; when it came into force is a record question.
- **No amendment narrative.** _Corrected on…_, _this section used to argue…_, _sharpened…_ are all the record's voice.
- **No rejected alternatives.** Why the other design lost is the most valuable thing in the record and the least useful thing in a rulebook.
- **No worked examples carrying live numbers.** See §4.

What survives the move is not the argument but its **conclusion**, and conclusions are usually one sentence.

### The one thing the record cannot replace

A rule that a **measurement falsified** must say so, or the same measurement gets commissioned again. The satisfying form is a single evidence line under the rule, naming the finding and linking the record — not the argument, and never the falsified wording:

> Measured: thirteen exported numeric constants cost a bundling consumer 0 B and 0 modules — followed by a link to the record.

One line, and the reader who wants the fourteen compositions follows the link.

---

## 2. Citations bind section numbers, not sentences

Citations in this repository address a section number, such as `§1.1`, `§4` or `§13`, and not a struck sentence.

So the compatibility obligation a current-state document actually carries is **numbering stability**, and struck text does nothing for it:

- **A section number is permanent once anything cites it.** Numbers are never reused and never re-sorted. A section whose rule is withdrawn keeps its number and says what replaced it in one line.
- **New rules take the next free number**, even where a lower one would read better.
- **Renumbering is a breaking change** to every citing document and is done, if ever, with the citations updated in the same commit.

---

## 3. One copy, and it is vendor-neutral

Two files holding the same conventions drift, and the drift is silent because neither is wrong on its face.

- **`AGENTS.md` is the durable root.** Vendor-neutral name, read by humans and by every agent harness that can be pointed at a file.
- **`CLAUDE.md` imports it** with a bare `@AGENTS.md` line and adds only what is specific to Claude Code — tool-availability protocol, skills routing, sub-agent policy. It states no convention of its own.
- **`.agents/docs/` holds the conventions and operating procedures**, one subject per file, referenced rather than resident and named by the role or reader that needs each one.

### Residency is a real property and costs real context

An imported file is loaded into every agent's prompt whether or not it is needed, and that cost is charged to every role the harness starts — including roles that neither write code nor consult the rule. A referenced file is read only when someone goes looking. So the arrangement is a **routed knowledge base**: a small always-prepended bootstrap, and chunks retrieved by the role that needs them.

- **Prepend only what must fire before a routing decision exists** — restrictions on irreversible or outward-facing operations, and enough orientation for a role-less session to find everything else. A resident index of chunks that roles already name is creep, not orientation.
- **Everything else is a chunk**, named by the role that needs it at the trigger where it becomes relevant: at start, before writing findings, before finalizing, or on a stated condition.
- **Content too small for a retrieval to pay for itself goes inline** in the role that owns it. A retrieval costs a call and a result as well as the text, so below some size a separate file is more expensive than the duplication it avoids. The threshold is an engineering estimate rather than a measurement; keep it in the record, not here.
- **A chunk is the smallest unit never partially needed.** If a role routinely wants half a file, the file is too coarse.
- **Role definitions and the resident files store the edges.** A role definition names what that role retrieves; `AGENTS.md` and `CLAUDE.md` name what a role-less session or every writer needs. A chunk states its purpose and trigger in a one-line retrieval header; it does not enumerate its readers, because a second copy of the graph is a consistency problem rather than a witness. _Who reads this?_ is derived from those files.

A large document with permanent section numbers is addressable without being loaded whole: extraction terminates at the next heading of the same or higher level, so a stable address never requires stable adjacency.

Imports are resolved relative to the importing file and nest up to four hops. **A bare `@path` line is expanded only in the resident files** — inside a role definition under `.claude/agents/` it stays literal text, so a role states its dependencies as read instructions.

**A path inside backticks is not an import.** That is the mechanism by which this document can name `@AGENTS.md` without loading it, and it is also the trap: un-backticking a path in prose silently adds a file to every agent's context. Write bare `@` lines only where residency is the intent, and keep them together so the resident set is readable at a glance.

---

## 4. A durable rule cites a record; it does not copy the record's numbers

A number has an owner — the instrument that produces it and the pass that re-bases it. A copy of that number in a rulebook has neither, so it goes stale without anything failing.

A rule can stay durable and correct while its illustration goes stale. A figure from one file is a fact about that file, and facts about files belong to those files.

- **State the rule generically.** _A deliberately tight row is tight on purpose_ needs no byte figure.
- **Where a figure is the evidence, link it** rather than transcribing it.
- **Anonymised is not the same as durable.** _One package carries…_ still goes stale; it just makes the staleness harder to find.

**A list has an owner too.** A current-state document doesn't repeat a list that the repository, git or a command gives, such as the packages, the slots or the labels. It names the source, so an item can come and go without an edit here. A table that says what its source doesn't, such as what each role owns, isn't a copy.

---

## 5. Source comments

The audience split is **mechanical**, and it is worth stating in those terms because it removes the judgment call:

> A JSDoc block attached to a declaration that appears in a published `.d.ts` is **consumer documentation and part of the shipped surface**. Everything else — line comments, JSDoc on declarations that do not survive the declaration prune, internal module headers — is a **maintainer note**.

The two have different readers, different obligations and different costs.

### 5.1 Published JSDoc

It ships. It is fetched at install, rendered on hover in a consumer's editor, and published by TypeDoc.

**It contains only what a reader outside this repository can act on.** §1's current-state rules apply, so it carries no strikethrough or supersession.

- Present tense, describing what the declaration is and what the caller must guarantee.
- **Preconditions the compiler cannot state belong here and are load-bearing** — _its coordinates must both be finite_, _a duration is finite_, _the elements are distinct_. `CONTRIBUTING.md` §1.1 deletes runtime guards on the strength of these sentences existing, so deleting one silently converts a documented boundary into an undocumented one.
- **No internal identifiers**: no `D-`, `F-`, `I-`, `E-` or `Q-` numbers, no `§` citations of internal documents, no `.plan/` links, no phase numbers, no dates, no commit references.
- **No rejected alternatives, and no defence of the design.** A consumer cannot act on why the other shape lost.

Length is proportional to what the caller must do — never to what it took to decide.

### 5.2 Internal comments

They do not ship, so they are free of install weight and consumer confusion. They are not free of the current-state rule, because the reader is someone changing this code now.

- **State a constraint that holds and the consequence of breaking it.** _Neither 12 nor 13 is reused: a stage constant is inlined into a consumer's build_ is a working comment. It stops a specific edit.
- **One bare pointer is allowed** — `(D-74)`, or a finding's `(#228)` — as an index entry into the record or the finding's issue. It carries no argument; it says where the argument is.
- **No dates, no phase numbers, no review-file narration, no vote counts.**
- **Argue for what is, never about what was.** A comment may say why the current shape is the right one and what the obvious alternative gets wrong — that is a constraint on the next edit, stated where the edit happens. It may not narrate that the alternative was considered, by whom, or when. State the alternative's property, not the deliberation: _ignoring X is not an optimisation of the 2-D rule; it is a different and better answer for a list_ needs no history to do its work.
- **Length is not the test.** A rationale is as long as the mistake it prevents is attractive. §5.3's first question decides these, and it decides them the same way whether the comment is one line or thirty.

### 5.3 Two tests

For deciding whether a sentence is a comment at all:

> If this became false tomorrow, is deleting it enough — or would someone have to be **told** it used to be true?

Deleting is enough → comment. Someone must be told → record entry.

This is the question that separates a design rationale from a decision record, and it separates them by **tense**. _Why this module is not the other one with a flag_ survives merging the two modules by being deleted; nobody is owed the news. _This constant was renamed and its value did not move_ cannot be deleted, because the value is a promise someone already compiled.

For deciding whether a sentence belongs in published JSDoc:

> Could a reader act on this **without access to this repository**?

No → it is not consumer documentation, whatever it is attached to.

### 5.4 How a JSDoc is built

This is for the JSDoc of a declaration that other modules use, and of its members, published or not. §§5.1 and 5.2 say what may be in it, and this section says in which order and at which member. The class JSDoc of a custom element is outside it, because that is the element's reference, with its slots, states and events.

A JSDoc says, in this order:

1. **What the thing is and when one needs it.** The first paragraph is enough for a reader to decide whether to use it. It names the reader's situation, and what goes wrong or costs more without the thing. How it works comes in only as far as it explains that.
2. **A short example,** when the use isn't plain from the signature: when a correct use needs more than one call or something set up elsewhere, or when the gain comes from how several calls combine. A declaration whose signature and first sentence show its use needs none.
3. **What the caller must guarantee,** one condition to a list item, and what happens without it unless that is plain. A condition on one parameter is in its `@param`.

These rules say where a fact goes:

- **An edge case is at the member where it arises, and only when the reader can act on it.** To act is to do something differently: to meet a condition, to choose another call, or to handle a result. The class's JSDoc has what holds for the class as a whole. Another place that needs the fact links to it.
- **An edge case tells the reader what to do about it, and doesn't list every variant of when it happens.** When several variants need the same action, one sentence that is true of all of them is enough. A variant has a sentence of its own only when the reader does something different in it.
- **A new fact goes to its place in this order, and not to the end.** Whoever adds one reads the whole JSDoc first. A sentence added at the end for each new case is what hides the use of the thing among rare details.
- **A rewrite keeps every precondition** that the compiler can't state, as §5.1 says. It may move or reword one, and never drops it.
- **Each member's JSDoc is read by itself,** because an editor shows it without the class's. An editor also shows a constructor's own JSDoc in place of the class's, even one that has only `@param` tags. So a constructor that has a JSDoc starts with a sentence of its own and links to the class for its conditions.
- **The example is a fenced code block in the text, and not an `@example` tag,** which takes in everything up to the next tag. No line of the code has an `@` at its start or after a space, because an editor reads it as a tag and cuts the text there.
- **An example in `ts`, `tsx` or `js` compiles,** with the exports of its own module in scope. A `js` example is a script of a page, so it has no import and is checked without the strict settings. A name that the example uses and doesn't declare has its type on the fence's line, after the language, as `ts given button: HTMLElement, label: string`. A reader doesn't see that line, so the text says what the name is. A block that isn't meant to compile has another language, such as `text`.

Length is not the test here either. What counts is whether each sentence matters to the person who reads it. A long JSDoc in this order is right, and a short one that starts with a rare case isn't.

A JSDoc that was written before this rule changes when a unit changes its declaration anyway, or in a task of its own. Until then, breaking the rule isn't a finding.

> Measured: what an editor and TypeDoc show for each form, in [`hover.txt`](../../.plan/jsdoc-rule-1/checks/hover.txt).

---

## 6. What the record is for

Everything the four rules above evict. The record is where a repository's actual reasoning lives, and none of this diminishes it:

- the argument, the alternatives and why each lost;
- the measurement, its instrument, its injection and its numbers;
- the wording a rule used to carry, with the date it changed and what falsified it;
- the finding that reopened a settled question.

A record entry is **append-only and dated**, and a superseded entry is amended in place with its supersession named rather than rewritten. The obligation runs the other way from the current-state documents: a record that quietly drops what it used to say has destroyed the only copy.

### A decision is atomic

A **substantive** amendment — one that changes what the decision requires of the code — mints a new decision that supersedes the old one, and the old one goes inactive. A **non-substantive** edit — wording, a corrected citation, a re-pointed link — is made in place under the rule above, with no new id.

The distinction is what lets a status be read per decision rather than per sentence. A decision amended in place is partly in force and partly not, and no instrument can tell a reader which half a given mechanism rests on.

**Nothing may be deleted from a current-state document or a source comment into the record unless the record already carries it.** Where it does not, it is written there first, in the same change.

### A finding is an issue

A finding is a GitHub issue, as [`findings.md`](findings.md) says, and not a record entry. Its body is current-state text under §1: it states the contract in force and nothing about what it used to say. Its amendments are comments, and they are append-only, so the issue keeps what the body used to say. The record keeps the decisions, plans, readings and evidence that a finding names. The registers' findings are frozen: their entries are the archive, and an open one changes only in its issue.

### A decision's status

**A decision's status is a sentence, and it is kept current.** It is in the paragraph after the decision's heading, and an amendment's status is in the amendment's own paragraph. It says whether the decision holds in the code: unimplemented, with the unit that implements it, or implemented, with the pull request. A dated note is history: it is true on its date, and isn't brought up to date.

**The pull request that implements a decision, or one of its amendments, updates that sentence itself.** The implementer adds _"**Implemented** by #N"_ after the sentence, in a commit after it opens the pull request, and says which part when the pull request implements only part. Until the pull request has its number, the sentence stays unimplemented: a status never names a branch, which is deleted on merge. The sentence that it follows stays as written. The edit is non-substantive, so it mints no decision, and the implementer makes it. Its commit changes only a record, so it can carry `[noci]`.

**The implementing branch names no merge:** no _"not yet merged"_, no _"when #N merges"_, and no merge commit, which the branch can't know. Its sentence is on the branch with the implementation, so it reaches `main` when the implementation does, and it never reaches `main` if the pull request closes unmerged. `#N` leads to the merge. A status that waits for the merge goes stale when the merge happens. **A correction written after the merge,** when an audit finds a stale status, names the merge it read, as _"**Implemented** by #N, merged <date> as `<commit>`"_. That merge has happened, so the sentence stays true.

**A decision that holds without code,** such as an owner's setting or a rule in a document, is updated by whoever records that it holds, in the same pull request.

**A review reads the sentence.** A pull request that implements a decision and leaves its status unimplemented has a finding.

---

## 7. Witnesses

A convention with no instrument is a convention that decays, and the classes above differ in how checkable they are.

| Property | Instrument |
| --- | --- |
| No decision's or issue's number reaches a published `.d.ts` | [`declaration-comments.ts`](../../.scripts/checks/declaration-comments.ts), which the root `typecheck-declarations` runs over the declarations that it builds. The other internal identifiers of §5.1 have none |
| The published declaration weight is visible | a reported figure in the package's size bench |
| An example in a JSDoc compiles | [`jsdoc-examples.ts`](../../.scripts/checks/jsdoc-examples.ts), which the root `typecheck` runs, and `just jsdoc-examples` alone. It doesn't show that the example does what its text says |
| A JSDoc has no `@example` tag and no `@` that cuts an example, and a constructor's starts with a sentence | the lint rule `ydin/jsdoc-form` |
| The rest of §5.4 holds for a JSDoc | none that decides it. The feature proof reads each JSDoc that its unit adds or changes, with the `comments` agent, and the `cleanup` pass reads a package's. The growth report, `just jsdoc-growth`, is a hint: it says how many times in a row a JSDoc has grown |
| Links in Markdown resolve | none available; checked manually or by a scratch script, and reported as that |
| Section numbers are never reused | none available; held by the rule in §2 |
| The routing graph closes | none available, so this is intended rather than enforced: every file carrying a retrieval header is named by a role definition or a resident file, and every path a role names resolves |

**Report a figure before budgeting it.** A ceiling whose calibrating injection cannot be re-run is not calibrated.

---

## 8. Where things are

| Path | Kind |
| --- | --- |
| `AGENTS.md` | Operation — the durable root and the only copy; the always-prepended bootstrap |
| `CLAUDE.md` | Operation — Claude Code overlay, imports the root; also prepended |
| `CONTRIBUTING.md` | Convention and Policy — source shape and the size and ownership policy. Referenced, not resident: read whole by the roles that apply the whole rulebook and retrieved by section otherwise. Part II's sections are permanently numbered |
| `.agents/docs/documentation.md` | Convention — this document |
| `.agents/docs/review-findings.md`, `answering-findings.md`, `handoff.md` | Convention and Operation — routed chunks; each carries a retrieval header naming its trigger |
| `.agents/docs/agent-workflow.md` | Operation — how the roles are arranged, how a unit is accepted and how a sweep is run. Coordinator and human documentation; a role reads only the sections that its definition names |
| `.agents/docs/coordinator.md`, `coordinator-setup.md` | Operation — how the coordinator works, how prompts and closing messages travel, and how sessions are started and reused |
| `.agents/docs/work-queue.md` | Operation — the rules for the work queue on GitHub |
| `.agents/docs/findings.md` | Operation — how an issue that is a finding is written, read, amended and closed |
| GitHub Issues and the `Work queue` board | The work queue — what is next and whom it waits on, never a reason (`work-queue.md`), except an issue with a `tier:` label, whose body is its contract (`findings.md`) |
| Other files under `.agents/docs/` | Convention, operation or design reference — consulted, not resident |
| `.claude/agents/` | Operation — the role definitions, and the store of `role → chunk` edges |
| `.claude/skills/` | Operation — task-scoped procedure |
| `packages/*/.plan/` | Record — that package's. A register's findings are frozen, and a new finding is an issue (`findings.md`) |
| `.plan/` | Record — the repository's, under the `repo` scope (`repo:RD-1`). Each decision is a file in `.plan/decisions/`, and the frozen findings and questions are in `.plan/00-index.md`. A new finding is an issue (`findings.md`) |
| `packages/*/README.md` | Consumer documentation for that package |

This document is itself governed by the model it describes: §§1–8 state the rules in force, and §9 alone carries what the document used to say.

---

## 9. Change record

What this document used to say, and what changed it. Section numbers are permanent, so every entry names one.

| Date | Section | Change |
| --- | --- | --- |
| 2026-08-26 | §5.2 | **Withdrawn:** _If the comment is longer than the code and is arguing a choice, it is a record entry with a pointer left behind._ It tested length and the presence of an argument, and §5.3's own question contradicts it: an argument for the **present** shape survives that shape's removal by being deleted, so it is a comment however long it is. Replaced by a tense test. Record: `packages/drag2/.plan/reviews/phase-23/maintainer-comment-boundary-claude.md` at `0870abd75` |
| 2026-08-30 | §6 | **Added:** a decision is lifecycle-atomic — a substantive amendment mints a new decision rather than being made in place, so a status can be read per decision instead of per sentence. Record: `drag2:D-160` |
| 2026-08-30 | §3 | **Withdrawn:** _import what is applied without being consulted; code style is the paradigm._ Residency is charged to every role the harness starts, including roles that write no code, so the rulebook was prepended for lenses that never consulted it. Replaced by a **routed knowledge base**: a bootstrap carrying only what must fire before a routing decision exists, and chunks named by the role that needs them. Record: `packages/drag2/.plan/reviews/phase-23/instruction-residency-claude.md` at `0870abd75` |
| 2026-08-30 | §7 | **Added:** the routing graph as a checkable property — every chunk carrying a retrieval header is named by at least one role, and every path a role names resolves. It replaces the readable-on-the-page safeguard that per-chunk reader lists would have given, and that a single store of edges gives up |
| 2026-08-30 | §8 | **Changed:** `CONTRIBUTING.md` becomes referenced rather than resident; `agent-workflow.md` becomes coordinator and human documentation that no role reads; the routed chunks and `.claude/agents/` are named |
| 2026-09-11 | §8 | **Added:** the repository's own record at `.plan/`. The table named `packages/*/.plan/` alone while three repository-level work directories already sat at the root, so repository findings had no home and were twice proposed into a package's register. Record: [`00-index.md`](../../.plan/decisions/RD-1.md) RD-1 |
| 2026-11-06 | Introduction, §3, §7, §8 | **Corrected:** the table's homes now match §8; a closing change record is named as the exception to the current-state rule, replacing _carries no history of its own_; routing edges are stored in role definitions and resident files, not _only_ role definitions; the routing graph is intended rather than enforced; link coverage is drag2's normative tree, not all cross-document links; §8 describes the remaining `.agents/docs/` files as a class, because its list omitted some. Routing and instruments did not change |
| 2026-11-06 | Introduction, §2, §4, §5, §7 | **Removed** point-in-time statements, written here because no record carries them and not rechecked: _a published type surface in which decision narrative outweighs the library it describes by seven to one_; _All 55 citations in this repository address a section number_; `CONTRIBUTING.md` §18's former _121 B vocabulary root with 29 B of slack_, _re-based twice_; _the current tree writes them the same way_; _the published-declaration weight has no measured regression behind it yet_ |
| 2026-11-15 | §7 | **Removed:** the row for citations in drag2's normative tree, whose instrument was deleted with drag2. Its withdrawal is stated in the record, not here. Links into drag2 in this table name its paths at `0870abd75`. Record: `repo:RD-5` |
| 2026-11-18 | §8 | **Added:** `work-queue.md`, and GitHub Issues with the `Work queue` board as the work queue, outside the four kinds of document. Record: `repo:RD-22` |
| 2026-11-24 | §8 | **Added:** `findings.md`, and an issue with a `tier:` label as a finding whose body is its contract. Record: `repo:RD-56` |
| 2026-11-26 | §8 | **Changed:** the `.plan/` row says that each decision is a file in `.plan/decisions/`. It used to say that the record is registered in `.plan/00-index.md`, which held every decision. Record: `repo:RD-64` |
| 2026-11-27 | §6 | **Added:** _A decision's status_. The pull request that implements a decision names itself in its status sentence, and the implementing branch names no merge. Nothing said before who updated a status, or when. An audit found 28 status sentences in 18 decisions that called merged work unimplemented or unmerged. Record: `repo:RD-68` |
| 2026-11-29 | §5.2 | **Changed:** the one bare pointer may be a finding's `(#228)`. It used to name only a record entry, `(D-74)`. Record: `repo:RD-56` |
| 2026-11-29 | §6 | **Added:** _A finding is an issue_. Its body is current-state text, its amendments are append-only, and the record keeps decisions, plans, readings and evidence. No rule of §6 placed a finding outside the record before. Record: `repo:RD-56`, `repo:RD-63` |
| 2026-11-29 | §8 | **Changed:** the `.plan/` and `packages/*/.plan/` rows say that the registers' findings are frozen and a new finding is an issue. The `.plan/` row used to say only that the findings and questions are in `.plan/00-index.md`. Record: `repo:RD-56` |
| 2026-12-23 | §8 | **Added:** `answering-findings.md`, a routed chunk. **Corrected:** the `agent-workflow.md` row, which said that no role reads it at runtime, while role definitions name its sections. Record: `repo:RD-238` |
| 2026-12-24 | §4 | **Added:** a list has an owner too, and a current-state document names its source. §4 named only numbers. Record: `repo:RD-241` |
| 2026-12-24 | §8 | **Changed:** the coordination row no longer names Codex or a relay by the owner, and the row of the other files no longer names a retired measurement record, because the measurement brief moved to `.plan/`. Record: `repo:RD-241` |
| 2026-12-26 | §5.4, §7 | **Added:** how a JSDoc is built: what the thing is and when one needs it, an example, then the caller's conditions, with each edge case at its member and what the reader does about it, and when an older JSDoc follows. §5 said only what a JSDoc may contain, so a JSDoc to which each unit added one more case broke no rule. Record: `repo:RD-260` |
| 2026-12-30 | §7 | **Changed:** the row for how a JSDoc is built names the `comments` agent and the growth report. It named only the feature proof and the `cleanup` pass, which see one unit's text and not that a JSDoc has grown with each unit. Record: `repo:RD-286` |
| 2026-12-30 | §5.4, §7 | **Added:** an example compiles, how it gives the type of a name that it doesn't declare, and the language of a block that isn't meant to compile. §7 has the checks of the examples and of a JSDoc's form. **Corrected:** §7's first row said that each package's node suite asserts that no internal identifier reaches a published `.d.ts`, and no suite did. One check now reads every built declaration, for the numbers of decisions and issues only. Record: `repo:RD-286` |

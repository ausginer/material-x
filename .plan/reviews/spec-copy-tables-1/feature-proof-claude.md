# The M3 column under a bold head, and the token tables' titles: feature proof

The reviewer's feature proof of pull request #1361, against [#1288](https://github.com/ausginer/material-x/issues/1288) at revision 1, [#1346](https://github.com/ausginer/material-x/issues/1346) at revision 0, [`repo:RD-94`](../../decisions/RD-94.md) properties 13 and 14, and the [plan](../../spec-copy-tables-1/spec-copy-tables-plan.md). Files were read at **`8dec0a8f3`** on `repo/spec-copy-tables-1`, against the base `80de3c542`. The readings are in [`checks/readings.txt`](checks/readings.txt).

**Verdict: both findings are repaired at `8dec0a8f3`, and no defect was found in the code, the tests or the copy.** One Tier C finding, on the text of #1346, goes to the architect. Both additions beyond the findings are justified.

## Properties

| Property | Result | Evidence |
| --- | --- | --- |
| #1288, the converter | Holds | The two rows with a bold head pass. They fail when either head cell keeps its marks |
| #1288, the copy | Holds | The four tables lost the _M3_ column and nothing else, and each page's head names its table. Of the 280 tables of the 79 built pages, none has the column |
| #1346 property 1 | Holds | The title row passes. It fails without the trim, and with a trim of one end alone |
| #1346 property 2 | Holds | No built page shows `**` outside code, and Typography has the title in bold once. On a build of the old copy, both rows fail, and the first names that title alone |

- **The copy's diff is the repair's.** Besides the tables, the lines in the heads and the title, only the pull's dates and the manifest's hashes changed. `just m3-spec-check` passes.
- **The report's claims hold,** among them that no lockfile version changed.

## The two additions

- **The caption's custom label: justified.** At the base, `renderCaption` wrote the label between marks with its outer spaces, so a label with such a space would show its asterisks, which #1346 property 2 forbids. The repair is one `trim()`, and its row fails without it. I read every place where the tool writes bold marks, and found no other with this fault: `wrap` keeps the spaces outside, and a callout's label is already trimmed.
- **`satteri` at the root: justified.** #1346's first witness asks for a CommonMark parser, and the tool's tests are in the root program. At the base, `satteri` was installed for the site alone, and the root declared no Markdown parser. It is a `devDependency` at an exact version, as `CONTRIBUTING.md` asks, and nothing published imports it.

## Findings

### reviewer-1: #1346 doesn't name the caption's label, and one of its sentences is false for it

Tier C, on the contract, to the architect.

- **Current contract.** #1346 at revision 0 says: _"The pages' own text doesn't have the fault, because the tool moves the spaces outside the marks that it writes there."_
- **Why it is a problem.** The sentence was false for `captionModifierCustomName`. The plan and the report both say so, and the unit repairs the field, but the finding has no amendment. [`findings.md` §Writers](../../../.agents/docs/findings.md#writers) asks that a case that the contract doesn't name is ruled on, and the finding amended, before the review.
- **Evidence.** `.scripts/finding.sh 1346 r0` accepts the body as current. The field is at `convert.ts:350`, and its marks at `convert.ts:571`.
- **Required property.** The text of #1346 that is accepted for closure is true of the caption's label.

## Not a finding

**The root's `satteri` is a second pin of the site's.** [`repo:RD-162`](../../decisions/RD-162.md) property 3 says that the site's pin moves with `astro`, and nothing names the root's. If only the site's moves, the tool's row reads the title with an older parser than the site's. The row needs only CommonMark's rule for bold text, so its result doesn't depend on the version, and the site's own rows read the built pages.

## Engines

- **Affected files:** `build.node.test.ts`, `convert.node.test.ts` and `tools.node.test.ts` of the tool, which run in Node, and the site's `spec-rendering`, `spec-files` and `spec-page`.
- **Chromium, locally:** the tool's 111 rows and the site's 139 pass.
- **Firefox and WebKit:** read from `verify`'s full run 53068417103 on the reviewed head. The three site files pass in `site-firefox` and `site-webkit`, with one row of `spec-page` skipped in each by its own condition. So the site's other rows have now run too, and pass in the three engines.
- **Still running in that run when this was written:** the jobs `chromium` and `firefox`, which have no row of the site. Nothing is accepted before they pass.
- **Mutations repeated in the three engines:** the copy's old title, for #1346 property 2.
- **Mutations repeated in Node, where no engine takes part:** seven of the tool, listed in the readings.
- **Mutations read from the implementer's record alone:** none.

## Comments

The `comments` pass reports no findings, and I confirmed its three claims in the code. The unit adds three comments and changes or removes none. They are in `.scripts/m3-spec/build.ts`, `.scripts/m3-spec/convert.ts` and `packages/site/tests/rows/spec-rendering.node.test.ts`, which the pass read, the last one up to line 800. Its growth report: _"No JSDoc of an exported declaration or its member changed."_

## Scope

- **No baselines proposal exists,** and the unit changes no visual row.
- **Not repeated:** the four pulls from Material's site. I read their diff and their reports.
- **Not read:** the pages by eye in a browser. The built HTML was parsed.

# Mutations of the feature proof of #943 at 51ff37ae2

Each mutation was applied to a scratch copy of `.scripts/`, and the copy's `coordinator.node.test.ts` ran with Vitest in Node.js. The rows of `coordinator.sh arm` and the role row ran for each one, 59 rows. The eight mutations that those rows let pass, and `no-z`, then ran against the whole file, 113 rows. Slot h's files weren't changed.

Unmutated: 113 of 113 rows in slot h, and 59 of 59 in a copy.

**65 mutations: 58 caught, 7 not.** `gh-errors-ignored` is caught by a row of `wait`, `no-role` by the role row, and the others by rows of `arm`.

A mutation is written as the text removed and the text put in its place, in JSON strings.

## match-head (`coordinator-github.ts`)

```text
- "    '--match-head-commit',\n    head,\n"
+ ""
```

Caught by 5 rows:

- should arm the head that it checked, and comment with the accepted head, the review and the run
- should accept a clean merge of main and a commit of records after the accepted head
- should arm the second pull request when the first is refused
- should refuse one that gh fails to arm, and write no comment
- and 1 more

## wrong-comment-number (`coordinator-github.ts`)

```text
- "    'comment',\n    String(number),"
+ "    'comment',\n    String(number + 1),"
```

Caught by 1 row:

- should arm the head that it checked, and comment with the accepted head, the review and the run

## no-fork (`coordinator-arm.ts`)

```text
- "[fork, 'its branch"
+ "[false, 'its branch"
```

Caught by 1 row:

- should refuse one from a fork

## no-base (`coordinator-arm.ts`)

```text
- "[base !== 'main',"
+ "[false,"
```

Caught by 1 row:

- should refuse one into another branch

## no-automerge (`coordinator-arm.ts`)

```text
- "[autoMerge,"
+ "[false,"
```

Caught by 1 row:

- should refuse one that is armed

## no-queue (`coordinator-arm.ts`)

```text
- "[queue !== null,"
+ "[false,"
```

Caught by 1 row:

- should refuse one that the queue holds

## no-draft (`coordinator-arm.ts`)

```text
- "[draft,"
+ "[false,"
```

Caught by 4 rows:

- should refuse a draft
- should name every condition that is not met
- should arm the second pull request when the first is refused
- should refuse one given as records only that is a draft

## verify-only-failed (`coordinator-arm.ts`)

```text
- "result !== 'passed',"
+ "result === 'failed',"
```

Caught by 2 rows:

- should refuse one whose verify still runs
- should refuse one without verify

## verify-none-ok (`coordinator-arm.ts`)

```text
- "result !== 'passed',"
+ "result !== 'passed' && result !== 'none',"
```

Caught by 1 row:

- should refuse one without verify

## no-proposal-self (`coordinator-arm.ts`)

```text
- "[branch.startsWith(PROPOSAL),"
+ "[false,"
```

Caught by 1 row:

- should refuse a baselines proposal

## no-hold (`coordinator-arm.ts`)

```text
- "[labels.includes('hold'),"
+ "[false,"
```

Caught by 3 rows:

- should refuse one with the label hold
- should name every condition that is not met
- should refuse one given as records only with the label hold

## no-proposals (`coordinator-arm.ts`)

```text
- "proposals.length > 0,"
+ "false,"
```

Caught by 1 row:

- should refuse one with an open baselines proposal into its branch

## proposals-any-branch (`coordinator-arm.ts`)

```text
- " && other.branch.startsWith(PROPOSAL)"
+ ""
```

Caught by 1 row:

- should arm the head that it checked, and comment with the accepted head, the review and the run

## recordings-any-branch (`coordinator-arm.ts`)

```text
- ".filter((run) => run.branch === branch)"
+ ".filter(() => true)"
```

Caught by 1 row:

- should arm the head that it checked, and comment with the accepted head, the review and the run

## no-recordings (`coordinator-arm.ts`)

```text
- ".filter((run) => run.branch === branch)"
+ ".filter(() => false)"
```

Caught by 2 rows:

- should refuse one whose baselines run is queued
- should refuse one whose baselines run is in_progress

## recordings-in-progress-only (`coordinator-github.ts`)

```text
- "status !== 'completed'"
+ "status === 'in_progress'"
```

Caught by 1 row:

- should refuse one whose baselines run is queued

## recordings-completed-too (`coordinator-github.ts`)

```text
- ".filter(({ status }) => status !== 'completed')"
+ ""
```

Caught by 1 row:

- should arm the head that it checked, and comment with the accepted head, the review and the run

## no-renames (`coordinator-arm.ts`)

```text
- "'--no-renames', "
+ "'-M', "
```

Caught by 3 rows:

- should refuse a commit after the accepted head that moves a source file into .plan/
- should refuse each owner-reserved path, a moved one and one that is not ASCII included
- should refuse one given as records only with a source file moved into .plan/

## no-z (`coordinator-arm.ts`)

```text
- "'--name-only', '-z']"
+ "'--name-only']"
- ".split('\\0')", at both places
+ ".split('\\n')"
```

Caught by 1 row:

- should refuse each owner-reserved path, a moved one and one that is not ASCII included

## record-any-depth (`coordinator-arm.ts`)

```text
- "/^(?:packages\\/[^/]+\\/)?\\.plan\\//u"
+ "/(?:^|\\/)\\.plan\\//u"
```

Caught by 2 rows:

- should refuse a commit after the accepted head that changes a file in a .plan/ elsewhere
- should refuse one given as records only with a .plan/ elsewhere

## record-root-only (`coordinator-arm.ts`)

```text
- "/^(?:packages\\/[^/]+\\/)?\\.plan\\//u"
+ "/^\\.plan\\//u"
```

Caught by 2 rows:

- should accept a clean merge of main and a commit of records after the accepted head
- should arm one that changes only records beside an accepted one

## manifest-no-glob (`coordinator-arm.ts`)

```text
- "':(top,glob)packages"
+ "':(top)packages"
```

Caught by 1 row:

- should arm one that changes another script, a manifest without its version, and a manifest in a .plan/

## no-version (`coordinator-arm.ts`)

```text
- "/^[-+][ \\t]*\"version\":/mu.test(manifests)"
+ "false"
```

Caught by 1 row:

- should refuse a change of a package's version

## no-reserved (`coordinator-arm.ts`)

```text
- "reserved.length > 0"
+ "false"
```

Caught by 2 rows:

- should name every condition that is not met
- should refuse each owner-reserved path, a moved one and one that is not ASCII included

## reserved-coordinator-ts-only (`coordinator-arm.ts`)

```text
- "clear-session\\.sh$|coordinator)"
+ "clear-session\\.sh$|coordinator\\.ts$)"
```

Caught by 1 row:

- should refuse each owner-reserved path, a moved one and one that is not ASCII included

## reserved-changelog (`coordinator-arm.ts`)

```text
- "  /^packages\\/[^/]+\\/CHANGELOG\\.md$/u,\n"
+ ""
```

Caught by 1 row:

- should refuse each owner-reserved path, a moved one and one that is not ASCII included

## reserved-npmrc (`coordinator-arm.ts`)

```text
- "|\\.npmrc)$"
+ "|npmrc)$"
```

Caught by 1 row:

- should refuse each owner-reserved path, a moved one and one that is not ASCII included

## attempt-swallows (`coordinator-arm.ts`)

```text
- "return [`a condition couldn't be read: ${messageOf(error)}`];"
+ "return [];"
```

Caught by 2 rows:

- should refuse when the fetch fails
- should refuse when the changed paths cannot be read

## fetch-failure-ignored (`coordinator-arm.ts`)

```text
- "  await read(\n    'fetch',"
+ "  await read(\n    'fetch',"
- "    `refs/heads/${branch}`,\n  );"
+ "    `refs/heads/${branch}`,\n  ).catch(() => '');"
```

Caught by 1 row:

- should refuse when the fetch fails

## no-fetch-main (`coordinator-arm.ts`)

```text
- "    `+refs/heads/main:${MAIN}`,\n"
+ ""
```

**Not caught:** 113 of 113 rows pass.

## no-fetch-branch (`coordinator-arm.ts`)

```text
- "    `refs/heads/${branch}`,\n"
+ ""
```

**Not caught:** 113 of 113 rows pass.

## two-dot-diff (`coordinator-arm.ts`)

```text
- "await read('diff-tree', ...PATHS, '--merge-base', MAIN, head)"
+ "await read('diff-tree', ...PATHS, MAIN, head)"
```

**Not caught:** 113 of 113 rows pass.

## manifest-two-dot (`coordinator-arm.ts`)

```text
- "    '-p',\n    '--merge-base',\n"
+ "    '-p',\n"
```

**Not caught:** 113 of 113 rows pass.

## records-empty-ok (`coordinator-arm.ts`)

```text
- "paths.length === 0"
+ "false"
```

Caught by 1 row:

- should refuse one given as records only that changes no file

## records-believed (`coordinator-arm.ts`)

```text
- "? await checkRecords(changes)"
+ "? []"
```

Caught by 6 rows:

- should name every condition that is not met
- should refuse when the changed paths cannot be read
- should refuse one given as records only with a source file beside the records
- should refuse one given as records only with a source file moved into .plan/
- and 2 more

## paths-decide (`coordinator-arm.ts`)

```text
- "'records' in arm\n        ? await checkRecords(changes)\n        : await checkAccepted(head, arm.accepted)"
+ "notRecords(await changes).length === 0\n        ? []\n        : 'records' in arm ? await checkRecords(changes) : await checkAccepted(head, arm.accepted)"
```

Caught by 2 rows:

- should refuse one given as records only that changes no file
- should hold one that changes only records to the accepted head that it is given with

## no-accepted (`coordinator-arm.ts`)

```text
- ": await checkAccepted(head, arm.accepted)"
+ ": []"
```

Caught by 8 rows:

- should refuse a merge of main whose conflict was resolved
- should refuse a merge of main without a conflict that has a change of its own
- should refuse a merge of another branch
- should refuse a commit after the accepted head that changes a source file
- and 4 more

## merge-tree-ignored (`coordinator-arm.ts`)

```text
- "return clean === tree.trim() ? null : 'is not a clean merge of main';"
+ "return clean === '' ? tree : null;"
```

Caught by 2 rows:

- should refuse a merge of main whose conflict was resolved
- should refuse a merge of main without a conflict that has a change of its own

## merge-tree-conflict-only (`coordinator-arm.ts`)

```text
- "return clean === tree.trim() ?"
+ "return clean !== null || tree === '' ?"
```

Caught by 1 row:

- should refuse a merge of main without a conflict that has a change of its own

## merge-tree-tree-only-conflict-throws (`coordinator-arm.ts`)

```text
- "if (code === 1) {"
+ "if (code === 99) {"
```

Caught by 1 row:

- should refuse a merge of main whose conflict was resolved

## merge-parent-unchecked (`coordinator-arm.ts`)

```text
- "(await read('rev-list', '--max-count=1', second, '--not', MAIN)) !== ''"
+ "false"
```

Caught by 1 row:

- should refuse a merge of another branch

## octopus-unchecked (`coordinator-arm.ts`)

```text
- "more.length > 0 ||"
+ "more.length > 99 ||"
```

**Not caught:** 113 of 113 rows pass.

## not-first-parent (`coordinator-arm.ts`)

```text
- "'rev-list', '--first-parent', '--parents'"
+ "'rev-list', '--parents'"
```

Caught by 2 rows:

- should accept a clean merge of main and a commit of records after the accepted head
- should refuse an accepted head that the branch's own history doesn't have

## missing-A-ok (`coordinator-arm.ts`)

```text
- "  if (at === -1) {"
+ "  if (at === -2) {"
```

Caught by 1 row:

- should refuse an accepted head that the branch's own history doesn't have

## commit-objection-dropped (`coordinator-arm.ts`)

```text
- "return others.length > 0 ? `changes"
+ "return others.length > 99 ? `changes"
```

Caught by 4 rows:

- should refuse a commit after the accepted head that changes a source file
- should refuse a commit after the accepted head that moves a source file into .plan/
- should refuse a commit after the accepted head that changes a file in a .plan/ elsewhere
- should hold one that changes only records to the accepted head that it is given with

## first-refusal-ends (`coordinator-arm.ts`)

```text
- "    pullRequests.push(await armOne(entry, readings));"
+ "    pullRequests.push(await armOne(entry, readings));\n    if (!pullRequests.at(-1)!.armed) break;"
```

Caught by 2 rows:

- should refuse each owner-reserved path, a moved one and one that is not ASCII included
- should arm the second pull request when the first is refused

## parallel-arming (`coordinator-arm.ts`)

```text
- "  for (const entry of arms) {"
+ "  pullRequests.push(...await Promise.all(arms.map(async (e) => await armOne(e, readings))));\n  for (const entry of [] as Arm[]) {"
```

Caught by 1 row:

- should arm one that changes only records beside an accepted one

## comment-fail-unarmed (`coordinator-arm.ts`)

```text
- "  } catch {\n    return { pr, armed: true, head, verify, comment: null };"
+ "  } catch {\n    return { pr, armed: false, refused: ['comment'] };"
```

Caught by 1 row:

- should say that one is armed when its comment fails

## arm-fail-ignored (`coordinator-arm.ts`)

```text
- "      armed: false,\n      refused: [`the arming failed: ${messageOf(error)}`],"
+ "      armed: true, head, verify: '', comment: null,"
```

Caught by 1 row:

- should refuse one that gh fails to arm, and write no comment

## exit-refused (`coordinator.ts`)

```text
- "!one.armed || one.comment === null"
+ "one.armed && one.comment === null"
```

Caught by 40 rows:

- should refuse a draft
- should refuse one whose verify failed
- should refuse one whose verify still runs
- should refuse one without verify
- and 36 more

## exit-comment (`coordinator.ts`)

```text
- "!one.armed || one.comment === null"
+ "!one.armed"
```

Caught by 1 row:

- should say that one is armed when its comment fails

## no-role (`coordinator.ts`)

```text
- "rest.length === 0) {\n    requireCoordinator(command);\n    const armed"
+ "rest.length === 0) {\n    const armed"
```

Caught by 1 row:

- should let another role run status alone

## no-twice (`coordinator-arm.ts`)

```text
- "  if (twice) {"
+ "  if (twice && false) {"
```

Caught by 1 row:

- should refuse a call with a number given twice

## blank-review-ok (`coordinator-arm.ts`)

```text
- " && rest['review'].trim() !== ''"
+ ""
```

Caught by 1 row:

- should refuse the whole call for an entry with an empty review

## short-sha-ok (`coordinator-arm.ts`)

```text
- "/^[0-9a-f]{40}$/u"
+ "/^[0-9a-f]+$/u"
```

Caught by 1 row:

- should refuse the whole call for an entry with an abbreviated SHA

## unknown-field-ok (`coordinator-arm.ts`)

```text
- "names.length === 1 && 'records' in rest"
+ "'records' in rest"
```

Caught by 2 rows:

- should refuse the whole call for an entry with the fields of both kinds
- should refuse the whole call for an entry with an unknown field

## records-any-value (`coordinator-arm.ts`)

```text
- "rest['records'] === true ? null"
+ "rest['records'] !== undefined ? null"
```

Caught by 1 row:

- should refuse the whole call for an entry with records: false

## wrong-form-skips-entry (`coordinator-arm.ts`)

```text
- "  if (faults.length > 0) {"
+ "  if (faults.length === entries.length) {"
```

Caught by 10 rows:

- should refuse the whole call for an entry with neither kind of field
- should refuse the whole call for an entry with the fields of both kinds
- should refuse the whole call for an entry with no review
- should refuse the whole call for an entry with an empty review
- and 6 more

## gh-errors-ignored (`coordinator-github.ts`)

```text
- "if (errors || !data)"
+ "if (!data)"
```

Caught by 1 row:

- should change nothing after a failed reading and an answer with errors

## no-stamp (`coordinator-arm.ts`)

```text
- "\n\n— COORDINATOR`"
+ "`"
```

Caught by 2 rows:

- should arm the head that it checked, and comment with the accepted head, the review and the run
- should arm one that changes only records beside an accepted one

## comment-no-accepted (`coordinator-arm.ts`)

```text
- "`Accepted at ${arm.accepted}. ${arm.review.trim()}`"
+ "arm.review.trim()"
```

Caught by 2 rows:

- should arm the head that it checked, and comment with the accepted head, the review and the run
- should accept a clean merge of main and a commit of records after the accepted head

## comment-no-records-text (`coordinator-arm.ts`)

```text
- "'It changes only records, so it needs no review.'"
+ "''"
```

Caught by 1 row:

- should arm one that changes only records beside an accepted one

## cross-repository-not-asked (`coordinator-github.ts`)

```text
- "isCrossRepository isDraft mergeable"
+ "isDraft mergeable"
```

**Not caught:** 113 of 113 rows pass.

## stale-head-verify (`coordinator-github.ts`)

```text
- "commit?.oid === node.headRefOid"
+ "commit"
```

**Not caught:** 113 of 113 rows pass.

## readings-order (`coordinator-arm.ts`)

```text
- "const recordings = await readRecordings();\n    readings = { recordings, open: await readOpen() };"
+ "const open = await readOpen();\n    readings = { open, recordings: await readRecordings() };"
```

Caught by 41 rows:

- should arm the head that it checked, and comment with the accepted head, the review and the run
- should refuse a draft
- should refuse one whose verify failed
- should refuse one whose verify still runs
- and 37 more

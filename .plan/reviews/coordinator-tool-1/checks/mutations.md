# Mutations of the feature proof of #923 at a77e71eb3

Each mutation was applied to the file in slot h, `aube exec vitest run --project repo .scripts/coordinator.node.test.ts` ran once, and `git checkout` restored the file. The rows run the copied scripts in child `node` processes, so no transform cache stands between a mutation and its run; each caught mutation failed different rows.

Unmutated: 2 files, 73 rows passed (`coordinator.node.test.ts` and `next-id.node.test.ts`).

## M1 no lock (coordinator-checkout.ts)

```diff
- const release = await lock(checkout.lock);
+ const release = async () => {}; void lock;
```

Caught, exit 1, by:

- should lose no edit of 20 calls at the same time

## M2 lock around write only (coordinator-edit.ts)

```diff
- return await locked(checkout, async () => {
+ return await (async () => {
```

```diff
-     await replaceFiles(
-       checkout,
+     await locked(checkout, async () => await replaceFiles(
+       checkout,
```

```diff
-     );
-
-     return { previous, note
+     ));
+
+     return { previous, note
```

```diff
- note: { bytes, limit: LIMIT } };
-   });
- }
+ note: { bytes, limit: LIMIT } };
+   })();
+ }
```

Caught, exit 1, by:

- should lose no edit of 20 calls at the same time

## M3 first error ends check (coordinator-edit.ts)

```diff
- failures.push(`${nameOf(value, index)}: ${error.message}`);
+ throw new Refusal(`${nameOf(value, index)}: ${error.message}`);
```

Caught, exit 1, by:

- should change neither file when operations fail, and name each by its place, id and cause

## M4 pretty output (coordinator.ts)

```diff
- JSON.stringify(await run(process.argv.slice(2)))
+ JSON.stringify(await run(process.argv.slice(2)), null, 2)
```

Caught, exit 1, by:

- should apply a batch in order to the main checkout's files, from a worktree, and print one line
- should read the pull requests with one call of gh

## M5 worktree files (coordinator-checkout.ts)

```diff
- const root = listing[0]!.get('worktree')!;
+ const root = listing.at(-1)!.get('worktree')!;
```

Caught, exit 1, by:

- should apply a batch in order to the main checkout's files, from a worktree, and print one line
- should change neither file when operations fail, and name each by its place, id and cause
- should refuse an addition of a present id
- should refuse an unknown section of a replacement
- should refuse an ask's text that starts a section
- should refuse a task's text that starts an entry
- should refuse a task's text that starts a section
- should refuse a text whose code block runs on into the file
- should refuse an id that the file has twice
- should keep every byte outside the edited entries
- should return the text of an entry that was changed by hand
- should refuse an addition to a full note, with the size and the longest entries
- should let the addition through with a later removal that makes room
- should let a batch make an oversized note smaller
- should lose no edit of 20 calls at the same time
- should let a session without a role run edit

## M6 add of present id (coordinator-edit.ts)

```diff
-   if (entries.some((entry) => entry.id === id)) {
+   if (false && entries.some((entry) => entry.id === id)) {
```

Caught, exit 1, by:

- should change neither file when operations fail, and name each by its place, id and cause
- should refuse an addition of a present id

## M7 duplicate id (coordinator-edit.ts)

```diff
-   if (found.length !== 1) {
-     throw new Refusal(
-       found.length === 0
-         ? 'the file has no such entry'
+   if (found.length === 0) {
+     throw new Refusal(
+       found.length === 0
+         ? 'the file has no such entry'
```

Caught, exit 1, by:

- should refuse an id that the file has twice

## M8 unknown field (coordinator-edit.ts)

```diff
-   if (unknown.length > 0) {
+   if (false && unknown.length > 0) {
```

Caught, exit 1, by:

- should refuse an unknown field
- should refuse an operation on both files

## M9 task text starts entry (coordinator-edit.ts)

```diff
-     lines.some((line, index) => fences[index] === -1 && TASK.test(line))
+     false
```

Caught, exit 1, by:

- should refuse a task's text that starts an entry

## M10 fences ignored (coordinator-edit.ts)

```diff
-     const fence = FENCE.exec(line);
+     const fence = null as RegExpExecArray | null; void FENCE;
```

Caught, exit 1, by:

- should refuse a replacement of an unknown id
- should refuse a text whose code block runs on into the file
- should keep every byte outside the edited entries

## M11 previous null (coordinator-edit.ts)

```diff
-   const previous = textOf(lines, entry);
-
-   return {
-     source:
-       operation.op
+   const previous = null; void textOf;
+
+   return {
+     source:
+       operation.op
```

Caught, exit 1, by:

- should apply a batch in order to the main checkout's files, from a worktree, and print one line
- should return the text of an entry that was changed by hand

## M12 size refuses shrink (coordinator-edit.ts)

```diff
-   if (bytes > LIMIT && bytes >= old) {
+   if (bytes > LIMIT) {
```

Caught, exit 1, by:

- should let a batch make an oversized note smaller

## M13 no size check (coordinator-edit.ts)

```diff
-   if (bytes > LIMIT && bytes >= old) {
+   if (false && bytes > LIMIT && bytes >= old) {
```

Caught, exit 1, by:

- should refuse an addition to a full note, with the size and the longest entries

## M14 no role check (coordinator.ts)

```diff
-   if (agent && agent !== 'coordinator') {
+   if (false && agent && agent !== 'coordinator') {
```

Caught, exit 1, by:

- should let another role run status alone

## M15 role check on status (coordinator.ts)

```diff
-   if (command === 'status' && argument === undefined) {
-
+   if (command === 'status' && argument === undefined) {
+     requireCoordinator(command);
+
```

Caught, exit 1, by:

- should let another role run status alone

## M16 status UNKNOWN as false (coordinator-github.ts)

```diff
-       node.mergeable === 'UNKNOWN' ? null : node.mergeable === 'CONFLICTING',
+       node.mergeable === 'CONFLICTING',
```

Caught, exit 1, by:

- should report a conflict once when UNKNOWN comes between
- should read the pull requests with one call of gh

## M17 armed without queue (coordinator.ts)

```diff
- armed: autoMerge || queue !== null,
+ armed: autoMerge,
```

Caught, exit 1, by:

- should read the pull requests with one call of gh

## M18 mode null (coordinator-github.ts)

```diff
-       mode:
-         ran('records') === ran('static')
+       mode:
+         true || ran('records') === ran('static')
```

Caught, exit 1, by:

- should report every change of one reading in one report
- should report a second failure of verify on the same head
- should read the pull requests with one call of gh
- should read the newest run of verify, and no other workflow's jobs

## M19 wait UNKNOWN forgets (coordinator-wait.ts)

```diff
- conflict: conflict ?? before?.conflict ?? false,
+ conflict: conflict ?? false,
```

Caught, exit 1, by:

- should report a conflict once when UNKNOWN comes between

## M20 verify once per head (coordinator-wait.ts)

```diff
- ...(verify.check > known.check
+ ...(verify.check > known.check && known.check === 0
```

Caught, exit 1, by:

- should report a second failure of verify on the same head

## M21 report closed on print (coordinator-wait.ts)

```diff
- confirmed: report === null,
+ confirmed: true,
```

Caught, exit 1, by:

- should print a report again until its number confirms it
- should refuse a number that is no report's
- should end two waits at the same time with one report
- should drop an answer from before the state changed
- should name the report that no wait has confirmed

## M22 dequeued by presence (coordinator-wait.ts)

```diff
-       ({ id, reason }) => reason !== 'merged' && !known.removals.includes(id),
+       ({ id, reason }) => reason !== 'merged' && !known.removals.includes(id) && !queued,
```

Caught, exit 1, by:

- should report a removal from the queue when the pull request is in it again

## M23 merged as dequeued (coordinator-wait.ts)

```diff
- reason !== 'merged' && !known.removals.includes(id)
+ !known.removals.includes(id)
```

Caught, exit 1, by:

- should report a landing as merged alone

## M24 no revision check (coordinator-wait.ts)

```diff
- if (current?.revision !== state?.revision) {
+ if (false && current?.revision !== state?.revision) {
```

Caught, exit 1, by:

- should drop an answer from before the state changed

## M25 no pagination (coordinator-github.ts)

```diff
-   while (pageInfo.hasNextPage && Date.parse
+   while (false && pageInfo.hasNextPage && Date.parse
```

Caught, exit 1, by:

- should report one that opened and merged since the last answer, behind a page of closed ones

## M26 only known closed (coordinator-wait.ts)

```diff
- if (known || (state && time >= from && state.closed[number] !== closedAt)) {
+ if (known) {
```

Caught, exit 1, by:

- should report one that opened and merged since the last answer, behind a page of closed ones

## M27 first failure fatal (coordinator-wait.ts)

```diff
- if (failures === FAILURES) {
+ if (failures === 1) {
```

Caught, exit 1, by:

- should change nothing after a failed reading and an answer with errors
- should fail with gh's message after 10 failed readings in a row, and keep the state

## M28 missing taken as closed (coordinator-wait.ts)

```diff
- open: { ...open, ...Object.fromEntries(missing) },
+ open: { ...open },
```

Caught, exit 1, by:

- should change nothing after a failed reading and an answer with errors

## M29 no reprint (coordinator-wait.ts)

```diff
-     if (unread) {
-       return unread;
-     }
+     void unread;
```

Caught, exit 1, by:

- should print a report again until its number confirms it
- should refuse a number that is no report's
- should end two waits at the same time with one report
- should drop an answer from before the state changed

## M30 high number allowed (coordinator-wait.ts)

```diff
- if (number < 1 || number > last) {
+ if (number < 1) {
```

Caught, exit 1, by:

- should refuse a number that is no report's

## M31 first wait reports conflicts (coordinator-wait.ts)

```diff
- conflict: !state,
+ conflict: false,
```

Caught, exit 1, by:

- should report every open pull request once, first

## M32 new PR verify dropped (coordinator-wait.ts)

```diff
- check: state ? 0 : verify.check,
+ check: verify.check,
```

Caught, exit 1, by:

- should report what a new pull request already has

## M33 rerun not pending (coordinator-github.ts)

```diff
- gate.every(({ databaseId }) => databaseId <= verdict.databaseId);
+ true; void gate;
```

Caught, exit 1, by:

- should give pending while a failed run is run again

## M34 queue run verify dropped (coordinator-wait.ts)

```diff
- verify: commit === null ? null : (verifies.get(commit) ?? null),
+ verify: commit === null || true ? null : (verifies.get(commit) ?? null),
```

Caught, exit 1, by:

- should report every change of one reading in one report

## M35 no head event (coordinator-wait.ts)

```diff
-   return known.head === head ? [] : [{ event: 'head', before: known.head }];
+   void known; void head; return [];
```

Caught, exit 1, by:

- should report every change of one reading in one report
- should print a report again until its number confirms it
- should end two waits at the same time with one report
- should drop an answer from before the state changed
- should not report a closed pull request again after a comment on it
- should change nothing after a failed reading and an answer with errors
- should fail with gh's message after 10 failed readings in a row, and keep the state

## M36 closed comment repeats (coordinator-wait.ts)

```diff
- && state.closed[number] !== closedAt)
+ )
```

Caught, exit 1, by:

- should report one that opened and merged since the last answer, behind a page of closed ones

## M37 status shows missing slot (coordinator-checkout.ts)

```diff
- if (fields.has('bare') || !(await exists(path))) {
+ if (fields.has('bare')) {
```

Caught, exit 1, by:

- should read each slot's branch, changed files and unpushed commits

## M38 edit file-level open fence (coordinator-edit.ts)

```diff
-         if (outline(files[target]).open) {
+         if (false && outline(files[target]).open) {
```

**Survived**, exit 0.

## M39 new PR old removals reported (coordinator-wait.ts)

```diff
- .filter(({ at }) => !state || Date.parse(at) < from)
+ .filter(() => !state)
```

**Survived**, exit 0.

## M40 events errors ignored (coordinator-github.ts)

```diff
-   if (errors || !data) {
+   if (!data) {
```

Caught, exit 1, by:

- should change nothing after a failed reading and an answer with errors

## Recheck at 2f0eccdc7

The same method, on 2026-12-22. Unmutated: 2 files, 77 rows passed. M12, M13, M38 and M39 are the mutations above, on the changed code. M41 to M43 are new.

### M12 size refuses shrink, at 2f0eccdc7 (coordinator-edit.ts)

```diff
- if (bytes > LIMIT && bytes > old) {
+ if (bytes > LIMIT) {
```

Caught, exit 1, by:

- should let a batch make an oversized note smaller
- should let a batch that only adds an ask through while the note is oversized

### M13 no size check, at 2f0eccdc7 (coordinator-edit.ts)

```diff
- if (bytes > LIMIT && bytes > old) {
+ if (false && bytes > LIMIT && bytes > old) {
```

Caught, exit 1, by:

- should refuse an addition to a full note, with the size and the longest entries
- should refuse an addition to an oversized note

### M41 the check at a77e71eb3, at 2f0eccdc7 (coordinator-edit.ts)

```diff
- if (bytes > LIMIT && bytes > old) {
+ if (bytes > LIMIT && bytes >= old) {
```

Caught, exit 1, by:

- should let a batch that only adds an ask through while the note is oversized

### M42 an oversized note may grow, at 2f0eccdc7 (coordinator-edit.ts)

```diff
- if (bytes > LIMIT && bytes > old) {
+ if (bytes > LIMIT && old <= LIMIT) {
```

Caught, exit 1, by:

- should refuse an addition to an oversized note

### M38 edit file-level open fence, at 2f0eccdc7 (coordinator-edit.ts)

```diff
- if (outline(files[target]).open) {
+ if (false && outline(files[target]).open) {
```

Caught, exit 1, by:

- should refuse to edit a file whose code block isn't closed

### M39 new PR old removals reported, at 2f0eccdc7 (coordinator-wait.ts)

```diff
- .filter(({ at }) => !state || Date.parse(at) < from)
+ .filter(() => !state)
```

Caught, exit 1, by:

- should report only the later removal of a new pull request

### M43 new PR every removal known, at 2f0eccdc7 (coordinator-wait.ts)

```diff
- .filter(({ at }) => !state || Date.parse(at) < from)
+ .filter(() => true)
```

Caught, exit 1, by:

- should report only the later removal of a new pull request

# Mutations of `.scripts/coordinator*` at `d24fb8053`

Each one changed one place in a scratch copy of `.scripts/`. The rows of the command that it is about ran in Node.js, and not the whole of both files. The first letter is the plan's group of witnesses. 38 of 39 fail a row.

A first round failed as a whole, because the scratch copy had no `tsconfig.base.json` and no row ran. It isn't counted. The unmutated copy then passed the rows of `board` before the round below.

| Mutation                    | File                      | Rows that fail     |
| --------------------------- | ------------------------- | ------------------ |
| P tokens unknown passes     | `coordinator-sessions.ts` | 2                  |
| P tokens limit >=           | `coordinator-sessions.ts` | 1                  |
| P no idle wait after clear  | `coordinator-sessions.ts` | 1                  |
| P exit 2 as false           | `coordinator-sessions.ts` | 1                  |
| P exit 64/1 as null         | `coordinator-sessions.ts` | 1                  |
| P duplicate names           | `coordinator-sessions.ts` | 1                  |
| P context of other session  | `coordinator-sessions.ts` | 2                  |
| P parked ignored            | `coordinator-sessions.ts` | 1                  |
| S coordinator listed        | `coordinator-sessions.ts` | 1                  |
| T no fetch                  | `coordinator-start.ts`    | 2                  |
| T base fetch dropped        | `coordinator-start.ts`    | 1                  |
| T slot head unchecked       | `coordinator-start.ts`    | 1                  |
| T issue state unchecked     | `coordinator-start.ts`    | 1                  |
| T switch to ref (tracks)    | `coordinator-start.ts`    | 1                  |
| T branch below ref          | `coordinator-start.ts`    | 1                  |
| T exit despite null comment | `coordinator.ts`          | 2                  |
| B closed state              | `coordinator-board.ts`    | 1                  |
| B done                      | `coordinator-board.ts`    | 1                  |
| U pushes while pending      | `coordinator-push.ts`     | 3                  |
| U stale list                | `coordinator-push.ts`     | 1                  |
| U ancestor                  | `coordinator-push.ts`     | 1                  |
| U armed                     | `coordinator-push.ts`     | 1                  |
| U queued                    | `coordinator-push.ts`     | 1                  |
| U fork                      | `coordinator-push.ts`     | 1                  |
| U runless not reset         | `coordinator-push.ts`     | **none, survived** |
| U cancelled                 | `coordinator-push.ts`     | 1                  |
| L quiet ends                | `coordinator-wait.ts`     | 4                  |
| L proposal quiet            | `coordinator-wait.ts`     | 9                  |
| L fork quiet                | `coordinator-wait.ts`     | 2                  |
| L reported required         | `coordinator-wait.ts`     | 1                  |
| L not saved when quiet      | `coordinator-wait.ts`     | 1                  |
| L asReported dropped        | `coordinator-wait.ts`     | 22                 |
| L missing as reported       | `coordinator-wait.ts`     | 1                  |
| F log line dropped match    | `coordinator-failures.ts` | 1                  |
| F verdict kept              | `coordinator-failures.ts` | 1                  |
| F tail from last error      | `coordinator-failures.ts` | 1                  |
| E twice                     | `coordinator-edit.ts`     | 2                  |
| E reread                    | `coordinator-edit.ts`     | 4                  |
| R role check                | `coordinator.ts`          | 1                  |

## At 0cec5eefc

The same way, for what the repair changed. All eight fail a row, and the last `U` is the one that survived above.

| Mutation | File | Rows that fail |
| --- | --- | --- |
| U no hook | `coordinator-push.ts` | 1 |
| U hook lets every head through | `coordinator-hooks/pre-push` | 1 |
| U hook expects the commit and not the head that was read | `coordinator-push.ts` | 6 |
| U a moved head is a refusal and no new wait | `coordinator-push.ts` | 1 |
| U every failed push waits again | `coordinator-push.ts` | 1 |
| U runless counts pending | `coordinator-push.ts` | 1 |
| P first idle is enough | `coordinator-sessions.ts` | 1 |
| P busy does not start the time again | `coordinator-sessions.ts` | 1 |

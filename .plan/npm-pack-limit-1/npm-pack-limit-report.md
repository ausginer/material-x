# The pack row has a limit of 30 s (#1377 r1)

The row _"should pack every shape file"_ of `packages/material-x/tests/package-entries.node.test.ts` has a limit of its own, 30 s. Nothing else changes. Base: `6f0d77d17`.

## Witness 1: the row passes with a slow npm

A command `npm` first in `PATH` waits 15 s and then runs npm:

```sh
#!/bin/sh
echo "$(date +%T) called: npm $*" >> "$SLOW_NPM_LOG"
sleep 15
/usr/local/bin/npm "$@"
status=$?
echo "$(date +%T) npm exited with $status" >> "$SLOW_NPM_LOG"
exit $status
```

The run, from `packages/material-x`, with the command's directory first in `PATH`:

```sh
aube exec -- vitest run -c vitest.config.ts --project node \
  tests/package-entries.node.test.ts -t 'should pack every shape file'
```

| Row | Load at the start | Result | Time |
| --- | --- | --- | --- |
| Without the repair | 40 | `Test timed out in 5000ms` | 5013 ms |
| With the repair | 39 | passes | 26784 ms |

The command's log has one call of `npm pack --dry-run --json --ignore-scripts` in each run.

**In the passing run npm itself took about 12 s,** which is the row's time less the wait of 15 s. That is longer than the finding's longest reading, 9.9 s, so the run was 3 s below the limit. `npm pack` by hand, without the wait, took 8.3, 6.7 and 5.4 s at a load of 72.

## Witness 2: the limit is the row's own

The limit is the last argument of this one `it`. No configuration file changes, so material-x's Node tests keep Vitest's default of 5 s.

## Other checks

- The whole file with the usual npm, at a load of 69: 106 rows pass.
- `fmt`, `lint` and `typecheck` of material-x pass, and the scan for legacy patterns has no finding.

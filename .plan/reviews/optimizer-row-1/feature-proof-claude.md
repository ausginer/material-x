# Feature proof of #1120: the optimizer's rows that fail at random (#1023)

**Verdict at `038257e1a`: accepted, with `verify` pending. No findings.** Both faults of #1023 are gone, and the rows still fail when the trait's class exists twice.

**Read at** `038257e1a`, against `3b12349b3`. **Contract:** #1023 r4.

**Scope.** The one changed file, `packages/vite-traits-plugin/tests/optimizer.node.test.ts`, against the contract's four properties and Vite's source. I repeated each witness on the file of the head, and those of properties 1 and 3 on the file of the base too ([readings](checks/readings.txt)). The unit changes no source and no visual row, so there is no baselines proposal to inspect.

## The four properties

| Property | At the base | At `038257e1a` |
| --- | --- | --- |
| 1. The rows on one instance pass, with the trait's copy slowed to 300 ms | 20 of 40 runs fail | 0 of 40 fail |
| 2. Each of the two fails when the class exists twice, by `?second` | not read | the changed row alone fails, with both `cacheDir`s, at the comparison of the two classes |
| 3. No row fails over a taken port | 35 of 36 rows fail | 36 pass |
| 4. The rows start Vite's own HTTP server, not in `middlewareMode` | holds | holds: the rows of a refused module still read 500 |

Four readings go beyond the witnesses:

- **The class twice on disk.** `?second` makes Vitest evaluate one file twice. I also gave the package's copy its own file of the trait, which is the fault that the rows are for. Both rows fail, with both `cacheDir`s, at the same comparison.
- **Every copy slowed,** and not only the trait's: 0 of 12 runs fail.
- **The ports that a run binds.** The head binds port 0 in each of its 42 starts and never a port by its number, so nothing is left for another process to take.
- **The file under load:** 0 of 60 runs fail, with six at once.

**The new start skips nothing that a row reads.** `server.listen()` also sets `resolvedUrls` and can open a browser, and no row uses either. Vite wraps `httpServer.listen`, so its environments still start before the port is bound. An error there reaches the row through the server's `error` event.

**The rows catch the same faults of the plugin as before.** With each of three mutations of `bundledSpecifier`, the same rows fail in both files: 9, 3 and 11.

## Mutations and engines

- **Repeated, in Node:** `?second` in each of the two rows, and the three mutations of the plugin. The rows launch no browser, so no mutation was run in the three engines. None is read from the implementer's record.
- **Local checks:** the plugin's 926 tests pass, and the changed file passes the format and lint checks. The package's typecheck passes.
- **`verify`:** run 51825845946 on this head is in progress. Its `windows` job passes, with the 36 rows of this file. That is one run on Windows, and the witnesses weren't run there. `chromium`, `firefox`, `webkit`, `docs` and `measurements` are pending.

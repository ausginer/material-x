# Sources: `DisposableStack` in Safari 27.3

Read by the architect on 2026-12-19 for `drag:DRD-82`, from slot b at `origin/main` `5c8e2e5b8`. Each source is quoted as it was read. The scratch copies were not kept.

## The input

`.coordinator/drag-polyfill-proposal.md` in the main checkout, which git doesn't track. From Mx Architect Explainer, approved by the owner on 2026-12-16, and sent with #803 by the coordinator on 2026-12-19. Copied here whole, because the record keeps no other copy:

> # Input for the issue on drag's DisposableStack polyfill
>
> From Mx Architect Explainer, approved by the owner 2026-12-16.
>
> packages/drag/src/kernel/disposable-stack-polyfill.ts has a TODO to delete it once every supported engine ships DisposableStack, and says that Safari didn't on 2026-12-09. MDN's browser-compat-data now lists it in Safari 27.3 on macOS and iOS, and gives 27.3 as the current release since 2026-12-14. Chrome has it since 134 and Firefox since 141.
>
> Check first: this is one source. The web-features data that Explainer read still lists the feature as not Baseline and has no Safari entry. Nothing was run in Safari. A second source, such as WebKit's release notes for 27.3, or the Safari 27.3 runner, would settle it.
>
> When it holds: delete the polyfill module, the test for DisposableStack in Stack's definition in disposable-drag-stack.ts, and the rows that test the polyfill, as drag:DRD-80 property 3 says. The architect of that unit decides whether the DisposableDragStack interface still earns its place. Small, not urgent.

## Apple: Safari 27.3 Release Notes

Read with `curl` from `https://developer.apple.com/tutorials/data/documentation/safari-release-notes/safari-27_3-release-notes.md` (65 428 bytes).

> Released December 14, 2026 — 27.3 (20626.1.17)
>
> Safari 27.3 is available for iOS 27.3, iPadOS 27.3, visionOS 27.3, macOS 27.3, macOS 26, and macOS Sequoia.

Under **JavaScript**, **New Features**:

> - Added support for Explicit Resource Management, including `Symbol.dispose`. (180966970)

The entry doesn't name `DisposableStack`. The next source does.

## WebKit: Release Notes for Safari Technology Preview 250

Read with `curl` from `https://webkit.org/blog/18191/release-notes-for-safari-technology-preview-250/`. Under **JavaScript**, **New Features**:

> Added support for the Explicit Resource Management proposal, including `using` and `await using` declarations, `Symbol.dispose`, `DisposableStack`, and `AsyncDisposableStack`. (317894@main) (103209363)

So WebKit's "Explicit Resource Management" includes `DisposableStack`, and Safari 27.3 ships it on macOS and iOS.

## MDN browser-compat-data 8.1.14

`https://unpkg.com/@mdn/browser-compat-data/data.json`, which resolved to 8.1.14, built 2026-12-17T13:17:50Z. This is the source that the input names.

| Key | Chrome | Edge | Firefox | Safari | Safari on iOS |
| --- | --- | --- | --- | --- | --- |
| `javascript.builtins.DisposableStack` | 134 | 134 | 141 | 27.3 | 27.3 |
| `….DisposableStack.DisposableStack` (constructor) | 134 | 134 | 141 | 27.3 | 27.3 |
| `….DisposableStack.defer` | 134 | 134 | 141 | 27.3 | 27.3 |
| `….DisposableStack.dispose` | 134 | 134 | 141 | 27.3 | 27.3 |

Chrome and Firefox on Android read the same as on desktop. `browsers.safari` and `browsers.safari_ios` give 27.3 as `current`, released 2026-12-14, and 27.4 as `beta`.

## web-features 3.51.0

`https://unpkg.com/web-features/data.json`, the `latest` release on npm on 2026-12-19. The feature `explicit-resource-management`, and each of its `javascript.builtins.DisposableStack` keys, is `baseline: "low"` (newly available) since 2026-12-14, with Safari and Safari on iOS at 27.3. The input read an older release, which had no Safari entry. web-features derives its status from browser-compat-data, so it doesn't count as a source of its own.

## The repository's real Safari

`safari.yml`'s job prints the runner's Safari in its step "macOS and Safari versions":

| Run                     | Event             | Safari   |
| ----------------------- | ----------------- | -------- |
| 49402212210, 2026-12-14 | schedule          | not read |
| 49605566105, 2026-12-15 | workflow_dispatch | 27.2     |
| 49820021429, 2026-12-16 | workflow_dispatch | 27.2     |

In the scheduled run 49402212210, `shipped/drag/safari`, `browser/drag/safari` and `consumer/drag/safari` each exited with 0, on the polyfill. No run has read Safari 27.3 yet.

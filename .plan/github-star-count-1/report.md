# #652 r1: the builds of one test run draw the GitHub button from one star count

The implementer's record for #652 r1, decisions at `b37b76aa1` (`repo:RD-139` property 8; PL-7 of [`repo:RD-143`'s plan](../prerender-links-1/prerender-links-plan.md)). Branch `site/github-star-count-1`, from `origin/main` at `b37b76aa1`.

## The change

- **`packages/site/src/github.ts`.** When the environment has `MX_STAR_COUNT`, the module takes the star count from it, and an empty value gives no count. Without the variable, it reads the network once, as before. `just build` sets no variable, so `RD-139` property 8 holds for the site's own build.
- **`packages/site/tests/support/build-site.node.ts`.** `build()` runs once per Vitest run. Before its first Astro build, it imports `github.ts`, which reads the count once, and sets `MX_STAR_COUNT` on its own process unless the variable is already set. Each build it spawns inherits the variable: the site's, `site-astro`, and the fixture's four. The import is in `build()`, not at the module's top, because each engine's project evaluates the setup module, and only the first one builds.

## Witness

[`witnesses.sh`](witnesses.sh) runs `tests/snapshot.node.test.ts`, whose global setup builds the site and the fixture. Its `varying` mutation makes `readStarCount` give a random count at each evaluation of `github.ts`. Its `base` mode is `github.ts` and `build-site.node.ts` as at `b37b76aa1`. One run each, transcripts in [`checks/witnesses.txt`](checks/witnesses.txt).

| Tree | Snapshot rows |
| --- | --- |
| `b37b76aa1`, `varying` | 3 failed, 27 passed: the three PL-7 rows that compare `dist` with `site-astro` |
| `8399b87a5` | 30 passed |
| `8399b87a5`, `varying` | 30 passed |
| `8399b87a5`, `base varying` | 3 failed, 27 passed: the same three rows |

## Verification

- **The site's suite:** `aube exec just test` in `packages/site`, 230 passed in 8 files. After that run, `dist/404.html` and `site-astro/404.html` both draw _GitHub 5_.
- **`RD-139` property 8:** with no `MX_STAR_COUNT`, `aube exec just build` exits 0 and draws _GitHub 5_, the count that GitHub's API gave then. An Astro build with an empty `MX_STAR_COUNT` draws _GitHub_, and one with `1234` draws _GitHub 1,234_.
- fmt, lint-fix, fmt and lint are clean on the two changed files, and `just typecheck` in `packages/site` (tsrs and `astro check`) reports 0 errors.

## Not read

- A run in which GitHub's API fails. The empty value stands in for it, and the mutation stands in for two reads that differ.

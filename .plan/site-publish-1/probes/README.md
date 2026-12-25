# Probes of the publishing plan

Run by hand in slot `r` at `9f9e94be3` on 2026-12-23, in Chromium alone. Each holds that slot's paths, and reads a build that is already there. The outputs are in [`readings.txt`](../checks/readings.txt).

- **`walk.ts.txt`** opens every page of `packages/site/dist` at 1280px, and reads its errors, its links and its head.
- **`crop.ts.txt`** measures the size chart's label and the roadmap's issue links at seven widths.
- **`smoke.ts.txt`** is `.scripts/docs-smoke.ts` at `9f9e94be3`, changed to read the site at the root, Storybook at `storybook/` and the API reference at `api/`. It takes the site's pages from `walk.ts`'s output.
- **`links.ts.txt`** opens each of Storybook's docs pages in the same composition, reads its links under the server's origin, and tries the redirect.

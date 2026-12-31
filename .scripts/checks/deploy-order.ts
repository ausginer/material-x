/**
 * Whether `verify`'s `deploy` job publishes its commit _H_ (#1060). It holds
 * _H_ back only if GitHub Pages has served a commit that `main` has after _H_.
 * A newer commit that Pages hasn't served holds nothing back, and neither does
 * _H_ itself.
 *
 * `node .scripts/checks/deploy-order.ts`, with `GITHUB_SHA` (_H_),
 * `GITHUB_REPOSITORY` and a token that `gh` reads. It uses Node's built-in
 * modules and `gh`, and installs nothing. It reads `main` from GitHub and not
 * from the checkout, because `actions/checkout` sets `origin/main` to _H_ when
 * `main` has moved on. It writes `publish` to `GITHUB_OUTPUT` and a line to
 * `GITHUB_STEP_SUMMARY` when those are set. It exits non-zero, and writes no
 * `publish`, when it can't read `main` or the deployments.
 */
import { appendFile } from 'node:fs/promises';
import { type Api, ghApi } from './ci-scope.ts';

export type DeployOrderOptions = Readonly<{
  head: string;
  repository: string;
  api: Api;
}>;

type Commit = Readonly<{ sha: string }>;

type Comparison = Readonly<{ commits: readonly Commit[] }>;

type Deployment = Readonly<{ id: number; sha: string }>;

type DeploymentStatus = Readonly<{ state: string }>;

const PAGE_SIZE = 100;

/** Every item of a list that the API gives in pages, in the API's order. */
async function readPages<T>(
  readPage: (query: string) => Promise<readonly T[]>,
): Promise<readonly T[]> {
  const items: T[] = [];
  let page: readonly T[];
  let number = 1;

  do {
    // Each page's length says whether there is a next one.
    // oxlint-disable-next-line no-await-in-loop
    page = await readPage(`per_page=${PAGE_SIZE}&page=${number}`);
    items.push(...page);
    number += 1;
  } while (page.length === PAGE_SIZE);

  return items;
}

/**
 * The newest commit of `main` after _H_ that Pages has served, or `null` when
 * there is none.
 *
 * A deployment was served if any of its statuses is `success`: GitHub adds
 * `inactive` after it once a later deployment succeeds. A job that held its
 * commit back can have a successful deployment too. The commits are therefore
 * read from the newest, and every one of them is a candidate, so that such a
 * deployment neither hides the served commit nor is named in its place.
 */
export async function findNewerServed({
  head,
  repository,
  api,
}: DeployOrderOptions): Promise<string | null> {
  const [newer, deployments] = await Promise.all([
    readPages(
      async (query) =>
        (
          (await api(
            `repos/${repository}/compare/${head}...main?${query}`,
          )) as Comparison
        ).commits,
    ),
    readPages(
      async (query) =>
        (await api(
          `repos/${repository}/deployments?environment=github-pages&${query}`,
        )) as readonly Deployment[],
    ),
  ]);
  const deploymentsByCommit = Map.groupBy(deployments, ({ sha }) => sha);

  // The comparison lists the oldest commit first.
  for (const { sha } of newer.toReversed()) {
    for (const { id } of deploymentsByCommit.get(sha) ?? []) {
      // The first served commit ends the search.
      // oxlint-disable-next-line no-await-in-loop
      const statuses = (await api(
        `repos/${repository}/deployments/${id}/statuses?per_page=100`,
      )) as readonly DeploymentStatus[];

      if (statuses.some(({ state }) => state === 'success')) {
        return sha;
      }
    }
  }

  return null;
}

if (import.meta.main) {
  const { GITHUB_SHA, GITHUB_REPOSITORY, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } =
    process.env;

  if (!GITHUB_SHA || !GITHUB_REPOSITORY) {
    throw new Error('GITHUB_SHA and GITHUB_REPOSITORY must be set');
  }

  const newer = await findNewerServed({
    head: GITHUB_SHA,
    repository: GITHUB_REPOSITORY,
    api: ghApi,
  });
  const line = newer
    ? `${GITHUB_SHA} isn't published, because Pages has already served the newer commit ${newer}.`
    : `${GITHUB_SHA} is published, because Pages has served no newer commit.`;
  process.stdout.write(newer ? `::notice title=Pages::${line}\n` : `${line}\n`);

  if (GITHUB_OUTPUT) {
    await appendFile(GITHUB_OUTPUT, `publish=${!newer}\n`);
  }

  if (GITHUB_STEP_SUMMARY) {
    await appendFile(GITHUB_STEP_SUMMARY, `${line}\n`);
  }
}

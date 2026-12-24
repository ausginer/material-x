/**
 * Whether `verify`'s `deploy` job publishes its commit _H_ (#1060). It holds
 * _H_ back only if GitHub Pages has served a commit of `main` that descends
 * from _H_. A newer commit that Pages hasn't served holds nothing back, and
 * neither does _H_ itself.
 *
 * `node .scripts/checks/deploy-order.ts`, in a full-history checkout, with
 * `GITHUB_SHA` (_H_), `GITHUB_REPOSITORY` and a token that `gh` reads. It uses
 * Node's built-in modules, `git` and `gh`, and installs nothing. It writes
 * `publish` to `GITHUB_OUTPUT` and a line to `GITHUB_STEP_SUMMARY` when those
 * are set. It exits non-zero, and writes no `publish`, when it can't read the
 * history or the deployments.
 */
import { appendFile } from 'node:fs/promises';
import { type Api, ghApi, gitOutput } from './ci-scope.ts';

export type DeployOrderOptions = Readonly<{
  head: string;
  repository: string;
  /** The full-history checkout that `git` reads, with `origin/main`. */
  cwd: string;
  api: Api;
}>;

type Deployment = Readonly<{ id: number; sha: string }>;

type DeploymentStatus = Readonly<{ state: string }>;

const PAGE_SIZE = 100;

/** Every `github-pages` deployment of the repository. */
async function readDeployments({
  repository,
  api,
}: DeployOrderOptions): Promise<readonly Deployment[]> {
  const deployments: Deployment[] = [];
  let page: readonly Deployment[];
  let number = 1;

  do {
    // Each page's length says whether there is a next one.
    // oxlint-disable-next-line no-await-in-loop
    page = (await api(
      `repos/${repository}/deployments?environment=github-pages&per_page=${PAGE_SIZE}&page=${number}`,
    )) as readonly Deployment[];
    deployments.push(...page);
    number += 1;
  } while (page.length === PAGE_SIZE);

  return deployments;
}

/**
 * The newest commit of `main` that descends from _H_ and that Pages has served,
 * or `null` when there is none.
 *
 * A deployment was served if any of its statuses is `success`: GitHub adds
 * `inactive` after it once a later deployment succeeds. A job that held its
 * commit back can have a successful deployment too. The commits are therefore
 * read from the newest, and every one of them is a candidate, so that such a
 * deployment neither hides the served commit nor is named in its place.
 */
export async function findNewerServed(
  options: DeployOrderOptions,
): Promise<string | null> {
  const { head, repository, cwd, api } = options;
  const [history, deployments] = await Promise.all([
    gitOutput(cwd, [
      'rev-list',
      '--topo-order',
      '--ancestry-path',
      `${head}..origin/main`,
    ]),
    readDeployments(options),
  ]);
  const deploymentsByCommit = Map.groupBy(deployments, ({ sha }) => sha);

  for (const commit of history.split('\n')) {
    for (const { id } of deploymentsByCommit.get(commit) ?? []) {
      // The first served commit ends the search.
      // oxlint-disable-next-line no-await-in-loop
      const statuses = (await api(
        `repos/${repository}/deployments/${id}/statuses?per_page=100`,
      )) as readonly DeploymentStatus[];

      if (statuses.some(({ state }) => state === 'success')) {
        return commit;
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
    cwd: process.cwd(),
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

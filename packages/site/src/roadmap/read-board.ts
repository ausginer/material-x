/**
 * The `roadmap` recipe: reads the `Work queue` board through GitHub's REST
 * API, with no credential, and writes `roadmap-reading.json` for the issues
 * that `roadmap.json` names and no other (`repo:RD-169` property 3). It is
 * the reading's only writer. No build and no row runs it, because what it
 * writes changes with the queue.
 *
 * It stops, naming each issue, when an entry's issue isn't on the board or
 * has a `Status` that the roadmap doesn't place, and then writes nothing.
 *
 * Run as `node src/roadmap/read-board.ts [<dir>]` from the site's root, where
 * `<dir>` holds the two files and is the site's root by default. The
 * unauthenticated limit is 60 requests an hour for an address, and the board
 * takes one request for its fields and one for each 100 items.
 */
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  type BoardStatus,
  type IssueReading,
  placeOf,
  READING_FILE,
  type Reading,
  readEntries,
} from './roadmap.ts';

const PROJECT = 'https://api.github.com/orgs/ausginer/projectsV2/1';
const REPOSITORY = 'https://api.github.com/repos/ausginer/material-x';

type Field = Readonly<{ id: number; name: string }>;

type Item = Readonly<{
  content_type: string;
  content: Readonly<{
    repository_url?: string;
    number: number;
    state: 'open' | 'closed';
    state_reason: string | null;
    closed_at: string | null;
  }>;
  fields: ReadonlyArray<
    Readonly<{
      name: string;
      value: Readonly<{ name: Readonly<{ raw: string }> }> | null;
    }>
  >;
}>;

async function get(url: string): Promise<Response> {
  const response = await fetch(url, {
    headers: {
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
    },
  });

  if (!response.ok) {
    throw new Error(`GET ${url}: ${response.status} ${await response.text()}`);
  }

  return response;
}

/** The address of the next page, from the `link` header. */
function nextPage(response: Response): string | undefined {
  return /<(?<url>[^>]+)>;\s*rel="next"/u.exec(
    response.headers.get('link') ?? '',
  )?.groups?.['url'];
}

/** Each issue of the repository on the board, by its number. */
async function readBoard(): Promise<Map<number, IssueReading>> {
  const fields = (await (await get(`${PROJECT}/fields`)).json()) as Field[];
  const status = fields.find(({ name }) => name === 'Status')!;
  const issues = new Map<number, IssueReading>();
  let url: string | undefined =
    `${PROJECT}/items?per_page=100&fields=${status.id}`;

  while (url) {
    // oxlint-disable-next-line no-await-in-loop -- each page names the next
    const response = await get(url);
    // oxlint-disable-next-line no-await-in-loop -- the page's body
    const items = (await response.json()) as Item[];

    for (const { content_type: type, content, fields: values } of items) {
      if (type === 'Issue' && content.repository_url === REPOSITORY) {
        const value = values.find(({ name }) => name === 'Status')?.value;
        issues.set(content.number, {
          issue: content.number,
          status: (value?.name.raw ?? null) as BoardStatus | null,
          state: content.state,
          stateReason: content.state_reason,
          closedAt: content.closed_at,
        });
      }
    }

    url = nextPage(response);
  }

  return issues;
}

const dir = process.argv[2] ?? '.';
const [entries, board] = await Promise.all([readEntries(dir), readBoard()]);
const failures: string[] = [];
const issues = entries.flatMap(({ issue }) => {
  const reading = board.get(issue);

  if (!reading) {
    failures.push(`#${issue} isn't on the board`);
    return [];
  }

  if (!placeOf(reading)) {
    failures.push(
      `#${issue} is ${reading.state} with the Status ${reading.status ?? 'none'} and the state reason ${reading.stateReason ?? 'none'}, which the roadmap doesn't place`,
    );
    return [];
  }

  return [reading];
});

if (failures.length > 0) {
  process.stderr.write(`roadmap: wrote nothing\n${failures.join('\n')}\n`);
  process.exitCode = 1;
} else {
  const reading: Reading = {
    date: new Date().toISOString().slice(0, 10),
    issues,
  };
  const path = resolve(process.cwd(), dir, READING_FILE);

  await writeFile(path, `${JSON.stringify(reading, null, 2)}\n`);
  process.stdout.write(`roadmap: ${issues.length} issues read into ${path}\n`);
}

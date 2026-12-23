/**
 * `failures`: reads why the jobs of a run failed. GitHub's annotations have each
 * failed test and lint error without the output of the others. A test that
 * failed with an error without a stack has none, and only the log names it.
 */
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';
import { Refusal } from './coordinator-checkout.ts';
import { messageOf } from './coordinator-entries.ts';
import { gh, REPOSITORY, VERDICT } from './coordinator-github.ts';

type Failure = Readonly<{
  title: string | null;
  path: string | null;
  line: number | null;
  message: string;
}>;

type FailedJob = Readonly<{
  job: string;
  conclusion: string;
  step: string | null;
  failures: readonly Failure[];
  /** The end of the failed step's log, when nothing names a failure. */
  tail: string | null;
  /** The path of the cleaned log, or `null` when GitHub has none. */
  log: string | null;
}>;

export type Failures = Readonly<{
  runs: ReadonlyArray<
    Readonly<{
      /** The run's URL. */
      run: string;
      finished: boolean;
      jobs: readonly FailedJob[];
    }>
  >;
}>;

/* GitHub's own names for the fields. */
type Run = Readonly<{ html_url: string; status: string }>;

type Job = Readonly<{
  id: number;
  name: string;
  /** `null` while the job runs. */
  conclusion: string | null;
  steps: ReadonlyArray<Readonly<{ name: string; conclusion: string | null }>>;
}>;

type Annotation = Readonly<{
  path: string;
  start_line: number;
  annotation_level: string;
  title: string | null;
  message: string;
}>;

const ACTIONS = `repos/${REPOSITORY}/actions`;
const RUN = new RegExp(
  `^(?:https://github\\.com/${REPOSITORY}/actions/runs/)?(\\d+)$`,
  'u',
);
const HARMLESS: ReadonlySet<string | null> = new Set([
  null,
  'success',
  'skipped',
  'neutral',
]);
/** The path of an annotation that is about the job and not about a file. */
const NOWHERE = '.github';
const EXIT = /^Process completed with exit code \d+\.?$/u;
const BYTE_ORDER_MARK = /^\u{FEFF}/u;
const STAMP = /^\d{4}-\d\d-\d\dT[\d:.]+Z ?/gmu;
const FAIL = /^\s*FAIL\s+/u;
/** How GitHub marks an error in a log. */
const ERROR = '##[error]';
/** How many lines the text of a failure or the end of a step can have. */
const LINES = 40;

/** Every page of the list at `path`, which ends with `?` or `&`. */
async function readPages<T>(path: string): Promise<readonly T[]> {
  return JSON.parse(
    await gh(['api', '--paginate', '--slurp', `${path}per_page=100`]),
  ) as readonly T[];
}

/** The job's log without time stamps and color codes, or `null`. */
async function readLog(id: number): Promise<string | null> {
  try {
    // Without the flag, `gh` fails for a log that has color codes.
    const log = await gh([
      'api',
      '--allow-escape-sequences',
      `${ACTIONS}/jobs/${id}/logs`,
    ]);

    return stripVTControlCharacters(log.replace(BYTE_ORDER_MARK, '')).replace(
      STAMP,
      '',
    );
  } catch (error) {
    // A job that never started has no log, and GitHub deletes an old one.
    if (/\(HTTP (?:404|410)\)/u.test(messageOf(error))) {
      return null;
    }

    throw error;
  }
}

async function readAnnotated(id: number): Promise<readonly Failure[]> {
  const annotations = (
    await readPages<readonly Annotation[]>(
      `repos/${REPOSITORY}/check-runs/${id}/annotations?`,
    )
  ).flat();

  return annotations
    .filter(
      ({ annotation_level: level, message }) =>
        level === 'failure' && !EXIT.test(message.trim()),
    )
    .map(({ title, path, start_line: line, message }) => ({
      title: title === '' ? null : title,
      ...(path === NOWHERE ? { path: null, line: null } : { path, line }),
      message: message.trimEnd(),
    }));
}

/** A test's name in the form that an annotation and a `FAIL` line share. */
function nameOf(title: string): string {
  return title.replaceAll(/[[\]]/gu, ' ').replaceAll(/\s+/gu, ' ').trim();
}

/** The failures of the `FAIL` lines that `annotated` doesn't name. */
function readUnannotated(
  lines: readonly string[],
  annotated: readonly Failure[],
): readonly Failure[] {
  const named = new Set(annotated.map(({ title }) => nameOf(title ?? '')));
  const failures: Failure[] = [];

  for (const [index, line] of lines.entries()) {
    const name = nameOf(line.replace(FAIL, ''));

    if (!FAIL.test(line) || named.has(name)) {
      continue;
    }

    const text = lines.slice(index + 1, index + 1 + LINES);
    const end = text.findIndex(
      (next) => FAIL.test(next) || next.startsWith(ERROR),
    );
    named.add(name);
    failures.push({
      title: line.trim(),
      path: null,
      line: null,
      message: text
        .slice(0, end === -1 ? LINES : end)
        .join('\n')
        .trim(),
    });
  }

  return failures;
}

/** The last lines before the failed step's end. Later steps log after it. */
function readTail(lines: readonly string[]): string {
  const exit = lines.findIndex(
    (line) =>
      line.startsWith(ERROR) && EXIT.test(line.slice(ERROR.length).trim()),
  );
  const end =
    exit === -1 ? lines.findLastIndex((line) => line.startsWith(ERROR)) : exit;

  return lines
    .slice(0, end === -1 ? lines.length : end)
    .slice(-LINES)
    .join('\n')
    .trimEnd();
}

async function readJob(
  { id, name, conclusion, steps }: Job,
  directory: string,
): Promise<FailedJob> {
  const [annotated, log] = await Promise.all([readAnnotated(id), readLog(id)]);
  const lines = log?.split('\n') ?? [];
  const failures = [...annotated, ...readUnannotated(lines, annotated)];
  const path = join(directory, `${id}.log`);

  if (log !== null) {
    await writeFile(path, log);
  }

  return {
    job: name,
    conclusion: conclusion!,
    step: steps.find((step) => !HARMLESS.has(step.conclusion))?.name ?? null,
    failures,
    tail: failures.length === 0 && log !== null ? readTail(lines) : null,
    log: log === null ? null : path,
  };
}

async function readRun(
  id: string,
  directory: string,
): Promise<Failures['runs'][number]> {
  const [run, pages] = await Promise.all([
    gh(['api', `${ACTIONS}/runs/${id}`]),
    readPages<Readonly<{ jobs: readonly Job[] }>>(
      `${ACTIONS}/runs/${id}/jobs?filter=latest&`,
    ),
  ]);
  const { html_url: url, status } = JSON.parse(run) as Run;
  const failed = pages
    .flatMap(({ jobs }) => jobs)
    .filter(({ conclusion }) => !HARMLESS.has(conclusion));
  const causes = failed.filter(({ name }) => name !== VERDICT);

  return {
    run: url,
    finished: status === 'completed',
    jobs: await Promise.all(
      // The verdict only repeats the other jobs' results.
      (causes.length > 0 ? causes : failed).map(
        async (job) => await readJob(job, directory),
      ),
    ),
  };
}

/** Reads each run, which its number or its URL names. */
export async function failures(runs: readonly string[]): Promise<Failures> {
  const ids = runs.map((run) => {
    const id = RUN.exec(run)?.[1];

    if (id === undefined) {
      throw new Refusal(`"${run}" is neither a run's number nor its URL`);
    }

    return id;
  });
  const directory = await mkdtemp(join(tmpdir(), 'coordinator-failures-'));

  return {
    runs: await Promise.all(
      ids.map(async (id) => await readRun(id, directory)),
    ),
  };
}

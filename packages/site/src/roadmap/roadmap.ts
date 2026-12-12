/**
 * The roadmap's entries and the reading of the work queue that places them
 * (`repo:RD-169` properties 2 to 4). The build reads both files as
 * committed, and nothing from the network (`repo:RD-139` property 8).
 *
 * `SITE_ROADMAP` names the directory of the two files, relative to the
 * site's root, and is the site's root by default. The site's rows build
 * fixture entries and a fixture reading through it.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readSpecCopy } from '../spec/copy.ts';

/** The directory of the two files, relative to the site's root. */
export const ROADMAP_DIR: string = process.env['SITE_ROADMAP'] ?? '.';

export const ENTRIES_FILE = 'roadmap.json';
export const READING_FILE = 'roadmap-reading.json';

/** An entry of `roadmap.json`, written for a visitor. */
export type Entry = Readonly<{
  /** The issue of the repository that the entry names. */
  issue: number;
  title: string;
  /** One sentence. */
  summary: string;
  /** A page of the spec copy, by its address, such as `components/tabs`. */
  page?: string;
  /** A Material Symbols icon, by its name. */
  icon?: string;
}>;

/** A `Status` of the `Work queue` board. */
export type BoardStatus =
  | 'In progress'
  | 'Next'
  | 'Queued'
  | 'Not urgent'
  | 'Waiting on owner'
  | 'Done';

/** An issue's reading, as the `roadmap` recipe writes it. */
export type IssueReading = Readonly<{
  issue: number;
  /** The issue's `Status` on the board, or `null` when it has none. */
  status: BoardStatus | null;
  state: 'open' | 'closed';
  /** GitHub's `state_reason`, such as `completed` or `not_planned`. */
  stateReason: string | null;
  /** An ISO 8601 timestamp, or `null` for an open issue. */
  closedAt: string | null;
}>;

/** `roadmap-reading.json`. */
export type Reading = Readonly<{
  /** The day of the reading, as `YYYY-MM-DD`. */
  date: string;
  issues: readonly IssueReading[];
}>;

export type Column = 'now' | 'next' | 'later';

/**
 * Where an entry stands: a column, `shipped`, or `hidden` for an issue
 * closed as not planned.
 */
export type Place = Column | 'shipped' | 'hidden';

const COLUMNS: Readonly<Partial<Record<BoardStatus, Column>>> = {
  'In progress': 'now',
  Next: 'next',
  Queued: 'next',
  'Not urgent': 'later',
  'Waiting on owner': 'later',
};

/**
 * The place that `repo:RD-169` property 4 gives a reading, or `undefined`
 * for a reading that the property doesn't place, such as an open issue whose
 * `Status` is `Done`.
 */
export function placeOf({
  status,
  state,
  stateReason,
}: IssueReading): Place | undefined {
  if (state === 'closed') {
    return stateReason === 'completed'
      ? 'shipped'
      : stateReason === 'not_planned'
        ? 'hidden'
        : undefined;
  }

  return status === null ? undefined : COLUMNS[status];
}

/** The count of shipped entries that the page shows. */
export const SHIPPED_COUNT = 6;

export type PlacedEntry = Entry &
  Readonly<{ reading: IssueReading; place: Place | undefined }>;

export type Roadmap = Readonly<{
  /** The day of the reading, as `YYYY-MM-DD`. */
  date: string;
  /** Each column's entries, in the order of `roadmap.json`. */
  columns: Readonly<Record<Column, readonly PlacedEntry[]>>;
  /** The entries closed most recently, newest first. */
  shipped: readonly PlacedEntry[];
}>;

/**
 * Joins the entries with the reading. It throws, naming the cause, when two
 * entries name one issue, when an entry has no reading, when the reading has
 * an issue that no entry names, or when an entry names an address that isn't
 * one of `addresses`, the spec copy's (`repo:RD-169` property 3).
 */
export function joinRoadmap(
  entries: readonly Entry[],
  { date, issues }: Reading,
  addresses: ReadonlySet<string>,
): Roadmap {
  const readings = new Map(issues.map((reading) => [reading.issue, reading]));
  const named = new Set<number>();
  const placed = entries.map((entry) => {
    const reading = readings.get(entry.issue);

    if (named.has(entry.issue)) {
      throw new Error(`Two roadmap entries name #${entry.issue}`);
    }

    if (!reading) {
      throw new Error(`The roadmap entry for #${entry.issue} has no reading`);
    }

    if (entry.page !== undefined && !addresses.has(entry.page)) {
      throw new Error(
        `The roadmap entry for #${entry.issue} names ${entry.page}, which the spec copy doesn't hold`,
      );
    }

    named.add(entry.issue);

    return { ...entry, reading, place: placeOf(reading) };
  });

  for (const { issue } of issues) {
    if (!named.has(issue)) {
      throw new Error(
        `The roadmap reading has #${issue}, which no entry names`,
      );
    }
  }

  const column = (place: Column) =>
    placed.filter((entry) => entry.place === place);

  return {
    date,
    columns: {
      now: column('now'),
      next: column('next'),
      later: column('later'),
    },
    shipped: placed
      .filter((entry) => entry.place === 'shipped')
      // An ISO 8601 timestamp in UTC sorts as text.
      .sort((a, b) => b.reading.closedAt!.localeCompare(a.reading.closedAt!))
      .slice(0, SHIPPED_COUNT),
  };
}

async function readJson<T>(dir: string, name: string): Promise<T> {
  return JSON.parse(
    await readFile(resolve(process.cwd(), dir, name), 'utf8'),
  ) as T;
}

/** Reads `roadmap.json` from `dir`. */
export function readEntries(dir: string): Promise<readonly Entry[]> {
  return readJson(dir, ENTRIES_FILE);
}

/** Reads `roadmap-reading.json` from `dir`. */
export function readReading(dir: string): Promise<Reading> {
  return readJson(dir, READING_FILE);
}

let roadmap: Promise<Roadmap> | undefined;

/** The site's roadmap, read once per build. */
export function readRoadmap(): Promise<Roadmap> {
  roadmap ??= Promise.all([
    readEntries(ROADMAP_DIR),
    readReading(ROADMAP_DIR),
    readSpecCopy(),
  ]).then(([entries, reading, { pages }]) =>
    joinRoadmap(entries, reading, new Set(pages.map(({ address }) => address))),
  );

  return roadmap;
}

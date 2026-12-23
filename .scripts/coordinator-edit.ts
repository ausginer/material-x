/**
 * `edit`: adds, replaces, amends and removes entries of `owner-stack.md` and of
 * the coordinator's note by id.
 *
 * Both files stay Markdown that a person edits. The edits work on the file's
 * lines and never print the file from a parsed form, so all text outside the
 * edited entries keeps its bytes.
 */
import { setTimeout as delay } from 'node:timers/promises';
import {
  type Checkout,
  locked,
  readText,
  Refusal,
  replaceFiles,
} from './coordinator-checkout.ts';

type Add =
  | Readonly<{ op: 'add'; ask: string; title: string; text: string }>
  | Readonly<{ op: 'add'; task: string; section: string; text: string }>;
type Replace =
  | Readonly<{ op: 'replace'; ask: string; title?: string; text: string }>
  | Readonly<{ op: 'replace'; task: string; section?: string; text: string }>;
type Remove =
  | Readonly<{ op: 'remove'; ask: string }>
  | Readonly<{ op: 'remove'; task: string }>;

/** Replaces one passage in the entry's text and leaves the rest of it. */
type Amend =
  | Readonly<{ op: 'amend'; ask: string; old: string; new: string }>
  | Readonly<{ op: 'amend'; task: string; old: string; new: string }>;

export type Operation = Add | Replace | Remove | Amend;
type AskOperation = Extract<Operation, Readonly<{ ask: string }>>;
type TaskOperation = Extract<Operation, Readonly<{ task: string }>>;

export type Edited = Readonly<{
  /** One for each operation, in order: the text it took away, or `null`. */
  previous: ReadonlyArray<string | null>;
  note: Readonly<{ bytes: number; limit: number }>;
}>;

/** A file's new text, and what the operation took away. */
type Applied = Readonly<{ source: string; previous: string | null }>;

/** Lines from `start` to before `end`. */
type Range = Readonly<{ start: number; end: number }>;

type Section = Range & Readonly<{ title: string }>;

/** An entry. `last` is the line after its last one that isn't blank. */
type Entry = Range & Readonly<{ id: string; last: number }>;

type Outline = Readonly<{
  /** Each line with its line break. */
  lines: readonly string[];
  /** For each line, the line that opened its fenced code block, or -1. */
  fences: readonly number[];
  /** Whether the last code block isn't closed. */
  open: boolean;
  sections: readonly Section[];
}>;

/** The note's limit, in bytes. */
const LIMIT = 10_240;
/** How many entries a refusal for the note's size names. */
const LONGEST = 5;

const ID = /^[^\s*:]+$/u;
const HEADING = /^## (.*)/u;
const ASK = /^([^\s*:]+) — /u;
const TASK = /^- \*\*([^\s*:]+):\*\*(?:\s|$)/u;
const BLANK = /^\s*$/u;
const INDENTED = /^[ \t]/u;
/** A code block's first line, which can follow the marks of list items. */
const FENCE = /^\s*(?:(?:[-*+]|\d+[.)])\s+)*(`{3,}(?=[^`]*$)|~{3,})/u;

/**
 * Test hook: milliseconds between reading the files and writing them, so that
 * a test can make calls overlap exactly where the lock matters.
 */
const HOLD = Number(process.env['COORDINATOR_TEST_HOLD_MS'] ?? 0);

/** The fields of each operation, and whether the operation can lack them. */
const FIELDS: Readonly<
  Record<
    'ask' | 'task',
    Readonly<Record<string, Readonly<Record<string, boolean>>>>
  >
> = {
  ask: {
    add: { title: false, text: false },
    replace: { title: true, text: false },
    remove: {},
    amend: { old: false, new: false },
  },
  task: {
    add: { section: false, text: false },
    replace: { section: true, text: false },
    remove: {},
    amend: { old: false, new: false },
  },
};

function outline(source: string): Outline {
  const lines = source === '' ? [] : source.split(/(?<=\n)/u);
  const headings: Array<Readonly<{ title: string; start: number }>> = [];
  const fences: number[] = [];
  let opener = -1;
  let mark = '';

  for (const [index, line] of lines.entries()) {
    if (opener >= 0) {
      fences.push(opener);
      const end = line.trim();

      if (end.startsWith(mark) && end === mark[0]!.repeat(end.length)) {
        opener = -1;
      }

      continue;
    }

    const fence = FENCE.exec(line);

    if (fence) {
      opener = index;
      mark = fence[1]!;
      fences.push(index);
      continue;
    }

    fences.push(-1);
    const heading = HEADING.exec(line);

    if (heading) {
      headings.push({ title: heading[1]!.trim(), start: index });
    }
  }

  return {
    lines,
    fences,
    open: opener >= 0,
    sections: headings.map(({ title, start }, index) => ({
      title,
      start,
      end: headings[index + 1]?.start ?? lines.length,
    })),
  };
}

/** The line after the last one of `start` to `end` that isn't blank. */
function withoutBlanks(
  lines: readonly string[],
  { start, end }: Range,
): number {
  let last = end;

  while (last > start && BLANK.test(lines[last - 1]!)) {
    last -= 1;
  }

  return last;
}

function asks({ lines, sections }: Outline): readonly Entry[] {
  return sections.flatMap((section) => {
    const id = ASK.exec(section.title)?.[1];

    return id === undefined
      ? []
      : [
          {
            id,
            start: section.start,
            end: section.end,
            last: withoutBlanks(lines, section),
          },
        ];
  });
}

function tasks({ lines, fences, sections }: Outline): readonly Entry[] {
  return sections.flatMap((section) => {
    const entries: Entry[] = [];

    for (let start = section.start + 1; start < section.end; start++) {
      const id = fences[start] === -1 && TASK.exec(lines[start]!)?.[1];

      if (!id) {
        continue;
      }

      let end = start + 1;

      // A line inside a code block goes where the block's first line went.
      while (
        end < section.end &&
        (BLANK.test(lines[end]!) ||
          INDENTED.test(lines[end]!) ||
          (fences[end] !== -1 && fences[end] !== end))
      ) {
        end += 1;
      }

      const last = withoutBlanks(lines, { start, end });
      entries.push({ id, start, end: last, last });
    }

    return entries;
  });
}

/** The one entry with the id. */
function findEntry(entries: readonly Entry[], id: string): Entry {
  const found = entries.filter((entry) => entry.id === id);

  if (found.length !== 1) {
    throw new Refusal(
      found.length === 0
        ? 'the file has no such entry'
        : `the file has ${found.length} entries with this id`,
    );
  }

  return found[0]!;
}

function refusePresent(entries: readonly Entry[], id: string): void {
  if (entries.some((entry) => entry.id === id)) {
    throw new Refusal('the file already has an entry with this id');
  }
}

function findSection({ sections }: Outline, title: string): Section {
  const found = sections.filter((section) => section.title === title);

  if (found.length !== 1) {
    throw new Refusal(
      found.length === 0
        ? `the note has no section "${title}", only ${sections.map((section) => `"${section.title}"`).join(', ') || 'none'}`
        : `the note has ${found.length} sections "${title}"`,
    );
  }

  return found[0]!;
}

/** The entry's text as the file has it, with its heading or its mark. */
function textOf(lines: readonly string[], { start, last }: Entry): string {
  return lines.slice(start, last).join('').trimEnd();
}

function splice(
  lines: readonly string[],
  start: number,
  end: number,
  text: string,
): string {
  return lines.slice(0, start).join('') + text + lines.slice(end).join('');
}

/** `before` with as many line breaks as end a paragraph. */
function endParagraph(before: string): string {
  return before === '' || before.endsWith('\n\n')
    ? before
    : `${before}${before.endsWith('\n') ? '\n' : '\n\n'}`;
}

/** The operation's text without the blank lines around it. */
function bodyOf(text: string): string {
  return text
    .replaceAll('\r\n', '\n')
    .replace(/^(?:[ \t]*\n)+/u, '')
    .trimEnd();
}

/** `entry`, unless a code block in it runs on into the rest of the file. */
function closed(entry: string): string {
  if (outline(entry).open) {
    throw new Refusal("the text has a code block that isn't closed");
  }

  return entry;
}

function printAsk(heading: string, text: string): string {
  const body = bodyOf(text);

  if (outline(body).sections.length > 0) {
    throw new Refusal('a line of the text would start a section');
  }

  return closed(body === '' ? heading : `${heading}\n${body}\n`);
}

function printTask(id: string, text: string): string {
  const body = bodyOf(text).trimStart();
  const { lines, fences, sections } = outline(body);

  if (
    sections.length > 0 ||
    lines.some((line, index) => fences[index] === -1 && TASK.test(line))
  ) {
    throw new Refusal('a line of the text would start an entry or a section');
  }

  const [first = '', ...rest] = body.split('\n');

  return closed(
    `${[
      `- **${id}:** ${first}`.trimEnd(),
      ...rest.map((line) => (BLANK.test(line) ? '' : `  ${line}`)),
    ].join('\n')}\n`,
  );
}

function headingOf(id: string, title: string): string {
  if (BLANK.test(title) || /[\r\n]/u.test(title)) {
    throw new Refusal('the title is not one line of text');
  }

  return `## ${id} — ${title.trim()}\n`;
}

/**
 * The file with one passage of the entry's text replaced. `text` is where the
 * text starts in the file, and `readEntries` reads a file's entries.
 */
function amend(
  { lines }: Outline,
  entry: Entry,
  text: number,
  operation: Amend,
  readEntries: (file: Outline) => readonly Entry[],
): string {
  const { old, new: replacement } = operation;

  if (old === '') {
    throw new Refusal('"old" is empty');
  }

  if (/[\r\n]/u.test(old + replacement)) {
    throw new Refusal('"old" or "new" has a line break');
  }

  const source = lines.join('');
  const passages = source.slice(text, offsetOf(lines, entry.last));
  const at = passages.indexOf(old);

  if (at === -1) {
    throw new Refusal("the entry's text doesn't have the passage");
  }

  if (passages.includes(old, at + 1)) {
    throw new Refusal("the entry's text has the passage more than once");
  }

  const amended =
    source.slice(0, text + at) +
    replacement +
    source.slice(text + at + old.length);
  const file = outline(amended);
  const last = withoutBlanks(file.lines, {
    start: entry.start,
    end: entry.last,
  });

  // The text has as many lines as before. So a line that became an entry or a
  // section, or stopped being the entry's, moves the entry's end or its start.
  if (
    file.open ||
    readEntries(file).find(({ start }) => start === entry.start)?.last !== last
  ) {
    throw new Refusal('a line would start or end an entry or a section');
  }

  return amended;
}

/** How many characters the lines before `line` have. */
function offsetOf(lines: readonly string[], line: number): number {
  return lines.slice(0, line).join('').length;
}

function applyAsk(source: string, operation: AskOperation): Applied {
  const { ask: id } = operation;
  const file = outline(source);
  const entries = asks(file);

  if (operation.op === 'add') {
    refusePresent(entries, id);

    return {
      source:
        endParagraph(source) +
        printAsk(headingOf(id, operation.title), operation.text),
      previous: null,
    };
  }

  const { lines } = file;
  const entry = findEntry(entries, id);

  if (operation.op === 'amend') {
    const text = offsetOf(lines, entry.start + 1);

    return {
      source: amend(file, entry, text, operation, asks),
      previous: null,
    };
  }

  const previous = textOf(lines, entry);

  return {
    source:
      operation.op === 'remove'
        ? splice(lines, entry.start, entry.end, '')
        : splice(
            lines,
            entry.start,
            entry.last,
            printAsk(
              operation.title === undefined
                ? `${lines[entry.start]!.trimEnd()}\n`
                : headingOf(id, operation.title),
              operation.text,
            ),
          ),
    previous,
  };
}

/** `source` with `entry` after the section's last line that isn't blank. */
function appendTask(source: string, title: string, entry: string): string {
  const file = outline(source);
  const { lines } = file;
  const at = withoutBlanks(lines, findSection(file, title));
  const before = lines.slice(0, at).join('');
  const inList = /^(?:[ \t]|[-*+] )/u.test(lines[at - 1]!);

  return (
    (inList
      ? `${before}${before.endsWith('\n') ? '' : '\n'}`
      : endParagraph(before)) +
    entry +
    lines.slice(at).join('')
  );
}

function applyTask(source: string, operation: TaskOperation): Applied {
  const { task: id } = operation;
  const file = outline(source);
  const entries = tasks(file);

  if (operation.op === 'add') {
    refusePresent(entries, id);

    return {
      source: appendTask(
        source,
        operation.section,
        printTask(id, operation.text),
      ),
      previous: null,
    };
  }

  const { lines } = file;
  const entry = findEntry(entries, id);

  if (operation.op === 'amend') {
    const text = offsetOf(lines, entry.start) + `- **${id}:**`.length;

    return {
      source: amend(file, entry, text, operation, tasks),
      previous: null,
    };
  }

  const previous = textOf(lines, entry);
  const removed = splice(lines, entry.start, entry.end, '');

  if (operation.op === 'remove') {
    return { source: removed, previous };
  }

  const { section } = operation;
  const text = printTask(id, operation.text);
  const stays =
    section === undefined ||
    findSection(file, section).start ===
      file.sections.findLast(({ start }) => start < entry.start)!.start;

  return {
    source: stays
      ? splice(lines, entry.start, entry.end, text)
      : appendTask(removed, section, text),
    previous,
  };
}

/** What names the operation in an error: its place, its file's key and its id. */
function nameOf(operation: unknown, index: number): string {
  const { ask, task } = (operation ?? {}) as Readonly<Record<string, unknown>>;
  const id =
    ask !== undefined
      ? ` (ask ${JSON.stringify(ask)})`
      : task !== undefined
        ? ` (task ${JSON.stringify(task)})`
        : '';

  return `operation ${index + 1}${id}`;
}

/** `value` as an operation. Refuses one that isn't in the interface's form. */
function toOperation(value: unknown): Operation {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Refusal("it isn't an object");
  }

  const fields = value as Readonly<Record<string, unknown>>;
  const target = 'ask' in fields ? 'ask' : 'task';
  const { op, [target]: id, ...rest } = fields;

  if (typeof op !== 'string' || !Object.hasOwn(FIELDS[target], op)) {
    throw new Refusal('"op" is not add, replace, amend or remove');
  }

  if (typeof id !== 'string' || !ID.test(id)) {
    throw new Refusal(
      '"ask" or "task" is not an id: one word without white space, * and :',
    );
  }

  const known = FIELDS[target][op]!;
  const unknown = Object.keys(rest).filter(
    (name) => !Object.hasOwn(known, name),
  );

  if (unknown.length > 0) {
    throw new Refusal(
      `${op} of a${target === 'ask' ? 'n ask' : ' task'} has no field ${unknown.map((name) => `"${name}"`).join(', ')}`,
    );
  }

  for (const [name, optional] of Object.entries(known)) {
    if (
      !(optional && rest[name] === undefined) &&
      typeof rest[name] !== 'string'
    ) {
      throw new Refusal(`"${name}" is not a string`);
    }
  }

  return value as Operation;
}

function parseBatch(json: string): readonly unknown[] {
  let batch: unknown;

  try {
    batch = JSON.parse(json);
  } catch (error) {
    throw new Refusal(`the operations aren't JSON: ${String(error)}`);
  }

  if (!Array.isArray(batch)) {
    throw new Refusal("the operations aren't a JSON array");
  }

  return batch;
}

/** Refuses a note that is over the limit and larger than before the batch. */
function checkSize(before: string, after: string): number {
  const bytes = Buffer.byteLength(after);
  const old = Buffer.byteLength(before);

  if (bytes > LIMIT && bytes > old) {
    const file = outline(after);
    const longest = tasks(file)
      .map((entry) => ({
        id: entry.id,
        size: Buffer.byteLength(textOf(file.lines, entry)),
      }))
      .sort((a, b) => b.size - a.size)
      .slice(0, LONGEST)
      .map(({ id, size }) => `${id} (${size})`);

    throw new Refusal(
      `the note would have ${bytes} bytes, more than its limit of ${LIMIT}, and it has ${old} now\n` +
        `its longest entries, in bytes: ${longest.join(', ') || 'none has an id'}`,
    );
  }

  return bytes;
}

/** Applies the batch to both files, or to neither. */
export async function edit(checkout: Checkout, json: string): Promise<Edited> {
  const batch = parseBatch(json);

  return await locked(checkout, async () => {
    const [ownerStack, note] = (await Promise.all(
      [checkout.ownerStack, checkout.note].map(
        async (path) => (await readText(path)) ?? '',
      ),
    )) as [string, string];
    const files = { ask: ownerStack, task: note };

    if (HOLD > 0) {
      await delay(HOLD);
    }

    const previous: Array<string | null> = [];
    const failures: string[] = [];

    for (const [index, value] of batch.entries()) {
      try {
        const operation = toOperation(value);
        const target = 'ask' in operation ? 'ask' : 'task';

        // Everything after such a block would belong to it.
        if (outline(files[target]).open) {
          throw new Refusal("the file has a code block that isn't closed");
        }

        const applied =
          'ask' in operation
            ? applyAsk(files.ask, operation)
            : applyTask(files.task, operation);
        files[target] = applied.source;
        previous.push(applied.previous);
      } catch (error) {
        if (!(error instanceof Refusal)) {
          throw error;
        }

        failures.push(`${nameOf(value, index)}: ${error.message}`);
      }
    }

    if (failures.length > 0) {
      throw new Refusal(`nothing is changed\n${failures.join('\n')}`);
    }

    const bytes = checkSize(note, files.task);

    await replaceFiles(
      checkout,
      (
        [
          [checkout.ownerStack, ownerStack, files.ask],
          [checkout.note, note, files.task],
        ] as const
      ).flatMap(([path, before, after]) =>
        after === before ? [] : [[path, after] as const],
      ),
    );

    return { previous, note: { bytes, limit: LIMIT } };
  });
}

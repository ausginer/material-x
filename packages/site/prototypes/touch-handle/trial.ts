/**
 * The trial of a list that a mouse drags by the row and a finger by the handle.
 * The three variants differ only in `touch-action`, which the sheet sets. The
 * page records each press on the list: whether a drag started, how it ended and
 * how far the page scrolled.
 */
import { landing } from '@ydinjs/drag/sortable/landing.js';
import { layoutAnimation } from '@ydinjs/drag/sortable/layout-animation.js';
import { y } from '@ydinjs/drag/sortable/y.js';
import {
  ReorderResolution,
  sortable,
  type SortableResult,
} from '@ydinjs/drag/sortable.js';

const DESCRIPTIONS = {
  1: 'Variant 1: only the handle has touch-action: none.',
  2: 'Variant 2: the handle has touch-action: none, and the row has pan-y.',
  3: 'Variant 3: the whole row has touch-action: none, as the README says today.',
} as const;

type Variant = keyof typeof DESCRIPTIONS;

const ROW_COUNT = 40;
const STORAGE_KEY = 'touch-handle-trial';

/** One press on the list, or one key that moved a row. */
type Entry = {
  readonly variant: Variant;
  /** The event's `pointerType`, or `key`. */
  readonly input: string;
  readonly from: 'handle' | 'row';
  readonly startY: number;
  /** `stopped` is a canceled drag, for example one whose touch the browser took. */
  drag: 'none' | 'running' | 'dropped' | 'stopped';
  /** The time of the drag's start, and then how long it ran, in milliseconds. */
  dragTime: number;
  /** How the drag ended. */
  result: string;
  /** How the pointer ended, or an empty string while it is down. */
  release: string;
  /** The pointer's travel up to its end. A touch that the browser takes ends there. */
  travelX: number;
  travelY: number;
  /** The longest distance of the page from where it was at the press. */
  scrolled: number;
  readonly notes: string[];
};

function find(selector: string): HTMLElement {
  return document.querySelector<HTMLElement>(selector)!;
}

const status = find('.status');
const list = find('.list');
const report = find('.report');

const variant = Number(
  new URLSearchParams(location.search).get('variant') ?? 1,
) as Variant;
const entries = JSON.parse(
  localStorage.getItem(STORAGE_KEY) ?? '[]',
) as Entry[];

let browser = '';
/** The last press on the list. It takes the page's scroll until the next press. */
let current: Entry | null = null;
/** The entry whose drag runs. */
let dragged: Entry | null = null;

/** The names by which browsers identify themselves, the more specific first. */
const BROWSERS = [
  ['FxiOS', 'Firefox on iOS'],
  ['CriOS', 'Chrome on iOS'],
  ['EdgA?', 'Edge'],
  ['SamsungBrowser', 'Samsung Internet'],
  ['Firefox', 'Firefox'],
  ['Chrome', 'Chrome or a browser built on it'],
  ['Version', 'Safari'],
] as const;

function readBrowser(): string {
  const { userAgent } = navigator;

  for (const [token, name] of BROWSERS) {
    const version = new RegExp(`${token}/([\\d.]+)`, 'u').exec(userAgent)?.[1];

    if (version) {
      return `${name} ${version}\n${userAgent}`;
    }
  }

  return userAgent;
}

function headline({
  drag,
  dragTime,
  result,
  release,
  scrolled,
}: Entry): string {
  if (drag === 'running') {
    return 'DRAG STARTED';
  }

  if (drag === 'dropped') {
    return `DRAG DROPPED: ${result}`;
  }

  if (drag === 'stopped') {
    return `DRAG STARTED, STOPPED after ${dragTime}ms by ${result}`;
  }

  if (scrolled > 0) {
    return `NO DRAG, page scrolled ${scrolled}px`;
  }

  return release ? 'NO DRAG, NO SCROLL' : 'PRESSED';
}

function detail(entry: Entry): string {
  const { input, from, drag, release, travelX, travelY, scrolled, notes } =
    entry;

  return [
    `${input} on the ${from}`,
    `moved ${travelX}, ${travelY}px`,
    release,
    drag !== 'none' && scrolled > 0 ? `page scrolled ${scrolled}px` : '',
    ...notes,
  ]
    .filter(Boolean)
    .join('; ');
}

function summarize(): string[] {
  const groups = Object.groupBy(
    entries,
    (entry) => `Variant ${entry.variant}, ${entry.input} on the ${entry.from}`,
  );

  return Object.entries(groups)
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([name, group]) => {
      const count = (matches: (entry: Entry) => boolean): number =>
        group!.filter(matches).length;

      return [
        `${name}: ${group!.length} presses`,
        `  ${count(({ drag }) => drag === 'dropped')} drags dropped`,
        `  ${count(({ drag, scrolled }) => drag === 'stopped' && scrolled > 0)} drags stopped, then a scroll`,
        `  ${count(({ drag, scrolled }) => drag === 'stopped' && scrolled === 0)} drags stopped, no scroll`,
        `  ${count(({ drag, scrolled }) => drag === 'none' && scrolled > 0)} scrolls without a drag`,
        `  ${count(({ drag, scrolled }) => drag === 'none' && scrolled === 0)} neither`,
      ].join('\n');
    });
}

function renderReport(): void {
  report.textContent = [
    browser,
    '',
    ...summarize(),
    '',
    ...entries
      .map(
        (entry, index) =>
          `${index + 1}. V${entry.variant} ${headline(entry)} (${detail(entry)})`,
      )
      .toReversed(),
  ].join('\n');
}

function renderStatus(entry: Entry): void {
  status.dataset['state'] =
    entry.drag === 'none' && entry.scrolled > 0 ? 'scrolled' : entry.drag;
  find('.status-headline').textContent = headline(entry);
  find('.status-detail').textContent = detail(entry);
}

let saving = 0;

/** Shows the entry at once, and saves the entries when nothing changes them. */
function update(entry: Entry): void {
  renderStatus(entry);
  clearTimeout(saving);
  saving = window.setTimeout(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    renderReport();
  }, 300);
}

function open(input: string, from: Entry['from']): Entry {
  const entry: Entry = {
    variant,
    input,
    from,
    startY: scrollY,
    drag: 'none',
    dragTime: 0,
    result: '',
    release: '',
    travelX: 0,
    travelY: 0,
    scrolled: 0,
    notes: [],
  };

  entries.push(entry);
  current = entry;
  return entry;
}

function describeResult(result: SortableResult): string {
  if (result.type === 'accepted') {
    return `moved from ${result.request.from + 1} to ${result.request.to + 1}`;
  }

  if (result.type === 'canceled') {
    return result.origin === 'interrupted' ? 'the browser' : result.origin;
  }

  return 'left in its own place';
}

function createRow(_: unknown, index: number): HTMLElement {
  const row = document.createElement('li');
  const handle = document.createElement('span');

  row.className = 'row';
  row.tabIndex = 0;
  handle.className = 'handle';
  handle.textContent = '⠿';
  row.append(handle, `Row ${index + 1}: swipe on this text`);
  return row;
}

list.dataset['variant'] = String(variant);
list.append(...Array.from({ length: ROW_COUNT }, createRow));
find('.status-variant').textContent = `Variant ${variant}`;
find('.description').textContent = DESCRIPTIONS[variant];
find(`nav a[href="?variant=${variant}"]`).setAttribute('aria-current', 'page');

/** Where the last primary press was. */
let pressX = 0;
let pressY = 0;

// In the capture phase on the window, before the list's controller gets the
// press, so that `onStart` finds its entry.
window.addEventListener(
  'pointerdown',
  ({ isPrimary, button, target, pointerType, clientX, clientY }) => {
    if (!isPrimary) {
      if (current) {
        current.notes.push('second finger');
        update(current);
      }

      return;
    }

    current = null;
    pressX = clientX;
    pressY = clientY;

    if (button === 0 && list.contains(target as Element)) {
      update(
        open(
          pointerType,
          (target as Element).closest('.handle') ? 'handle' : 'row',
        ),
      );
    }
  },
  { capture: true },
);

window.addEventListener(
  'pointermove',
  ({ isPrimary, clientX, clientY }) => {
    if (isPrimary && current && !current.release) {
      current.travelX = Math.round(clientX - pressX);
      current.travelY = Math.round(clientY - pressY);
    }
  },
  { capture: true },
);

function endPress({ isPrimary, type }: PointerEvent): void {
  if (isPrimary && current && !current.release) {
    current.release =
      type === 'pointerup' ? 'released' : 'taken by the browser';

    if (getSelection()?.toString()) {
      current.notes.push('text selected');
    }

    update(current);
  }
}

window.addEventListener('pointerup', endPress, { capture: true });
window.addEventListener('pointercancel', endPress, { capture: true });

window.addEventListener('contextmenu', () => {
  if (current) {
    current.notes.push('context menu');
    update(current);
  }
});

window.addEventListener('scroll', () => {
  if (current) {
    current.scrolled = Math.max(
      current.scrolled,
      Math.round(Math.abs(scrollY - current.startY)),
    );
    update(current);
  }
});

// A page from the back/forward cache has the entries from before the other
// variants' presses, and would save them over the later ones.
window.addEventListener('pageshow', ({ persisted }) => {
  if (persisted) {
    location.reload();
  }
});

sortable(list, {
  items: () => [...list.querySelectorAll<HTMLElement>('.row')],
  axis: y(),
  landing: landing(),
  displacement: layoutAnimation(),
  onReorder({ item, next }) {
    list.insertBefore(item, next);
    return ReorderResolution.accept();
  },
  onStart(_, kind) {
    dragged = kind === 'command' ? open('key', 'row') : current!;
    dragged.drag = 'running';
    dragged.dragTime = performance.now();
    update(dragged);
  },
  onEnd(result) {
    dragged!.drag = result.type === 'canceled' ? 'stopped' : 'dropped';
    dragged!.dragTime = Math.round(performance.now() - dragged!.dragTime);
    dragged!.result = describeResult(result);
    update(dragged!);
  },
});

find('.copy').addEventListener('click', () => {
  getSelection()!.selectAllChildren(report);
  // The page is served over http, where `navigator.clipboard` doesn't exist.
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- the only way to copy there
  document.execCommand('copy');
});

find('.clear').addEventListener('click', () => {
  entries.length = 0;
  current = null;
  localStorage.removeItem(STORAGE_KEY);
  renderReport();
});

browser = readBrowser();
find('.browser').textContent = browser;
renderReport();

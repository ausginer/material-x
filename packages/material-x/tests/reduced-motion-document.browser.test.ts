/**
 * #671 property 1: an element connected in a page's own listener of a change of
 * `prefers-reduced-motion`, in a microtask that the listener queues, or after
 * the change, follows the new setting when it is connected.
 *
 * #671 property 2, for `repo:RD-153` property 2: material-x adds its document
 * sheet once, after the sheets that the page adopted before material-x was
 * evaluated, and the page's sheets keep applying.
 *
 * The page's query and listener are created before any material-x module is
 * evaluated, so its listener runs first at each change: the elements are
 * imported with `import()`. Each row first draws an element under the other
 * setting and removes it. Its root is collected, so no live root has its set of
 * sheets at the change (#655), or kept, so its root is alive and disconnected
 * at the change (#401). The row then changes the setting, connects an element
 * where its title says, and reads it there.
 *
 * #671 property 5: the message of a wrong reading says what had the old setting,
 * the engine's queries or only the style.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import { nextFrame, nextPaint, setReducedMotion } from './browser.ts';

// The page adopts a sheet of its own by assignment before any material-x
// module is evaluated, as a page that styles its root does (#671 property 2).
const pageSheet = new CSSStyleSheet();
pageSheet.replaceSync(':root { --page-mark: page; }');
document.adoptedStyleSheets = [...document.adoptedStyleSheets, pageSheet];
const pageSheets = [...document.adoptedStyleSheets];

const REDUCE = '(prefers-reduced-motion: reduce)';
const query = matchMedia(REDUCE);
let onChange: (() => void) | undefined;
let listenerRuns = 0;
query.addEventListener('change', () => {
  listenerRuns += 1;
  onChange?.();
});

beforeAll(async () => {
  await import('../src/fab/fab.ts');
  await import('../src/loading-indicator/loading-indicator.ts');
  await import('../src/progress-indicator/circular-progress-indicator.ts');
  await import('../src/progress-indicator/linear-progress-indicator.ts');
});

type Kind = Readonly<{
  name: string;
  html: string;
  /** What the element shows of the setting. */
  read: (element: HTMLElement) => string;
  /** The reading under `reduce`, and without the preference. */
  reduced: string;
  plain: string;
}>;

const KINDS: readonly Kind[] = [
  {
    name: 'mx-fab',
    html: '<mx-fab>Label</mx-fab>',
    read: (element) => getComputedStyle(element).getPropertyValue('--_motion'),
    reduced: '0',
    plain: '',
  },
  {
    name: 'mx-loading-indicator',
    html: '<mx-loading-indicator></mx-loading-indicator>',
    read: (element) => getComputedStyle(element, '::before').animationName,
    reduced: 'rotation',
    plain: 'rotation, turn, morph, pulse',
  },
  {
    name: 'mx-circular-progress-indicator',
    html: '<mx-circular-progress-indicator></mx-circular-progress-indicator>',
    read: (element) =>
      getComputedStyle(element.shadowRoot!.querySelector('g')!).animationName,
    reduced: 'none',
    plain: 'spins',
  },
  {
    name: 'mx-linear-progress-indicator wavy',
    html: '<mx-linear-progress-indicator wavy></mx-linear-progress-indicator>',
    read: (element) =>
      getComputedStyle(element.shadowRoot!.querySelector('.indicator')!)
        .animationName,
    reduced: 'head1, tail1, head2, tail2',
    plain: 'head1, tail1, head2, tail2, phase',
  },
];

type Moment = Readonly<{
  name: string;
  /** Where the element is connected: in the page's listener of the change, in
   * a microtask that the listener queues, or after the change. */
  when: 'listener' | 'microtask' | 'after';
  /** Whether the element connected is the one drawn before the change. */
  isKept: boolean;
}>;

const MOMENTS: readonly Moment[] = [
  {
    name: 'a new element in the page’s listener',
    when: 'listener',
    isKept: false,
  },
  {
    name: 'the element drawn before, connected again in the page’s listener',
    when: 'listener',
    isKept: true,
  },
  {
    name: 'a new element in a microtask that the page’s listener queues',
    when: 'microtask',
    isKept: false,
  },
  { name: 'a new element after the change', when: 'after', isKept: false },
  {
    name: 'the element drawn before, connected again after the change',
    when: 'after',
    isKept: true,
  },
];

function create(html: string): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = html;

  return template.content.firstElementChild as HTMLElement;
}

/** Draws an element of `kind` and removes it, and returns it to keep it. */
async function drawAndRemove(kind: Kind): Promise<HTMLElement> {
  const element = create(kind.html);
  document.body.append(element);
  await nextFrame();
  await nextFrame();
  element.remove();

  return element;
}

/** The setting that the queries, the document's root and `element` have now. */
function settingNow(element: HTMLElement): string {
  const motion = (target: Element) =>
    getComputedStyle(target).getPropertyValue('--_motion');

  return JSON.stringify({
    'matches of the page’s query': query.matches,
    'matches of a new query': matchMedia(REDUCE).matches,
    '--_motion on the root': motion(document.documentElement),
    '--_motion on the element': motion(element),
  });
}

/** The setting at the call, and once the page has painted a frame since it. */
async function settingNowAndLater(element: HTMLElement): Promise<string> {
  const now = settingNow(element);
  await nextPaint();

  return `at the reading ${now}, a frame later ${settingNow(element)}`;
}

type Result = Readonly<{
  /** Absent when the page's listener didn't run to take it. */
  reading: string | undefined;
  /** What had which setting, when the reading isn't the expected one. */
  message: string | undefined;
}>;

/**
 * Reads an element of `kind` connected at `moment`, after a change of the
 * setting to `reduced`, where `expected` is the right reading.
 */
async function readAt(
  kind: Kind,
  moment: Moment,
  reduced: boolean,
  expected: string,
): Promise<Result> {
  await setReducedMotion(!reduced);
  let element: HTMLElement;

  if (moment.isKept) {
    element = await drawAndRemove(kind);
  } else {
    // Nothing holds the element drawn before, so no live root has its set of
    // sheets at the change.
    await drawAndRemove(kind);
    await nextFrame();
    await commands.requestGC();
    element = create(kind.html);
  }

  let reading: string | undefined;
  let setting: Promise<string> | undefined;
  const read = () => {
    reading = kind.read(element);

    // After the reading, so that these reads can't change it.
    if (reading !== expected) {
      setting = settingNowAndLater(element);
    }
  };
  const connectAndRead = () => {
    document.body.append(element);
    read();
  };

  if (moment.when === 'listener') {
    onChange = connectAndRead;
  } else if (moment.when === 'microtask') {
    onChange = () => {
      queueMicrotask(connectAndRead);
    };
  }

  // The page's listener and its microtask run before `setReducedMotion`'s
  // listener, whose query was created after the page's.
  const runsBefore = listenerRuns;
  await setReducedMotion(reduced);
  onChange = undefined;
  const missed =
    listenerRuns === runsBefore ? 'the page’s listener didn’t run; ' : '';

  if (moment.when === 'after') {
    document.body.append(element);
    await nextFrame();
    read();
  }

  return {
    reading,
    message:
      reading === expected
        ? undefined
        : `${missed}${(await setting) ?? 'no reading was taken'}`,
  };
}

describe('#671 the document sheet beside the page’s adopted sheets', () => {
  beforeAll(async () => {
    for (const kind of KINDS) {
      document.body.append(create(kind.html));
    }
    await nextFrame();
  });

  afterAll(() => {
    document.body.replaceChildren();
  });

  it('should keep the page’s adopted sheets in order and add one sheet after them', () => {
    const sheets = document.adoptedStyleSheets;

    expect(sheets).toHaveLength(pageSheets.length + 1);
    // `toBe` compares identity: two sheets compare equal under `toEqual`.
    pageSheets.forEach((sheet, index) => {
      expect(sheets[index]).toBe(sheet);
    });
  });

  it('should keep the value that the page’s sheet sets on the root', () => {
    expect(
      getComputedStyle(document.documentElement).getPropertyValue(
        '--page-mark',
      ),
    ).toBe('page');
  });
});

describe(
  '#671 an element connected at a change of reduced motion',
  { tags: ['playwright'] },
  () => {
    describe.each(KINDS)('$name', (kind) => {
      it.for(MOMENTS)('should follow reduce for $name', async (moment) => {
        const { reading, message } = await readAt(
          kind,
          moment,
          true,
          kind.reduced,
        );

        expect(reading, message).toBe(kind.reduced);
      });

      it.for(MOMENTS)(
        'should follow no preference for $name',
        async (moment) => {
          const { reading, message } = await readAt(
            kind,
            moment,
            false,
            kind.plain,
          );

          expect(reading, message).toBe(kind.plain);
        },
      );
    });
  },
);

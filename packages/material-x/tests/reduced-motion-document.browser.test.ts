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
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import { nextFrame, setReducedMotion } from './browser.ts';

// The page adopts a sheet of its own by assignment before any material-x
// module is evaluated, as a page that styles its root does (#671 property 2).
const pageSheet = new CSSStyleSheet();
pageSheet.replaceSync(':root { --page-mark: page; }');
document.adoptedStyleSheets = [...document.adoptedStyleSheets, pageSheet];
const pageSheets = [...document.adoptedStyleSheets];

const query = matchMedia('(prefers-reduced-motion: reduce)');
let onChange: (() => void) | undefined;
query.addEventListener('change', () => {
  onChange?.();
});

beforeAll(async () => {
  await import('../src/fab/fab.ts');
  await import('../src/loading-indicator/loading-indicator.ts');
  await import('../src/progress-indicator/circular-progress-indicator.ts');
  await import('../src/progress-indicator/linear-progress-indicator.ts');
});

afterAll(async () => {
  if (server.provider === 'playwright') {
    await setReducedMotion(false);
  }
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

/**
 * Reads an element of `kind` connected at `moment`, after a change of the
 * setting to `reduced`.
 */
async function readAt(
  kind: Kind,
  moment: Moment,
  reduced: boolean,
): Promise<string | undefined> {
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
  const connectAndRead = () => {
    document.body.append(element);
    reading = kind.read(element);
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
  await setReducedMotion(reduced);
  onChange = undefined;

  if (moment.when === 'after') {
    document.body.append(element);
    await nextFrame();
    reading = kind.read(element);
  }

  return reading;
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

describe.skipIf(server.provider !== 'playwright')(
  '#671 an element connected at a change of reduced motion',
  () => {
    describe.each(KINDS)('$name', (kind) => {
      it.for(MOMENTS)('should follow reduce for $name', async (moment) => {
        expect(await readAt(kind, moment, true)).toBe(kind.reduced);
      });

      it.for(MOMENTS)(
        'should follow no preference for $name',
        async (moment) => {
          expect(await readAt(kind, moment, false)).toBe(kind.plain);
        },
      );
    });
  },
);

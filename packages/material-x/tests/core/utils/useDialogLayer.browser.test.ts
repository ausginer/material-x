/**
 * `useDialogLayer` and its sheet, `repo:RD-159` property 6 and `repo:RD-197`
 * property 12, on a test element whose dialog slides from below the window. The
 * closing dialog takes no press, so a row on what covers what during a closing
 * reads the drawn pixels. The rows at the end read the in-page form,
 * `repo:RD-221` properties 4, 7 and 12, on an element of its own.
 */
import { ControlledElement } from '@ydinjs/core/element.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import layerStyles from '../../../src/core/styles/dialog-layer/dialog-layer.css.ts' with { type: 'css' };
import { useCore } from '../../../src/core/utils/useCore.ts';
import { useDialogEvents } from '../../../src/core/utils/useDialogEvents.ts';
import {
  useDialogLayer,
  type OpenDialogLayer,
} from '../../../src/core/utils/useDialogLayer.ts';
import { capture, clickCentre, nextFrame, srgb } from '../../browser.ts';

/** The time of the test element's slide, longer than the scrim's fade. */
const SLIDE = 400;
const HEIGHT = 200;

const template = document.createElement('template');
template.innerHTML =
  '<div class="layer" popover="manual"><dialog class="host" part="impl" closedby="any"><slot></slot></dialog></div>';

const styles = new CSSStyleSheet();
styles.replaceSync(`
  :host { display: contents; }
  .host {
    position: fixed;
    inset: auto 0 0;
    display: block;
    box-sizing: border-box;
    margin: 0;
    border: 0;
    padding: 0;
    inline-size: 100%;
    max-inline-size: none;
    block-size: ${HEIGHT}px;
    background: rgb(0 0 255);
    translate: 0 100%;
    transition: translate var(--slide, ${SLIDE}ms) linear;
  }
  .host[open] { translate: 0 0; }
  :host([still]) .host { transition: none; }
  @starting-style { .host[open] { translate: 0 100%; } }
`);

class TestLayer extends ControlledElement {
  readonly layer: HTMLElement;
  readonly dialog: HTMLDialogElement;
  readonly open: OpenDialogLayer;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles, layerStyles]);

    this.layer = root.querySelector<HTMLElement>('.layer')!;
    this.dialog = root.querySelector('dialog')!;
    useDialogEvents(this, this.dialog);
    this.open = useDialogLayer(this, this.layer, this.dialog);
  }
}

customElements.define('test-dialog-layer', TestLayer);

const VARIANTS = [
  ['modal', true],
  ['standard', false],
] as const;

type Closing = readonly [
  way: string,
  modal: boolean,
  close: (host: TestLayer) => unknown,
];

const CLOSINGS: readonly Closing[] = [
  ['close() of a modal dialog', true, ({ dialog }) => dialog.close()],
  [
    'Escape in a modal dialog',
    true,
    async () => await userEvent.keyboard('{Escape}'),
  ],
  [
    'a click on the scrim',
    true,
    async () => {
      await commands.pointerPress(innerWidth / 2, 20);
      await commands.pointerRelease();
    },
  ],
  ['close() of a standard dialog', false, ({ dialog }) => dialog.close()],
];

let host: TestLayer;
/** A button of the page, behind the open dialog, above other page content. */
let cover: HTMLButtonElement;
let opener: HTMLButtonElement;
let inner: HTMLInputElement;

function box(color: string): string {
  return `position: fixed; inset: auto 60px 60px auto; box-sizing: border-box; width: 40px; height: 40px; margin: 0; border: 0; padding: 0; border-radius: 0; background: ${color};`;
}

beforeEach(() => {
  opener = document.createElement('button');
  opener.textContent = 'Open';
  cover = document.createElement('button');
  cover.style.cssText = `${box('rgb(255 0 0)')} z-index: 10;`;
  host = document.createElement('test-dialog-layer') as TestLayer;
  inner = document.createElement('input');
  host.append(inner);
  document.body.append(opener, cover, host);
  opener.focus();
});

afterEach(() => {
  document.body.replaceChildren();
});

/** The running transitions of the layer, without the page's animations. */
const animations = () =>
  host.layer
    .getAnimations({ subtree: true })
    .filter((animation) => animation instanceof CSSTransition);
const isShown = () => host.layer.matches(':popover-open');
const hasBox = () => host.dialog.getClientRects().length > 0;
/** How far below its open place the dialog is drawn, from 0 to 1. */
const drawnAt = () =>
  1 - (innerHeight - host.dialog.getBoundingClientRect().top) / HEIGHT;
const scrimOpacity = () =>
  Number(getComputedStyle(host.layer, '::backdrop').opacity);

/** Opens the dialog, and ends its opening's motion. */
async function open(modal: boolean): Promise<void> {
  host.open(modal);

  for (const animation of animations()) {
    animation.finish();
  }

  await nextFrame();
}

/** Resolves once the closing has begun, with its motion paused at `time`. */
async function closingAt(time: number): Promise<void> {
  await expect.poll(() => host.dialog.inert).toBe(true);

  for (const animation of animations()) {
    animation.pause();
    animation.currentTime = time;
  }
}

/** Lets a paused motion end. */
function finish(): void {
  for (const animation of animations()) {
    animation.finish();
  }
}

/** The color drawn at the center of `cover`'s place. */
async function drawn(): Promise<string> {
  const { data, width, height } = await capture(cover);
  const [red, green, blue] = data.subarray(
    (Math.floor(height / 2) * width + Math.floor(width / 2)) * 4,
  );

  return `rgb(${red} ${green} ${blue})`;
}

/** Gives the dialog's part an animation of the page. */
function animatePart(timing: string): void {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes page-pulse { to { opacity: 0.5; } }
    ::part(impl) { animation: page-pulse ${timing}; }
  `;
  document.body.append(style);
}

const DIALOG = 'rgb(0 0 255)';
const ABOVE = 'rgb(0 200 0)';

/** An element of the page over the dialog, in the top layer. */
function above(kind: string): HTMLElement {
  const element = document.createElement(kind === 'dialog' ? 'dialog' : 'div');
  element.style.cssText = box(ABOVE);
  document.body.append(element);

  if (element instanceof HTMLDialogElement) {
    element.showModal();
  } else {
    element.popover = kind;
    element.showPopover();
  }

  return element;
}

describe('useDialogLayer: a closing', () => {
  it.each(CLOSINGS)(
    'should draw the dialog between its places, above the page, on %s, and then nothing',
    async (_way, modal, close) => {
      await open(modal);
      await close(host);
      await closingAt(SLIDE / 4);

      expect([
        host.dialog.open,
        drawnAt(),
        host.dialog.getBoundingClientRect().height,
        await drawn(),
      ]).toEqual([false, expect.closeTo(0.25, 1), HEIGHT, DIALOG]);

      finish();
      await expect.poll(isShown).toBe(false);
      expect([hasBox(), host.dialog.inert]).toEqual([false, false]);
    },
  );

  it.each(CLOSINGS)(
    'should have fired close and returned focus before the motion ends, on %s',
    async (_way, modal, close) => {
      let closes = 0;
      host.addEventListener('close', () => {
        closes += 1;
      });
      await open(modal);
      inner.focus();
      await close(host);
      await closingAt(SLIDE / 4);
      await expect.poll(() => closes).toBe(1);

      expect([isShown(), document.activeElement]).toEqual([true, opener]);

      finish();
      await expect.poll(isShown).toBe(false);
      expect([closes, document.activeElement]).toEqual([1, opener]);
    },
  );

  it.each(VARIANTS)(
    'should give a closing %s dialog no focus and no press, which the page gets',
    async (_variant, modal) => {
      const clicks: EventTarget[] = [];
      document.addEventListener(
        'click',
        ({ target }) => {
          clicks.push(target!);
        },
        { once: true },
      );
      await open(modal);
      host.dialog.close();
      await closingAt(SLIDE / 4);
      inner.focus();
      const focused = document.activeElement;
      await clickCentre(cover);

      expect([focused, clicks]).toEqual([opener, [cover]]);
    },
  );

  it('should fade the scrim out, and draw none for a standard dialog', async () => {
    await open(true);
    const opened = scrimOpacity();
    host.dialog.close();
    await closingAt(40);
    const closing = scrimOpacity();
    finish();
    await expect.poll(isShown).toBe(false);
    await open(false);

    expect([opened, closing > 0 && closing < 1, scrimOpacity()]).toEqual([
      1,
      true,
      0,
    ]);
  });

  it('should hide the layer at once when nothing moves', async () => {
    host.toggleAttribute('still', true);
    await open(false);
    host.dialog.close();
    await nextFrame();

    expect([isShown(), hasBox()]).toEqual([false, false]);
  });

  it('should end with a host that is hidden while the dialog closes', async () => {
    await open(true);
    host.dialog.close();
    await expect.poll(() => host.dialog.inert).toBe(true);
    host.style.display = 'none';
    await expect.poll(isShown).toBe(false);
    host.style.display = '';

    expect([hasBox(), host.dialog.inert]).toEqual([false, false]);
  });
});

describe('useDialogLayer: an animation of the page on the dialog', () => {
  describe.each(VARIANTS)('a closing %s dialog', (_variant, modal) => {
    it.each([
      ['an endless', '1s infinite'],
      ['a longer', '60s'],
    ])(
      'should have a box until its own motion ends, and none after it, with %s animation',
      async (_kind, timing) => {
        animatePart(timing);
        await open(modal);
        host.dialog.close();
        await closingAt(SLIDE / 4);
        await nextFrame();
        const during = [isShown(), hasBox()];
        finish();

        expect(during).toEqual([true, true]);
        await expect.poll(isShown).toBe(false);
        expect([hasBox(), host.dialog.inert]).toEqual([false, false]);
      },
    );
  });

  it('should open a standard dialog with initial and an endless animation', () => {
    animatePart('1s infinite');
    host.open(false, true);

    expect([host.dialog.open, animations().length, drawnAt()]).toEqual([
      true,
      0,
      0,
    ]);
  });
});

describe('useDialogLayer: the order above the page', () => {
  describe.each(VARIANTS)('a %s dialog', (_variant, modal) => {
    it.each(['dialog', 'manual', 'auto'])(
      'should stay under a %s opened over it while it closes',
      async (kind) => {
        await open(modal);
        const element = above(kind);
        host.dialog.close();
        await closingAt(SLIDE / 4);

        expect(await drawn()).toBe(ABOVE);
        element.remove();
        expect(await drawn()).toBe(DIALOG);
      },
    );

    it('should stay under a dialog opened while it closes', async () => {
      await open(modal);
      host.dialog.close();
      await closingAt(SLIDE / 4);
      above('dialog');

      expect(await drawn()).toBe(ABOVE);
    });

    it('should cover what was opened over it once opened again while it closes', async () => {
      await open(modal);
      above('manual');
      host.dialog.close();
      await closingAt(SLIDE / 4);
      await open(modal);

      expect(await drawn()).toBe(DIALOG);
    });
  });
});

describe('useDialogLayer: an opening during a closing', () => {
  // The motion runs on, because Firefox doesn't start a transition from the drawn
  // place of a paused one.
  it.each(VARIANTS)(
    'should continue a %s dialog from its drawn place, and stay open past the closing',
    async (_variant, modal) => {
      // Slow, so that a stalled frame changes little. The scrim fades with the
      // slide, so that both are partway at one time.
      host.style.setProperty('--slide', `${SLIDE * 10}ms`);
      host.style.setProperty('--_scrim-exit-duration', `${SLIDE * 10}ms`);
      host.style.setProperty('--_scrim-exit-easing', 'linear');
      await open(modal);
      host.dialog.close();
      await expect.poll(drawnAt, { timeout: 5000 }).toBeGreaterThan(0.2);
      const place = drawnAt();
      const scrim = scrimOpacity();
      host.open(modal);

      expect([host.dialog.open, host.dialog.inert]).toEqual([true, false]);
      expect(Math.abs(drawnAt() - place)).toBeLessThan(0.15);
      expect(Math.abs(scrimOpacity() - scrim)).toBeLessThan(0.15);
      expect(scrim > 0).toBe(modal);

      finish();
      await nextFrame();
      expect([host.dialog.open, isShown(), drawnAt()]).toEqual([true, true, 0]);
    },
  );

  it.each(VARIANTS)(
    'should end the closing of a %s dialog, and open the other one from its start',
    async (_variant, modal) => {
      await open(modal);
      host.dialog.close();
      await closingAt(SLIDE / 4);
      host.open(!modal);

      expect([
        host.dialog.open,
        host.dialog.matches(':modal'),
        host.dialog.inert,
        drawnAt(),
      ]).toEqual([true, !modal, false, expect.closeTo(1, 1)]);
    },
  );

  it('should hold a closing that follows an opening and an earlier closing at once', async () => {
    host.style.setProperty('--slide', `${SLIDE * 10}ms`);
    await open(true);
    host.dialog.close();
    await expect.poll(drawnAt, { timeout: 5000 }).toBeGreaterThan(0.1);
    host.open(true);
    // Draws the opening, which cancels the first closing's motion.
    drawnAt();
    host.dialog.close();
    await nextFrame();

    expect([isShown(), hasBox(), host.dialog.inert]).toEqual([
      true,
      true,
      true,
    ]);
  });
});

describe('useDialogLayer: leaving the document', () => {
  it.each(VARIANTS)(
    'should close an open %s dialog, with no box once connected again',
    async (_variant, modal) => {
      let closes = 0;
      host.addEventListener('close', () => {
        closes += 1;
      });
      await open(modal);
      host.remove();
      document.body.append(host);
      const state = [host.dialog.open, hasBox()];
      await nextFrame();
      await expect.poll(() => closes).toBe(1);
      await open(modal);

      expect([state, host.dialog.open, drawnAt()]).toEqual([
        [false, false],
        true,
        0,
      ]);
    },
  );

  it.each(VARIANTS)(
    'should close an open %s dialog that is appended to another parent',
    async (_variant, modal) => {
      let closes = 0;
      host.addEventListener('close', () => {
        closes += 1;
      });
      await open(modal);
      const place = document.createElement('div');
      document.body.append(place);
      place.append(host);
      const state = [host.dialog.open, isShown(), hasBox()];
      await expect.poll(() => closes).toBe(1);
      await nextFrame();

      expect([state, closes]).toEqual([[false, false, false], 1]);
    },
  );

  it.each(VARIANTS)(
    'should end the closing of a %s dialog, which opens again',
    async (_variant, modal) => {
      await open(modal);
      host.dialog.close();
      await closingAt(SLIDE / 4);
      host.remove();
      document.body.append(host);
      const state = [host.dialog.inert, hasBox()];
      await open(modal);

      expect([state, host.dialog.open, drawnAt()]).toEqual([
        [false, false],
        true,
        0,
      ]);
    },
  );
});

/** The layer and the dialog alone, which do nothing about a move. */
class PlainLayer extends HTMLElement {
  readonly layer: HTMLElement;
  readonly dialog: HTMLDialogElement;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.append(template.content.cloneNode(true));
    this.layer = root.querySelector<HTMLElement>('.layer')!;
    this.dialog = root.querySelector('dialog')!;
  }
}

customElements.define('test-plain-layer', PlainLayer);

describe.skipIf(!('moveBefore' in Element.prototype))(
  'useDialogLayer: moveBefore()',
  () => {
    function move(element: Element): void {
      const place = document.createElement('div');
      document.body.append(place);
      // Chromium draws the opening again in a parent that it hasn't styled yet.
      place.getBoundingClientRect();
      (
        place as unknown as { moveBefore: (node: Node, child: null) => void }
      ).moveBefore(element, null);
    }

    /** Whether the browser keeps an open layer shown through the move. */
    function isKept(modal: boolean): boolean {
      const plain = document.createElement('test-plain-layer') as PlainLayer;
      document.body.append(plain);
      plain.layer.showPopover();

      if (modal) {
        plain.dialog.showModal();
      } else {
        plain.dialog.show();
      }

      move(plain);
      const kept = plain.layer.matches(':popover-open');
      plain.remove();

      return kept;
    }

    it.each(VARIANTS)(
      'should keep a %s dialog open where the browser keeps its layer, and close it otherwise',
      async (_variant, modal) => {
        const kept = isKept(modal);
        let closes = 0;
        host.addEventListener('close', () => {
          closes += 1;
        });
        await open(modal);
        move(host);
        const state = [
          host.dialog.open,
          host.dialog.matches(':modal'),
          isShown(),
          hasBox(),
        ];
        await expect.poll(() => closes).toBe(kept ? 0 : 1);
        await nextFrame();

        expect([state, closes]).toEqual([
          [kept, kept && modal, kept, kept],
          kept ? 0 : 1,
        ]);

        if (!kept) {
          await open(modal);
        }

        expect([
          host.dialog.open,
          host.dialog.matches(':modal'),
          drawnAt(),
        ]).toEqual([true, modal, 0]);
      },
    );

    it.each(VARIANTS)(
      'should end the closing of a moved %s dialog',
      async (_variant, modal) => {
        await open(modal);
        host.dialog.close();
        await closingAt(SLIDE / 4);
        move(host);
        finish();
        await expect.poll(isShown).toBe(false);

        expect([hasBox(), host.dialog.inert]).toEqual([false, false]);
      },
    );
  },
);

describe('useDialogLayer: an opening while another popover opens or closes', () => {
  /** Calls `open` in the `beforetoggle` of a popover's change to `state`. */
  function openDuring(state: 'open' | 'closed', modal: boolean): unknown {
    const other = document.createElement('div');
    let result: unknown = 'opened';
    other.popover = 'manual';
    document.body.append(other);

    if (state === 'closed') {
      other.showPopover();
    }

    other.addEventListener('beforetoggle', ({ newState }) => {
      if (newState === state) {
        try {
          host.open(modal);
        } catch (error) {
          result = (error as DOMException).name;
        }
      }
    });
    other.togglePopover();

    return result;
  }

  describe.each(VARIANTS)('a %s dialog', (_variant, modal) => {
    it.each(['open', 'closed'] as const)(
      'should throw, and stay closed, at the change to %s',
      async (state) => {
        const result = openDuring(state, modal);
        const after = [host.dialog.open, isShown(), hasBox()];
        await open(modal);

        expect([result, after, host.dialog.open]).toEqual([
          'InvalidStateError',
          [false, false, false],
          true,
        ]);
      },
    );

    it('should throw, and go on closing, during its closing', async () => {
      host.style.setProperty('--slide', `${SLIDE * 10}ms`);
      await open(modal);
      host.dialog.close();
      await expect.poll(drawnAt, { timeout: 5000 }).toBeGreaterThan(0.1);
      const place = drawnAt();
      const result = openDuring('open', modal);
      await nextFrame();

      expect([
        result,
        host.dialog.open,
        isShown(),
        host.dialog.inert,
        host.dialog.popover,
      ]).toEqual(['InvalidStateError', false, true, true, null]);
      await expect.poll(drawnAt).toBeGreaterThan(place);

      finish();
      await expect.poll(isShown).toBe(false);
    });
  });
});

describe('useDialogLayer: the opening', () => {
  it.each(VARIANTS)(
    'should return focus from a %s dialog to the opener past a slotted autofocus',
    async (_variant, modal) => {
      inner.toggleAttribute('autofocus', true);
      await open(modal);
      inner.focus();
      host.dialog.close();

      expect(document.activeElement).toBe(opener);
    },
  );

  it.each(VARIANTS)(
    'should return focus from a %s dialog that closed and opened in one task',
    async (_variant, modal) => {
      inner.toggleAttribute('autofocus', true);
      await open(modal);
      host.dialog.close();
      opener.focus();
      const focused: unknown[] = [];
      host.addEventListener('focusin', () => {
        focused.push(host.dialog.open);
      });
      host.open(modal);
      host.dialog.close();

      expect([document.activeElement, focused.includes(false)]).toEqual([
        opener,
        false,
      ]);
    },
  );

  it('should move no focus and draw no motion with initial, and close with its motion', async () => {
    host.open(false, true);
    const opened = [
      host.dialog.open,
      document.activeElement,
      animations().length,
      drawnAt(),
      await drawn(),
    ];
    host.dialog.close();
    await closingAt(SLIDE / 4);

    expect([opened, drawnAt()]).toEqual([
      [true, opener, 0, 0, DIALOG],
      expect.closeTo(0.25, 1),
    ]);
  });

  it('should give a standard dialog’s place to the page under its pointer-events: none', async () => {
    await open(false);
    const at = () =>
      document.elementFromPoint(innerWidth - 80, innerHeight - 80);
    const before = at();
    host.style.pointerEvents = 'none';

    expect([before, at()]).toEqual([host, cover]);
  });

  it('should take no press beside a standard dialog', async () => {
    await open(false);

    expect(document.elementFromPoint(0, 0)).toBe(
      document.elementsFromPoint(0, 0).find((element) => element !== host),
    );
  });

  it('should draw the scrim in the color that the host gives the token', async () => {
    host.style.setProperty('--md-sys-color-scrim', 'rgb(10 20 30)');
    await open(true);

    expect(
      srgb(getComputedStyle(host.layer, '::backdrop').backgroundColor),
    ).toEqual([10, 20, 30, expect.closeTo(0.32, 2)]);
  });

  it('should draw nothing for the modal dialog’s own backdrop', async () => {
    await open(true);

    expect(
      srgb(getComputedStyle(host.dialog, '::backdrop').backgroundColor)[3],
    ).toBe(0);
  });
});

/** The width of the open in-page dialog. */
const WIDTH = 200;

const inPageStyles = new CSSStyleSheet();
inPageStyles.replaceSync(`
  :host { display: contents; }
  .layer:not(:popover-open) { display: contents; }
  .layer:not(:popover-open, .in-page) .host { display: none; }
  .host {
    box-sizing: border-box;
    margin: 0;
    border: 0;
    padding: 0;
    max-inline-size: none;
    max-block-size: none;
    display: block;
    overflow: clip;
    background: rgb(0 0 255);
    transition: inline-size var(--slide, ${SLIDE}ms) linear, translate ${SLIDE}ms linear;
  }
  .in-page .host { position: relative; flex: none; inline-size: 0; block-size: 100%; }
  .in-page .host[open] { inline-size: ${WIDTH}px; }
  .layer:popover-open .host { position: fixed; inset: 0 0 0 auto; inline-size: ${WIDTH}px; block-size: 100%; translate: 100%; }
  .layer:popover-open .host[open] { translate: 0; }
  @starting-style {
    .in-page .host[open] { inline-size: 0; }
    .layer:popover-open .host[open] { translate: 100%; }
  }
`);

class TestInPageLayer extends ControlledElement {
  readonly layer: HTMLElement;
  readonly dialog: HTMLDialogElement;
  readonly open: OpenDialogLayer;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [inPageStyles, layerStyles]);

    this.layer = root.querySelector<HTMLElement>('.layer')!;
    this.dialog = root.querySelector('dialog')!;
    useDialogEvents(this, this.dialog);
    this.open = useDialogLayer(this, this.layer, this.dialog, true);
  }
}

customElements.define('test-in-page-dialog-layer', TestInPageLayer);

describe('useDialogLayer: an in-page dialog', () => {
  let row: HTMLElement;
  let body: HTMLElement;
  const events: string[] = [];

  beforeEach(() => {
    host.remove();
    body = document.createElement('main');
    body.style.cssText = 'flex: 1; min-inline-size: 0;';
    row = document.createElement('div');
    row.style.cssText = 'display: flex; block-size: 300px;';
    host = document.createElement('test-in-page-dialog-layer') as TestLayer;
    host.append(inner);
    row.append(body, host);
    document.body.append(row);
    events.length = 0;

    for (const type of ['cancel', 'close']) {
      host.addEventListener(type, () => {
        events.push(type);
      });
    }
  });

  const width = () => host.dialog.getBoundingClientRect().width;
  /** The room that the page's layout gives the dialog. */
  const room = () =>
    row.getBoundingClientRect().width - body.getBoundingClientRect().width;
  /** How far outside the window the modal dialog is drawn, from 0 to 1. */
  const outside = () =>
    1 - (innerWidth - host.dialog.getBoundingClientRect().left) / WIDTH;

  it('should be a box of the page with the layer hidden, and hold its closing there', async () => {
    const closed = [hasBox(), room()];
    await open(false);
    const opened = [isShown(), room()];
    host.dialog.close();
    await closingAt(SLIDE / 4);
    const closing = [host.dialog.open, isShown(), room()];
    finish();
    await expect.poll(hasBox).toBe(false);

    expect([closed, opened, closing, room(), host.dialog.inert]).toEqual([
      [false, 0],
      [false, WIDTH],
      [false, false, expect.closeTo(WIDTH * 0.75, 0)],
      0,
      false,
    ]);
  });

  it('should have fired close and returned focus before the motion ends, and give the page the press', async () => {
    await open(false);
    inner.focus();
    host.dialog.close();
    const returned = document.activeElement;
    await closingAt(SLIDE / 4);
    await expect.poll(() => events).toEqual(['close']);
    inner.focus();
    const box = host.dialog.getBoundingClientRect();

    expect([
      returned,
      document.activeElement,
      document.elementFromPoint(box.left + 5, box.top + 5),
    ]).toEqual([opener, opener, row]);
  });

  it('should continue from its drawn place when it opens again during its closing', async () => {
    // Slow, so that a stalled frame changes little.
    host.style.setProperty('--slide', `${SLIDE * 10}ms`);
    await open(false);
    host.dialog.close();
    await expect.poll(width, { timeout: 5000 }).toBeLessThan(WIDTH * 0.8);
    const drawn = width();
    host.open(false);

    expect(Math.abs(width() - drawn)).toBeLessThan(WIDTH * 0.15);
    finish();
    await nextFrame();
    expect([host.dialog.open, host.dialog.inert, width()]).toEqual([
      true,
      false,
      WIDTH,
    ]);
  });

  it('should end the closing of the modal dialog, and open in the page from no width', async () => {
    await open(true);
    host.dialog.close();
    await closingAt(SLIDE / 4);
    host.open(false);

    expect([
      isShown(),
      host.dialog.matches(':modal'),
      width(),
      animations().length,
    ]).toEqual([false, false, 0, 1]);
  });

  it('should end its closing, and open the modal dialog from outside the window', async () => {
    await open(false);
    host.dialog.close();
    await closingAt(SLIDE / 4);
    host.open(true);

    expect([
      isShown(),
      host.dialog.matches(':modal'),
      room(),
      outside(),
    ]).toEqual([true, true, 0, 1]);
  });

  describe.each([
    ['modal', true],
    ['standard', false],
  ] as const)('a change to the %s dialog', (_variant, modal) => {
    it('should keep the focus and the caret, draw no motion and fire nothing', async () => {
      inner.value = 'abcdef';
      await open(!modal);
      inner.focus();
      inner.setSelectionRange(2, 2);
      host.dialog.returnValue = 'kept';
      host.open(modal);
      const state = [
        host.dialog.open,
        host.dialog.matches(':modal'),
        isShown(),
        room(),
        animations().length,
        host.dialog.inert,
      ];
      await nextFrame();
      await nextFrame();

      expect(state).toEqual([true, modal, modal, modal ? 0 : WIDTH, 0, false]);
      expect([
        document.activeElement,
        inner.selectionStart,
        host.dialog.returnValue,
        width(),
        events,
      ]).toEqual([inner, 2, 'kept', WIDTH, []]);
    });

    it('should stay open and draw no motion with an endless animation of the page', async () => {
      animatePart('1s infinite');
      await open(!modal);
      host.open(modal);

      expect([
        host.dialog.open,
        host.dialog.matches(':modal'),
        animations().length,
      ]).toEqual([true, modal, 0]);
    });

    it('should return focus to the opener and fire one close at a later close, in the same task too', async () => {
      await open(!modal);
      inner.focus();
      host.open(modal);
      host.dialog.close();
      const focused = document.activeElement;
      await closingAt(SLIDE / 4);
      const box = hasBox();
      finish();
      await expect.poll(hasBox).toBe(false);
      // The event comes in a task of its own, which can be later than a frame.
      await expect.poll(() => events.length).toBeGreaterThan(0);
      await nextFrame();
      await nextFrame();

      expect([focused, box, events]).toEqual([opener, true, ['close']]);
    });
  });

  it('should leave no element focused at a change to the standard dialog when none was', async () => {
    await open(true);
    inner.focus();
    inner.blur();
    host.open(false);

    expect(document.activeElement).toBe(document.body);
  });

  it('should leave an open dialog as it was when the change to the modal one is refused', async () => {
    const other = document.createElement('div');
    let result: unknown = 'opened';
    other.popover = 'manual';
    document.body.append(other);
    await open(false);
    inner.focus();
    other.addEventListener(
      'beforetoggle',
      () => {
        try {
          host.open(true);
        } catch (error) {
          result = (error as DOMException).name;
        }
      },
      { once: true },
    );
    other.showPopover();
    await nextFrame();

    expect([
      result,
      host.dialog.open,
      isShown(),
      width(),
      document.activeElement,
      events,
    ]).toEqual(['InvalidStateError', true, false, WIDTH, inner, []]);
  });

  it.each(['append', 'remove'])(
    'should stay open, with no motion, when the page moves it by %s',
    async (way) => {
      const place = document.createElement('div');
      place.style.cssText = row.style.cssText;
      document.body.append(place);
      await open(false);

      if (way === 'remove') {
        host.remove();
        await nextFrame();
      }

      place.append(host);
      const state = [host.dialog.open, width(), animations().length];
      await nextFrame();

      expect([state, width(), events]).toEqual([[true, WIDTH, 0], WIDTH, []]);
    },
  );

  it('should stay open, and give no error, when the page moves it with an endless animation of the page', async () => {
    const errors: string[] = [];
    const record = (event: ErrorEvent) => {
      event.preventDefault();
      errors.push(event.message);
    };
    const place = document.createElement('div');
    place.style.cssText = row.style.cssText;
    document.body.append(place);
    animatePart('1s infinite');
    await open(false);
    window.addEventListener('error', record);
    place.append(host);
    window.removeEventListener('error', record);

    expect([errors, host.dialog.open, width(), animations().length]).toEqual([
      [],
      true,
      WIDTH,
      0,
    ]);
  });

  it('should close the modal dialog when it leaves the document', async () => {
    await open(true);
    host.remove();
    row.append(host);
    const state = [host.dialog.open, hasBox()];
    await expect.poll(() => events).toEqual(['close']);
    await open(true);

    expect([state, host.dialog.matches(':modal')]).toEqual([
      [false, false],
      true,
    ]);
  });

  it('should end the closing of a dialog that leaves the document', async () => {
    await open(false);
    host.dialog.close();
    await closingAt(SLIDE / 4);
    host.remove();
    row.append(host);

    expect([hasBox(), host.dialog.inert]).toEqual([false, false]);
  });
});

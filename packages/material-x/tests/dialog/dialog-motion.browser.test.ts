/**
 * `repo:RD-151` property 11: `mx-dialog`'s fade, row D18 of
 * `.plan/dialog-1/dialog-plan.md` and #944's rows. Opening fades the dialog and
 * its scrim in on `expressive.default-effects`, and closing fades them out on
 * `expressive.fast-effects`, in every engine, after the close and under what was
 * opened over the dialog. Reduced motion keeps the durations.
 *
 * The closing dialog takes no press, so a row on what covers what during the
 * fade reads the drawn pixels.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import '../../src/snackbar/snackbar.ts';
import {
  capture,
  centreOf,
  clickCentre,
  nextFrame,
  setReducedMotion,
  settleAnimations,
  srgb,
} from '../browser.ts';
import {
  createDialog,
  createParagraph,
  open,
  type Dialog,
} from './dialog.fixtures.ts';

const ENTER = 'expressive.default-effects' as const;
const EXIT = 'expressive.fast-effects' as const;

type Motion = typeof ENTER | typeof EXIT;

function duration(motion: Motion): number {
  return Number.parseFloat(motionEffects[`${motion}.duration`]);
}

/**
 * The easing of `motion` as the engine's animations serialize it: WebKit's
 * rounds a `linear()` stop to two decimals, and its computed style doesn't.
 */
function easing(motion: Motion): string {
  return new KeyframeEffect(null, null, {
    easing: motionEffects[motion],
  }).getTiming().easing!;
}

type Transition = Readonly<{
  target: string;
  property: string;
  duration: unknown;
  easing: unknown;
}>;

/** Opens the dialog, and ends its entry. */
async function openSettled(dialog: Dialog): Promise<void> {
  await open(dialog);
  await settleAnimations(dialog.host);
}

/** The running transitions of the dialog's shadow tree, without the page's animations. */
function animations({ host }: Dialog): CSSTransition[] {
  return host
    .shadowRoot!.getAnimations()
    .filter((animation) => animation instanceof CSSTransition);
}

/**
 * The running transitions of the dialog and of the scrim, the layer's backdrop,
 * by target. WebKit gives the backdrop's effect the pseudo-element `""`.
 */
function transitions(dialog: Dialog): Transition[] {
  return animations(dialog)
    .map((animation) => {
      const effect = animation.effect as KeyframeEffect;
      const timing = effect.getTiming();
      let target = 'other';

      if (effect.target === dialog.dialog && effect.pseudoElement === null) {
        target = 'dialog';
      } else if (
        effect.target === dialog.layer &&
        ['', '::backdrop'].includes(effect.pseudoElement!)
      ) {
        target = 'scrim';
      }

      return {
        target,
        property: animation.transitionProperty,
        duration: timing.duration,
        easing: timing.easing,
      };
    })
    .sort((a, b) => a.target.localeCompare(b.target));
}

/** The fade of the dialog and of its scrim, on `motion`. */
function fades(motion: Motion): Transition[] {
  return ['dialog', 'scrim'].map((target) => ({
    target,
    property: 'opacity',
    duration: duration(motion),
    easing: easing(motion),
  }));
}

function opacityOf({ dialog }: Dialog): number {
  return Number(getComputedStyle(dialog).opacity);
}

function scrimOpacityOf({ layer }: Dialog): number {
  return Number(getComputedStyle(layer, '::backdrop').opacity);
}

function hasBox({ dialog }: Dialog): boolean {
  return dialog.getClientRects().length > 0;
}

function pauseFade(dialog: Dialog): void {
  for (const animation of animations(dialog)) {
    animation.pause();
    animation.currentTime = duration(EXIT) / 4;
  }
}

/**
 * Resolves once the exit has begun, with its fade paused partway. It is for a
 * close by the page's own call. A real press can return after the fade's end,
 * and takes `pauseExitOnClose`.
 */
async function pauseExit(dialog: Dialog): Promise<void> {
  await expect.poll(() => dialog.host.open).toBe(false);
  pauseFade(dialog);
}

/**
 * Pauses the coming exit's fade partway when the dialog closes, however long
 * the press that closes it takes to return. The observer's callback runs before
 * the next frame, so the fade hasn't run.
 */
function pauseExitOnClose(dialog: Dialog): void {
  const observer = new MutationObserver(() => {
    observer.disconnect();
    pauseFade(dialog);
  });
  observer.observe(dialog.dialog, { attributeFilter: ['open'] });
}

type Color = readonly number[];

const COVER: Color = [255, 0, 0];
const ABOVE: Color = [0, 200, 0];

/** The style of a square at the center of the window, inside each dialog. */
function square(color: Color): string {
  return `position: fixed; inset: 0; box-sizing: border-box; inline-size: 40px; block-size: 40px; margin: auto; border: 0; padding: 0; border-radius: 0; background: rgb(${color.join(' ')});`;
}

/**
 * A button of the page over its other content, 8px wide, at `left` and at the
 * middle of the window's height.
 */
function createCover(left: number): HTMLButtonElement {
  const cover = document.createElement('button');
  cover.style.cssText = `${square(COVER)} inset-inline: ${left}px auto; margin-inline: 0; inline-size: 8px; block-size: 8px; z-index: 10;`;
  document.body.append(cover);

  return cover;
}

/** A cover inside the open dialog's start padding, where only its fill is. */
function coverPadding({ dialog }: Dialog): HTMLButtonElement {
  return createCover(dialog.getBoundingClientRect().left + 8);
}

/** The color drawn at the center of `element`'s place, whatever covers it. */
async function drawnAt(element: HTMLElement): Promise<Color> {
  const { data, width, height } = await capture(element);
  const index = (Math.floor(height / 2) * width + Math.floor(width / 2)) * 4;

  return [...data.subarray(index, index + 3)];
}

function fillOf(element: Element): Color {
  return srgb(getComputedStyle(element).backgroundColor).slice(0, 3);
}

/** `color` at `alpha` over `under`. */
function over(color: Color, alpha: number, under: Color): Color {
  return under.map(
    (channel, index) => color[index]! * alpha + channel * (1 - alpha),
  );
}

/** The color of the fading dialog and its scrim over the cover. */
function fadedOverCover(dialog: Dialog): unknown[] {
  const [red, green, blue, alpha] = srgb(
    getComputedStyle(dialog.layer, '::backdrop').backgroundColor,
  );
  const scrim = over(
    [red!, green!, blue!],
    alpha! * scrimOpacityOf(dialog),
    COVER,
  );

  // Each engine rounds the two blends in its own way.
  return over(fillOf(dialog.dialog), opacityOf(dialog), scrim).map(
    (channel): unknown => expect.closeTo(channel, -1),
  );
}

/** Opens a square over the dialog, in the top layer. */
function openAbove(kind: 'dialog' | 'popover'): HTMLElement {
  const element = document.createElement(kind === 'dialog' ? 'dialog' : 'div');
  element.style.cssText = square(ABOVE);
  document.body.append(element);

  if (element instanceof HTMLDialogElement) {
    element.showModal();
  } else {
    element.popover = 'manual';
    element.showPopover();
  }

  return element;
}

const LAYOUTS = [
  ['basic', undefined],
  ['full-screen', 'full-screen'],
] as const;

type Closing = readonly [
  way: string,
  close: (dialog: Dialog) => Promise<void> | void,
];

const CLOSINGS: readonly Closing[] = [
  ['close()', ({ host }) => host.close()],
  ['requestClose()', ({ host }) => host.requestClose()],
  ['Escape', async () => await userEvent.keyboard('{Escape}')],
];

const CLICK_OUTSIDE: Closing = [
  'a click outside with closedby="any"',
  async () => {
    await commands.pointerPress(4, 4);
    await commands.pointerRelease();
  },
];

describe('mx-dialog fade (D18)', () => {
  it('should fade the dialog and its scrim in on opening, and animate nothing else', async () => {
    const dialog = await createDialog();
    dialog.host.showModal();

    expect(transitions(dialog)).toEqual(fades(ENTER));
  });

  it('should fade the dialog and its scrim out on closing, and animate nothing else', async () => {
    const dialog = await createDialog();
    await openSettled(dialog);
    dialog.host.close();

    expect(transitions(dialog)).toEqual(fades(EXIT));
  });

  it(
    'should keep the durations under reduced motion',
    { tags: ['playwright'] },
    async () => {
      await setReducedMotion(true);
      const dialog = await createDialog();
      dialog.host.showModal();
      const entered = transitions(dialog);
      await settleAnimations(dialog.host);
      dialog.host.close();

      expect([entered, transitions(dialog)]).toEqual([
        fades(ENTER),
        fades(EXIT),
      ]);
    },
  );
});

describe.each(LAYOUTS)('mx-dialog exit, %s layout (#944)', (name, layout) => {
  // A full-screen dialog leaves no window outside it to click.
  it.each(name === 'basic' ? [...CLOSINGS, CLICK_OUTSIDE] : CLOSINGS)(
    'should draw the fading dialog at its place, above the page, and then nothing, on %s',
    async (_way, close) => {
      const dialog = await createDialog({ layout });
      dialog.host.setAttribute('closedby', 'any');
      await openSettled(dialog);
      const box = dialog.dialog.getBoundingClientRect().toJSON();
      const cover = coverPadding(dialog);
      pauseExitOnClose(dialog);
      await close(dialog);
      await expect.poll(() => dialog.host.open).toBe(false);

      const opacity = opacityOf(dialog);
      const scrim = scrimOpacityOf(dialog);
      expect([opacity > 0 && opacity < 1, scrim > 0 && scrim < 1]).toEqual([
        true,
        true,
      ]);
      expect(dialog.dialog.getBoundingClientRect().toJSON()).toEqual(box);
      expect(await drawnAt(cover)).toEqual(fadedOverCover(dialog));

      await settleAnimations(dialog.host);
      await expect.poll(() => hasBox(dialog)).toBe(false);
    },
  );

  it('should have closed, fired close and returned focus before the fade ends, and leave each press and the focus to the page', async () => {
    const dialog = await createDialog({ layout });
    let closes = 0;
    dialog.host.addEventListener('close', () => {
      closes += 1;
    });
    await openSettled(dialog);
    const cover = coverPadding(dialog);
    dialog.host.close();
    await pauseExit(dialog);
    await expect.poll(() => closes).toBe(1);
    const returned = document.activeElement;
    dialog.actions[0]!.focus();
    const focused = document.activeElement;
    const targets: unknown[] = [];
    const record = ({ target }: Event) => {
      targets.push(target);
    };
    document.addEventListener('click', record);
    await clickCentre(cover);
    await commands.pointerPress(
      ...centreOf(dialog.actions[0]!.shadowRoot!.querySelector('.host')!),
    );
    await commands.pointerRelease();
    await nextFrame();
    document.removeEventListener('click', record);

    expect([
      dialog.host.open,
      hasBox(dialog),
      returned,
      focused,
      targets.length,
      targets[0],
      dialog.host.contains(targets[1] as Node),
    ]).toEqual([false, true, dialog.opener, dialog.opener, 2, cover, false]);
  });

  it('should have a box during the fade, and none after it, with an endless animation of the page on its part', async () => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes page-pulse { from { opacity: 1; } to { opacity: 0.9; } }
      mx-dialog::part(impl) { animation: page-pulse 300ms infinite alternate; }
    `;
    document.body.append(style);
    const dialog = await createDialog({ layout });
    await openSettled(dialog);
    dialog.host.close();
    await pauseExit(dialog);
    await nextFrame();
    const during = hasBox(dialog);
    await settleAnimations(dialog.host);

    expect(during).toBe(true);
    await expect.poll(() => hasBox(dialog)).toBe(false);
  });
});

describe('mx-dialog exit at its size limits, basic layout (#944)', () => {
  it('should keep its box during the fade', async () => {
    await page.viewport(1280, 720);
    const dialog = await createDialog({ content: createParagraph(200) });
    await openSettled(dialog);
    const box = dialog.dialog.getBoundingClientRect();
    dialog.host.close();
    await pauseExit(dialog);

    // The widest container, and the window's height less its two 56px margins.
    expect([box.width, box.height]).toEqual([560, 720 - 2 * 56]);
    expect(dialog.dialog.getBoundingClientRect().toJSON()).toEqual(
      box.toJSON(),
    );
  });
});

describe('mx-dialog exit under what is open over it (#944)', () => {
  it('should fade out under a modal dialog that was opened over it', async () => {
    const dialog = await createDialog();
    await openSettled(dialog);
    const above = openAbove('dialog');
    dialog.host.close();
    await pauseExit(dialog);

    expect([hasBox(dialog), await drawnAt(above)]).toEqual([true, ABOVE]);
  });

  it('should fade out under an mx-snackbar that was opened over it', async () => {
    const dialog = await createDialog({ content: createParagraph(20) });
    await openSettled(dialog);
    const snackbar = document.createElement('mx-snackbar');
    snackbar.textContent = 'Draft saved';
    document.body.append(snackbar);
    snackbar.show();
    const container = snackbar.shadowRoot!.querySelector<HTMLElement>('.host')!;
    // At the center of the window, over the dialog.
    container.style.inset = '0';
    container.style.margin = 'auto';
    await settleAnimations(snackbar);
    const { left } = container.getBoundingClientRect();
    // Before the snackbar's text.
    const cover = createCover(left + 4);
    dialog.host.close();
    await pauseExit(dialog);

    expect(left).toBeGreaterThan(dialog.dialog.getBoundingClientRect().left);
    expect([hasBox(dialog), await drawnAt(cover)]).toEqual([
      true,
      fillOf(container),
    ]);
  });

  it('should fade out under a modal dialog that opens during the fade', async () => {
    const dialog = await createDialog();
    await openSettled(dialog);
    dialog.host.close();
    await pauseExit(dialog);
    const above = openAbove('dialog');

    expect([hasBox(dialog), await drawnAt(above)]).toEqual([true, ABOVE]);
  });
});

describe('mx-dialog exit cut short (#944)', () => {
  // The fade runs on, because Firefox doesn't start a transition from the drawn
  // value of a paused one.
  it('should open again from what is drawn, over what was opened over it, on showModal() during the fade', async () => {
    const dialog = await createDialog();
    // Slow, so that a stalled frame changes little.
    for (const fade of ['--_exit', '--_scrim-exit']) {
      dialog.host.style.setProperty(`${fade}-duration`, '4000ms');
      dialog.host.style.setProperty(`${fade}-easing`, 'linear');
    }

    await openSettled(dialog);
    const cover = coverPadding(dialog);
    const popover = openAbove('popover');
    popover.style.inlineSize = '100%';
    popover.style.blockSize = '100%';
    dialog.host.close();
    await expect
      .poll(() => opacityOf(dialog), { timeout: 5000 })
      .toBeLessThan(0.7);
    const drawn = opacityOf(dialog);
    dialog.host.showModal();
    const reopened = opacityOf(dialog);
    await expect.poll(() => opacityOf(dialog)).toBeGreaterThan(drawn);
    await settleAnimations(dialog.host);
    await nextFrame();

    expect(drawn).toBeGreaterThan(0);
    expect(Math.abs(reopened - drawn)).toBeLessThan(0.15);
    expect([
      dialog.host.open,
      hasBox(dialog),
      dialog.dialog.inert,
      opacityOf(dialog),
      await drawnAt(cover),
    ]).toEqual([true, true, false, 1, fillOf(dialog.dialog)]);
  });

  it('should have no box, and have fired one close, once removed during the fade and connected again, and open as before', async () => {
    const dialog = await createDialog();
    let closes = 0;
    dialog.host.addEventListener('close', () => {
      closes += 1;
    });
    await openSettled(dialog);
    const box = dialog.dialog.getBoundingClientRect().toJSON();
    dialog.host.close();
    await pauseExit(dialog);
    dialog.host.remove();
    document.body.append(dialog.host);
    const connected = hasBox(dialog);
    await expect.poll(() => closes).toBe(1);
    await nextFrame();
    const fired = closes;
    await openSettled(dialog);

    expect([
      connected,
      fired,
      dialog.dialog.matches(':modal'),
      opacityOf(dialog),
      dialog.dialog.getBoundingClientRect().toJSON(),
    ]).toEqual([false, 1, true, 1, box]);
  });
});

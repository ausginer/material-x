/**
 * `repo:RD-155`: the tooltips' visual rows, V1 to V8 of
 * `.plan/tooltip-1/tooltip-plan.md`. Each row captures a frame that holds the
 * anchor and the open tooltip, which the top layer draws over it.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import navigationIconsFontUrl from '../support/fonts/navigation-icons.woff2?url';
import {
  createRichTooltip,
  createTooltip,
  type AnyTooltip,
  type RichOptions,
} from './tooltip.fixtures.ts';

/** The family of the vendored font that holds `settings`. */
const SETTINGS_FAMILY = 'Navigation Icons';

const ICON_BUTTON = `<mx-icon-button aria-label="Settings"><mx-icon style="--md-icon-font: '${SETTINGS_FAMILY}'">settings</mx-icon></mx-icon-button>`;

/** The long text of figure `specs-3`. */
const LONG_TEXT =
  'Grant value is calculated using the closing stock price from the day before the grant date. Amounts do not reflect tax witholdings.';

/** The content of figure `specs-7`. */
const RICH: RichOptions = {
  subhead: 'Rich tooltip',
  text: 'Rich tooltips bring attention to a particular element of feature that warrants a person’s focus.',
  actions: ['Action', 'Action'],
};

type FrameOptions = Readonly<{
  width: number;
  height: number;
  /** Where the anchor is in the frame: centred, or at its block start. */
  place?: 'center' | 'start' | 'corner';
  dir?: 'ltr' | 'rtl';
}>;

/**
 * A white frame at the window's top start corner, which holds the anchors.
 * The top layer draws each tooltip over it.
 */
function createFrame({
  width,
  height,
  place = 'center',
  dir = 'ltr',
}: FrameOptions): HTMLElement {
  const frame = document.createElement('div');
  frame.dataset['testid'] = 'frame';
  frame.dir = dir;
  frame.style.cssText = [
    'position: fixed',
    'inset-block-start: 0',
    'inset-inline-start: 0',
    `inline-size: ${width}px`,
    `block-size: ${height}px`,
    'box-sizing: border-box',
    'display: flex',
    'gap: 16px',
    'background: white',
    place === 'center'
      ? 'align-items: center; justify-content: center'
      : place === 'start'
        ? 'align-items: flex-start; justify-content: center'
        : 'align-items: flex-start; justify-content: flex-start; padding: 24px',
  ].join(';');
  document.body.append(frame);

  return frame;
}

/** Ends the entry of each tooltip and of its slotted elements. */
async function settle(...hosts: readonly AnyTooltip[]): Promise<void> {
  await nextFrame();
  await Promise.all(
    hosts
      .flatMap((host) => [host, ...host.querySelectorAll('*')])
      .map(async (element) => await settleAnimations(element as HTMLElement)),
  );
  await whenFontsReady();
  await nextFrame();
}

/** A plain tooltip around an icon button, shown. */
async function showPlain(
  frame: HTMLElement,
  text = 'Settings',
): Promise<AnyTooltip> {
  const host = await createTooltip(ICON_BUTTON, text, frame);
  host.show();
  await settle(host);

  return host;
}

/** A rich tooltip around an `mx-button`, shown. */
async function showRich(
  frame: HTMLElement,
  options: RichOptions = RICH,
): Promise<AnyTooltip> {
  const host = await createRichTooltip(options, frame);
  host.show();
  await settle(host);

  return host;
}

describe('mx-tooltip visual regression', () => {
  beforeAll(async () => {
    document.fonts.add(
      await new FontFace(
        SETTINGS_FAMILY,
        `url(${navigationIconsFontUrl})`,
      ).load(),
    );
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
    await page.viewport(1280, 720);
  });

  it('should match a plain tooltip above an icon button (V1)', async () => {
    await showPlain(createFrame({ width: 240, height: 120 }));

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tooltip-plain.png');
  });

  it('should match a plain tooltip below an icon button at the window’s top edge (V2)', async () => {
    await showPlain(createFrame({ width: 240, height: 120, place: 'start' }));

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tooltip-plain-below.png');
  });

  it('should match a plain tooltip with a long text (V3)', async () => {
    await showPlain(createFrame({ width: 400, height: 200 }), LONG_TEXT);

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tooltip-plain-long.png');
  });

  it('should match a rich tooltip with a subhead, a text and two actions (V4)', async () => {
    await showRich(createFrame({ width: 520, height: 320, place: 'corner' }));

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tooltip-rich.png');
  });

  it('should match a rich tooltip with a text and one action (V5)', async () => {
    await showRich(createFrame({ width: 520, height: 320, place: 'corner' }), {
      subhead: null,
      text: RICH.text,
      actions: ['Action'],
    });

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tooltip-rich-one-action.png');
  });

  it('should match a rich tooltip right to left (V6)', async () => {
    await showRich(
      createFrame({ width: 520, height: 320, place: 'corner', dir: 'rtl' }),
      { ...RICH, dir: 'rtl' },
    );

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tooltip-rich-rtl.png');
  });

  it('should match a rich tooltip with its first action focused by Tab (V7)', async () => {
    const frame = createFrame({ width: 520, height: 320, place: 'corner' });
    // Outside the frame, which is fixed, so the button moves nothing in it.
    const before = document.createElement('button');
    before.textContent = 'Before';
    document.body.prepend(before);
    const host = await createRichTooltip(RICH, frame);
    before.focus();
    // Tab onto the anchor shows the tooltip, and Tab reaches its first action.
    await userEvent.keyboard(TAB);
    await userEvent.keyboard(TAB);
    await settle(host);

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tooltip-rich-action-focused.png');
  });

  it('should match a plain and a rich tooltip in forced colors (V8)', async () => {
    await commands.emulateForcedColors(true);
    const frame = createFrame({ width: 640, height: 320, place: 'corner' });
    // The persistent rich tooltip is an `auto` popover, which the plain
    // tooltip's `hint` popover leaves open. The plain anchor is at the frame's
    // inline end, clear of the rich tooltip, which is at most 320px wide.
    const rich = await createRichTooltip({ ...RICH, persistent: true }, frame);
    const plain = await createTooltip(ICON_BUTTON, 'Settings', frame);
    plain.style.marginInlineStart = 'auto';
    plain.style.alignSelf = 'center';
    rich.show();
    plain.show();
    await settle(rich, plain);

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tooltip-forced-colors.png');
  });
});

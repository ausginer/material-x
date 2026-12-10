/**
 * `repo:RD-154`: the chips' visual rows, V1 to V11 of
 * `.plan/chip-1/chip-plan.md`.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import '../../src/chip/assist-chip.ts';
import '../../src/chip/chip-set.ts';
import '../../src/chip/filter-chip.ts';
import '../../src/chip/input-chip.ts';
import '../../src/chip/suggestion-chip.ts';
import '../../src/icon/icon.ts';
import {
  nextFrame,
  nextPaint,
  settleAnimations,
  slotChanged,
  whenFontsReady,
} from '../browser.ts';
import menuIconsFontUrl from '../support/fonts/menu-icons.ttf?url';

/** The family of the vendored font that holds `content_copy`. */
const ICON_FAMILY = 'Menu Icons';

/** A leading icon whose glyph differs from the filter chip's checkmark. */
const ICON = `<mx-icon slot="icon" aria-hidden="true" style="--md-icon-font: '${ICON_FAMILY}'">content_copy</mx-icon>`;

/**
 * A circular person's picture: a two-tone square, so that the avatar's circle
 * and its 24px box show in the image. A data URL keeps it offline.
 */
const AVATAR_SOURCE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#6750a4"/><circle cx="12" cy="10" r="5" fill="#eaddff"/></svg>',
)}`;

const AVATAR = `<img slot="avatar" alt="" src="${AVATAR_SOURCE}" />`;

/** A set of filter chips: selected without an icon, selected with one, unselected. */
function filterSet(attributes = ''): string {
  return `<mx-chip-set aria-label="Filter by type"><mx-filter-chip ${attributes} selected>Images</mx-filter-chip><mx-filter-chip ${attributes} selected>${ICON}Documents</mx-filter-chip><mx-filter-chip ${attributes}>Videos</mx-filter-chip></mx-chip-set>`;
}

/** A set of an input chip with an avatar and one without. */
const INPUT_SET = `<mx-chip-set aria-label="Recipients"><mx-input-chip removelabel="Remove Ping Qiang">${AVATAR}Ping Qiang</mx-input-chip><mx-input-chip removelabel="Remove Alex Rivera">Alex Rivera</mx-input-chip></mx-chip-set>`;

function createFixture(name: string, html: string, style = ''): HTMLElement {
  const fixture = document.createElement('div');
  fixture.className = 'mx-test-fixture';
  fixture.dataset['testid'] = name;
  fixture.style.cssText = style;
  fixture.innerHTML = html;
  document.body.append(fixture);
  return fixture;
}

/**
 * Lets the sets read their slots, the fonts and the avatars load, and ends
 * the animations in each chip's shadow root, which the fixture's rule doesn't
 * reach.
 */
async function settle(fixture: HTMLElement): Promise<void> {
  await slotChanged();
  await Promise.all(
    [...fixture.querySelectorAll('img')].map(async (image) => {
      await image.decode();
    }),
  );
  await whenFontsReady();
  await Promise.all(
    [...fixture.querySelectorAll<HTMLElement>('*')].map(settleAnimations),
  );
  await nextFrame();
}

async function capture(fixture: HTMLElement): Promise<void> {
  await settle(fixture);
  const name = fixture.dataset['testid']!;
  await expect.element(page.getByTestId(name)).toMatchScreenshot(`${name}.png`);
}

/** The element that has focus, inside the shadow trees that hold it. */
function deepActiveElement(): Element | null {
  let active = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }

  return active;
}

function removeButtonOf(chip: Element): Element {
  return chip.shadowRoot!.querySelector('.remove')!;
}

beforeAll(async () => {
  document.fonts.add(
    await new FontFace(ICON_FAMILY, `url(${menuIconsFontUrl})`).load(),
  );
});

afterEach(async () => {
  await commands.emulateForcedColors(false);
});

describe('chips visual regression', () => {
  it('should match a flat assist chip with an icon (V1)', async () => {
    await capture(
      createFixture(
        'chip-assist-flat',
        `<mx-assist-chip>${ICON}Copy link</mx-assist-chip>`,
      ),
    );
  });

  it('should match an elevated assist chip with an icon (V2)', async () => {
    await capture(
      createFixture(
        'chip-assist-elevated',
        `<mx-assist-chip elevated>${ICON}Copy link</mx-assist-chip>`,
      ),
    );
  });

  it('should match a flat suggestion chip without an icon (V3)', async () => {
    await capture(
      createFixture(
        'chip-suggestion-flat',
        '<mx-suggestion-chip>Sounds good</mx-suggestion-chip>',
      ),
    );
  });

  it('should match a set of flat filter chips, selected and unselected (V4)', async () => {
    await capture(createFixture('chip-filter-set', filterSet()));
  });

  it('should match a set of elevated filter chips, selected and unselected (V5)', async () => {
    await capture(
      createFixture('chip-filter-set-elevated', filterSet('elevated')),
    );
  });

  it('should match input chips with and without an avatar (V6)', async () => {
    await capture(createFixture('chip-input-set', INPUT_SET));
  });

  it('should match input chips with and without an avatar right to left (V7)', async () => {
    const fixture = createFixture('chip-input-set-rtl', INPUT_SET);
    fixture.dir = 'rtl';
    await capture(fixture);
  });

  it('should match a wrapped set with an input chip remove button focused by the arrows (V8)', async () => {
    const fixture = createFixture(
      'chip-set-wrapped-focused',
      `<mx-chip-set aria-label="Trip"><mx-assist-chip>${ICON}Copy link</mx-assist-chip><mx-filter-chip selected>Flights</mx-filter-chip><mx-input-chip removelabel="Remove Ping Qiang">${AVATAR}Ping Qiang</mx-input-chip><mx-suggestion-chip>Hotels nearby</mx-suggestion-chip></mx-chip-set>`,
      'inline-size: 300px;',
    );
    const input = fixture.querySelector('mx-input-chip')!;
    await settle(fixture);
    await nextPaint();

    await userEvent.tab();

    for (let step = 0; step < 3; step += 1) {
      // oxlint-disable-next-line no-await-in-loop -- each key moves from the last
      await userEvent.keyboard('{ArrowRight}');
    }

    expect(
      deepActiveElement(),
      'the arrows from the assist chip should land on the input chip remove button',
    ).toBe(removeButtonOf(input));

    await capture(fixture);
  });

  it('should match disabled assist, selected filter and input chips (V9)', async () => {
    await capture(
      createFixture(
        'chip-disabled',
        `<mx-assist-chip disabled>${ICON}Copy link</mx-assist-chip><mx-filter-chip disabled selected>Images</mx-filter-chip><mx-input-chip disabled removelabel="Remove Ping Qiang">${AVATAR}Ping Qiang</mx-input-chip>`,
      ),
    );
  });

  it('should match filter chips and an elevated assist chip in forced colors (V10)', async () => {
    await commands.emulateForcedColors(true);
    await capture(
      createFixture(
        'chip-forced-colors',
        `${filterSet()}<mx-assist-chip elevated>${ICON}Copy link</mx-assist-chip>`,
      ),
    );
  });

  it('should match a remove-only input chip focused by Tab beside an input chip (V11)', async () => {
    const fixture = createFixture(
      'chip-remove-only-focused',
      '<mx-chip-set aria-label="Tags"><mx-input-chip removeonly removelabel="Remove travel">Travel</mx-input-chip><mx-input-chip removelabel="Remove Alex Rivera">Alex Rivera</mx-input-chip></mx-chip-set>',
    );
    const removeOnly = fixture.querySelector('mx-input-chip')!;
    await settle(fixture);
    await nextPaint();

    await userEvent.tab();

    expect(
      deepActiveElement(),
      'Tab should land on the remove-only chip remove button',
    ).toBe(removeButtonOf(removeOnly));

    await capture(fixture);
  });
});

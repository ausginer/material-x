import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import '../../src/card/card.ts';
import '../../src/checkbox/checkbox.ts';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/icon/icon.ts';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-item.ts';
import '../../src/list/list-link-item.ts';
import '../../src/list/list.ts';
import '../../src/list/sortable-list.ts';
import '../../src/loading-indicator/loading-indicator.ts';
import '../../src/menu/menu-item.ts';
import '../../src/menu/menu.ts';
import '../../src/navigation/navigation-bar.ts';
import '../../src/navigation/navigation-item.ts';
import '../../src/select/option.ts';
import '../../src/select/select.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import {
  contextResolved,
  nextFrame,
  settleAnimations,
  whenFontsReady,
} from '../browser.ts';
import arrowFontUrl from '../support/fonts/keyboard-arrow-down.ttf?url';

/**
 * `repo:RD-123`'s images: each family under forced colors, the emulation's
 * light palette. Icons draw in the shared subset, which holds `check` and the
 * checkbox's marks. The split button's arrow draws in `keyboard-arrow-down.ttf`.
 */
const ARROW_FAMILY = 'Keyboard Arrow Down';

const ICON = '<mx-icon aria-hidden="true">check</mx-icon>';

function createFixture(name: string, html: string, style = ''): HTMLElement {
  const fixture = document.createElement('div');
  fixture.className = 'mx-test-fixture';
  fixture.dataset['testid'] = name;
  fixture.style.cssText = `display: flex; flex-wrap: wrap; gap: 16px; align-items: start; padding: 12px; inline-size: 720px; ${style}`;
  fixture.innerHTML = html;
  document.body.append(fixture);
  return fixture;
}

/** Emulates forced colors, and captures the fixture once it has settled. */
async function capture(fixture: HTMLElement): Promise<void> {
  await commands.emulateForcedColors(true);
  await contextResolved();
  await whenFontsReady();
  await Promise.all(
    [...fixture.querySelectorAll<HTMLElement>('*')].map(settleAnimations),
  );
  await nextFrame();

  const name = fixture.dataset['testid']!;

  await expect.element(page.getByTestId(name)).toMatchScreenshot(`${name}.png`);
}

function repeat(
  values: readonly string[],
  render: (value: string) => string,
): string {
  return values.map(render).join('');
}

const BUTTON_COLORS = [
  '',
  'color="tonal"',
  'color="elevated"',
  'color="outlined"',
  'color="text"',
];
const ICON_BUTTON_COLORS = [
  '',
  'color="tonal"',
  'color="outlined"',
  'color="standard"',
];
const SWITCH_COLORS = [
  '',
  'color="tonal"',
  'color="elevated"',
  'color="outlined"',
];

beforeAll(async () => {
  const arrow = new FontFace(ARROW_FAMILY, `url(${arrowFontUrl})`);
  document.fonts.add(await arrow.load());
});

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  await commands.emulateForcedColors(false);
});

describe('forced colors visual regression', () => {
  it.each(['', 'disabled'])(
    'should match the buttons and the icon buttons in every color %s',
    async (disabled) => {
      const fixture = createFixture(
        `forced-colors-buttons${disabled ? '-disabled' : ''}`,
        `${repeat(
          BUTTON_COLORS,
          (color) => `<mx-button ${color} ${disabled}>Button</mx-button>`,
        )}<mx-link-button href="#x" ${disabled}>Link</mx-link-button>${repeat(
          ICON_BUTTON_COLORS,
          (color) =>
            `<mx-icon-button ${color} ${disabled} aria-label="Check">${ICON}</mx-icon-button>`,
        )}`,
      );

      await capture(fixture);
    },
  );

  it.each(['', 'disabled'])(
    'should match the switch buttons unchecked and checked, in every color %s',
    async (disabled) => {
      const fixture = createFixture(
        `forced-colors-switch-buttons${disabled ? '-disabled' : ''}`,
        repeat(
          SWITCH_COLORS,
          (color) =>
            `<mx-switch-button ${color} ${disabled}>Off</mx-switch-button><mx-switch-button ${color} ${disabled} checked>On</mx-switch-button>`,
        ) +
          repeat(
            ICON_BUTTON_COLORS,
            (color) =>
              `<mx-switch-icon-button ${color} ${disabled} aria-label="Off">${ICON}</mx-switch-icon-button><mx-switch-icon-button ${color} ${disabled} checked aria-label="On">${ICON}</mx-switch-icon-button>`,
          ),
      );

      await capture(fixture);
    },
  );

  it('should match the connected button group and the open split button', async () => {
    const fixture = createFixture(
      'forced-colors-group-and-split',
      '<mx-connected-button-group value="b"><mx-switch-button value="a">Day</mx-switch-button><mx-switch-button value="b">Week</mx-switch-button><mx-switch-button value="c">Month</mx-switch-button></mx-connected-button-group>' +
        `<mx-split-button secondarylabel="More" style="--md-icon-font: ${ARROW_FAMILY}">Save</mx-split-button>` +
        `<mx-split-button open secondarylabel="More" style="--md-icon-font: ${ARROW_FAMILY}">Save</mx-split-button>`,
    );

    await capture(fixture);
  });

  it.each(['', 'disabled'])(
    'should match the link icon buttons in every color %s',
    async (disabled) => {
      const fixture = createFixture(
        `forced-colors-link-icon-buttons${disabled ? '-disabled' : ''}`,
        repeat(
          ICON_BUTTON_COLORS,
          (color) =>
            `<mx-link-icon-button ${color} ${disabled} href="#x" aria-label="Check">${ICON}</mx-link-icon-button>`,
        ),
      );

      await capture(fixture);
    },
  );

  it('should match the link FABs in every color, size and extended form', async () => {
    // A link FAB has no disabled state.
    const fab = (attributes: string) =>
      `<mx-link-fab ${attributes} href="#x" aria-label="Add"><mx-icon slot="icon" aria-hidden="true">check</mx-icon>${attributes.startsWith('extended') ? 'Create' : ''}</mx-link-fab>`;
    const fixture = createFixture(
      'forced-colors-link-fabs',
      repeat(
        ['', 'color="primary"', 'color="secondary"'],
        (color) => fab(color) + fab(`${color} tonal`),
      ) +
        repeat(
          [
            'size="medium"',
            'size="large"',
            'extended="closed"',
            'extended="open"',
          ],
          fab,
        ),
    );

    await capture(fixture);
  });

  it('should match the FABs in every color, size and extended form', async () => {
    // A FAB draws its icon alone, and an extended FAB its label too.
    const fab = (attributes: string) =>
      `<mx-fab ${attributes} aria-label="Add"><mx-icon slot="icon" aria-hidden="true">check</mx-icon>${attributes.startsWith('extended') ? 'Create' : ''}</mx-fab>`;
    const fixture = createFixture(
      'forced-colors-fabs',
      repeat(
        ['', 'color="primary"', 'color="secondary"'],
        (color) => fab(color) + fab(`${color} tonal`),
      ) +
        repeat(
          [
            'size="medium"',
            'size="large"',
            'extended="closed"',
            'extended="open"',
            'disabled',
          ],
          fab,
        ),
    );

    await capture(fixture);
  });

  it('should match the checkbox in each state', async () => {
    const fixture = createFixture(
      'forced-colors-checkboxes',
      repeat(['', 'error', 'disabled'], (variant) =>
        repeat(
          ['', 'checked', 'indeterminate'],
          (state) =>
            `<mx-checkbox ${variant} ${state} aria-label="Agree"></mx-checkbox>`,
        ),
      ),
    );

    await capture(fixture);
  });

  function field(tag: string, attributes: string): string {
    const options =
      tag === 'mx-select'
        ? '<mx-option>Apple</mx-option><mx-option>Banana</mx-option>'
        : '';

    return `<${tag} ${attributes} style="inline-size: 200px"><span slot="label">Label</span><span slot="support">Supporting text</span>${options}</${tag}>`;
  }

  const FIELD_TAGS = ['mx-text-field', 'mx-multiline-text-field', 'mx-select'];

  it.each(['', 'outlined'])(
    'should match the %s fields at rest, with error and disabled',
    async (variant) => {
      const fixture = createFixture(
        `forced-colors-fields${variant ? `-${variant}` : ''}`,
        repeat(FIELD_TAGS, (tag) =>
          repeat(['', 'error', 'disabled'], (state) =>
            field(tag, `${variant} ${state}`),
          ),
        ),
      );

      await capture(fixture);
    },
  );

  describe.each(['mx-text-field', 'mx-select'])('%s', (tag) => {
    it.each([
      ['', ''],
      ['', 'error'],
      ['outlined', ''],
      ['outlined', 'error'],
    ])('should match the focused field %s %s', async (variant, error) => {
      const name = ['forced-colors', tag, variant, error, 'focused']
        .filter(Boolean)
        .join('-');
      const fixture = createFixture(name, field(tag, `${variant} ${error}`));
      (fixture.firstElementChild as HTMLElement).focus();

      await capture(fixture);
    });
  });

  it('should match the open select with a selected, an active and a disabled option', async () => {
    const fixture = createFixture(
      'forced-colors-select-open',
      '<mx-select value="b" style="inline-size: 200px"><span slot="label">Fruit</span><mx-option value="a">Apple</mx-option><mx-option value="b">Banana</mx-option><mx-option value="c" disabled>Cherry</mx-option><mx-option value="d">Date</mx-option></mx-select>',
      'block-size: 320px',
    );
    (fixture.firstElementChild as HTMLElement).focus();
    // Opens on Banana, the selected option, and moves past Cherry, which is
    // disabled, to Date.
    await userEvent.keyboard('{Enter}{ArrowDown}');

    await capture(fixture);
  });

  it('should match the open menu with a disabled item', async () => {
    const fixture = createFixture(
      'forced-colors-menu-open',
      '<mx-menu style="inset: 24px auto auto 24px; inline-size: 240px"><mx-menu-item>Cut</mx-menu-item><mx-menu-item>Copy</mx-menu-item><mx-menu-item disabled>Delete</mx-menu-item></mx-menu>',
      'block-size: 240px',
    );
    const menu = fixture.firstElementChild as HTMLElement;
    const toggled = new Promise((resolve) => {
      menu.addEventListener('toggle', resolve, { once: true });
    });
    menu.showPopover();
    await toggled;

    for (const animation of menu.getAnimations()) {
      animation.finish();
    }

    // Opening focuses the first item, which the engines draw a ring around.
    (document.activeElement as HTMLElement | null)?.blur();

    await capture(fixture);
  });

  it('should match the cards', async () => {
    const fixture = createFixture(
      'forced-colors-cards',
      repeat(
        ['', 'variant="elevated"', 'variant="outlined"'],
        (variant) =>
          `<mx-card ${variant} style="inline-size: 160px">Card</mx-card>`,
      ),
    );

    await capture(fixture);
  });

  it('should match the list items selected, disabled and both', async () => {
    const item = (tag: string, attributes: string, label: string) =>
      `<${tag} ${tag === 'mx-list-link-item' ? 'href="#x"' : ''} ${attributes}><mx-icon slot="lead">check</mx-icon>${label}<span slot="support">Supporting text</span></${tag}>`;
    const fixture = createFixture(
      'forced-colors-list-items',
      `<mx-list style="inline-size: 320px">${[
        'mx-list-button-item',
        'mx-list-link-item',
      ]
        .map((tag) =>
          [
            ['', 'Resting'],
            ['selected', 'Selected'],
            ['disabled', 'Disabled'],
            ['selected disabled', 'Selected, disabled'],
          ]
            .map(([attributes, label]) => item(tag, attributes!, label!))
            .join(''),
        )
        .join('')}<mx-list-item>Static</mx-list-item></mx-list>`,
    );

    await capture(fixture);
  });

  it('should match the navigation items, vertical and horizontal', async () => {
    const items = repeat(
      ['Home', 'Search', 'Inbox'],
      (label) =>
        `<mx-navigation-item href="#${label}" ${label === 'Search' ? 'selected' : ''}><mx-icon slot="icon">check</mx-icon>${label}</mx-navigation-item>`,
    );
    const fixture = createFixture(
      'forced-colors-navigation-items',
      `<mx-navigation-bar aria-label="Main" style="inline-size: 360px">${items}</mx-navigation-bar><mx-navigation-bar layout="horizontal" aria-label="Main" style="inline-size: 600px">${items}</mx-navigation-bar>`,
      'flex-direction: column',
    );

    await capture(fixture);
  });

  it('should match the loading indicator, uncontained and contained', async () => {
    const fixture = createFixture(
      'forced-colors-loading-indicators',
      '<mx-loading-indicator></mx-loading-indicator><mx-loading-indicator contained></mx-loading-indicator>',
    );

    await commands.emulateForcedColors(true);
    await nextFrame();
    await expect
      .element(page.getByTestId(fixture.dataset['testid']!))
      .toMatchScreenshot('forced-colors-loading-indicators.png');
  });

  it('should match a sortable list in flight', async () => {
    const fixture = createFixture(
      'forced-colors-sortable-list',
      '<mx-sortable-list style="inline-size: 320px; --_drag-duration: 0s"><mx-list-item>Item 0</mx-list-item><mx-list-item>Item 1</mx-list-item><mx-list-item>Item 2</mx-list-item></mx-sortable-list>',
    );
    await commands.emulateForcedColors(true);
    await nextFrame();
    const item = fixture.firstElementChild!.children[1] as HTMLElement;
    const label = item.shadowRoot!.querySelector('.label')!;
    const { left, top, width, height } = label.getBoundingClientRect();
    const [x, y] = [left + width / 2, top + height / 2];

    await commands.pointerMove(x, y, 1);
    await commands.pointerPress(x, y);
    // Half an item down, so the lifted item covers part of the next one.
    await commands.pointerMove(x, y + 28, 3);
    await expect.poll(() => item.matches(':state(drag)')).toBe(true);

    await capture(fixture);
  });
});

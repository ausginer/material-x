import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import '../../src/icon/icon.ts';
import '../../src/toolbar/docked-toolbar.ts';
import {
  expectedColor,
  paintedColor,
  settleAnimations,
  slotChanged,
} from '../browser.ts';

type Tag =
  | 'mx-button'
  | 'mx-icon-button'
  | 'mx-link-icon-button'
  | 'mx-switch-button'
  | 'mx-switch-icon-button';

/** A token contract and the state of it that a row reads. */
type Source = readonly [contract: string, state: string];

const ICON_BUTTONS = [
  'mx-icon-button',
  'mx-link-icon-button',
  'mx-switch-icon-button',
] as const;

/** The icon buttons' colors that have no container, and their disabled colors. */
const COLORS_WITHOUT_CONTAINER = [
  ['standard', ['icon-button.color.standard', 'disabled']],
  ['outlined', ['button.color.outlined', 'disabled']],
] as const satisfies ReadonlyArray<readonly [string, Source]>;

/** A disabled outlined button's container, which its set gives a checked one. */
const OUTLINED_CONTAINER = 'md.comp.icon-button.outlined.selected.disabled';

/** A disabled filled button's container. */
const FILLED_CONTAINER = 'md.comp.button.filled.disabled';

/** Whether the button is disabled, with a color, by itself or by its group. */
const DISABLED_BY = ['its own attribute', 'its group'] as const;

type DisabledBy = (typeof DISABLED_BY)[number];

/** Renders one button with an icon, and a label where the button has one. */
async function render(
  tag: Tag,
  attributes: string,
  groupAttributes?: string,
): Promise<HTMLElement> {
  const isIconButton = (ICON_BUTTONS as readonly string[]).includes(tag);
  const content = isIconButton
    ? '<mx-icon>star</mx-icon>'
    : '<mx-icon slot="icon">star</mx-icon>Button';
  const href = tag === 'mx-link-icon-button' ? 'href="#button"' : '';
  const button = `<${tag} aria-label="Button" ${href} ${attributes}>${content}</${tag}>`;

  document.body.innerHTML =
    groupAttributes == null
      ? button
      : `<mx-button-group ${groupAttributes}>${button}</mx-button-group>`;
  await slotChanged();

  const element = document.querySelector<HTMLElement>(tag)!;
  // The group's values reach the button after it is drawn, and its colors have
  // transitions.
  await settleAnimations(element);
  return element;
}

async function renderDisabled(
  tag: Tag,
  color: string,
  by: DisabledBy,
  attributes = '',
): Promise<HTMLElement> {
  return by === 'its group'
    ? await render(tag, attributes, `color="${color}" disabled`)
    : await render(tag, `color="${color}" disabled ${attributes}`);
}

function target(button: HTMLElement): Element {
  return button.shadowRoot!.querySelector('.host')!;
}

function container(button: HTMLElement): readonly number[] {
  return paintedColor(target(button), 'background-color');
}

function label(button: HTMLElement): readonly number[] {
  return paintedColor(target(button), 'color');
}

function icon(button: HTMLElement): readonly number[] {
  return paintedColor(button.querySelector('mx-icon')!, 'color');
}

function outline(button: HTMLElement): readonly number[] {
  return paintedColor(target(button), 'border-inline-start-color');
}

/** The color of `part` that the source gives, at the part's opacity. */
async function partColor(
  [contract, state]: Source,
  part: string,
): Promise<readonly number[]> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state,
    tokens: [`${part}.color`, `${part}.opacity`],
  });

  return expectedColor(values[`${part}.color`]!, values[`${part}.opacity`]);
}

/** The color of `token` that the source gives, opaque. */
async function opaqueColor(
  [contract, state]: Source,
  token: string,
): Promise<readonly number[]> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state,
    tokens: [token],
  });

  return expectedColor(values[token]!);
}

/** The container that Material's tokens under `name` give. */
async function materialContainer(name: string): Promise<readonly number[]> {
  const color = `${name}.container.color`;
  const opacity = `${name}.container.opacity`;
  const { values } = await commands.resolveMaterialTokens({
    tokens: [color, opacity],
  });

  return expectedColor(values[color]!, values[opacity]);
}

describe.each(DISABLED_BY)('a button disabled by %s', (by) => {
  describe.each(COLORS_WITHOUT_CONTAINER)(
    'an icon button with color=%s',
    (color, source) => {
      it.each(ICON_BUTTONS)(
        'should draw no container and a disabled icon in %s (#1185)',
        async (tag) => {
          const button = await renderDisabled(tag, color, by);

          expect([container(button)[3], icon(button)]).toEqual([
            0,
            await partColor(source, 'icon'),
          ]);
        },
      );
    },
  );

  it.each(ICON_BUTTONS)(
    'should keep the outline of an outlined %s (#1185)',
    async (tag) => {
      const button = await renderDisabled(tag, 'outlined', by);

      expect(outline(button)).toEqual(
        await opaqueColor(
          ['button.color.outlined', 'disabled'],
          'outline.color',
        ),
      );
    },
  );

  it.each(['filled', 'tonal'])(
    'should draw the disabled container of an icon button with color=%s (#1185)',
    async (color) => {
      const button = await renderDisabled('mx-icon-button', color, by);

      expect(container(button)).toEqual(
        await partColor(
          [`icon-button.color.${color}`, 'disabled'],
          'container',
        ),
      );
    },
  );

  it('should draw the disabled container of an outlined mx-button (#1185)', async () => {
    const button = await renderDisabled('mx-button', 'outlined', by);

    expect(container(button)).toEqual(
      await materialContainer(OUTLINED_CONTAINER),
    );
  });

  it('should draw the disabled container of a text mx-button (#1185)', async () => {
    const button = await renderDisabled('mx-button', 'text', by);

    expect(container(button)).toEqual(
      await partColor(['button.color.text', 'disabled'], 'container'),
    );
  });

  it.each(['tonal', 'elevated'])(
    'should draw a checked mx-switch-button with color=%s in the disabled colors (#1188)',
    async (color) => {
      const source: Source = [`button.color.${color}`, 'disabled'];
      const button = await renderDisabled(
        'mx-switch-button',
        color,
        by,
        'checked',
      );

      expect([container(button), label(button), icon(button)]).toEqual([
        await partColor(source, 'container'),
        await partColor(source, 'label-text'),
        await partColor(source, 'icon'),
      ]);
    },
  );

  it('should draw a checked outlined mx-switch-button in the disabled colors, with no outline (#1188)', async () => {
    const source: Source = ['button.color.outlined', 'disabled'];
    const button = await renderDisabled(
      'mx-switch-button',
      'outlined',
      by,
      'checked',
    );

    expect([
      container(button),
      label(button),
      icon(button),
      outline(button)[3],
    ]).toEqual([
      await materialContainer(OUTLINED_CONTAINER),
      await partColor(source, 'label-text'),
      await partColor(source, 'icon'),
      0,
    ]);
  });

  it('should draw a checked tonal mx-switch-icon-button in the disabled colors (#1188)', async () => {
    const source: Source = ['icon-button.color.tonal', 'disabled'];
    const button = await renderDisabled(
      'mx-switch-icon-button',
      'tonal',
      by,
      'checked',
    );

    expect([container(button), icon(button)]).toEqual([
      await partColor(source, 'container'),
      await partColor(source, 'icon'),
    ]);
  });

  it('should draw a checked outlined mx-switch-icon-button in the disabled colors, with no outline (#1188)', async () => {
    const button = await renderDisabled(
      'mx-switch-icon-button',
      'outlined',
      by,
      'checked',
    );

    expect([container(button), icon(button), outline(button)[3]]).toEqual([
      await materialContainer(OUTLINED_CONTAINER),
      await partColor(['button.color.outlined', 'disabled'], 'icon'),
      0,
    ]);
  });

  it('should keep the container of a checked outlined mx-switch-icon-button (#1185)', async () => {
    const button = await renderDisabled(
      'mx-switch-icon-button',
      'outlined',
      by,
      'checked',
    );

    expect(container(button)).toEqual(
      await materialContainer(OUTLINED_CONTAINER),
    );
  });

  it('should draw a checked standard mx-switch-icon-button with a disabled icon and no container (#1188)', async () => {
    const button = await renderDisabled(
      'mx-switch-icon-button',
      'standard',
      by,
      'checked',
    );

    expect([container(button)[3], icon(button)]).toEqual([
      0,
      await partColor(['icon-button.color.standard', 'disabled'], 'icon'),
    ]);
  });
});

describe('a disabled split button', () => {
  /** The containers of the leading and the trailing half. */
  async function halves(
    attributes: string,
    wrap = (html: string) => html,
  ): Promise<ReadonlyArray<readonly number[]>> {
    document.body.innerHTML = wrap(
      `<mx-split-button secondarylabel="More" disabled ${attributes}>Save</mx-split-button>`,
    );
    await slotChanged();

    const root = document.querySelector('mx-split-button')!.shadowRoot!;
    const parts = ['mx-button', 'mx-icon-button'].map((tag) =>
      root.querySelector<HTMLElement>(tag)!,
    );
    await Promise.all(parts.map(settleAnimations));
    return parts.map(container);
  }

  it.each(['elevated', 'tonal', 'text'])(
    'should draw the disabled container in both halves with color=%s (#1185)',
    async (color) => {
      const expected = await partColor(
        [`button.color.${color}`, 'disabled'],
        'container',
      );

      expect(await halves(`color="${color}"`)).toEqual([expected, expected]);
    },
  );

  it.each([
    ['filled', FILLED_CONTAINER],
    ['outlined', OUTLINED_CONTAINER],
  ])(
    'should draw the disabled container in both halves with color=%s (#1185)',
    async (color, name) => {
      const expected = await materialContainer(name);

      expect(await halves(`color="${color}"`)).toEqual([expected, expected]);
    },
  );

  it('should draw no container in either half in a toolbar, without a color (#1185)', async () => {
    const containers = await halves(
      '',
      (html) => `<mx-docked-toolbar>${html}</mx-docked-toolbar>`,
    );

    expect(containers.map(([, , , alpha]) => alpha)).toEqual([0, 0]);
  });
});

describe('a checked button that is not disabled', () => {
  it.each([
    ['mx-switch-button', 'switch-button.color.tonal'],
    ['mx-switch-icon-button', 'switch-icon-button.color.tonal'],
  ] as const)(
    'should draw a tonal %s in its checked colors (#1188)',
    async (tag, contract) => {
      const source: Source = [contract, 'selected.default'];
      const button = await render(tag, 'color="tonal" checked');

      expect([container(button), icon(button)]).toEqual([
        await opaqueColor(source, 'container.color'),
        await opaqueColor(source, 'icon.color'),
      ]);
    },
  );
});

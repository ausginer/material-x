import '../src/button-group/button-group.ts';
import '../src/button/button.ts';
import '../src/button/icon-button.ts';
import '../src/button/link-button.ts';
import '../src/button/link-icon-button.ts';
import '../src/button/switch-button.ts';
import '../src/button/switch-icon-button.ts';
import '../src/checkbox/checkbox.ts';
import '../src/icon/icon.ts';
import '../src/radio/radio.ts';
import '../src/search/search-bar.ts';
import '../src/slider/slider.ts';

/*
 * The controls drawn under 48px in an axis, each with its sizes, from
 * `repo:RD-95` property 1, and how a row renders one and finds its box.
 * `mx-switch`'s target has its own rows.
 */

/** The 48 of `RD-95` property 2. */
export const TARGET = 48;

export const HREF = '#press-target-followed';

/** The slider's width: its native thumb of 4px travels 200px. */
export const SLIDER_WIDTH = 204;

/** The inline fraction of the slider's track that a row presses. */
export const SLIDER_FRACTION = 0.3;

/** How a control's activation shows, and which element draws its box. */
export type Kind = 'button' | 'link' | 'switch' | 'checkable' | 'slider';

export type Axis = 'block' | 'inline';

export type Case = Readonly<{
  name: string;
  kind: Kind;
  /** The axes in which the control's box is under 48px. */
  axes: readonly Axis[];
  tag: string;
  attributes: Readonly<Record<string, string>>;
  text?: string;
}>;

const BOTH: readonly Axis[] = ['block', 'inline'];
const BLOCK: readonly Axis[] = ['block'];

const SIZES = [
  ['xsmall', { size: 'xsmall' }],
  ['small', {}],
] as const;

/**
 * Each element and size of `RD-95` property 1. A text button's one-letter
 * label keeps it narrower than 48px at both sizes.
 */
export const CASES: readonly Case[] = [
  ...SIZES.flatMap(([size, attributes]): Case[] => [
    {
      name: `mx-button ${size}`,
      kind: 'button',
      axes: BOTH,
      tag: 'mx-button',
      attributes,
      text: 'G',
    },
    {
      name: `mx-link-button ${size}`,
      kind: 'link',
      axes: BOTH,
      tag: 'mx-link-button',
      attributes: { ...attributes, href: HREF },
      text: 'G',
    },
    {
      name: `mx-switch-button ${size}`,
      kind: 'switch',
      axes: BOTH,
      tag: 'mx-switch-button',
      attributes,
      text: 'G',
    },
    ...(
      [
        ['mx-icon-button', 'button', {}],
        ['mx-link-icon-button', 'link', { href: HREF }],
        ['mx-switch-icon-button', 'switch', {}],
      ] as const
    ).flatMap(([tag, kind, tagAttributes]) =>
      (
        [
          ['narrow', { width: 'narrow' }],
          ['default', {}],
          ['wide', { width: 'wide' }],
        ] as const
      ).map(([width, widthAttributes]): Case => ({
        name: `${tag} ${size} ${width}`,
        kind,
        // The wide `small` icon button and switch icon button are 52px wide.
        axes: size === 'small' && width === 'wide' ? BLOCK : BOTH,
        tag,
        attributes: {
          ...attributes,
          ...widthAttributes,
          ...tagAttributes,
          'aria-label': 'G',
        },
      })),
    ),
  ]),
  {
    name: 'mx-checkbox',
    kind: 'checkable',
    axes: BOTH,
    tag: 'mx-checkbox',
    attributes: { 'aria-label': 'G' },
  },
  {
    name: 'mx-radio',
    kind: 'checkable',
    axes: BOTH,
    tag: 'mx-radio',
    attributes: { 'aria-label': 'G' },
  },
  {
    name: 'mx-slider xsmall (the default)',
    kind: 'slider',
    axes: BLOCK,
    tag: 'mx-slider',
    attributes: { 'aria-label': 'G' },
  },
  {
    name: 'mx-slider small',
    kind: 'slider',
    axes: BLOCK,
    tag: 'mx-slider',
    attributes: { size: 'small', 'aria-label': 'G' },
  },
];

export function render(
  test: Case,
  parent: Element = document.body,
): HTMLElement {
  const element = document.createElement(test.tag);

  for (const [name, value] of Object.entries(test.attributes)) {
    element.setAttribute(name, value);
  }

  if (test.tag.endsWith('icon-button')) {
    // An icon of the icon size, whose 1em box gives the button its width.
    const icon = document.createElement('mx-icon');
    icon.textContent = 'add';
    element.append(icon);
  } else {
    element.textContent = test.text ?? '';
  }
  element.style.margin = '24px';

  if (test.kind === 'slider') {
    element.style.inlineSize = `${SLIDER_WIDTH}px`;
  }

  parent.append(element);

  return element;
}

/** The element that draws the control's box. */
export function boxOf(element: HTMLElement, kind: Kind): HTMLElement {
  if (kind === 'checkable') {
    return element;
  }

  return element.shadowRoot!.querySelector<HTMLElement>(
    kind === 'slider' ? '.track' : '.host',
  )!;
}

import { describe, expect, it } from 'vitest';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import '../../src/icon/icon.ts';
import { nextFrame, whenFontsReady } from '../browser.ts';

/*
 * Public CSS custom properties are a documented part of the button's API
 * (`@cssprop` on `mx-button`). These are not tproc tokens, so the oracle is the
 * literal value fed to the property; the contract is that the override reaches
 * the observable rendered property it claims to control.
 */

function createButton(
  overrides: Readonly<Record<string, string>>,
): HTMLElement {
  const button = document.createElement('mx-button');

  const icon = document.createElement('span');
  icon.slot = 'icon';
  icon.textContent = 'star';
  button.append(icon, document.createTextNode('Button'));

  for (const [property, value] of Object.entries(overrides)) {
    button.style.setProperty(property, value);
  }

  document.body.append(button);
  return button;
}

function getImplementation(button: HTMLElement): HTMLElement {
  const implementation = button.shadowRoot!.querySelector<HTMLElement>('.host');

  if (!implementation) {
    throw new Error('Missing button implementation');
  }

  return implementation;
}

function getSlottedIcon(button: HTMLElement): HTMLElement {
  return button.querySelector<HTMLElement>('[slot="icon"]')!;
}

describe('mx-button public CSS overrides', () => {
  it('should apply --md-button-leading-space to the inline start padding', () => {
    const style = getComputedStyle(
      getImplementation(createButton({ '--md-button-leading-space': '40px' })),
    );

    expect(style.getPropertyValue('padding-inline-start')).toBe('40px');
  });

  it('should apply --md-button-trailing-space to the inline end padding', () => {
    const style = getComputedStyle(
      getImplementation(createButton({ '--md-button-trailing-space': '40px' })),
    );

    expect(style.getPropertyValue('padding-inline-end')).toBe('40px');
  });

  it('should apply --md-button-icon-label-space to the gap', () => {
    const style = getComputedStyle(
      getImplementation(
        createButton({ '--md-button-icon-label-space': '20px' }),
      ),
    );

    expect(style.columnGap).toBe('20px');
  });

  it('should apply --md-button-label-text-line-height to the line height', () => {
    const style = getComputedStyle(
      getImplementation(
        createButton({ '--md-button-label-text-line-height': '30px' }),
      ),
    );

    expect(style.lineHeight).toBe('30px');
  });

  it('should apply --md-button-icon-size to the slotted icon size', () => {
    const button = createButton({ '--md-button-icon-size': '30px' });

    expect(getComputedStyle(getSlottedIcon(button)).fontSize).toBe('30px');
  });
});

/*
 * A percentage isn't a value of these properties, so each engine draws 0px
 * (`repo:RD-268`). The corners of a button follow its height.
 */
describe('repo:RD-268: a percentage in a public length of mx-button', () => {
  it.each([
    ['--md-button-leading-space', '10%', 'padding-inline-start'],
    ['--md-button-leading-space', 'calc(10% + 4px)', 'padding-inline-start'],
    ['--md-button-trailing-space', '10%', 'padding-inline-end'],
    ['--md-button-trailing-space', 'calc(10% + 4px)', 'padding-inline-end'],
    ['--md-button-container-height', '50%', 'border-top-left-radius'],
  ])('should draw 0px for %s: %s in %s', (property, value, drawn) => {
    const style = getComputedStyle(
      getImplementation(createButton({ [property]: value })),
    );

    expect(style.getPropertyValue(drawn)).toBe('0px');
  });
});

/*
 * `--md-button-container-height` sets the height of every button, above its
 * size's container height as below it, at the cap as at the padding (#463
 * property 1). 64px is above both sizes' container heights. The property is
 * set on the element: on the split button, not on its parts.
 */
type HeightCase = Readonly<{
  name: string;
  tag: string;
  content: string;
  /** The box read: the element's own, or a part's in the split button. */
  box(element: HTMLElement): HTMLElement;
}>;

function ownBox(element: HTMLElement): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

function splitPart(selector: string): (element: HTMLElement) => HTMLElement {
  return (element) =>
    ownBox(element.shadowRoot!.querySelector<HTMLElement>(selector)!);
}

const ICON = '<span slot="icon">star</span>';
const ICON_ONLY = '<mx-icon>star</mx-icon>';

const HEIGHT_CASES: readonly HeightCase[] = [
  { name: 'mx-button', tag: 'mx-button', content: 'Button', box: ownBox },
  {
    name: 'mx-link-button',
    tag: 'mx-link-button',
    content: 'Button',
    box: ownBox,
  },
  {
    name: 'mx-switch-button',
    tag: 'mx-switch-button',
    content: 'Button',
    box: ownBox,
  },
  {
    name: 'mx-icon-button',
    tag: 'mx-icon-button',
    content: ICON_ONLY,
    box: ownBox,
  },
  {
    name: 'mx-switch-icon-button',
    tag: 'mx-switch-icon-button',
    content: ICON_ONLY,
    box: ownBox,
  },
  {
    name: 'mx-split-button leading',
    tag: 'mx-split-button',
    content: `${ICON}Button`,
    box: splitPart('[part="leading"]'),
  },
  {
    name: 'mx-split-button trailing',
    tag: 'mx-split-button',
    content: `${ICON}Button`,
    box: splitPart('[part="trailing"]'),
  },
];

describe.each(
  HEIGHT_CASES.map((test): [string, HeightCase] => [test.name, test]),
)('%s with --md-button-container-height at 64px', (_, test) => {
  it.each([null, 'xsmall'] as const)(
    'should draw its box at 64px at size %s',
    async (size) => {
      const element = document.createElement(test.tag);
      element.innerHTML = test.content;

      if (size) {
        element.setAttribute('size', size);
      }

      element.style.setProperty('--md-button-container-height', '64px');
      document.body.append(element);
      await whenFontsReady();
      await nextFrame();

      expect(test.box(element).getBoundingClientRect().height).toBe(64);
    },
  );
});

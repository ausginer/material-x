/**
 * A disabled `<fieldset>` disables the buttons, the split button, the FAB, the
 * scroll field and the text fields as it does a native control, and each source of disabling
 * holds on its own (#212). The checkable controls, the slider and the select
 * have their fieldset rows in their own suites.
 */
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import '../src/button/icon-button.ts';
import '../src/button/split-button.ts';
import '../src/button/switch-button.ts';
import '../src/button/switch-icon-button.ts';
import '../src/fab/fab.ts';
import '../src/scroll-field/scroll-field.ts';
import '../src/text-field/multiline-text-field.ts';
import '../src/text-field/text-field.ts';
import '../src/time-picker/time-picker.ts';
import { nextFrame } from './browser.ts';

type Case = Readonly<{
  tag: string;
  /** The elements that a pointer presses: the native controls inside. */
  pressTargets: (element: HTMLElement) => readonly HTMLElement[];
  isTextField?: boolean;
}>;

const own = (element: HTMLElement): readonly HTMLElement[] => [
  element.shadowRoot!.querySelector<HTMLElement>('.host, .input')!,
];

const CASES: readonly Case[] = [
  { tag: 'mx-button', pressTargets: own },
  { tag: 'mx-icon-button', pressTargets: own },
  { tag: 'mx-switch-button', pressTargets: own },
  { tag: 'mx-switch-icon-button', pressTargets: own },
  {
    tag: 'mx-split-button',
    pressTargets: (element) =>
      ['leading', 'trailing'].map((part) =>
        element
          .shadowRoot!.querySelector<HTMLElement>(`[part~=${part}]`)!
          .shadowRoot!.querySelector<HTMLElement>('.host')!,
      ),
  },
  { tag: 'mx-fab', pressTargets: own },
  {
    tag: 'mx-scroll-field',
    pressTargets: (element) => [
      element.shadowRoot!.querySelector<HTMLElement>('.scroller')!,
    ],
  },
  {
    tag: 'mx-time-picker',
    pressTargets: (element) =>
      [...element.shadowRoot!.querySelectorAll('mx-scroll-field')].map(
        (field) => field.shadowRoot!.querySelector<HTMLElement>('.scroller')!,
      ),
  },
  { tag: 'mx-text-field', pressTargets: own, isTextField: true },
  { tag: 'mx-multiline-text-field', pressTargets: own, isTextField: true },
];

const EVENTS = ['click', 'input', 'change', 'secondaryaction'] as const;

const DRAWN_PROPERTIES = [
  'color',
  'background-color',
  'border-color',
  'opacity',
  'cursor',
] as const;

function createElement(tag: string): HTMLElement {
  const element = document.createElement(tag);
  element.setAttribute('aria-label', 'Control');
  element.textContent = 'Label';

  if (tag === 'mx-split-button') {
    element.setAttribute('secondarylabel', 'More');
  }

  return element;
}

/** A native control, then a disabled fieldset that holds the element. */
function createInDisabledFieldset(tag: string): {
  before: HTMLButtonElement;
  element: HTMLElement;
  fieldset: HTMLFieldSetElement;
} {
  const before = document.createElement('button');
  before.textContent = 'Before';
  const fieldset = document.createElement('fieldset');
  fieldset.disabled = true;
  const element = createElement(tag);
  fieldset.append(element);
  document.body.append(before, fieldset);

  return { before, element, fieldset };
}

function isFocused(element: HTMLElement): boolean {
  return element.matches(':focus-within');
}

function recordEvents(element: HTMLElement): string[] {
  const events: string[] = [];

  for (const type of EVENTS) {
    element.addEventListener(type, () => {
      events.push(type);
    });
  }

  return events;
}

/**
 * The drawn styles of each element of the shadow trees under `element`,
 * nested custom elements' trees included.
 */
function drawing(element: HTMLElement): readonly string[] {
  const styles: string[] = [];
  const read = (root: ShadowRoot) => {
    for (const node of root.querySelectorAll('*')) {
      const style = getComputedStyle(node);
      styles.push(
        DRAWN_PROPERTIES.map((name) => style.getPropertyValue(name)).join(' '),
      );

      if (node.shadowRoot) {
        read(node.shadowRoot);
      }
    }
  };

  read(element.shadowRoot!);

  return styles;
}

describe('a disabled fieldset (#212)', () => {
  describe.each(CASES)('$tag', ({ tag, pressTargets, isTextField }) => {
    it('should not take focus from a script', () => {
      const { element } = createInDisabledFieldset(tag);
      element.focus();

      expect(isFocused(element)).toBe(false);
    });

    it('should not take focus from Tab', async () => {
      const { before, element } = createInDisabledFieldset(tag);
      before.focus();
      await userEvent.tab();

      expect(isFocused(element)).toBe(false);
    });

    it('should take no input from the keyboard or the pointer', async () => {
      const { element } = createInDisabledFieldset(tag);
      const events = recordEvents(element);
      element.focus();
      await userEvent.keyboard(isTextField ? 'abc' : ' ');

      for (const target of pressTargets(element)) {
        // oxlint-disable-next-line no-await-in-loop -- one press at a time
        await userEvent.click(target, { force: true });
      }

      expect({
        events,
        value: isTextField ? (element as HTMLInputElement).value : null,
      }).toStrictEqual({ events: [], value: isTextField ? '' : null });
    });

    it('should draw as it does with its own disabled', async () => {
      const { element } = createInDisabledFieldset(tag);
      const disabled = createElement(tag);
      disabled.setAttribute('disabled', '');
      document.body.append(disabled);
      await nextFrame();

      expect(drawing(element)).toStrictEqual(drawing(disabled));
    });
  });
});

type Source = 'own' | 'fieldset' | 'group';

describe('each source of disabling (#212)', () => {
  const SEQUENCES: ReadonlyArray<
    readonly [tag: string, sources: readonly Source[]]
  > = [
    ['mx-button', ['own', 'fieldset', 'group']],
    ['mx-button', ['group', 'own', 'fieldset']],
    ['mx-button', ['fieldset', 'group', 'own']],
    ['mx-fab', ['own', 'fieldset']],
    ['mx-fab', ['fieldset', 'own']],
    ['mx-text-field', ['own', 'fieldset']],
    ['mx-text-field', ['fieldset', 'own']],
  ];

  it.each(SEQUENCES)(
    'should keep %s disabled until the last of %j is removed',
    (tag, sources) => {
      const fieldset = document.createElement('fieldset');
      const element = createElement(tag);
      const group = document.createElement('mx-connected-button-group');

      if (sources.includes('group')) {
        group.append(element);
        fieldset.append(group);
        group.setAttribute('disabled', '');
      } else {
        fieldset.append(element);
      }

      document.body.append(fieldset);
      element.setAttribute('disabled', '');
      fieldset.disabled = true;

      const remove: Record<Source, () => void> = {
        own: () => element.removeAttribute('disabled'),
        fieldset: () => {
          fieldset.disabled = false;
        },
        group: () => group.removeAttribute('disabled'),
      };

      const focusable: boolean[] = [];

      for (const source of sources) {
        remove[source]();
        element.focus();
        focusable.push(isFocused(element));
        element.blur();
      }

      expect({
        focusable,
        disabled: (element as HTMLElement & { disabled: boolean }).disabled,
        attribute: element.hasAttribute('disabled'),
      }).toStrictEqual({
        focusable: [...sources.slice(1).map(() => false), true],
        disabled: false,
        attribute: false,
      });
    },
  );

  it('should keep the disabled that the consumer wrote while a fieldset disables the element', () => {
    const fieldset = document.createElement('fieldset');
    fieldset.disabled = true;
    const element = createElement('mx-button') as HTMLElement & {
      disabled: boolean;
    };
    fieldset.append(element);
    document.body.append(fieldset);

    expect([element.disabled, element.hasAttribute('disabled')]).toStrictEqual([
      false,
      false,
    ]);
  });
});

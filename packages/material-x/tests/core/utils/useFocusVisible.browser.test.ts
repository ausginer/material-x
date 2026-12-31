/**
 * `repo:RD-203`: the `focus-visible` custom state of every component that takes
 * focus through a control of its shadow tree. The rows compare the state with the
 * `:focus-visible` of the element that has focus, and state neither, because
 * the engines differ after a key that follows a click.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../../src/search/search-view.ts';
import { nextFrame } from '../../browser.ts';
import { TAB } from '../../focus-indicator.ts';
import {
  clickTargetOf,
  PRESSABLE,
  TEXT_FIELDS,
} from '../../focusable.fixtures.ts';
import {
  click,
  deepActiveElement,
  hoverAway,
} from '../../tooltip/tooltip.fixtures.ts';

const COMPONENTS = [...PRESSABLE, ...TEXT_FIELDS];

/** The components that have a `disabled` attribute. */
const DISABLEABLE = COMPONENTS.filter(
  ([tag]) =>
    ![
      'mx-link-fab',
      'mx-fab-menu',
      'mx-fab-menu-item',
      'mx-navigation-item',
      'mx-search-bar',
      'mx-button-card',
      'mx-link-card',
      'mx-tab',
      'mx-link-tab',
    ].includes(tag),
);

/** The component of `markup` between two page buttons. */
async function create(tag: string, markup: string): Promise<HTMLElement> {
  document.body.innerHTML = `<button id="before">Before</button>${markup}<button id="after">After</button>`;
  await nextFrame();

  return document.querySelector<HTMLElement>(tag)!;
}

async function tabFromBefore(): Promise<void> {
  document.querySelector<HTMLElement>('#before')!.focus();
  await userEvent.keyboard(TAB);
}

function hasState(host: Element): boolean {
  return host.matches(':state(focus-visible)');
}

/** Whether focus is in the shadow tree of `host` or of a component in it. */
function hasFocus(host: Element): boolean {
  return !!host.shadowRoot!.activeElement;
}

/** The `:focus-visible` of the element that has focus in `host`. */
function isFocusVisible(host: Element): boolean {
  return hasFocus(host) && deepActiveElement()!.matches(':focus-visible');
}

/** Resolves once `host` has lost focus. */
async function focusLost(host: Element): Promise<void> {
  await expect.poll(() => hasFocus(host)).toBe(false);
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  await hoverAway();
});

describe('the focus-visible state', () => {
  it.each(COMPONENTS)(
    'should equal the real :focus-visible of %s after Tab',
    async (tag, markup) => {
      const host = await create(tag, markup);
      await tabFromBefore();

      expect([hasFocus(host), hasState(host)]).toEqual([
        true,
        isFocusVisible(host),
      ]);
    },
  );

  it.each(COMPONENTS)(
    'should equal the real :focus-visible of %s after a click',
    async (tag, markup) => {
      const host = await create(tag, markup);
      await click(clickTargetOf(host));

      expect([hasFocus(host), hasState(host)]).toEqual([
        true,
        isFocusVisible(host),
      ]);
    },
  );

  it.each(COMPONENTS)(
    'should equal the real :focus-visible of %s after a key that follows a click',
    async (tag, markup) => {
      const host = await create(tag, markup);
      await click(clickTargetOf(host));
      await userEvent.keyboard('{Shift}');

      expect([hasFocus(host), hasState(host)]).toEqual([
        true,
        isFocusVisible(host),
      ]);
    },
  );

  it.each(COMPONENTS)(
    'should go from %s when the focus leaves',
    async (tag, markup) => {
      const host = await create(tag, markup);
      await tabFromBefore();
      const before = hasState(host);
      document.querySelector<HTMLElement>('#after')!.focus();

      expect([before, hasState(host)]).toEqual([true, false]);
    },
  );

  it.each(COMPONENTS)(
    'should go from a focused %s that leaves the document',
    async (tag, markup) => {
      const host = await create(tag, markup);
      await tabFromBefore();
      const before = hasState(host);
      host.remove();

      expect([before, hasState(host)]).toEqual([true, false]);
    },
  );

  it.each(DISABLEABLE)(
    'should equal the real :focus-visible of a focused %s that is disabled',
    async (tag, markup) => {
      const host = await create(tag, markup);
      await tabFromBefore();
      const before = hasState(host);
      host.setAttribute('disabled', '');
      await focusLost(host);

      expect([before, hasState(host)]).toEqual([true, isFocusVisible(host)]);
    },
  );

  it.each([
    ['mx-button', '<mx-button>Label</mx-button>'],
    [
      'mx-split-button',
      '<mx-split-button secondarylabel="More">Send</mx-split-button>',
    ],
  ])(
    'should be new in a focusin and a focusout listener on %s',
    async (tag, markup) => {
      const host = await create(tag, markup);
      const read: Array<readonly [string, boolean]> = [];

      for (const type of ['focusin', 'focusout']) {
        host.addEventListener(type, () => {
          read.push([type, hasState(host)]);
        });
      }

      await tabFromBefore();
      document.querySelector<HTMLElement>('#after')!.focus();

      expect(read).toEqual([
        ['focusin', true],
        ['focusout', false],
      ]);
    },
  );
});

describe('the focus-visible state of mx-input-chip', () => {
  it('should equal the real :focus-visible when a key moves the focus from the pressed button to the other', async () => {
    const chip = await create(
      'mx-input-chip',
      '<mx-input-chip removelabel="Remove">Label</mx-input-chip>',
    );
    await click(chip);
    await userEvent.keyboard('{ArrowRight}');

    expect([chip.shadowRoot!.activeElement?.className, hasState(chip)]).toEqual(
      ['remove', isFocusVisible(chip)],
    );
  });

  it('should equal the real :focus-visible when a click moves the focus from one button to the other', async () => {
    const chip = await create(
      'mx-input-chip',
      '<mx-input-chip removelabel="Remove">Label</mx-input-chip>',
    );
    await tabFromBefore();
    const remove = chip.shadowRoot!.querySelector('.remove')!;
    await click(remove);

    expect([chip.shadowRoot!.activeElement, hasState(chip)]).toEqual([
      remove,
      isFocusVisible(chip),
    ]);
  });
});

describe('the focus-visible state of mx-search-view', () => {
  /** An open view, whose field has focus, with a result. */
  async function open(): Promise<HTMLElementTagNameMap['mx-search-view']> {
    document.body.innerHTML =
      '<mx-search-view placeholder="Search"><button>Result</button></mx-search-view>';
    const view = document.querySelector('mx-search-view')!;
    view.showModal();
    await nextFrame();

    return view;
  }

  it('should equal the real :focus-visible of the field once the view opens', async () => {
    const view = await open();

    expect([hasFocus(view), hasState(view)]).toEqual([
      true,
      isFocusVisible(view),
    ]);
  });

  it('should equal the real :focus-visible of the field after a click', async () => {
    const view = await open();
    await click(view.shadowRoot!.querySelector('.field')!);

    expect([hasFocus(view), hasState(view)]).toEqual([
      true,
      isFocusVisible(view),
    ]);
  });

  it('should equal the real :focus-visible of the field after a key that follows a click', async () => {
    const view = await open();
    await click(view.shadowRoot!.querySelector('.field')!);
    await userEvent.keyboard('{Shift}');

    expect([hasFocus(view), hasState(view)]).toEqual([
      true,
      isFocusVisible(view),
    ]);
  });

  it('should go when the focus moves to a slotted result', async () => {
    const view = await open();
    const before = hasState(view);
    await userEvent.keyboard(TAB);

    expect([
      before,
      document.activeElement === view.querySelector('button'),
      hasState(view),
    ]).toEqual([true, true, false]);
  });

  it('should go when the view closes', async () => {
    const view = await open();
    const before = hasState(view);
    view.close();
    await nextFrame();

    expect([before, hasState(view)]).toEqual([true, false]);
  });
});

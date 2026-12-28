/**
 * `repo:RD-155` properties 1 and 7: the anchor, the text and the actions of a
 * tooltip include what a page's own element passes on through a slot of its own
 * (#1142). A row that names the content runs once with the tooltip's own.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/select/option.ts';
import '../../src/select/select.ts';
import '../../src/text-field/text-field.ts';
import { nextFrame, settleAnimations } from '../browser.ts';
import { findRole } from '../search/search.a11y.ts';
import {
  CONTENT,
  createWrapper,
  mount,
  mountBuiltBefore,
  type Mounted,
} from '../wrapper.fixtures.ts';
import {
  centreOf,
  click,
  frameAndTask,
  HIDE_DELAY,
  hover,
  HOVER_DELAY,
  hoverAway,
  LONG_PRESS,
  type AnyTooltip,
} from './tooltip.fixtures.ts';

const BUTTON = '<button id="anchor">Save</button>';
/** A button of two elements, between which the pointer moves. */
const BUTTON_OF_PARTS =
  '<button id="anchor"><span>Save</span> <span>a copy</span></button>';
const TEXT = '<span slot="supporting-text">Saves the page</span>';
const TEXT_SLOT = '<slot name="supporting-text" slot="supporting-text"></slot>';
const ACTION = '<button id="action" slot="action">More</button>';
const ACTION_SLOT = '<slot name="action" slot="action"></slot>';
const SLOTS = `<slot></slot>${TEXT_SLOT}${ACTION_SLOT}`;
const MARK = 'data-mx-described';

const renderPlain = (content: string) => `<mx-tooltip>${content}</mx-tooltip>`;
const renderRich = (content: string) =>
  `<mx-rich-tooltip>${content}</mx-rich-tooltip>`;
const renderPersistent = (content: string) =>
  `<mx-rich-tooltip persistent>${content}</mx-rich-tooltip>`;

function tooltipOf({ find }: Mounted): AnyTooltip {
  return find('mx-tooltip, mx-rich-tooltip') as AnyTooltip;
}

/** What a tooltip writes on `element`. */
function descriptionOf(element: Element): Readonly<{
  list: readonly Element[] | null;
  attribute: string | null;
  mark: boolean;
}> {
  return {
    list: element.ariaDescribedByElements,
    attribute: element.getAttribute('aria-describedby'),
    mark: element.hasAttribute(MARK),
  };
}

const UNDESCRIBED = { list: null, attribute: null, mark: false };

describe.each(CONTENT)('a tooltip with %s, by input', (_, forwarded) => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(async () => {
    vi.useRealTimers();
    await commands.pointerRelease().catch(() => {});
    await hoverAway();
  });

  // Only Chromium's touch input is held through CDP.
  it.runIf(server.browser === 'chromium')(
    'should open on a held touch, whose release doesn’t click the anchor',
    async () => {
      const mounted = await mount(renderPlain, BUTTON + TEXT, forwarded, SLOTS);
      const anchor = mounted.find('#anchor');
      let clicks = 0;
      anchor.addEventListener('click', () => {
        clicks += 1;
      });
      await commands.touch('touchStart', centreOf(anchor));
      vi.advanceTimersByTime(LONG_PRESS);
      await commands.touch('touchEnd');
      await nextFrame();

      expect([tooltipOf(mounted).open, clicks]).toEqual([true, 0]);
    },
  );

  it('should stay closed while a mouse button is held on the anchor', async () => {
    const mounted = await mount(renderPlain, BUTTON + TEXT, forwarded, SLOTS);
    await commands.pointerPress(...centreOf(mounted.find('#anchor')));
    vi.advanceTimersByTime(HOVER_DELAY);

    expect(tooltipOf(mounted).open).toBe(false);
  });

  it('should stay closed when the pointer moves between two elements of the anchor after a press', async () => {
    const mounted = await mount(
      renderPlain,
      BUTTON_OF_PARTS + TEXT,
      forwarded,
      SLOTS,
    );
    const [first, second] = mounted.find('#anchor').children;
    await click(first!);
    await hover(second!);
    vi.advanceTimersByTime(HOVER_DELAY);

    expect([second!.matches(':hover'), tooltipOf(mounted).open]).toEqual([
      true,
      false,
    ]);
  });

  it('should hide after the pointer has left the anchor', async () => {
    const mounted = await mount(renderPlain, BUTTON + TEXT, forwarded, SLOTS);
    await hover(mounted.find('#anchor'));
    vi.advanceTimersByTime(HOVER_DELAY);
    const states = [tooltipOf(mounted).open];
    await hoverAway();
    vi.advanceTimersByTime(HIDE_DELAY);
    states.push(tooltipOf(mounted).open);

    expect(states).toEqual([true, false]);
  });

  it('should open on a click and close on the next while it is persistent', async () => {
    const mounted = await mount(
      renderPersistent,
      BUTTON + TEXT,
      forwarded,
      SLOTS,
    );
    const states: boolean[] = [];

    for (let index = 0; index < 2; index += 1) {
      // oxlint-disable-next-line no-await-in-loop -- the second click follows the first
      await click(mounted.find('#anchor'));
      states.push(tooltipOf(mounted).open);
    }

    expect(states).toEqual([true, false]);
  });

  it('should focus the anchor on Escape with focus in its action', async () => {
    const mounted = await mount(
      renderRich,
      BUTTON + TEXT + ACTION,
      forwarded,
      SLOTS,
    );
    tooltipOf(mounted).show();
    mounted.find('#action').focus();
    await userEvent.keyboard('{Escape}');

    expect([
      tooltipOf(mounted).open,
      mounted.find('#anchor').matches(':focus'),
    ]).toEqual([false, true]);
  });

  it('should stay open while focus moves from the anchor to its action', async () => {
    const mounted = await mount(
      renderRich,
      BUTTON + TEXT + ACTION,
      forwarded,
      SLOTS,
    );
    tooltipOf(mounted).show();
    mounted.find('#anchor').focus();
    mounted.find('#action').focus();
    vi.advanceTimersByTime(HIDE_DELAY);

    expect(tooltipOf(mounted).open).toBe(true);
  });

  it('should stay closed on a hover of an mx-select whose list is open', async () => {
    const mounted = await mount(
      renderPlain,
      `<mx-select id="anchor" aria-label="Number"><mx-option value="1">One</mx-option></mx-select>${TEXT}`,
      forwarded,
      SLOTS,
    );
    const select = mounted.find('#anchor');
    select.focus();
    await userEvent.keyboard('{Escape}{Enter}');
    await hover(select);
    vi.advanceTimersByTime(HOVER_DELAY);

    expect([select.matches(':state(open)'), tooltipOf(mounted).open]).toEqual([
      true,
      false,
    ]);
  });
});

describe.each(CONTENT)('a tooltip with %s, by its action', (_, forwarded) => {
  it.each([
    ['Enter', ACTION],
    [
      'a press, which gives it no focus',
      '<span id="action" slot="action">More</span>',
    ],
  ])(
    'should have focus on the anchor in the click of its action by %s',
    async (how, action) => {
      const mounted = await mount(
        renderRich,
        BUTTON + TEXT + action,
        forwarded,
        SLOTS,
      );
      const during: boolean[] = [];
      mounted.find('#action').addEventListener('click', () => {
        during.push(mounted.find('#anchor').matches(':focus'));
      });
      tooltipOf(mounted).show();
      await settleAnimations(
        tooltipOf(mounted).shadowRoot!.querySelector('[popover]')!,
      );

      if (how === 'Enter') {
        mounted.find('#action').focus();
        await userEvent.keyboard('{Enter}');
      } else {
        await click(mounted.find('#action'));
      }

      expect(during).toEqual([true]);
    },
  );

  it('should have focus on its action again after a press that gives it none', async () => {
    const mounted = await mount(
      renderRich,
      BUTTON + TEXT + ACTION,
      forwarded,
      SLOTS,
    );
    const action = mounted.find('#action');
    // The `click` comes from a press and finds no focus in the action, as in
    // Safari.
    action.addEventListener('pointerup', () => action.blur());
    tooltipOf(mounted).show();
    await settleAnimations(
      tooltipOf(mounted).shadowRoot!.querySelector('[popover]')!,
    );
    await click(action);
    await frameAndTask();
    await frameAndTask();

    expect(action.matches(':focus')).toBe(true);
  });
});

describe.each(CONTENT)(
  'the description of an anchor with %s',
  (_, forwarded) => {
    it('should be the text’s element alone', async () => {
      const { find } = await mount(
        renderPlain,
        BUTTON + TEXT,
        forwarded,
        SLOTS,
      );

      expect(descriptionOf(find('#anchor'))).toEqual({
        list: [find('span')],
        attribute: '',
        mark: true,
      });
    });

    it('should be on the input of an mx-text-field', async () => {
      const { find } = await mount(
        renderPlain,
        `<mx-text-field aria-label="Name"></mx-text-field>${TEXT}`,
        forwarded,
        SLOTS,
      );

      expect(
        find('mx-text-field').shadowRoot!.querySelector('.input')!
          .ariaDescribedByElements,
      ).toEqual([find('span')]);
    });
  },
);

describe('the description of an anchor that a wrapper passes on', () => {
  it('should have no text of the wrapper’s shadow tree, and leave the anchor and the slot as they are', async () => {
    const { find } = createWrapper(renderPlain(`<slot></slot>${TEXT}`), BUTTON);
    await nextFrame();

    expect([find('#anchor'), find('slot')].map(descriptionOf)).toEqual([
      UNDESCRIBED,
      UNDESCRIBED,
    ]);
  });

  it('should leave the input of an mx-text-field as it is with a text of the wrapper’s shadow tree', async () => {
    const { find } = createWrapper(
      renderPlain(`<slot></slot>${TEXT}`),
      '<mx-text-field aria-label="Name"></mx-text-field>',
    );
    await nextFrame();

    expect(
      descriptionOf(find('mx-text-field').shadowRoot!.querySelector('.input')!),
    ).toEqual(UNDESCRIBED);
  });

  it('should have the page’s text alone beside a text of the wrapper’s shadow tree', async () => {
    const { find } = createWrapper(
      renderRich(`<slot></slot><b slot="subhead">Own</b>${TEXT_SLOT}`),
      BUTTON + TEXT,
    );
    await nextFrame();

    expect(find('#anchor').ariaDescribedByElements).toEqual([find('span')]);
  });

  it('should have a text of the page when the anchor is in the wrapper’s shadow tree', async () => {
    const { find } = createWrapper(renderPlain(BUTTON + TEXT_SLOT), TEXT);
    await nextFrame();

    expect(find('#anchor').ariaDescribedByElements).toEqual([find('span')]);
  });

  it('should keep the page’s own description when the text changes', async () => {
    const { wrapper, find } = await mount(
      renderPlain,
      `<p id="page">Page</p>`,
      true,
      `<slot name="anchor"></slot>${
        TEXT_SLOT
      }<slot name="rest" slot="none"></slot>`,
    );
    wrapper.insertAdjacentHTML(
      'beforeend',
      `<button id="anchor" slot="anchor" aria-describedby="page">Save</button>${
        TEXT
      }`,
    );
    await nextFrame();

    expect(descriptionOf(find('#anchor'))).toEqual({
      list: [find('#page')],
      attribute: 'page',
      mark: false,
    });
  });
});

/** The wrapper's own anchor, and the slot that passes the text on. */
const OWN_ANCHOR = '<button id="anchor" aria-label="Help">?</button>';
const OWN_FIELD =
  '<mx-text-field id="anchor" aria-label="Name"></mx-text-field>';
const PLAIN_SLOT = '<slot id="text" slot="supporting-text"></slot>';

/** The description of the anchor in Chromium's tree. */
async function readDescription(wrapper: HTMLElement): Promise<string> {
  wrapper.id = 'wrapper';
  const tree = await commands.readAccessibilityTree('#wrapper');

  return (findRole(tree, 'button') ?? findRole(tree, 'textbox'))!.description;
}

describe.each([
  ['mx-tooltip around a button', renderPlain, OWN_ANCHOR],
  ['mx-rich-tooltip around a button', renderRich, OWN_ANCHOR],
  ['mx-tooltip around mx-text-field', renderPlain, OWN_FIELD],
] as const)(
  'the description by a text in no element that a wrapper passes to %s',
  (_, render, anchor) => {
    const TEXTS = [
      ['a plain text', 'Explains the field', 'Explains the field', PLAIN_SLOT],
      [
        'a text with an element inside it',
        'Explains <b>this</b> field',
        'Explains this field',
        PLAIN_SLOT,
      ],
      [
        'the fallback text of the slot',
        '',
        'Fallback',
        '<slot id="text" name="none" slot="supporting-text">Fallback</slot>',
      ],
    ] as const;

    it.each(TEXTS)(
      'should be the slot alone for %s',
      async (__, light, ___, slot) => {
        const { find } = createWrapper(render(anchor + slot), light);
        await nextFrame();
        const element = find('#anchor');
        const control = element.shadowRoot?.querySelector('.input') ?? element;

        expect(control.ariaDescribedByElements).toEqual([find('#text')]);
      },
    );

    // The command reads Chromium's own tree.
    it.runIf(server.browser === 'chromium').each(TEXTS)(
      'should be the whole text for %s',
      async (__, light, text, slot) => {
        const { wrapper } = createWrapper(render(anchor + slot), light);
        await nextFrame();

        expect(await readDescription(wrapper)).toBe(text);
      },
    );
  },
);

describe('the description by a text in no element', () => {
  it('should be the slot of the outer wrapper, which has the anchor', async () => {
    const inner = createWrapper(
      renderPlain(
        '<slot></slot><slot name="text" slot="supporting-text"></slot>',
      ),
      `${OWN_ANCHOR}<slot id="text" slot="text"></slot>`,
    );
    const { root } = createWrapper('', 'Explains the field');
    root.append(inner.wrapper);
    await nextFrame();

    expect(root.querySelector('#anchor')!.ariaDescribedByElements).toEqual([
      root.querySelector('#text'),
    ]);
  });

  it('should leave the anchor as it is when the page passes both on', async () => {
    const { find } = createWrapper(
      renderPlain(`<slot name="anchor"></slot>${PLAIN_SLOT}`),
      'Explains <b>this</b> field<button id="anchor" slot="anchor">Save</button>',
    );
    await nextFrame();

    expect(descriptionOf(find('#anchor'))).toEqual(UNDESCRIBED);
  });

  it('should be the element alone when only white space is around it', async () => {
    const { find } = createWrapper(
      renderPlain(OWN_ANCHOR + PLAIN_SLOT),
      '\n  <span>Explains</span>\n',
    );
    await nextFrame();

    expect(find('#anchor').ariaDescribedByElements).toEqual([find('span')]);
  });

  it('should be the slot while the text has no character yet', async () => {
    const { find } = createWrapper(renderPlain(OWN_ANCHOR + PLAIN_SLOT), ' ');
    await nextFrame();

    expect(find('#anchor').ariaDescribedByElements).toEqual([find('#text')]);
  });

  it('should be the element that replaces the text', async () => {
    const { wrapper, find } = createWrapper(
      renderPlain(OWN_ANCHOR + PLAIN_SLOT),
      'Explains',
    );
    await nextFrame();
    wrapper.innerHTML = '<span>Explains</span>';
    await nextFrame();

    expect(find('#anchor').ariaDescribedByElements).toEqual([find('span')]);
  });
});

describe('the description by a slot of the document', () => {
  it('should be that slot, also while it is empty', async () => {
    document.body.innerHTML = renderPlain(OWN_ANCHOR + PLAIN_SLOT);
    await nextFrame();

    expect(document.querySelector('#anchor')!.ariaDescribedByElements).toEqual([
      document.querySelector('#text'),
    ]);
  });
});

describe('an anchor of the wrapper’s shadow tree that shows a page’s element', () => {
  it('should open a persistent tooltip on a click on that element', async () => {
    const mounted = createWrapper(
      renderPersistent(`<button id="anchor"><slot></slot></button>${TEXT}`),
      '<b>Save</b>',
    );
    await nextFrame();
    await click(mounted.find('b'));

    expect(tooltipOf(mounted).open).toBe(true);
  });
});

describe('a tooltip that was built before its insertion into a wrapper', () => {
  it('should describe the anchor that the page passes on, and nothing else', async () => {
    const { find } = await mountBuiltBefore(renderPlain, BUTTON + TEXT, SLOTS);

    expect([find('#anchor'), find('slot')].map(descriptionOf)).toEqual([
      { list: [find('span')], attribute: '', mark: true },
      UNDESCRIBED,
    ]);
  });

  it('should leave its own anchor without a description while the forwarded text is empty', async () => {
    const { find } = await mountBuiltBefore(
      renderPlain,
      '',
      BUTTON + TEXT_SLOT,
    );

    expect(descriptionOf(find('#anchor'))).toEqual(UNDESCRIBED);
  });
});

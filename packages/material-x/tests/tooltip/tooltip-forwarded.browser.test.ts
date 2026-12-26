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
import { nextFrame } from '../browser.ts';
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

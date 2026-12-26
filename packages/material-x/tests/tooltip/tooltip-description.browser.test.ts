/**
 * `repo:RD-223`: the description of a control whose component has a
 * description of its own, a text field or a select, from the page, from the
 * component's slots and from a tooltip around it.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../../src/select/option.ts';
import Select from '../../src/select/select.ts';
import MultilineTextField from '../../src/text-field/multiline-text-field.ts';
import TextField from '../../src/text-field/text-field.ts';
import '../../src/tooltip/rich-tooltip.ts';
import '../../src/tooltip/tooltip.ts';
import { nextFrame, slotChanged } from '../browser.ts';
import { findRole } from '../search/search.a11y.ts';

const FIELD_TAGS = ['mx-text-field', 'mx-multiline-text-field'] as const;
const TAGS = [...FIELD_TAGS, 'mx-select'] as const;
const TOOLTIP_TAGS = ['mx-tooltip', 'mx-rich-tooltip'] as const;

type Tag = (typeof TAGS)[number];

const SUPPORT = '<span slot="support">Own support</span>';
const COUNTER = '<span slot="counter">3/10</span>';
const PAGE = '<p id="page">Page text</p>';

afterEach(() => {
  document.body.replaceChildren();
});

/** An element of `tag` with a name, `attributes` and `content`. */
function component(tag: string, content = '', attributes = ''): string {
  return `<${tag} id="host" aria-label="Label" ${attributes}>${content}</${tag}>`;
}

/** `anchor` in a tooltip of `tag` with the text "Tip text". */
function inTooltip(
  anchor: string,
  tag: (typeof TOOLTIP_TAGS)[number] = 'mx-tooltip',
): string {
  return `<${tag}>${anchor}<span slot="supporting-text">Tip text</span></${tag}>`;
}

/** Renders `html` in the group that the tree is read from. */
async function render(html: string): Promise<HTMLElement> {
  document.body.innerHTML = `<div id="wrap" role="group" aria-label="Wrap">${html}</div>`;
  await nextFrame();

  return document.querySelector<HTMLElement>('#host')!;
}

/** The description of the control in Chromium's tree. */
async function readDescription(): Promise<string> {
  await nextFrame();
  const tree = await commands.readAccessibilityTree('#wrap');
  const control = findRole(tree, 'textbox') ?? findRole(tree, 'combobox')!;

  return control.description;
}

function getInput(field: HTMLElement): HTMLElement {
  return field.shadowRoot!.querySelector<HTMLElement>('.input')!;
}

/** The own texts of `tag`'s slots, and their elements. */
function ownOf(tag: Tag): Readonly<{ content: string; text: string }> {
  return tag === 'mx-select'
    ? { content: SUPPORT, text: 'Own support' }
    : { content: SUPPORT + COUNTER, text: 'Own support 3/10' };
}

describe.each(TAGS)("the host of %s in a tooltip's default slot", (tag) => {
  it.each(TOOLTIP_TAGS)(
    'should have no aria-describedby from %s',
    async (tooltipTag) => {
      const host = await render(inTooltip(component(tag, SUPPORT), tooltipTag));

      expect(host.hasAttribute('aria-describedby')).toBe(false);
    },
  );

  it("should have no aria-describedby at any time while the tooltip's text arrives", async () => {
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((list) => {
      records.push(...list);
    });
    observer.observe(document.body, {
      subtree: true,
      attributeFilter: ['aria-describedby'],
    });
    await render(inTooltip(component(tag, SUPPORT)));
    observer.disconnect();

    expect(records.length).toBe(0);
  });
});

describe.each(FIELD_TAGS)('the ariaDescribedByElements of %s', (tag) => {
  it("should be the elements that the host's aria-describedby names", async () => {
    const host = await render(
      PAGE + component(tag, SUPPORT, 'aria-describedby="page"'),
    );

    expect(getInput(host).ariaDescribedByElements).toEqual([
      document.querySelector('#page'),
    ]);
  });

  it("should be the elements of the host's ariaDescribedByElements", async () => {
    const host = await render(PAGE + component(tag, SUPPORT));
    const page = document.querySelector('#page')!;
    host.ariaDescribedByElements = [page];
    await nextFrame();

    expect(getInput(host).ariaDescribedByElements).toEqual([page]);
  });

  it("should be the element that the host's aria-describedby names after the host is removed and inserted again", async () => {
    const host = await render(
      PAGE + component(tag, SUPPORT, 'aria-describedby="page"'),
    );
    host.remove();
    await nextFrame();
    document.body.append(host);
    await nextFrame();

    expect(getInput(host).ariaDescribedByElements).toEqual([
      document.querySelector('#page'),
    ]);
  });

  it("should end with the tooltip's text", async () => {
    const host = await render(inTooltip(component(tag, SUPPORT)));

    expect(getInput(host).ariaDescribedByElements).toEqual([
      host.shadowRoot!.querySelector('#support'),
      document.querySelector('[slot="supporting-text"]'),
    ]);
  });
});

// The tree is read through CDP, which Playwright opens only in Chromium.
describe.runIf(server.browser === 'chromium')(
  "the control's description in Chromium's tree",
  () => {
    describe.each(FIELD_TAGS)('%s', (tag) => {
      it("should be the page's text in place of the supporting text, until the page removes it", async () => {
        const host = await render(
          PAGE + component(tag, SUPPORT, 'aria-describedby="page"'),
        );
        const described = await readDescription();
        host.removeAttribute('aria-describedby');

        expect([described, await readDescription()]).toEqual([
          'Page text',
          'Own support',
        ]);
      });

      it("should be the tooltip's text alone without supporting text", async () => {
        await render(inTooltip(component(tag)));

        expect(await readDescription()).toBe('Tip text');
      });
    });

    describe.each(TAGS)('%s', (tag) => {
      const own = ownOf(tag);

      it.each(TOOLTIP_TAGS)(
        'should be its own text, then the text of %s',
        async (tooltipTag) => {
          await render(inTooltip(component(tag, own.content), tooltipTag));

          expect(await readDescription()).toBe(`${own.text} Tip text`);
        },
      );

      it("should be the page's text alone in a tooltip, and both others once the page removes it", async () => {
        const host = await render(
          PAGE +
            inTooltip(component(tag, own.content, 'aria-describedby="page"')),
        );
        const described = await readDescription();
        host.removeAttribute('aria-describedby');

        expect([described, await readDescription()]).toEqual([
          'Page text',
          `${own.text} Tip text`,
        ]);
      });

      it("should be the page's text and the supporting text when the page names both", async () => {
        await render(
          PAGE +
            component(
              tag,
              '<span slot="support" id="support-text">Own support</span>',
              'aria-describedby="support-text page"',
            ),
        );

        expect(await readDescription()).toBe('Own support Page text');
      });

      it("should follow a change of the tooltip's text", async () => {
        const host = await render(inTooltip(component(tag, own.content)));
        const text = document.createElement('span');
        text.slot = 'supporting-text';
        text.textContent = 'New tip';
        host.parentElement!.querySelector(':scope > [slot]')!.replaceWith(text);
        await slotChanged();

        expect(await readDescription()).toBe(`${own.text} New tip`);
      });

      it('should follow a change of the support slot', async () => {
        const host = await render(inTooltip(component(tag, SUPPORT)));
        host.querySelector('[slot="support"]')!.remove();
        const removed = await readDescription();
        host.insertAdjacentHTML(
          'beforeend',
          '<span slot="support">Error</span>',
        );

        expect([removed, await readDescription()]).toEqual([
          'Tip text',
          'Error Tip text',
        ]);
      });

      it("should lose the tooltip's text out of the tooltip and have it again back in it", async () => {
        const host = await render(inTooltip(component(tag, own.content)));
        const tooltip = host.parentElement!;
        tooltip.before(host);
        const outside = await readDescription();
        tooltip.prepend(host);

        expect([outside, await readDescription()]).toEqual([
          own.text,
          `${own.text} Tip text`,
        ]);
      });

      it("should have the tooltip's text only while it is the default slot's first element", async () => {
        const host = await render(inTooltip(component(tag, own.content)));
        const button = document.createElement('button');
        host.before(button);
        const second = await readDescription();
        button.remove();

        expect([second, await readDescription()]).toEqual([
          own.text,
          `${own.text} Tip text`,
        ]);
      });
    });
  },
);

describe.each([
  ['mx-text-field', TextField],
  ['mx-multiline-text-field', MultilineTextField],
  ['mx-select', Select],
] as const)('%s defined after its tooltip', (tag, Base) => {
  const lateTag = `late-${tag}`;

  it("should have both texts, and no aria-describedby on its host, after the tooltip's text", async () => {
    const host = await render(inTooltip(component(lateTag, SUPPORT)));
    // The tooltip describes an element that isn't defined as any other anchor.
    const before = host.hasAttribute('aria-describedby');
    customElements.define(
      lateTag,
      // The test needs a tag that nothing has defined yet.
      class extends (Base as typeof TextField) {},
    );
    await nextFrame();

    expect([
      before,
      host.hasAttribute('aria-describedby'),
      server.browser === 'chromium'
        ? await readDescription()
        : 'Own support Tip text',
    ]).toEqual([true, false, 'Own support Tip text']);
  });
});

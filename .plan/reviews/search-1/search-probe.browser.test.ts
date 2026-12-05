// Feature-proof probe for #542 at 46120208f. Copied into tests/search as zz-search-probe.browser.test.ts, run alone in
// one engine, and removed. Rows 1 to 3 are about engines and run in the three; rows 4 to 6 read what the Chromium-only
// visual rows capture.
import '../../src/top-app-bar/top-app-bar.ts';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  createBar,
  createIcon,
  createResults,
  part,
} from './search.fixtures.ts';

const style = document.createElement('style');

afterEach(async () => {
  style.remove();
  document.body.replaceChildren();
  await commands.emulateForcedColors(false).catch(() => {});
  await page.viewport(1280, 720);
});

/** A bar and a docked view anchored on the bar's part, with the documentation's two rules. */
async function barAndView(layout?: 'docked') {
  style.textContent = `
    #search-bar::part(impl) { inline-size: 300px; anchor-name: --site-search; }
    #search::part(impl) { position-anchor: --site-search; }
    #search-bar { display: block; margin: 40px auto 0; }
  `;
  document.head.append(style);
  const { bar, button } = await createBar({
    trail: '⌘K',
    containerWidth: 1000,
  });
  bar.id = 'search-bar';
  const view = document.createElement('mx-search-view');
  view.id = 'search';
  view.setAttribute('placeholder', 'Search');
  if (layout) view.setAttribute('layout', layout);
  view.append(createIcon('lead'), createResults(3));
  bar.addEventListener('click', () => view.showModal());
  document.body.append(view);
  await nextFrame();
  return {
    bar,
    button,
    view,
    dialog: part(view, '.host'),
    header: part(view, '.header'),
  };
}

describe('engines', () => {
  it.each([undefined, 'docked'] as const)(
    'returns focus to the bar that opened a %s view, by Escape',
    async (layout) => {
      const { button, view } = await barAndView(layout);
      button.focus();
      await userEvent.keyboard('{Enter}');
      await nextFrame();
      const opened = part(view, '.host').matches(':modal');
      await userEvent.keyboard('{Escape}');
      await nextFrame();

      expect([
        opened,
        button.matches(':focus'),
        button.matches(':focus-visible'),
      ]).toEqual([true, true, true]);
    },
  );

  it('places a docked view on the bar through the parts, centred, with the header widened', async () => {
    const { button, view, header } = await barAndView('docked');
    view.showModal();
    await nextFrame();
    const anchor = button.getBoundingClientRect();
    const rect = header.getBoundingClientRect();

    expect([
      rect.top - anchor.top,
      rect.left + rect.width / 2 - (anchor.left + anchor.width / 2),
      rect.width,
    ]).toEqual([0, 0, 360]);
  });

  it('closes a docked view on a click on the scrim, and returns focus to the bar', async () => {
    const { button, view } = await barAndView('docked');
    button.focus();
    await userEvent.keyboard('{Enter}');
    await nextFrame();
    await commands.pointerPress(4, innerHeight - 4);
    await commands.pointerRelease();
    await nextFrame();

    expect([
      part(view, '.host').matches('[open]'),
      button.matches(':focus'),
    ]).toEqual([false, true]);
  });
});

describe('docked placement', () => {
  /** The view docked on a 300px light-DOM anchor, as S9's rows, with a page rule on the view's part. */
  async function docked(dir: 'ltr' | 'rtl', partRule = '') {
    style.textContent = `
      #anchor { anchor-name: --a; display: block; inline-size: 300px; block-size: 56px; margin: 40px auto 0; }
      #search::part(impl) { position-anchor: --a; ${partRule} }
    `;
    document.head.append(style);
    const container = document.createElement('div');
    container.dir = dir;
    const anchor = document.createElement('button');
    anchor.id = 'anchor';
    const view = document.createElement('mx-search-view');
    view.id = 'search';
    view.setAttribute('layout', 'docked');
    container.append(anchor, view);
    document.body.append(container);
    await nextFrame();
    view.showModal();
    await nextFrame();
    const a = anchor.getBoundingClientRect();
    const h = part(view, '.header').getBoundingClientRect();
    const d = getComputedStyle(part(view, '.host'));
    return {
      anchor: [a.left, a.top, a.width],
      header: [h.left, h.top, h.width],
      computed: [d.justifySelf, d.top, d.left, d.right, d.insetBlockStart],
    };
  }

  it.each(['ltr', 'rtl'] as const)(
    'reads the docked view on a 300px anchor, %s',
    async (dir) => {
      expect(await docked(dir)).toEqual('see the transcript');
    },
  );

  it('reads the docked view without anchor(top), as V3 of the mutations, ltr', async () => {
    expect(await docked('ltr', 'inset-block-start: auto;')).toEqual(
      'see the transcript',
    );
  });
});

describe('hidden', () => {
  it.each([undefined, 'docked'] as const)(
    'reads an open %s view with and without hidden',
    async (layout) => {
      const { view, dialog } = await barAndView(layout);
      view.showModal();
      await nextFrame();
      const open = dialog.getClientRects().length;
      view.hidden = true;
      await nextFrame();
      const hidden = [
        dialog.matches(':modal'),
        dialog.getClientRects().length,
        getComputedStyle(view).display,
      ];
      view.hidden = false;
      await nextFrame();

      expect({ open, hidden, after: dialog.getClientRects().length }).toEqual(
        'see the transcript',
      );
    },
  );
});

describe.runIf(server.browser === 'chromium')(
  'what the visual rows capture',
  () => {
    it('reads the results surface: the docked results and a slotted list item', async () => {
      const { view } = await barAndView('docked');
      view.showModal();
      await nextFrame();
      const item = view.querySelector('mx-list-link-item')!;
      const itemBox = item.shadowRoot!.querySelector('.host') ?? item;

      expect({
        results: getComputedStyle(part(view, '.results')).backgroundColor,
        item: getComputedStyle(itemBox).backgroundColor,
      }).toEqual({ results: 'see the transcript', item: 'see the transcript' });
    });

    it("reads V4's frame against the full-screen dialog in a 412x915 window", async () => {
      await page.viewport(412, 915);
      const frame = document.createElement('div');
      frame.style.blockSize = '100vh';
      const view = document.createElement('mx-search-view');
      view.setAttribute('placeholder', 'Search');
      frame.append(view);
      document.body.append(frame);
      await nextFrame();
      view.showModal();
      await nextFrame();
      const f = frame.getBoundingClientRect();
      const d = part(view, '.host').getBoundingClientRect();
      const h = part(view, '.header').getBoundingClientRect();
      const field = part(view, '.field').getBoundingClientRect();

      expect({
        bodyMargin: getComputedStyle(document.body).margin,
        frame: [f.left, f.right],
        dialog: [d.left, d.right],
        header: [h.left, h.right],
        field: [field.left, field.right, field.width],
      }).toEqual('see the transcript');
    });

    it("reads the field's caret in forced colors, as V6 sets it", async () => {
      style.textContent = `mx-search-view::part(field) { caret-color: transparent; }`;
      document.head.append(style);
      const view = document.createElement('mx-search-view');
      view.setAttribute('placeholder', 'Search');
      document.body.append(view);
      await nextFrame();
      const field = part(view, '.field');
      const before = getComputedStyle(field).caretColor;
      await commands.emulateForcedColors(true);
      await nextFrame();

      expect({ before, forced: getComputedStyle(field).caretColor }).toEqual(
        'see the transcript',
      );
    });

    it("reads the docked results' outline beside a row and between rows, in forced colors, from a screenshot", async () => {
      await commands.emulateForcedColors(true);
      const { view } = await barAndView('docked');
      view.showModal();
      await nextFrame();
      await nextFrame();
      const results = part(view, '.results').getBoundingClientRect();
      const items = [...view.querySelectorAll('mx-list-link-item')].map(
        (item) =>
          (
            item.shadowRoot!.querySelector('.host') ?? item
          ).getBoundingClientRect(),
      );
      const shot = (await page.screenshot({
        save: false,
        base64: true,
      } as never)) as unknown;
      const base64 =
        typeof shot === 'string' ? shot : (shot as { base64: string }).base64;
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const pixel = (x: number, y: number) => [
        ...context
          .getImageData(Math.floor(x), Math.floor(y), 1, 1)
          .data.slice(0, 3),
      ];
      const rowMid = items[0]!.top + items[0]!.height / 2;
      const gap = (items[0]!.bottom + items[1]!.top) / 2;

      expect({
        screenshot: [image.width, image.height, innerWidth, innerHeight],
        results: [results.left, results.top, results.right, results.bottom],
        item: [
          items[0]!.left,
          items[0]!.top,
          items[0]!.right,
          items[0]!.bottom,
        ],
        itemStyle: (() => {
          const box = view
            .querySelector('mx-list-link-item')!
            .shadowRoot!.querySelector('.host') as Element;
          const style = getComputedStyle(box);
          return [style.position, style.backgroundColor, style.zIndex];
        })(),
        leftEdgeBesideRow: pixel(results.left, rowMid),
        leftEdgeBetweenRows: pixel(results.left, gap),
        rightEdgeBesideRow: pixel(results.right - 1, rowMid),
        header: pixel(
          part(view, '.header').getBoundingClientRect().left,
          part(view, '.header').getBoundingClientRect().top + 28,
        ),
      }).toEqual('see the transcript');
    });
  },
);

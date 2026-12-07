// P-1 of the roving undo plan (#594): what does a result item of
// `mx-search-view` keep of the view's tab stop when it stops being an item, and
// does a result link item's anchor keep a copy of it after a re-enable? It reads
// the real view, list and items, at the unit's base, with no repair.
//
// Copy it into packages/material-x/tests/zz-probe/ and run from
// packages/material-x, core built:
//
//   MX_TEST_ENGINES=chromium,firefox,webkit aube exec vitest run \
//     -c vitest.config.ts --project 'browser*' --silent=false tests/zz-probe
//
// Each row prints one `PROBE` line and asserts nothing.
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/list/list.ts';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-link-item.ts';
import '../../src/search/search-view.ts';

const frame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });

function engine(): string {
  return navigator.userAgent.match(/(?:Chrome|Firefox|Version)\/[\d.]+/u)![0];
}

/** The id of the focused element, or of the host whose shadow tree has it. */
function focusedId(): string | null {
  let active: Element | null = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    const inner: Element = active.shadowRoot.activeElement;
    const root = inner.getRootNode();

    if (root instanceof ShadowRoot && root.host.id) {
      active = root.host;
      break;
    }

    active = inner;
  }

  return active && active !== document.body
    ? active.id || active.localName
    : null;
}

function item(id: string, link = false): HTMLElement {
  const element = document.createElement(
    link ? 'mx-list-link-item' : 'mx-list-button-item',
  );
  element.id = id;
  element.textContent = id;

  if (link) {
    element.setAttribute('href', `#${id}`);
  }

  return element;
}

function nativeButton(id: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.id = id;
  button.textContent = id;
  return button;
}

/** A closed view whose one list holds `items`, between two native buttons. */
async function mount(items: readonly HTMLElement[]) {
  const before = nativeButton('before');
  const after = nativeButton('after');
  const view = document.createElement('mx-search-view');
  view.setAttribute('placeholder', 'Search');
  const list = document.createElement('mx-list');
  list.append(...items);
  view.append(list);
  document.body.append(before, view, after);
  await frame();
  return { before, after, view, list };
}

const attrs = (items: readonly HTMLElement[]) =>
  items.map((element) => element.getAttribute('tabindex'));

/** The ids that `count` Tabs from `start` focus, in order. */
async function tabs(start: HTMLElement, count: number) {
  start.focus();
  const ids: Array<string | null> = [];

  for (let index = 0; index < count; index += 1) {
    await userEvent.keyboard('{Tab}');
    ids.push(focusedId());
  }

  return ids;
}

function anchor(link: HTMLElement): HTMLAnchorElement {
  return link.shadowRoot!.querySelector('a')!;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('P-1', () => {
  it('leave by a move of the items out of the view', async () => {
    const items = [item('i1'), item('i2'), item('i3')];
    const { before, after } = await mount(items);
    const inView = attrs(items);
    // i1 is the tab stop, i2 isn't. Both move between the two buttons.
    after.before(items[0]!, items[1]!);
    await frame();
    const result = {
      inView,
      afterLeave: attrs(items.slice(0, 2)),
      tabs: await tabs(before, 3),
    };
    console.log('PROBE', engine(), 'moveItems', JSON.stringify(result));
    expect(true).toBe(true);
  });

  it('leave by a move of the list out of the view', async () => {
    const items = [item('i1'), item('i2')];
    const { before, after, list } = await mount(items);
    after.before(list);
    await frame();
    const result = { afterLeave: attrs(items), tabs: await tabs(before, 3) };
    console.log('PROBE', engine(), 'moveList', JSON.stringify(result));
    expect(true).toBe(true);
  });

  it("leave by a change of the list's slot", async () => {
    const items = [item('i1'), item('i2')];
    const { list } = await mount(items);
    list.slot = 'trail';
    await frame();
    console.log(
      'PROBE',
      engine(),
      'slotChange',
      JSON.stringify({ afterLeave: attrs(items) }),
    );
    expect(true).toBe(true);
  });

  it('a page tabindex on an item', async () => {
    const items = [item('i1'), item('i2')];
    items[1]!.setAttribute('tabindex', '0');
    const { after } = await mount(items);
    const inView = attrs(items);
    after.before(items[1]!);
    await frame();
    console.log(
      'PROBE',
      engine(),
      'pageTabindex',
      JSON.stringify({ inView, afterLeave: attrs(items.slice(1)) }),
    );
    expect(true).toBe(true);
  });

  for (const cycle of [false, true]) {
    it(`a link item that becomes the tab stop, ${cycle ? 'after' : 'without'} a re-enable`, async () => {
      const items = [item('i1'), item('l2', true)];
      const link = items[1]!;
      const { before, after, view } = await mount(items);
      const dialog = view as HTMLElement & { showModal(): void; close(): void };
      // The items render, and so take focus, only while the view is open.
      dialog.showModal();
      await frame();

      if (cycle) {
        link.setAttribute('disabled', '');
        await frame();
        link.removeAttribute('disabled');
        await frame();
      }

      const anchorBefore = anchor(link).getAttribute('tabindex');
      // A script's focus gives the link the tab stop, and it keeps it when
      // focus returns to the field.
      link.focus();
      const focusedLink = focusedId();
      view.focus();
      await frame();
      const hosts = attrs(items);
      const anchorAtStop = anchor(link).getAttribute('tabindex');
      // Tab from the field, whose header has nothing else that takes focus.
      await userEvent.keyboard('{Tab}');
      const tabFromField = focusedId();
      dialog.close();
      await frame();
      // Out of the view: the link leaves, then Tab from before.
      after.before(link);
      await frame();
      const afterLeave = {
        host: link.getAttribute('tabindex'),
        anchor: anchor(link).getAttribute('tabindex'),
      };
      const tabsOut = await tabs(before, 2);
      console.log(
        'PROBE',
        engine(),
        cycle ? 'linkReenabled' : 'linkPlain',
        JSON.stringify({
          anchorBefore,
          focusedLink,
          hosts,
          anchorAtStop,
          tabFromField,
          afterLeave,
          tabsOut,
        }),
      );
      expect(true).toBe(true);
    });
  }
});

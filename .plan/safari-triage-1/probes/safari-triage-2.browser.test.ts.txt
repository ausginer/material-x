/** The second probe of the Safari triage of #210: what the first one raised. */
import { it } from 'vitest';
import { page, server } from 'vitest/browser';
import '../src/list/list-item.ts';
import '../src/list/list.ts';
import '../src/list/sortable-list.ts';
import '../src/menu/menu.ts';
import { focusFirst } from './focus-indicator.ts';

const log = (name: string, value: unknown): void => {
  console.warn(`PROBE ${name}: ${JSON.stringify(value)}`);
};
const frame = async () =>
  await new Promise<void>((r) => {
    requestAnimationFrame(() => r());
  });
const wait = async (ms: number) =>
  await new Promise<void>((r) => {
    setTimeout(r, ms);
  });

it('bars', () => {
  const box = document.createElement('div');
  box.style.cssText = 'overflow: scroll; width: 100px; height: 100px';
  document.body.append(box);
  const read = () => [
    box.offsetWidth - box.clientWidth,
    innerWidth - document.documentElement.clientWidth,
  ];
  const plain = read();
  box.style.scrollbarWidth = 'none';
  document.documentElement.style.scrollbarWidth = 'none';
  const css = read();
  document.documentElement.style.removeProperty('scrollbar-width');
  log('bars, plain and with scrollbar-width none', [plain, css]);
});

it('vibrant in a closed menu', async () => {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<mx-menu popover="manual"><slot></slot></mx-menu>';
  const content = document.createElement('div');
  content.textContent = 'Foreign';
  host.append(content);
  document.body.append(host);
  await frame();
  const menu = root.querySelector('mx-menu')!;
  for (const isRead of [false, true]) {
    menu.removeAttribute('color');
    await frame();
    const color = () => getComputedStyle(content).color;
    const before = isRead ? color() : 'not read';
    menu.setAttribute('color', 'vibrant');
    await frame();
    const closed = isRead ? color() : 'not read';
    menu.showPopover();
    const opened = color();
    await frame();
    const later = color();
    await wait(600);
    log(`vibrant set while closed, colour read before: ${isRead}`, {
      before,
      closed,
      opened,
      later,
      end: color(),
    });
    menu.hidePopover();
    await wait(600);
  }
});

it('inheritance under display: none', async () => {
  for (const kind of ['child', 'slotted']) {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML =
      '<div id="p" style="display: none; color: rgb(1, 1, 1)"><slot></slot><i id="c">c</i></div>';
    const slotted = document.createElement('b');
    host.append(slotted);
    document.body.append(host);
    await frame();
    const p = root.querySelector<HTMLElement>('#p')!;
    const target = kind === 'child' ? root.querySelector('#c')! : slotted;
    const before = getComputedStyle(target).color;
    p.style.color = 'rgb(2, 2, 2)';
    log(`inherited colour of a ${kind} in a plain display: none box`, [
      before,
      getComputedStyle(target).color,
    ]);
  }
});

it('outline', async () => {
  for (const name of ['mx-list', 'mx-sortable-list'] as const) {
    const box = document.createElement('div');
    box.style.cssText =
      'padding: 12px; background: white; inline-size: 300px;';
    const list = document.createElement(name);
    const items = [0, 1].map(() => {
      const item = document.createElement('mx-list-item');
      item.textContent = 'Item';
      return item;
    });
    items[0]!.tabIndex = 0;
    list.append(...items);
    box.append(list);
    document.body.append(box);
    await frame();
    await focusFirst(box);
    await wait(300);
    const styleOf = (e: Element) => {
      const s = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      return {
        outline: s.outline,
        offset: s.outlineOffset,
        clip: [s.overflow, s.contain, s.clipPath, s.position, s.zIndex, s.isolation, s.willChange],
        rect: [r.left, r.top, r.width, r.height],
      };
    };
    log(`outline in ${name}`, {
      engine: server.browser,
      focused: items[0]!.matches(':focus-visible'),
      item: styleOf(items[0]!),
      inner: styleOf(items[0]!.shadowRoot!.querySelector('.host') ?? items[0]!),
      list: styleOf(list),
    });
    const shot = await page.screenshot({ element: box, save: false });
    log(`png ${name}`, shot);
    items[1]!.remove();
    await wait(50);
    log(`png ${name} alone`, await page.screenshot({ element: box, save: false }));
    box.remove();
  }
});

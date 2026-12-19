/** The fourth probe of the Safari triage of #210: the hover in a snackbar. */
import { it } from 'vitest';
import { commands, page } from 'vitest/browser';
import '../src/button/button.ts';
import { createSnackbar, openSettled } from './snackbar/snackbar.fixtures.ts';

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

class Plain extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML =
      '<div popover="manual" style="margin: 0; inset: auto auto 24px 24px; padding: 8px"><slot></slot></div>';
  }
}
customElements.define('zz-plain', Plain);

const PLACE = 'position: fixed; left: 150px; top: 652px; margin: 0;';

type Case = Readonly<{ target: HTMLElement; away?: boolean; steps?: number }>;

function textButton(): HTMLElement {
  const button = document.createElement('mx-button');
  button.setAttribute('color', 'text');
  button.textContent = 'Undo';
  return button;
}
const inner = (host: Element): HTMLElement =>
  host.shadowRoot!.querySelector<HTMLElement>('.host')!;

async function snackbar(css = '', focus = true): Promise<HTMLElement> {
  const style = document.createElement('style');
  style.textContent = css;
  document.body.append(style);
  const bar = await createSnackbar({ dir: 'ltr' });
  if (!focus) {
    bar.opener.blur();
  }
  await openSettled(bar);
  return inner(bar.action!);
}

const CASES: ReadonlyArray<readonly [string, () => Promise<Case>]> = [
  ['snackbar, as the row does it', async () => ({ target: await snackbar(), away: false })],
  ['snackbar, from a point outside', async () => ({ target: await snackbar() })],
  ['snackbar, a move of 10 steps', async () => ({ target: await snackbar(), steps: 10 })],
  ['snackbar, no focus', async () => ({ target: await snackbar('', false) })],
  [
    'snackbar, a second after it opened',
    async () => {
      const target = await snackbar();
      await wait(1000);
      return { target };
    },
  ],
  ['snackbar, no transition', async () => ({ target: await snackbar('mx-snackbar::part(impl) { transition: none }') })],
  ['snackbar, higher', async () => ({ target: await snackbar('mx-snackbar::part(impl) { inset-block-end: 300px }') })],
  ['snackbar, static host', async () => ({ target: await snackbar('mx-snackbar { position: static !important; inline-size: auto !important }') })],
  [
    'mx-button, fixed in a box',
    async () => {
      const box = document.createElement('div');
      box.style.cssText = PLACE;
      const button = textButton();
      box.append(button);
      document.body.append(box);
      await frame();
      return { target: inner(button) };
    },
  ],
  [
    'mx-button, in a popover of the page',
    async () => {
      const box = document.createElement('div');
      box.style.cssText = PLACE;
      box.popover = 'manual';
      const button = textButton();
      box.append(button);
      document.body.append(box);
      box.showPopover();
      await frame();
      return { target: inner(button) };
    },
  ],
  [
    'plain button, slotted in a popover of a shadow tree',
    async () => {
      const host = document.createElement('zz-plain');
      const button = document.createElement('button');
      button.textContent = 'Undo';
      host.append(button);
      document.body.append(host);
      host.shadowRoot!.querySelector('div')!.showPopover();
      await frame();
      return { target: button };
    },
  ],
  [
    'mx-button, slotted in a popover of a shadow tree',
    async () => {
      const host = document.createElement('zz-plain');
      const button = textButton();
      host.append(button);
      document.body.append(host);
      host.shadowRoot!.querySelector('div')!.showPopover();
      await frame();
      return { target: inner(button) };
    },
  ],
];

it('hover in a snackbar', async () => {
  log('viewport', [innerWidth, innerHeight, window.top!.innerWidth, window.top!.innerHeight, matchMedia('(hover: hover)').matches]);
  for (const viewport of [null, [412, 915]] as const) {
    if (viewport) {
      await page.viewport(...viewport);
    }
    for (const [name, create] of viewport ? CASES.slice(0, 2) : CASES) {
      document.body.replaceChildren();
      const { target, away = true, steps = 1 } = await create();
      if (away) {
        await commands.pointerMove(10, 10, 1);
        await frame();
      }
      const events: string[] = [];
      const record = (event: Event) => {
        const [first] = event.composedPath() as Element[];
        events.push(`${event.type} ${first?.localName}.${first?.className}`);
      };
      const types = ['pointerover', 'pointermove', 'mousemove', 'pointerdown'];
      for (const type of types) {
        document.addEventListener(type, record, true);
      }
      const { left, top, width, height } = target.getBoundingClientRect();
      const [x, y] = [left + width / 2, top + height / 2];
      const read = () => [target.matches(':hover'), document.querySelectorAll(':hover').length];
      const reads: unknown[] = [];
      await commands.pointerMove(x, y, steps);
      reads.push(read());
      await frame();
      await frame();
      reads.push(read());
      await commands.pointerMove(x + 4, y + 2, 1);
      await frame();
      reads.push(read());
      await wait(500);
      reads.push(read());
      await commands.pointerPress(x, y);
      await commands.pointerRelease();
      await frame();
      reads.push(read());
      await commands.pointerMove(x + 2, y, 1);
      await frame();
      reads.push(read());
      for (const type of types) {
        document.removeEventListener(type, record, true);
      }
      log(`hover, ${viewport ? `${viewport.join(" × ")}, ` : ""}${name}`, { at: [x, y], reads, events });
    }
  }
}, 60_000);

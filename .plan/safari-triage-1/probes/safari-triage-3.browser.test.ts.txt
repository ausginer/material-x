/** The third probe of the Safari triage of #210. */
import { it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import '../src/dialog/dialog.ts';
import '../src/list/list-item.ts';
import '../src/list/sortable-list.ts';

const log = (name: string, value: unknown): void => {
  console.warn(`PROBE ${name}: ${JSON.stringify(value)}`);
};
const frame = async () =>
  await new Promise<void>((r) => {
    requestAnimationFrame(() => r());
  });

it('cancel', async () => {
  for (const tag of ['dialog', 'mx-dialog'] as const) {
    for (const how of ['script', 'click'] as const) {
      const opener = document.createElement('button');
      opener.textContent = 'Open';
      const dialog = document.createElement(tag);
      dialog.innerHTML = tag === 'dialog' ? '<p>Text</p>' : '<h2 slot="headline">H</h2>';
      document.body.append(opener, dialog);
      await frame();
      const events: unknown[] = [];
      for (const type of ['cancel', 'close']) {
        dialog.addEventListener(type, (event) => {
          events.push([
            type,
            event.cancelable,
            navigator.userActivation.hasBeenActive,
            navigator.userActivation.isActive,
          ]);
          event.preventDefault();
        });
      }
      opener.addEventListener('click', () => dialog.showModal());
      if (how === 'script') {
        dialog.showModal();
      } else {
        await userEvent.click(opener);
      }
      await frame();
      const open: boolean[] = [dialog.open];
      for (let i = 0; i < 3; i += 1) {
        await userEvent.keyboard('{Escape}');
        await frame();
        open.push(dialog.open);
      }
      log(`cancel prevented, ${tag} opened by ${how}, three Escapes`, { open, events });
      dialog.close();
      opener.remove();
      dialog.remove();
    }
  }
});

it('hover', async () => {
  log('window', [innerHeight, outerHeight, screen.height, screen.availHeight, screenY, window.top!.innerHeight, window.top!.outerHeight]);
  for (const kind of ['plain', 'popover']) {
    const target = document.createElement('button');
    target.textContent = 'x';
    target.style.cssText = 'position: fixed; left: 200px; inset-block: auto; margin: 0; width: 40px; height: 30px;';
    if (kind === 'popover') {
      target.popover = 'manual';
    }
    document.body.append(target);
    if (kind === 'popover') {
      target.showPopover();
    }
    const reads: unknown[] = [];
    for (const top of [100, 400, 550, 600, 630, 660, 685]) {
      target.style.top = `${top}px`;
      let moves = 0;
      const count = () => (moves += 1);
      document.addEventListener('pointermove', count);
      await commands.pointerMove(10, 10, 1);
      await frame();
      moves = 0;
      await userEvent.hover(target);
      await frame();
      reads.push([top, target.matches(':hover'), moves]);
      document.removeEventListener('pointermove', count);
    }
    log(`hover by top, ${kind}`, reads);
    target.remove();
  }
});

it('picture of a sortable list', async () => {
  const box = document.createElement('div');
  box.style.cssText = 'padding: 12px; background: white; inline-size: 300px;';
  const list = document.createElement('mx-sortable-list');
  list.append(document.createElement('mx-list-item'));
  box.append(list);
  document.body.append(box);
  await frame();
  const size = async () => {
    const image = new Image();
    image.src = `data:image/png;base64,${await page.screenshot({ element: box, save: false })}`;
    await image.decode();
    return [image.width, image.height];
  };
  const { left, top, width, height } = box.getBoundingClientRect();
  const plain = await size();
  box.style.contain = 'paint';
  const contained = await size();
  box.style.removeProperty('contain');
  const parts = [...list.shadowRoot!.querySelectorAll('*'), ...box.querySelectorAll('*'), ...document.body.children].map((e) => {
    const r = e.getBoundingClientRect();
    return [e.localName, e.className, getComputedStyle(e).position, r.left, r.top, r.width, r.height];
  });
  log('picture of a sortable list', { rect: [left, top, width, height], plain, contained, parts });
});

// Probe for the bottom sheets plan (#682), P1: whether mx-bottom-sheet's slide down on close is drawn to its end,
// in Playwright's Chromium, Firefox and WebKit, on the element itself in the stories, with mx-dialog's fade beside
// it.
//
// With Storybook running (aube exec just docs-dev, from packages/material-x):
// node .plan/bottom-sheets-1/probes/exit.ts
//
// A 412×800 window. The sheet's closed state transitions translate on the spatial spring, and display and overlay
// with allow-discrete over the same time, as mx-dialog's fade does. Readings:
//   supports: CSS.supports for overlay and for transition-behavior: allow-discrete;
//   enter:    for the modal sheet, its top at each frame for 500ms after showModal(), from @starting-style;
//   for the modal and the standard sheet, and for mx-dialog: after close(), the dialog's computed display, the
//   transitions that it runs, and at each frame until it has no box, its top (the sheet's) or its opacity (the
//   dialog's).
import { chromium, firefox, webkit, type Page } from 'playwright';

const STORY =
  'http://localhost:6006/iframe.html?viewMode=story&args=handle:!true&id=';

async function exit(
  p: Page,
  story: string,
  tag: string,
  modal: boolean,
): Promise<string> {
  await p.goto(STORY + story);
  await p.waitForSelector(tag, { state: 'attached', timeout: 120000 });
  await p.waitForFunction((tag) => customElements.get(tag), tag);
  return await p.evaluate(
    async ([tag, modal]) => {
      const element = document.querySelector(tag as string) as any;
      const dialog = element.shadowRoot!.querySelector(
        'dialog',
      )! as HTMLDialogElement;
      if (modal) element.showModal();
      else element.show();
      await new Promise((resolve) => setTimeout(resolve, 800));
      element.close();
      const display = getComputedStyle(dialog).display;
      const transitions = dialog
        .getAnimations()
        .map((a) => (a as CSSTransition).transitionProperty)
        .join(', ');
      const frames: string[] = [];
      const start = performance.now();
      await new Promise<void>((resolve) => {
        const frame = () => {
          const box = dialog.getBoundingClientRect();
          if (box.height === 0) {
            frames.push(`no box at ${Math.round(performance.now() - start)}ms`);
            resolve();
            return;
          }
          frames.push(
            tag === 'mx-dialog'
              ? Number(getComputedStyle(dialog).opacity).toFixed(2)
              : String(Math.round(box.top)),
          );
          if (performance.now() - start < 2000) requestAnimationFrame(frame);
          else resolve();
        };
        requestAnimationFrame(frame);
      });
      return `display ${display}, transitions [${transitions}], frames ${frames.join(', ')}`;
    },
    [tag, modal] as const,
  );
}

async function enter(p: Page): Promise<string> {
  await p.goto(STORY + 'bottom-sheet--modal-short');
  await p.waitForSelector('mx-bottom-sheet', {
    state: 'attached',
    timeout: 120000,
  });
  await p.waitForFunction(() => customElements.get('mx-bottom-sheet'));
  return await p.evaluate(async () => {
    const element = document.querySelector('mx-bottom-sheet')!;
    const dialog = element.shadowRoot!.querySelector('dialog')!;
    element.showModal();
    const frames: string[] = [];
    const start = performance.now();
    await new Promise<void>((resolve) => {
      const frame = () => {
        frames.push(String(Math.round(dialog.getBoundingClientRect().top)));
        if (performance.now() - start < 500) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
    return frames.join(', ');
  });
}

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const p = await browser.newPage({ viewport: { width: 412, height: 800 } });
  await p.goto('about:blank');
  console.log(
    `  supports: overlay ${await p.evaluate(() => CSS.supports('overlay', 'auto'))}, transition-behavior ${await p.evaluate(() => CSS.supports('transition-behavior', 'allow-discrete'))}`,
  );
  console.log(`  enter: ${await enter(p)}`);
  console.log(
    `  modal sheet: ${await exit(p, 'bottom-sheet--modal-short', 'mx-bottom-sheet', true)}`,
  );
  console.log(
    `  standard sheet: ${await exit(p, 'bottom-sheet--standard', 'mx-bottom-sheet', false)}`,
  );
  console.log(
    `  mx-dialog: ${await exit(p, 'dialog--confirm', 'mx-dialog', true)}`,
  );
  await browser.close();
}

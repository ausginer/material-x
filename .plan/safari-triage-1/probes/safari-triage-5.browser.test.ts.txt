/** The fifth probe of the Safari triage of #210: the window after page.viewport. */
import { it } from 'vitest';
import { commands, page, server } from 'vitest/browser';

const fit = async (): Promise<void> => {
  if (server.browser === 'safari') {
    await (
      commands as unknown as Readonly<{ fitSafariWindow(): Promise<void> }>
    ).fitSafariWindow();
  }
};

it('window', async () => {
  const target = document.createElement('button');
  target.textContent = 'x';
  target.style.cssText = 'position: fixed; left: 200px; height: 20px;';
  document.body.append(target);
  const read = async (name: string) => {
    const reads: unknown[] = [];
    for (const top of [400, 630, 662, 690]) {
      target.style.top = `${top}px`;
      await commands.pointerMove(10, 10, 1);
      let moves = 0;
      const count = () => (moves += 1);
      target.addEventListener('pointermove', count);
      const { left, width } = target.getBoundingClientRect();
      await commands.pointerMove(left + width / 2, top + 10, 1);
      await new Promise<void>((r) => {
        requestAnimationFrame(() => r());
      });
      target.removeEventListener('pointermove', count);
      reads.push([top + 10, target.matches(':hover'), moves]);
    }
    const top = window.top!;
    console.warn(
      `PROBE window ${name}: ${JSON.stringify({ frame: innerHeight, top: top.innerHeight, outer: top.outerHeight, reads })}`,
    );
  };
  await read('at the start');
  await page.viewport(1280, 720);
  await read('after page.viewport(1280, 720)');
  await fit();
  await read('after fitSafariWindow');
}, 60_000);

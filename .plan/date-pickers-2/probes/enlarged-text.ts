import { it, onTestFinished } from 'vitest';
import { cdp, commands, server } from 'vitest/browser';
import { nextPaint } from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';
import { createPicker, finish } from './modal-date-picker.fixtures.ts';

const LINES: string[] = [];
const out = (n: string, v: unknown) => {
  LINES.push('PROBE ' + server.browser + ' | ' + n + ' | ' + JSON.stringify(v));
};
it('enlarged', { tags: ['playwright'], timeout: 120_000 }, async () => {
  onTestFinished(async () => {
    await restoreText();
    document.body.innerHTML = '';
  });
  for (const mode of ['calendar', 'input'])
    for (const percent of [100, 130, 200]) {
      await enlargeText(percent);
      const picker = await createPicker({
        attributes: { value: '2025-08-17', mode },
      });
      picker.host.showModal();
      await finish(picker);
      await nextPaint();
      const root = picker.host.shadowRoot!;
      const box = (s: string) => {
        const e = root.querySelector(s);
        if (!e) return null;
        const r = document.createRange();
        r.selectNodeContents(e);
        const a = e.getBoundingClientRect();
        const b = r.getBoundingClientRect();
        return [
          a.top,
          a.bottom,
          b.top,
          b.bottom,
          a.left,
          a.right,
          b.left,
          b.right,
        ].map((x) => Math.round(x));
      };
      out(mode + ' ' + percent, {
        dialog: box('.host')!.slice(0, 6),
        scrolls: picker.dialog.scrollHeight - picker.dialog.clientHeight,
        label: box('.label'),
        headline: box('.date'),
        month: box('.month-label'),
        day: box('.months .month:not([inert]) .day[aria-selected=true]'),
        weekday: box('.months .month:not([inert]) .weekday'),
        actions: box('.actions'),
      });
      const shot = await cdp().send('Page.captureScreenshot', {
        format: 'png',
      });
      await commands.writeFile(
        './zz-enl-' + mode + '-' + percent + '.png',
        shot.data,
        'base64',
      );
      if (mode === 'calendar') {
        const cells = [
          ...root.querySelectorAll<HTMLElement>(
            '.months .month:not([inert]) .day[aria-label]',
          ),
        ];
        const calendar = root.querySelector('.months')!.getBoundingClientRect();
        const wrong: string[] = [];
        const cut: string[] = [];
        const middles: number[] = [];
        for (const cell of cells) {
          const r = document.createRange();
          r.selectNodeContents(cell);
          const t = r.getBoundingClientRect();
          const c = cell.getBoundingClientRect();
          middles.push((t.top + t.bottom) / 2 - (c.top + c.bottom) / 2);
          const middle = (t.top + t.bottom) / 2 + 1;
          if (middle > calendar.bottom) {
            cut.push(cell.textContent!);
            continue;
          }
          const hit = (root as ShadowRoot).elementFromPoint(
            (t.left + t.right) / 2,
            middle,
          );
          if (hit !== cell)
            wrong.push(
              cell.textContent + '->' + hit?.textContent?.trim().slice(0, 4),
            );
        }
        out('calendar ' + percent + ' numbers', {
          belowCircleMiddle: Math.round(middles[0]! * 10) / 10,
          middleOutsideCalendar: cut,
          pressOnMiddleHitsAnother: wrong,
        });
      }
      document.body.innerHTML = '';
      await restoreText();
    }
  throw new Error('\n' + LINES.join('\n'));
});

import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement, version } from 'react';
import { renderToString } from 'react-dom/server';
import { build } from 'rolldown';
import { engine, launch } from './shared.ts';

const TAG = 'mx-docked-date-picker';
const file = join(mkdtempSync(join(tmpdir(), 'p1-react-')), 'entry.js');
await build({
  input: fileURLToPath(new URL('react-entry.ts', import.meta.url)),
  platform: 'browser',
  transform: { define: { 'process.env.NODE_ENV': '"development"' } },
  output: { file, format: 'esm' },
  logLevel: 'silent',
});

const date = Temporal.PlainDate.from('2025-08-17');
const markup = renderToString(
  createElement(TAG, { value: date, min: date, name: 'day' }),
);
console.log(`# React ${version}, ${engine}`);
console.log('A7 server render, PlainDate:', markup);
console.log(
  'A7 server render, string:',
  renderToString(createElement(TAG, { value: '2025-08-17' })),
);
console.log(
  'A7 server render, null:',
  renderToString(createElement(TAG, { value: null })),
);
console.log(
  'A7 server render, function:',
  renderToString(createElement(TAG, { isDateDisabled: () => false })),
);

const browser = await launch();
const page = await browser.newPage();
page.on('pageerror', (error) => console.log('  page error:', error.message));
page.on('console', (message) => {
  if (message.type() === 'error') {
    console.log('  console:', message.text().slice(0, 400));
  }
});
await page.route(
  'http://p1.test/',
  async (route) =>
    await route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html lang="en-US"><div id="root"></div>',
    }),
);
await page.goto('http://p1.test/');
await page.addScriptTag({ path: file, type: 'module' });
await page.waitForFunction(() => 'React' in globalThis);

console.log(
  'A7 client:',
  JSON.stringify(
    await page.evaluate(async (serverMarkup) => {
      const {
        createElement: h,
        createRoot,
        hydrateRoot,
        flushSync,
        useState,
      } = (globalThis as any).React; // oxlint-disable-next-line typescript/no-explicit-any
      const name = 'mx-docked-date-picker';
      const results: Record<string, unknown> = {};
      const read = (box: Element) => {
        const picker = box.querySelector<HTMLElement>(name) as unknown as {
          value: unknown;
          text: string;
          getAttribute(name: string): string | null;
        } | null;
        return (
          picker && [
            String(picker.value),
            picker.text,
            picker.getAttribute('value'),
          ]
        );
      };
      const type = (box: Element, text: string) => {
        const field = box
          .querySelector(name)!
          .shadowRoot!.querySelector('input')!;
        field.value = text;
        field.dispatchEvent(
          new InputEvent('input', { bubbles: true, composed: true }),
        );
        field.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
        );
      };
      const box = () =>
        document.body.appendChild(document.createElement('div'));
      const plain = Temporal.PlainDate.from('2025-08-17');
      const attempt = async (label: string, run: () => unknown) => {
        try {
          results[label] = await run();
        } catch (error) {
          results[label] = `threw ${String(error)}`;
        }
      };

      await attempt('a PlainDate', () => {
        const target = box();
        const root = createRoot(target);
        flushSync(() => root.render(h(name, { value: plain })));
        return read(target);
      });
      await attempt('a string', () => {
        const target = box();
        const root = createRoot(target);
        flushSync(() => root.render(h(name, { value: '2025-08-17' })));
        return read(target);
      });

      for (const [label, get] of [
        ['the same PlainDate at each render', () => plain],
        [
          'an equal and new PlainDate at each render',
          () => Temporal.PlainDate.from('2025-08-17'),
        ],
        ['the page keeps the date from change', null],
      ] as const) {
        await attempt(label, () => {
          const target = box();
          let rerender = () => {};
          const Page = () => {
            const [, setCount] = useState(0);
            const [value, setValue] = useState(plain);
            rerender = () => setCount((count: number) => count + 1);
            return h(name, {
              value: get ? get() : value,
              onchange: (event: Event) =>
                setValue((event.target as unknown as { value: unknown }).value),
            });
          };
          flushSync(() => createRoot(target).render(h(Page)));
          const steps = [read(target)];
          flushSync(() => type(target, '08/20/2025'));
          steps.push(read(target));
          flushSync(() => rerender());
          steps.push(read(target));
          return steps;
        });
      }

      await attempt('hydration of the server’s markup', async () => {
        const target = box();
        target.innerHTML = serverMarkup;
        const before = read(target);
        hydrateRoot(target, h(name, { value: plain, min: plain, name: 'day' }));
        await new Promise((resolve) => setTimeout(resolve, 200));
        const hydrated = read(target);
        type(target, '08/20/2025');
        return [before, hydrated, read(target)];
      });
      return results;
    }, markup),
    null,
    1,
  ),
);
await browser.close();

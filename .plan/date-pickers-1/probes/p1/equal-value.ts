// What a picker does when a page writes a value that equals an earlier one.
//
//   node equal-value.ts <engine> [<packages/material-x of the time pickers' prototype>]
//
// It loads the built prototypes and changes no file of them. A rule that isn't
// the built one is a setter that the page puts on the element's prototype.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from 'playwright';
import { createElement, version } from 'react';
import { renderToString } from 'react-dom/server';
import { build } from 'rolldown';
import { engine, launch } from './shared.ts';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'equal-value-'));
const own = here('../../../../packages/material-x');
const other = process.argv[3] && resolve(process.argv[3]);

async function bundle(name: string, modules: readonly string[]) {
  const input = join(scratch, `${name}.entry.js`);
  writeFileSync(
    input,
    [here('equal-value-entry.ts'), ...modules]
      .map((path) => `import ${JSON.stringify(path)};`)
      .join('\n'),
  );
  const file = join(scratch, `${name}.js`);
  await build({
    input,
    platform: 'browser',
    transform: { define: { 'process.env.NODE_ENV': '"development"' } },
    output: { file, format: 'esm' },
    logLevel: 'silent',
  });
  return file;
}

/**
 * The rules.
 * - built: the prototype's setter.
 * - last: ignores a value that equals the one that the page wrote last.
 * - current: ignores a value that equals the current one, also null.
 * - current-null: the same, and writes null always.
 * - current+text: as current, and takes the ISO text too.
 */
type Rule = 'built' | 'last' | 'current' | 'current-null' | 'current+text';

const browser = await launch();
console.log(`# React ${version}, ${engine} ${browser.version()}`);

async function open(file: string, rule: Rule): Promise<Page> {
  const page = await browser.newPage();
  page.on('pageerror', (error) => console.log('  page error:', error.message));
  await page.route(
    'http://p1.test/',
    async (route) =>
      await route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en-US"><body></body></html>',
      }),
  );
  await page.goto('http://p1.test/');
  await page.addScriptTag({ path: file, type: 'module' });
  await page.waitForFunction(() => 'React' in globalThis);
  await page.evaluate((name) => {
    const type = (tag: string) =>
      tag.includes('time') ? 'PlainTime' : 'PlainDate';
    for (const [tag, members] of [
      ['mx-docked-date-picker', ['value']],
      ['mx-modal-date-picker', ['value']],
      ['mx-modal-date-range-picker', ['start', 'end']],
      ['mx-time-picker', ['value']],
    ] as const) {
      const proto = customElements.get(tag)?.prototype;
      for (const member of proto && name !== 'built' ? members : []) {
        const { get, set } = Object.getOwnPropertyDescriptor(proto, member)!;
        const last = new WeakMap<object, any>();
        Object.defineProperty(proto, member, {
          configurable: true,
          get,
          set(this: object, given: any) {
            const value =
              name === 'current+text' && typeof given === 'string'
                ? (Temporal as any)[type(tag)].from(given)
                : given;
            const before = name === 'last' ? last.get(this) : get!.call(this);
            last.set(this, value);
            const isSame = value
              ? before?.equals(value)
              : name.startsWith('current') &&
                name !== 'current-null' &&
                !before;
            if (!isSame) {
              set!.call(this, value);
            }
          },
        });
      }
    }

    const { h, createRoot, flushSync, useState } = (globalThis as any).React;
    Object.assign(globalThis, {
      box: () => {
        document.body.replaceChildren(document.createElement('div'));
        return document.body.firstElementChild!;
      },
      picker: () => document.body.querySelector('[id=p]') as any,
      text: () => {
        const picker = document.body.querySelector('[id=p]') as any;
        return picker
          ? `${String(picker.value)} "${picker.text}"`
          : 'React removed the tree';
      },
      /** Renders a page whose props `get` makes at each render. */
      mount: (
        tag: string,
        get: (state: any) => object,
        children: any[] = [],
      ) => {
        const Page = () => {
          const [state, setState] = useState({});
          (globalThis as any).setState = (next: object) =>
            flushSync(() => setState((old: object) => ({ ...old, ...next })));
          return h(tag, { id: 'p', ...get(state) }, ...children);
        };
        flushSync(() => createRoot((globalThis as any).box()).render(h(Page)));
      },
    });
  }, rule);
  return page;
}

/** Types in the docked field as a user does, with no Enter. */
async function type(page: Page, text: string) {
  await page.evaluate(() => (globalThis as any).picker().focus());
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type(text);
}
const text = async (page: Page) =>
  await page.evaluate(() => (globalThis as any).text());
const line = (rule: string, label: string, ...steps: unknown[]) =>
  console.log(`${rule.padEnd(12)} | ${label}: ${steps.join(' -> ')}`);

const dates = await bundle(
  'dates',
  ['docked-date-picker', 'modal-date-picker', 'modal-date-range-picker'].map(
    (name) => join(own, `date-picker/${name}.js`),
  ),
);

for (const rule of ['built', 'last', 'current-null', 'current'] as const) {
  const page = await open(dates, rule);
  const run = async (action: string) => {
    await page.evaluate(
      `{ const { mount, box, picker, setState } = globalThis; const from = (text) => Temporal.PlainDate.from(text); ${action} }`,
    );
  };
  const D = "'mx-docked-date-picker'";

  await run(`mount(${D}, () => ({ value: from('2025-08-17') }))`);
  await type(page, '08/20/2025');
  await page.keyboard.press('Enter');
  const chosen = await text(page);
  await run('setState({ n: 1 })');
  line(
    rule,
    'a new equal date at each render, after the user chose',
    chosen,
    await text(page),
  );

  await run(
    `const p = document.createElement(${D}); p.id = 'p'; box().append(p); p.value = from('2025-08-19')`,
  );
  await type(page, '08/20/2025');
  await page.keyboard.press('Enter');
  const other = await text(page);
  await run("picker().value = from('2025-08-19')");
  line(rule, 'the button Today a second time (08-19)', other, await text(page));

  await run("globalThis.saved = from('2025-08-17'); picker().value = saved");
  await type(page, '08/20/2025');
  await page.keyboard.press('Enter');
  await run('picker().value = saved');
  line(
    rule,
    'the page undoes the choice with the same object (08-17)',
    await text(page),
  );

  await type(page, 'abc');
  await page.keyboard.press('Enter');
  const wrong = await text(page);
  await run('picker().value = null');
  line(rule, 'null after a text that is no date', wrong, await text(page));

  await run(
    `globalThis.kept = from('2025-08-17'); mount(${D}, (s) => ({ value: 'date' in s ? s.date : kept, onchange: (e) => globalThis.setState({ date: e.target.value }) }))`,
  );
  await type(page, '13/45/2025');
  await page.keyboard.press('Enter');
  line(
    rule,
    'the page keeps the date from change, and the user typed 13/45/2025',
    await text(page),
  );

  // The state is the ISO text, as a page that saves it has it.
  await run(
    `mount(${D}, (s) => ({ value: from(s.iso ?? '2025-08-17'), oninput: () => globalThis.setState({ n: Math.random() }), onchange: (e) => globalThis.setState({ iso: String(e.target.value) }) }))`,
  );
  await type(page, '08/20/2025');
  const typed = await text(page);
  await page.keyboard.press('Enter');
  line(
    rule,
    'the page keeps the text of the date from change and renders at each input: typed 08/20/2025, then Enter',
    typed,
    await text(page),
  );

  await run(
    `globalThis.kept = from('2025-08-17'); mount(${D}, (s) => ({ value: s.date ?? kept }))`,
  );
  await type(page, '08/20/2025');
  await page.keyboard.press('Enter');
  const mine = await text(page);
  await run('setState({ n: 1 })');
  const rendered = await text(page);
  await run('setState({ date: from(String(kept)) })');
  line(
    rule,
    'one date for all renders; a render; the page sets an equal copy to undo',
    mine,
    rendered,
    await text(page),
  );

  for (const [tag, props, read] of [
    [
      'mx-modal-date-picker',
      "{ value: from('2025-08-17') }",
      'String(p.value)',
    ],
    [
      'mx-modal-date-range-picker',
      "{ start: from('2025-08-17'), end: from('2025-08-19') }",
      '[p.start, p.end].join("/")',
    ],
  ] as const) {
    await run(
      `const { h } = React; mount('${tag}', () => (${props}), [h('span', { slot: 'confirm', key: 1 }, 'OK'), h('span', { slot: 'cancel', key: 2 }, 'Cancel')]); picker().showModal()`,
    );
    const value = async () =>
      await page.evaluate(`{ const p = globalThis.picker(); ${read} }`);
    await page.waitForTimeout(700);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    if (tag.includes('range')) {
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Space');
    }
    await run('setState({ n: 1 })');
    const during = await value();
    await run("picker().shadowRoot.querySelector('.confirm').click()");
    const confirmed = await value();
    await run('setState({ n: 2 })');
    line(
      rule,
      `${tag}: a render while open; OK; a render`,
      during,
      confirmed,
      await value(),
    );
  }
  await page.close();
}

// Server rendering, and the ISO text in JSX.
const PICKER = 'mx-docked-date-picker';
for (const rule of ['built', 'current+text'] as const) {
  for (const given of ['date', 'text', 'effect'] as const) {
    if (rule === 'built' && given === 'text') {
      continue;
    }
    const page = await open(dates, rule);
    const markup = renderToString(
      createElement(PICKER, {
        id: 'p',
        value:
          given === 'effect'
            ? undefined
            : given === 'text'
              ? '2025-08-17'
              : Temporal.PlainDate.from('2025-08-17'),
      } as object),
    );
    await page.evaluate(
      ([html, tag, how]) => {
        const { h, hydrateRoot, useEffect, useRef, useState, flushSync } = (
          globalThis as any
        ).React;
        const box = (globalThis as any).box();
        box.innerHTML = html;
        const date = Temporal.PlainDate.from('2025-08-17');
        const Page = () => {
          const ref = useRef(null);
          const [, setN] = useState(0);
          (globalThis as any).again = () =>
            flushSync(() => setN((n: number) => n + 1));
          useEffect(() => {
            if (how === 'effect') {
              ref.current.value = date;
            }
          }, []);
          return h(tag, {
            id: 'p',
            ref,
            ...(how === 'effect'
              ? {}
              : { value: how === 'text' ? '2025-08-17' : date }),
            ...(how === 'date'
              ? { min: date, isDateDisabled: () => false }
              : {}),
          });
        };
        hydrateRoot(box, h(Page));
      },
      [markup, PICKER, given] as const,
    );
    await page.waitForTimeout(300);
    const hydrated = await text(page);
    await type(page, '08/20/2025');
    await page.keyboard.press('Enter');
    await page.evaluate(() => (globalThis as any).again());
    line(
      rule,
      `hydration, ${given}: ${markup}; the user chose, and a render`,
      hydrated,
      await text(page),
    );
    if (given === 'date') {
      line(
        rule,
        'hydration: min and isDateDisabled of the same element',
        await page.evaluate(() => {
          const p = (globalThis as any).picker();
          return `${p.min}, ${p.isDateDisabled}`;
        }),
      );
    }
    await page.close();
  }
}
for (const rule of ['built', 'current+text'] as const) {
  const page = await open(dates, rule);
  await page
    .evaluate(() =>
      (globalThis as any).mount('mx-docked-date-picker', () => ({
        value: '2025-08-17',
      })),
    )
    .catch((error: Error) =>
      console.log('  threw:', error.message.split('\n')[0]),
    );
  const first = await text(page);
  if (rule === 'built') {
    line(rule, 'value="2025-08-17" in JSX', first);
  } else {
    await type(page, '08/20/2025');
    await page.keyboard.press('Enter');
    await page.evaluate(() => (globalThis as any).setState({ n: 1 }));
    line(
      rule,
      'value="2025-08-17" in JSX; the user chose, and a render',
      first,
      await text(page),
    );
  }
  await page.close();
}

if (other) {
  const times = await bundle('times', [
    join(other, 'time-picker/time-picker.js'),
  ]);
  for (const rule of ['built', 'last', 'current'] as const) {
    const page = await open(times, rule);
    const run = async (action: string) => {
      await page.evaluate(
        `{ const { mount, box, picker, setState } = globalThis; const from = (text) => Temporal.PlainTime.from(text); ${action} }`,
      );
    };
    const value = async () =>
      await page.evaluate(() => String((globalThis as any).picker().value));
    const T = "'mx-time-picker'";
    const next = async (count = 1) => {
      await page.evaluate(() =>
        (globalThis as any).picker().shadowRoot.querySelector('.range').focus(),
      );
      for (let n = 0; n < count; n += 1) {
        await page.keyboard.press('ArrowDown');
      }
      await page.waitForTimeout(900);
    };
    await run(`mount(${T}, () => ({ value: from('07:30') }))`);
    await page.waitForTimeout(300);
    await next();
    const chosen = await value();
    await run('setState({ n: 1 })');
    line(
      rule,
      'time: a new equal time at each render, after the user chose',
      chosen,
      await value(),
    );

    await run(
      `const p = document.createElement(${T}); p.id = 'p'; box().append(p); p.value = from('09:00')`,
    );
    await page.waitForTimeout(300);
    await next();
    const moved = await value();
    await run("picker().value = from('09:00')");
    line(
      rule,
      'time: the button Now a second time (09:00)',
      moved,
      await value(),
    );

    await run(
      `mount(${T}, (s) => ({ value: from(s.iso ?? '07:30'), oninput: (e) => globalThis.setState({ iso: String(e.target.value) }) }))`,
    );
    await page.waitForTimeout(300);
    await next(5);
    const keys = await value();
    await page.evaluate(() => {
      const w = window as any;
      w.changes = 0;
      w.picker().addEventListener('change', () => {
        w.changes += 1;
      });
    });
    const at = await page.evaluate(() => {
      const { x, y, width, height } = (globalThis as any)
        .picker()
        .shadowRoot.querySelector('.scroller')
        .getBoundingClientRect();
      return [x + width / 2, y + height / 2] as const;
    });
    await page.mouse.move(...at);
    await page.mouse.wheel(0, 150);
    await page.waitForTimeout(1500);
    line(
      rule,
      'time: the page keeps the text of the time from input: five keys; a wheel of 150px',
      keys,
      await value(),
      `${await page.evaluate(() => (window as any).changes)} change`,
    );

    await run(`mount(${T}, () => ({ mode: 'input', value: from('07:30') }))`);
    await page.waitForTimeout(300);
    const hour = async () =>
      await page.evaluate(
        () =>
          (globalThis as any).picker().shadowRoot.querySelector('.text').value,
      );
    await page.evaluate(() => {
      const field = (globalThis as any)
        .picker()
        .shadowRoot.querySelector('.text');
      field.focus();
      field.select();
    });
    await page.keyboard.press('Backspace');
    const half = await hour();
    await run('setState({ n: 1 })');
    line(
      rule,
      'time: an emptied hour, and a render with the equal time',
      `"${half}"`,
      `"${await hour()}"`,
    );
    await page.close();
  }
}
await browser.close();

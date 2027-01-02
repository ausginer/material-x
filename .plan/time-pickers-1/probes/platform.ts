// Probe for the time pickers plan (#939): what the platform gives the picker, in Playwright's Chromium, Firefox and
// WebKit, one engine at a time.
//
// node .plan/time-pickers-1/probes/platform.ts <chromium|firefox|webkit>
//
// Readings:
//   intl:     by locale, the hour cycle that an hour format resolves to, its day periods, and Intl.DisplayNames'
//             names of the fields hour, minute and dayPeriod. Whether Temporal exists, and whether
//             PlainDate.toPlainDateTime() takes "07:30";
//   scroll:   a field of 61 rows of 59px, 140px tall, in a shadow tree, with mandatory snapping to the centre, whose
//             rows are rewritten around the value at scrollend. By real wheel, by scrollTo from two quick key presses
//             and by a click on the row below: the value, the scrollends and where the field rests. The value on the
//             middle row after a rewrite has to be the one that was in the middle before it;
//   hidden:   where the field is after display: none on its ancestor and back, when it was placed while hidden, and
//             when it was created in a closed dialog that then opens;
//   page:     a wheel gesture that starts beside the field, in a page that scrolls, with the pointer crossing the
//             field, and one that starts on the field;
//   controls: native ranges over the fields and native radios for the period, in a root that delegates focus: the Tab
//             order, the arrow keys, and focus() on the host.
//   tree:     in Chromium, the accessibility tree of the fields;
//   fling:    in Chromium, how many rows a synthesized touch moves the field, by speed. Headless Chromium gives it no
//             inertia, so it reads the finger's own travel and not how far a fling goes on a phone.
import { chromium, firefox, webkit } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const browser = await { chromium, firefox, webkit }[name].launch();
const page = await browser.newPage({
  viewport: { width: 800, height: 600 },
  hasTouch: true,
});
const line = (key: string, value: unknown) =>
  console.log(
    `${name} ${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
  );
line('version', browser.version());

line(
  'intl',
  '\n' +
    (
      await page.evaluate(() => {
        const out = ['en-US', 'en-GB', 'de', 'ru', 'ja', 'ko', 'ar', 'hi'].map(
          (locale) => {
            const format = new Intl.DateTimeFormat(locale, { hour: 'numeric' });
            const period = (hour: number) =>
              new Intl.DateTimeFormat(locale, {
                hour: 'numeric',
                hourCycle: 'h12',
                timeZone: 'UTC',
              })
                .formatToParts(Date.UTC(2020, 0, 1, hour))
                .find((part) => part.type === 'dayPeriod')?.value;
            const names = new Intl.DisplayNames(locale, {
              type: 'dateTimeField',
            });
            return `  ${locale}: ${format.resolvedOptions().hourCycle}, ${period(9)} / ${period(21)}, ${names.of('hour')}, ${names.of('minute')}, ${names.of('dayPeriod')}`;
          },
        );
        const T = (globalThis as any).Temporal;
        out.push(
          `  Temporal: ${typeof T}` +
            (T
              ? `, 2026-12-22 with "07:30" = ${T.PlainDate.from('2026-12-22').toPlainDateTime('07:30')}, String(PlainTime 07:30) = ${T.PlainTime.from('07:30')}`
              : ''),
        );
        return out;
      })
    ).join('\n'),
);

await page.setContent(`<style>body{margin:0;height:3000px}#w{position:absolute;top:200px;left:100px}</style>
<button id=before>before</button><div id=w><x-time></x-time></div>`);
await page.evaluate(() => {
  customElements.define(
    'x-time',
    class extends HTMLElement {
      constructor() {
        super();
        const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
        root.innerHTML = `<style>
          :host{display:flex;gap:16px}
          .f{position:relative}
          .s{height:140px;width:100px;overflow-y:scroll;scroll-snap-type:y mandatory;scrollbar-width:none;background:#eee;font:45px/59px sans-serif;text-align:center}
          .s i{display:block;height:59px;scroll-snap-align:center;font-style:normal}
          input[type=range]{position:absolute;inset:0;opacity:0;pointer-events:none;margin:0;width:100%}
        </style>
        <div class=f><input type=range min=0 max=11 aria-label=hour><div class=s aria-hidden=true tabindex=-1></div></div>
        <div class=f><input type=range min=0 max=59 aria-label=minute><div class=s aria-hidden=true tabindex=-1></div></div>
        <div role=radiogroup aria-label="AM/PM"><label><input type=radio name=p checked>AM</label><label><input type=radio name=p>PM</label></div>`;
        const K = 30;
        const log: string[] = ((window as any).ends = []);
        [...root.querySelectorAll<HTMLElement>('.f')].forEach((f, k) => {
          const s = f.querySelector<HTMLElement>('.s')!;
          const range = f.querySelector('input')!;
          const n = k ? 60 : 12;
          for (let i = 0; i <= 2 * K; i++)
            s.append(document.createElement('i'));
          const rows = [...s.children] as HTMLElement[];
          const state = { value: k ? 0 : 7 };
          (window as any)['field' + k] = { s, state, place };
          const top = (row: number) => row * 59 - (140 - 59) / 2;
          function place() {
            rows.forEach(
              (r, i) =>
                (r.textContent = String(
                  (((state.value + i - K) % n) + n) % n,
                ).padStart(2, '0')),
            );
            s.scrollTop = top(K);
            range.value = String(state.value);
          }
          place();
          const index = () => Math.round((s.scrollTop + (140 - 59) / 2) / 59);
          s.addEventListener('scrollend', () => {
            const i = index();
            const rest = +(s.scrollTop - top(i)).toFixed(2);
            log.push(`${k}:row ${i} off ${rest}`);
            if (i !== K) {
              state.value = +rows[i].textContent!;
              place();
            }
          });
          let target = K;
          const to = (row: number) =>
            s.scrollTo({ top: top(row), behavior: 'smooth' });
          // The scroller takes no focus by a click, so the range has it and gets the keys.
          s.addEventListener('mousedown', (e) => {
            e.preventDefault();
            range.focus({ preventScroll: true });
          });
          s.addEventListener('click', (e) =>
            to(rows.indexOf(e.target as HTMLElement)),
          );
          s.addEventListener('scrollend', () => (target = K));
          range.addEventListener('keydown', (e) => {
            const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (d) {
              e.preventDefault();
              to((target += d));
            }
          });
        });
      }
    },
  );
});
await page.waitForTimeout(300);
const read = () =>
  page.evaluate(() => {
    const w = window as any;
    const one = (f: any) => {
      const i = Math.round((f.s.scrollTop + 40.5) / 59);
      return `${f.state.value} (drawn ${f.s.children[i].textContent}, row ${i})`;
    };
    const text = `hour ${one(w.field0)}, minute ${one(w.field1)}, scrollends [${w.ends.join('; ')}], page ${Math.round(scrollY)}`;
    w.ends.length = 0;
    return text;
  });
const at = async (k: number, dy = 0) => {
  const b = await page.evaluate((k) => {
    const r = (window as any)['field' + k].s.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }, k);
  return [b[0], b[1] + dy] as [number, number];
};
line('scroll, at the start', await read());
await page.mouse.move(...(await at(1)));
await page.mouse.wheel(0, 100);
await page.waitForTimeout(1200);
line('scroll, wheel of 100px on the minutes', await read());
for (let i = 0; i < 6; i++) {
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(40);
}
await page.waitForTimeout(1500);
line('scroll, 6 wheels of 120px in 240ms', await read());
await page.mouse.click(...(await at(0, 55)));
await page.waitForTimeout(1200);
line('scroll, a click on the row below the hour', await read());
line(
  'controls, the click on the hour focuses',
  await page.evaluate(() => {
    const a = document.querySelector('x-time')!.shadowRoot!.activeElement;
    return `${a?.tagName} ${a?.getAttribute('aria-label')}`;
  }),
);
await page.focus('#before');
await page.evaluate(() =>
  (document.querySelector('x-time') as HTMLElement).focus(),
);
line(
  'controls, focus() on the host reaches',
  await page.evaluate(() => {
    const a = document.querySelector('x-time')!.shadowRoot!.activeElement;
    return `${a?.tagName} ${a?.getAttribute('aria-label')}`;
  }),
);
await page.keyboard.press('ArrowDown');
await page.keyboard.press('ArrowDown');
await page.waitForTimeout(1500);
line('scroll, two ArrowDown on the hour', await read());

await page.evaluate(async () => {
  const w = document.querySelector<HTMLElement>('#w')!;
  w.style.display = 'none';
  await new Promise((r) => setTimeout(r, 200));
  w.style.display = '';
  await new Promise((r) => setTimeout(r, 400));
});
line('hidden, hidden and shown', await read());
await page.evaluate(async () => {
  const w = document.querySelector<HTMLElement>('#w')!;
  w.style.display = 'none';
  await new Promise((r) => setTimeout(r, 200));
  (window as any).field0.state.value = 3;
  (window as any).field0.place();
  w.style.display = '';
  await new Promise((r) => setTimeout(r, 400));
});
line('hidden, placed at 3 while hidden, then shown', await read());
line(
  'hidden, created in a closed dialog, then opened',
  await page.evaluate(async () => {
    const dialog = document.createElement('dialog');
    dialog.innerHTML = '<x-time></x-time>';
    const [first, second] = [(window as any).field0, (window as any).field1];
    document.body.append(dialog);
    const inner = (window as any).field0;
    const { state } = inner;
    dialog.showModal();
    await new Promise((r) => setTimeout(r, 400));
    const row = () => Math.round((inner.s.scrollTop + 40.5) / 59);
    const before = `${state.value} (drawn ${inner.s.children[row()].textContent}, row ${row()})`;
    inner.place();
    await new Promise((r) => setTimeout(r, 200));
    const text = `value ${before}, and placed after the opening ${state.value} (drawn ${inner.s.children[row()].textContent}, row ${row()})`;
    dialog.remove();
    (window as any).field0 = first;
    (window as any).field1 = second;
    return text;
  }),
);
await page.evaluate(() => {
  (window as any).field0.place();
  (window as any).field1.place();
});
await page.waitForTimeout(300);
await read();

const [mx, my] = await at(1);
await page.mouse.move(mx, my + 200);
for (let i = 0; i < 12; i++) {
  await page.mouse.wheel(0, 30);
  await page.waitForTimeout(30);
}
await page.waitForTimeout(1000);
line('page, 12 wheels of 30px that start below the field', await read());
await page.evaluate(() => scrollTo(0, 0));
await page.waitForTimeout(300);
await page.evaluate(() => {
  (window as any).field1.place();
});
await page.mouse.move(...(await at(1)));
await page.mouse.wheel(0, 300);
await page.waitForTimeout(1200);
line('page, a wheel of 300px that starts on the field', await read());

await page.evaluate(() => scrollTo(0, 0));
await page.focus('#before');
const order: string[] = [];
for (let i = 0; i < 4; i++) {
  await page.keyboard.press('Tab');
  order.push(
    await page.evaluate(() => {
      const a = document.querySelector('x-time')!.shadowRoot!
        .activeElement as HTMLInputElement | null;
      return a
        ? `${a.type ?? a.tagName} ${a.getAttribute('aria-label') ?? a.parentElement!.textContent}`
        : 'outside';
    }),
  );
  if (order.at(-1)!.startsWith('radio')) {
    await page.keyboard.press('ArrowDown');
    order.push(
      'ArrowDown: ' +
        (await page.evaluate(() => {
          const r = document.querySelector('x-time')!.shadowRoot!;
          return `${r.querySelector(':checked')!.parentElement!.textContent} checked, focus ${r.activeElement!.parentElement!.textContent}`;
        })),
    );
  }
}
line('controls, Tab', order.join(' > '));

if (name === 'chromium') {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as any;
  line(
    'tree',
    nodes
      .filter(
        (n: any) =>
          !n.ignored &&
          !['RootWebArea', 'none', 'generic', 'InlineTextBox'].includes(
            n.role?.value,
          ),
      )
      .map(
        (n: any) =>
          `${n.role.value} "${n.name?.value ?? ''}"${n.value ? ' = ' + n.value.value : ''}`,
      )
      .join(', '),
  );
  for (const speed of [800, 2000, 4000, 8000]) {
    await page.evaluate(() => {
      (window as any).field1.state.value = 0;
      (window as any).field1.place();
    });
    await page.waitForTimeout(200);
    await read();
    const [x, y] = await at(1, 40);
    const touch = (type: string, dy: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y: y - dy }],
      } as any);
    // Ten moves of 10px, at the speed that is read.
    await touch('touchStart', 0);
    const start = performance.now();
    for (let i = 1; i <= 10; i++) {
      await new Promise((r) =>
        setTimeout(
          r,
          Math.max(0, start + (i * 10_000) / speed - performance.now()),
        ),
      );
      await touch('touchMove', i * 10);
    }
    await touch('touchEnd', 100);
    await page.waitForTimeout(3500);
    line(`fling, 100px at ${speed}px/s`, await read());
  }
}
await browser.close();

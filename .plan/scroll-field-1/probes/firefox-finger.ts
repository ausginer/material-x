// Flings of a real finger in Firefox on prototype P1 (#956), with every scroll that the field makes by itself. Playwright
// can't give Firefox a touch, so this starts Playwright's Firefox with Marionette, whose system access sends native touch
// points through Firefox's own scrolling, as a touch screen does.
//
// node .plan/scroll-field-1/probes/firefox-finger.ts [port]
//
// A Storybook has to run first (prototype-p1.md says how). The times are milliseconds from the first touchstart that the
// page gets, and a place is a row of Weight: row 0 is 30.0, and row 84 is 72.0. SCROLLTO is the field's own scroll.
// @ts-nocheck
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { firefox } from 'playwright';

const url = `http://127.0.0.1:${process.argv[2] ?? '6006'}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--weight`;
const fast = { late: 300, speed: 9000, distance: 260 };
const plan = [
  { name: 'one fling', ...fast },
  {
    name: 'one fling, the page busy for 700ms',
    ...fast,
    distance: 300,
    block: [[350, 700]],
  },
  { name: 'two flings, 300ms apart', ...fast, count: 2, gap: 300 },
  { name: 'two flings, 700ms apart', ...fast, count: 2, gap: 700 },
  { name: 'three flings, 150ms apart', ...fast, count: 3, gap: 150 },
];
const profile = mkdtempSync(join(tmpdir(), 'firefox-finger-'));
const PORT = 2839;
writeFileSync(
  profile + '/user.js',
  Object.entries({
    'marionette.port': PORT,
    'dom.w3c_touch_events.enabled': 1,
    'browser.shell.checkDefaultBrowser': false,
    'app.update.enabled': false,
    'datareporting.policy.dataSubmissionEnabled': false,
    'browser.aboutwelcome.enabled': false,
    'browser.startup.homepage': 'about:blank',
    'toolkit.cosmeticAnimations.enabled': false,
    'ui.prefersReducedMotion': 0,
  })
    .map(
      ([k, v]) =>
        'user_pref(' + JSON.stringify(k) + ',' + JSON.stringify(v) + ');',
    )
    .join('\n'),
);
const ff = spawn(
  firefox.executablePath(),
  [
    '-marionette',
    '-headless',
    '-no-remote',
    '-profile',
    profile,
    '--width',
    '460',
    '--height',
    '900',
  ],
  {
    stdio: 'ignore',
    env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
  },
);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let socket;
for (let i = 0; i < 60; i += 1) {
  try {
    socket = await new Promise((ok, no) => {
      const s = net.connect(PORT, '127.0.0.1', () => ok(s));
      s.on('error', no);
    });
    break;
  } catch {
    await wait(500);
  }
}
if (!socket) {
  console.log('no marionette');
  ff.kill();
  process.exit(1);
}
let buffer = Buffer.alloc(0);
const waiting = new Map();
let id = 0;
socket.on('data', (d) => {
  buffer = Buffer.concat([buffer, d]);
  for (;;) {
    const at = buffer.indexOf(58);
    if (at < 0) return;
    const n = Number(buffer.subarray(0, at));
    if (buffer.length < at + 1 + n) return;
    const m = JSON.parse(buffer.subarray(at + 1, at + 1 + n));
    buffer = buffer.subarray(at + 1 + n);
    if (Array.isArray(m)) {
      const w = waiting.get(m[1]);
      waiting.delete(m[1]);
      m[2] ? w[1](new Error(JSON.stringify(m[2]).slice(0, 600))) : w[0](m[3]);
    }
  }
});
const send = (name, params = {}) =>
  new Promise((ok, no) => {
    id += 1;
    waiting.set(id, [ok, no]);
    const t = JSON.stringify([0, id, name, params]);
    socket.write(Buffer.byteLength(t) + ':' + t);
  });
const context = (value) => send('Marionette:SetContext', { value });
const run = async (script, args = []) =>
  (
    await send('WebDriver:ExecuteAsyncScript', {
      script,
      args,
      sandbox: null,
      newSandbox: true,
    })
  ).value;
try {
  await send('WebDriver:NewSession', { capabilities: { alwaysMatch: {} } });
  for (const {
    name,
    late = 0,
    block = [],
    speed = 4000,
    distance = 200,
    count = 1,
    gap = 0,
    wait: after = 4000,
  } of plan) {
    await context('content');
    await send('WebDriver:Navigate', { url });
    const box = await run(`
      const done = arguments[arguments.length - 1];
      const script = document.createElement('script');
      script.textContent = ${JSON.stringify(`(async () => {
        const at = performance.now();
        let field;
        while (!(field = document.querySelector('mx-scroll-field'))?.shadowRoot) await new Promise(requestAnimationFrame);
        const scroller = field.shadowRoot.querySelector('.scroller');
        while (!scroller.scrollTop) await new Promise(requestAnimationFrame);
        const log = window.log = [];
        const add = (...e) => log.push([Math.round(performance.now()), ...e]);
        window.add = add;
        const row = () => (scroller.scrollTop / 52).toFixed(1);
        scroller.scrollTo = function (o) { add('SCROLLTO', (o.top / 52).toFixed(2), o.behavior, 'at', row()); return Element.prototype.scrollTo.call(this, o); };
        let last = 0;
        scroller.addEventListener('scroll', () => add('scroll', row(), field.value));
        for (const type of ['scrollend', 'touchstart', 'touchend', 'touchcancel']) scroller.addEventListener(type, () => add(type, row(), field.value), true);
        field.addEventListener('change', () => add('change', field.value));
        window.block = (times) => times.forEach(([from, ms]) => setTimeout(() => { const s = performance.now(); add('busy', ms); while (performance.now() - s < ms); }, from));
        const b = field.getBoundingClientRect();
        window.box = [(mozInnerScreenX + b.x + b.width / 2) * devicePixelRatio, (mozInnerScreenY + b.y + b.height / 2) * devicePixelRatio, field.value];
      })()`)};
      document.head.append(script);
      const poll = () => window.box ? done(window.box) : setTimeout(poll, 20);
      poll();
    `);
    await wait(late);
    if (block.length)
      await run(
        'document.head.append(Object.assign(document.createElement("script"),{textContent:"block(" + JSON.stringify(arguments[0]) + ")"})); arguments[1]();',
        [block],
      );
    await context('chrome');
    await run(
      `
      const [x, y, speed, distance, count, gap] = arguments; const done = arguments[arguments.length - 1];
      const utils = window.windowUtils;
      const steps = Math.max(4, Math.round(distance / speed * 1000 / 8));
      (async () => {
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        for (let k = 0; k < count; k += 1) {
          const start = performance.now();
          for (let i = 0; i <= steps; i += 1) {
            while (performance.now() - start < i * 8) await sleep(1);
            utils.sendNativeTouchPoint(1, utils.TOUCH_CONTACT, x, y - 40 + distance * i / steps, 1, 90, null);
          }
          utils.sendNativeTouchPoint(1, utils.TOUCH_REMOVE, x, y - 40 + distance, 1, 90, null);
          await sleep(gap);
        }
        done(true);
      })().catch((e) => done(String(e)));
    `,
      [box[0], box[1], speed, distance, count, gap],
    );
    await wait(after);
    await context('content');
    const { value: text } = await send('WebDriver:ExecuteScript', {
      script:
        'const f=document.querySelector("mx-scroll-field"); return JSON.stringify({value:f.value,row:f.shadowRoot.querySelector(".scroller").scrollTop/52,log:window.wrappedJSObject?.log??window.log})',
      args: [],
      sandbox: null,
    });
    const { value, row, log } = JSON.parse(text);
    console.log(
      '## ' +
        name +
        ' | from ' +
        box[2] +
        ' | value ' +
        value +
        ', at row ' +
        row.toFixed(2) +
        ' (' +
        (30 + row / 2) +
        ')',
    );
    const t0 = log.find((e) => e[1] === 'touchstart')?.[0] ?? log[0]?.[0] ?? 0;
    // scrolls are folded
    const out = [];
    let fold = null;
    for (const [t, type, ...rest] of log) {
      if (type === 'scroll') {
        fold
          ? ((fold.to = rest),
            (fold.t1 = t - t0),
            (fold.gap = Math.max(fold.gap, t - t0 - fold.prev)),
            (fold.prev = t - t0),
            (fold.n += 1))
          : ((fold = {
              t0: t - t0,
              t1: t - t0,
              prev: t - t0,
              from: rest,
              to: rest,
              gap: 0,
              n: 1,
            }),
            out.push(fold));
      } else {
        fold = null;
        out.push(t - t0 + ' ' + type + ' ' + rest.join(' '));
      }
    }
    console.log(
      out
        .map((e) =>
          typeof e === 'string'
            ? e
            : e.t0 +
              '-' +
              e.t1 +
              ' ' +
              e.n +
              ' scrolls ' +
              e.from.join('/') +
              ' -> ' +
              e.to.join('/') +
              ' gap ' +
              e.gap,
        )
        .join('\n'),
    );
  }
} catch (e) {
  console.log('ERR', e.message);
}
ff.kill();
await wait(800);
rmSync(profile, { recursive: true, force: true });
process.exit(0);

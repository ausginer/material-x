// A finger that goes on in Firefox while the page corrects the value (#956): the same cases as `corrected: a finger` of recheck-2.ts.
// The finger is a native touch point, by the rig of .plan/scroll-field-1/probes/firefox-finger.ts.
//   node .plan/reviews/scroll-field-1/probes/recheck-2-firefox-finger.ts [head|before]
// @ts-nocheck
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { firefox } from 'playwright';
import { rolldown } from 'rolldown';

const [, , variant = 'head'] = process.argv;
const OLD = execFileSync(
  'git',
  [
    'show',
    '52271849e:packages/material-x/src/scroll-field/hooks/useScrolling.ts',
  ],
  { encoding: 'utf8' },
)
  .replace("'../rows.ts'", "'../rows.js'")
  .replace('--_places', '--mx-ty')
  .replace('--_middle', '--mx-tz');
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
  plugins: [
    {
      name: 'variant',
      load(id) {
        if (variant === 'before' && id.endsWith('/hooks/useScrolling.js'))
          return { code: OLD, moduleType: 'ts' };
      },
      transform(code, id) {
        if (variant === 'nodivision' && id.endsWith('/hooks/useScrolling.js')) {
          const out = code.replace(
            /event\.deltaY \/ Math\.max\(1, cssZoom\)/,
            'event.deltaY',
          );
          if (out === code) throw new Error('not applied');
          return out;
        }
      },
    },
  ],
});
const { output } = await bundle.generate({ format: 'esm' });
const code = output.map((chunk) => chunk.code ?? '').join('\n');

const PAGES = {
  'a page that does nothing': '',
  'a page that writes the next even number in each input':
    "f.addEventListener('input', () => { f.value = Math.ceil(f.value / 2) * 2; });",
  'a page that keeps the value at 42 or below':
    "f.addEventListener('input', () => { if (f.value > 42) f.value = 42; });",
  'a page that skips 43':
    "f.addEventListener('input', () => { if (f.value === 43) f.value = 44; });",
  'a page that sets the max to 45 at 42':
    "f.addEventListener('input', () => { if (f.value === 42) f.setAttribute('max', 45); });",
  'a page that sets the same max again in each input':
    "f.addEventListener('input', () => { f.setAttribute('max', 1000); });",
  'a page that sets another max in each input':
    "f.addEventListener('input', () => { f.setAttribute('max', 1000 + f.value); });",
  'a page that writes the value back 60ms later':
    "f.addEventListener('input', () => { const v = f.value; setTimeout(() => { f.value = v; }, 60); });",
};

const server = createServer((request, response) => {
  const isCode = request.url === '/code.js';
  response.setHeader('content-type', isCode ? 'text/javascript' : 'text/html');
  const script =
    Object.values(PAGES)[
      Number(new URL(request.url, 'http://x').searchParams.get('page'))
    ];
  response.end(
    isCode
      ? code
      : '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><body style="margin:0;padding:200px 100px"><mx-scroll-field id="f" value="40" max="1000"></mx-scroll-field><script type="module" src="/code.js"></script><script type="module">const f = document.getElementById("f"); window.log = []; for (const t of ["input", "change"]) f.addEventListener(t, () => log.push(t + " " + f.value)); f.shadowRoot.querySelector(".scroller").addEventListener("touchstart", () => log.push("FINGER"), true); ' +
          script +
          ' await new Promise((r) => setTimeout(r, 500)); const b = f.getBoundingClientRect(); window.box = JSON.stringify([(mozInnerScreenX + b.x + b.width / 2) * devicePixelRatio, (mozInnerScreenY + b.y + b.height / 2) * devicePixelRatio]); document.title = window.box;</script>',
  );
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = 'http://127.0.0.1:' + server.address().port + '/?page=';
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
  console.log('# firefox, a native finger, ' + variant);
  for (const [i, title] of Object.keys(PAGES).entries())
    for (const [act, ways] of Object.entries({
      'a finger drags by 5 rows': [260],
      'a finger drags by 5 rows and back by 8': [260, -416],
    })) {
      const all = [];
      for (let k = 0; k < 3; k += 1) {
        await context('content');
        await send('WebDriver:Navigate', { url: url + i });
        await wait(900);
        const at = JSON.parse((await send('WebDriver:GetTitle')).value);
        await context('chrome');
        const done = await run(
          `const [x, y, ways] = arguments; const done = arguments[arguments.length - 1]; const utils = window.windowUtils;
          (async () => {
            const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
            let at = y;
            utils.sendNativeTouchPoint(1, utils.TOUCH_CONTACT, x, at, 1, 90, null);
            for (const way of ways)
              for (let k = 0; k < Math.abs(way) / 5; k += 1) {
                at -= 5 * Math.sign(way);
                await sleep(16);
                utils.sendNativeTouchPoint(1, utils.TOUCH_CONTACT, x, at, 1, 90, null);
              }
            await sleep(100);
            utils.sendNativeTouchPoint(1, utils.TOUCH_REMOVE, x, at, 1, 90, null);
            done(true);
          })().catch((e) => done(String(e)));`,
          [...at, ways],
        );
        if (done !== true) console.log('ERR', done);
        await wait(1500);
        await context('content');
        const { value } = await send('WebDriver:ExecuteScript', {
          script:
            'const f = document.getElementById("f"); return JSON.stringify([f.value, (window.wrappedJSObject ?? window).log])',
          args: [],
          sandbox: null,
        });
        const [end, log] = JSON.parse(value);
        all.push(end + ' [' + log.join(', ') + ']');
      }
      console.log(
        'corrected: ' +
          act +
          ' x ' +
          title +
          ' | ' +
          Object.entries(Object.groupBy(all, String))
            .map(([k, v]) => k + ' x' + v.length)
            .join('; '),
      );
    }
} catch (e) {
  console.log('ERR', e.message);
}
ff.kill();
server.close();
await wait(800);
rmSync(profile, { recursive: true, force: true });
process.exit(0);

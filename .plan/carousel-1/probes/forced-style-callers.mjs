// Which call forces each style when the items change, with the second item held pressed and with
// none pressed, in Chromium? node forced-style-callers.mjs <origin> [as-is|planned]
// It needs P3's Storybook. Storybook's preview reads the page's style in a MutationObserver of its
// own after such a change, so that observer is never called here.
// planned changes the served source to what the production unit has: useRovingTabindex takes its
// items from the carousel and makes one choice after the change (repo:RD-230), and the springs of
// the neighbours of a pressed item start with the rearrangement's.
import { createRequire } from 'node:module';

const root = new URL('../../..', import.meta.url).pathname;
const { chromium } = createRequire(
  (process.env.ROOT ?? root) + '/packages/material-x/package.json',
)('playwright');
const [origin, source = 'as-is'] = process.argv.slice(2);
const browser = await chromium.launch();
console.log(
  '== chromium ' + browser.version() + ', headless, the source ' + source,
);

/** Replaces each text once, or throws. */
const patches = {
  '/controllers/useRovingTabindex.js': [
    [
      /slot\.addEventListener\("slotchange", \(\) => \{\s*assigned = slot\.assignedNodes\(\);\s*read\(\);\s*\}\);/,
      '',
    ],
    [
      /\n\treturn update;\n/,
      '\n\tlet isQueued = false;\n\treturn () => {\n\t\tif (isQueued) return;\n\t\tisQueued = true;\n\t\tqueueMicrotask(() => {\n\t\t\tisQueued = false;\n\t\t\titems.value = slot.assignedElements().filter(isItem);\n\t\t\tupdate();\n\t\t});\n\t};\n',
    ],
  ],
  '/hooks/useRearrangement.ts': [
    [/speed\.to\(0, 1\);/, 'speed.to(0, 1);\n\t\t\tonStart?.();'],
    [
      /change\(from, before, to, after, isMotion\) \{/,
      'change(from, before, to, after, isMotion, onStart) {',
    ],
    [
      /move\(from, to, after, delta\);/,
      'move(from, to, after, delta, onStart);',
    ],
    [
      /const move = \(from, to, after, delta\) =>/,
      'const move = (from, to, after, delta, onStart) =>',
    ],
  ],
  '/hooks/useArrangement.ts': [
    [/stopOf\(arranged\), isMotion\)/, 'stopOf(arranged), isMotion, onStart)'],
    [/const run = \(\) => \{/, 'const run = (onStart) => {'],
    [
      /update\(next\) \{\s*items = next;\s*run\(\);/,
      'update(next, onStart) {\n\t\t\titems = next;\n\t\t\trun(onStart);',
    ],
  ],
  '/carousel/carousel.ts': [
    [
      /arrangement\.update\(items\);\s*updateFocus\(items\);\s*neighbours\.update\(\);/,
      'arrangement.update(items, neighbours.update);\n\t\t\t\tupdateFocus(items);\n\t\t\t\tneighbours.update();',
    ],
    [
      /arrangement\.update\(getItems\(\)\);\s*updateFocus\(getItems\(\)\);\s*neighbours\.update\(\);/,
      'arrangement.update(getItems(), neighbours.update);\n\t\t\tupdateFocus(getItems());\n\t\t\tneighbours.update();',
    ],
  ],
};
const patch = async (page) => {
  const served = new Set();
  for (const [path, changes] of Object.entries(patches))
    await page.route(
      (url) => url.pathname.endsWith(path),
      async (route) => {
        const response = await route.fetch();
        let body = await response.text();
        for (const [from, to] of changes) {
          if (!from.test(body))
            console.log('NOT FOUND in ' + path + ': ' + from);
          body = body.replace(from, () => to);
        }
        served.add(path);
        await route.fulfill({ response, body });
      },
    );
  return served;
};

const open = async (isSilenced) => {
  const page = await browser.newPage({
    viewport: { width: 1000, height: 800 },
  });
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await page.addInitScript((silenced) => {
    const stack = () => new Error().stack.split('\n').slice(3);
    window.silencedCount = 0;

    if (silenced) {
      const Native = window.MutationObserver;
      window.MutationObserver = class extends Native {
        constructor(callback) {
          const isStorybook = stack()
            .slice(0, 2)
            .join()
            .includes('storybook_internal_preview');
          if (isStorybook) window.silencedCount++;
          super(isStorybook ? () => {} : callback);
        }
      };
    }

    // A mark before each call that can force the style, with the functions that made it.
    const note = (what) => {
      if (!window.isMarking) return;
      const who = stack()
        .filter((l) => !l.includes('<anonymous>'))
        .slice(0, 3)
        .map((l) =>
          l
            .trim()
            .replace(/^at /, '')
            .replace(
              /\(?https?:\/\/\S*\/([^/?\s]+?)(\?[^\s:]*)?:(\d+):\d+\)?/,
              '$1:$3',
            ),
        )
        .join(' < ');
      performance.mark('call ' + what + ', by ' + who);
    };
    for (const [proto, names] of [
      [
        Element.prototype,
        [
          'scrollLeft',
          'checkVisibility',
          'getAnimations',
          'getBoundingClientRect',
          'matches',
        ],
      ],
      [HTMLElement.prototype, ['offsetWidth', 'offsetParent']],
      [Animation.prototype, ['play', 'cancel', 'currentTime']],
      [CSSStyleDeclaration.prototype, ['getPropertyValue', 'setProperty']],
    ])
      for (const name of names) {
        const d = Object.getOwnPropertyDescriptor(proto, name);
        if (!d) continue;
        if (d.get)
          Object.defineProperty(proto, name, {
            ...d,
            get() {
              note(name);
              return d.get.call(this);
            },
          });
        else
          proto[name] = function (...args) {
            note(name + ' ' + (typeof args[0] === 'string' ? args[0] : ''));
            return d.value.apply(this, args);
          };
      }
    const native = window.getComputedStyle;
    window.getComputedStyle = (...args) => {
      note('getComputedStyle of ' + args[0].localName);
      return native.apply(window, args);
    };
  }, isSilenced);
  const served = source === 'planned' ? await patch(page) : null;
  await page.goto(
    origin +
      '/iframe.html?id=carousel-prototype-p3--pressed-item&viewMode=story',
    { timeout: 240000 },
  );
  await page.waitForSelector('mx-carousel', { timeout: 240000 });
  await page.waitForTimeout(4000);
  if (served && served.size !== 4) console.log('SERVED ONLY ' + [...served]);
  return page;
};

const cdp = await browser.newBrowserCDPSession();
const read = async (page, change) => {
  const events = [];
  const take = ({ value }) => events.push(...value);
  cdp.on('Tracing.dataCollected', take);
  await cdp.send('Tracing.start', {
    transferMode: 'ReportEvents',
    categories:
      'devtools.timeline,disabled-by-default-devtools.timeline,blink.user_timing',
  });
  await page.evaluate(async (code) => {
    const c = document.querySelector('mx-carousel');
    c.getBoundingClientRect();
    window.isMarking = true;
    performance.mark('from');
    new Function('c', code)(c);
    for (let i = 0; i < 20; i++) await null;
    performance.mark('until');
    window.isMarking = false;
  }, change);
  await page.waitForTimeout(150);
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
  await cdp.send('Tracing.end');
  await done;
  cdp.off('Tracing.dataCollected', take);
  const mark = (n) =>
    events.find((e) => e.name === n && e.cat.includes('user_timing'));
  const [from, until] = [mark('from'), mark('until')];
  const inside = events.filter(
    (e) =>
      e.pid === from.pid &&
      e.ph === 'X' &&
      e.ts >= from.ts &&
      e.ts + e.dur <= until.ts,
  );
  const layouts = inside.filter((e) => e.name === 'Layout');
  const calls = events
    .filter(
      (e) => e.name.startsWith('call ') && e.ts >= from.ts && e.ts <= until.ts,
    )
    .sort((a, b) => a.ts - b.ts);
  // A style update inside a layout is the layout's own, for the container queries.
  return inside
    .filter(
      (e) =>
        e.name === 'UpdateLayoutTree' &&
        !layouts.some((l) => e.ts >= l.ts && e.ts + e.dur <= l.ts + l.dur),
    )
    .sort((a, b) => a.ts - b.ts)
    .map((e) => ({
      count: e.args.elementCount,
      call:
        calls.findLast((c) => c.ts <= e.ts)?.name.slice(5) ?? 'none before it',
    }));
};

for (const isSilenced of [true])
  for (const isPressed of [false, true])
    for (const [label, code, before] of [
      ['the third item removed', 'c.children[2].remove()'],
      ['the first item removed', 'c.children[0].remove()'],
      ['the second item removed', 'c.children[1].remove()'],
      ['the first item hidden', 'c.children[0].hidden = true'],
      ['the third item hidden', 'c.children[2].hidden = true'],
      [
        'the third and the fourth item hidden in one task',
        'c.children[2].hidden = true; c.children[3].hidden = true',
      ],
      [
        'the third item, which was hidden, shown',
        'c.children[2].hidden = false',
        'c.children[2].hidden = true',
      ],
      [
        'an item added after the second',
        'c.children[1].after(c.children[1].cloneNode(true))',
      ],
      ['an item added at the end', 'c.append(c.children[1].cloneNode(true))'],
    ]) {
      const page = await open(isSilenced);
      if (isSilenced && (await page.evaluate(() => silencedCount)) === 0)
        console.log('NO OBSERVER OF STORYBOOK WAS FOUND');
      if (before) {
        await page.evaluate(
          (b) => new Function('c', b)(document.querySelector('mx-carousel')),
          before,
        );
        await page.waitForTimeout(1200);
      }
      const at = await page
        .locator(
          'mx-carousel mx-carousel-button-item, mx-carousel mx-carousel-link-item',
        )
        .nth(1)
        .evaluate((e) => {
          const r = e.shadowRoot.querySelector('.host').getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        });
      await page.mouse.move(at.x, at.y);
      await page.waitForTimeout(500);
      if (isPressed) await page.mouse.down();
      await page.waitForTimeout(900);
      const styles = await read(page, code);
      console.log(
        (isPressed ? 'the second item pressed' : 'none pressed') +
          ', ' +
          label +
          ': ' +
          styles.length,
      );
      for (const { count, call } of styles)
        console.log('  ' + count + ' elements, ' + call.slice(0, 260));
      await page.mouse.up();
      await page.close();
    }

await browser.close();

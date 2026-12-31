// The recheck of the scroll field's repairs (#956), with the built package: a real X server's wheel in Chromium and Firefox and
// Playwright's in WebKit. It reads what `probes/proof-repair.ts` doesn't: notches one after another under a zoom beside a plain
// scroll container, series of notches that the page prevents in part, a field that is disabled and enabled again, more ways to
// change a zoom, and presses under more transforms. From the repository root, with core and material-x built:
//   Xvfb :95 -screen 0 1280x1000x24 &
//   DISPLAY=:95 node .plan/reviews/scroll-field-1/probes/recheck.ts <chromium|firefox|webkit> [runs] [a part of the titles]
// @ts-nocheck
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [, , name, runs = '5', only = ''] = process.argv;
const RUNS = Number(runs);

const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'esm' });
const code = output.map((chunk) => chunk.code ?? '').join('\n');

const PY = `
import ctypes, sys
X = ctypes.CDLL('libX11.so.6'); T = ctypes.CDLL('libXtst.so.6')
X.XOpenDisplay.restype = ctypes.c_void_p
d = ctypes.c_void_p(X.XOpenDisplay(None))
print('ready', flush=True)
for line in sys.stdin:
    a = line.split()
    if a[0] == 'move': T.XTestFakeMotionEvent(d, -1, int(a[1]), int(a[2]), 0)
    if a[0] == 'button': T.XTestFakeButtonEvent(d, int(a[1]), 1, 0); T.XTestFakeButtonEvent(d, int(a[1]), 0, 0)
    X.XSync(d, 0)
    print('ok', flush=True)
`;
const isReal = name !== 'webkit' && !process.env.PLAYWRIGHT_WHEEL;
let send;
let py;
if (isReal) {
  py = spawn('python3', ['-u', '-c', PY]);
  let waiter;
  py.stdout.on('data', () => waiter?.());
  await new Promise((r) => (waiter = r));
  send = (line) =>
    new Promise((r) => {
      waiter = r;
      py.stdin.write(line + '\n');
    });
}
const browser = await { chromium, firefox, webkit }[name].launch({
  headless: !isReal,
  ...(name === 'chromium' ? { channel: 'chromium' } : {}),
});
const page = await (
  await browser.newContext({
    viewport: { width: 900, height: 600 },
    hasTouch: name === 'chromium',
  })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><fieldset id="set" style="border:0;margin:0;padding:0"><div id="box"></div></fieldset>',
);
await page.addScriptTag({ content: code, type: 'module' });
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log(`# ${name} ${browser.version()}`);

const wait = (ms) => page.waitForTimeout(ms);
const LIST = { value: 40, max: 1000 };
const make = (attributes = LIST, css = '') =>
  page.evaluate(
    async ([attrs, style]) => {
      scrollTo(0, 0);
      set.disabled = false;
      box.style.cssText = 'padding:100px;' + style;
      const f = document.createElement('mx-scroll-field');
      for (const [k, v] of Object.entries(attrs)) f.setAttribute(k, v);
      box.replaceChildren(f);
      window.f = f;
      window.s = f.shadowRoot.querySelector('.scroller');
      window.log = [];
      window.frames_ = [];
      for (const t of ['input', 'change'])
        f.addEventListener(t, () => log.push(t + ' ' + f.value));
      await new Promise((r) => setTimeout(r, 200));
      const tick = () => {
        if (window.f !== f) return;
        frames_.push([performance.now(), s.scrollTop]);
        requestAnimationFrame(tick);
      };
      tick();
    },
    [attributes, css],
  );
const middle = () =>
  page.evaluate(() => {
    const b = s.getBoundingClientRect();
    const x = b.x + b.width / 2;
    const y = b.y + b.height / 2;
    return {
      page: [x, y],
      height: b.height,
      screen: [
        (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) + x,
        (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) + y,
      ],
    };
  });
const point = async (at) => {
  at ??= await middle();
  if (isReal) await send('move ' + at.screen.map(Math.round).join(' '));
  else await page.mouse.move(...at.page);
  await wait(150);
};
const notch = async (direction = 1) => {
  if (isReal) await send('button ' + (direction > 0 ? 5 : 4));
  else await page.mouse.wheel(0, 120 * direction);
};
const rest = () =>
  page.evaluate(
    () =>
      new Promise((r) => {
        let top = s.scrollTop;
        let since = performance.now();
        const tick = () => {
          if (s.scrollTop !== top) {
            top = s.scrollTop;
            since = performance.now();
          }
          if (performance.now() - since > 600) r();
          else requestAnimationFrame(tick);
        };
        tick();
      }),
  );
const read = () =>
  page.evaluate(() => {
    const b = s.getBoundingClientRect();
    const c = s.querySelector('.chosen');
    const r = c.getBoundingClientRect();
    const moves = frames_.filter(([, y], i) => i && y !== frames_[i - 1][1]);
    let pause = 0;
    let back = 0;
    for (let i = 1; i < moves.length; i += 1)
      pause = Math.max(pause, moves[i][0] - moves[i - 1][0]);
    for (let i = 1; i < frames_.length; i += 1)
      back = Math.max(back, frames_[i - 1][1] - frames_[i][1]);
    const off = Math.round(r.top + r.height / 2 - b.top - b.height / 2);
    return {
      value: f.value,
      isWrong: f.value !== Number(c.dataset.text) || Math.abs(off) > 1,
      off,
      pause: Math.round(pause),
      back: Math.round(back),
      log: [...log],
    };
  });
const tally = (list) =>
  Object.entries(Object.groupBy(list, String))
    .map(([k, v]) => k + (v.length > 1 ? ' x' + v.length : ''))
    .join(', ');
async function row(
  title,
  act,
  { attributes = LIST, css = '', times = RUNS } = {},
) {
  if (!title.includes(only)) return;
  const all = [];
  for (let i = 0; i < times; i += 1) {
    await make(attributes, css);
    await point();
    await act();
    await rest();
    all.push(await read());
  }
  console.log(
    `${title} | ${times} runs | values ${tally(all.map((r) => r.value))} | not in the middle ${all.filter((r) => r.isWrong).length}${all.some((r) => r.isWrong) ? ' (off ' + tally(all.map((r) => r.off)) + ')' : ''} | longest pause ${Math.max(...all.map((r) => r.pause))}ms, over 100ms in ${all.filter((r) => r.pause > 100).length} | back up to ${Math.max(...all.map((r) => r.back))}px | events ${tally(all.map((r) => (r.log.length > 6 ? r.log.length + ' ending ' + r.log.at(-1) : r.log.join(', ') || 'none')))}`,
  );
}

/** The same notches on the field and on a plain container at the same place, under the same zoom. */
async function beside(title, css, gaps, { prevented = [], times = RUNS } = {}) {
  if (!title.includes(only)) return;
  const all = [];
  for (let i = 0; i < times; i += 1) {
    const got = {};
    for (const kind of ['plain', 'field']) {
      await make(LIST, css);
      if (kind === 'plain')
        await page.evaluate(() => {
          const plain = document.createElement('div');
          plain.style.cssText =
            'height:120px;width:100px;font-size:16px;overflow:hidden scroll';
          plain.innerHTML = '<div style="height:90000px"></div>';
          box.replaceChildren(plain);
          plain.scrollTop = 2080;
          window.s = plain;
        });
      await page.evaluate((which) => {
        let n = 0;
        window.kept = [];
        const field = s.getRootNode().host ?? s;
        field.addEventListener(
          'wheel',
          (e) => {
            if (which.includes(n)) {
              e.preventDefault();
              kept.push(e.cancelable + '/' + e.defaultPrevented);
            }
            n += 1;
          },
          { passive: which.length === 0 },
        );
        return new Promise((r) => setTimeout(r, 150));
      }, prevented);
      await point();
      for (const gap of gaps) {
        await notch();
        await wait(gap);
      }
      await rest();
      got[kind] =
        kind === 'plain'
          ? await page.evaluate(() => ({
              px: Math.round(s.scrollTop - 2080),
              kept: kept.join(' '),
            }))
          : await read();
    }
    all.push(got);
  }
  console.log(
    title +
      ' | ' +
      times +
      ' runs | plain ' +
      tally(
        all.map(
          ({ plain }) =>
            plain.px +
            'px=' +
            (plain.px / 52).toFixed(1) +
            ' rows' +
            (plain.kept ? ' prevented ' + plain.kept : ''),
        ),
      ) +
      ' | field goes ' +
      tally(all.map(({ field }) => field.value - 40)) +
      ' | wrong place ' +
      all.filter(({ field }) => field.isWrong).length +
      ' | pause ' +
      Math.max(...all.map(({ field }) => field.pause)) +
      'ms, over 100ms in ' +
      all.filter(({ field }) => field.pause > 100).length +
      ' | back ' +
      Math.max(...all.map(({ field }) => field.back)) +
      'px | events ' +
      tally(
        all.map(({ field }) =>
          field.log.length > 9
            ? field.log.length
            : field.log.join(', ') || 'none',
        ),
      ),
  );
}
console.log('## notches one after another under a zoom');
for (const zoom of [1, 0.5, 0.8, 2])
  for (const gap of [150, 330, 440, 700])
    await beside(
      'zoom series: ' + zoom + ', 3 notches ' + gap + 'ms apart',
      'zoom:' + zoom,
      [gap, gap, gap],
    );
console.log('## notches of which the page prevents some');
await beside('prevented: both of 2, 60ms apart', '', [60, 60], {
  prevented: [0, 1],
});
await beside('prevented: the first of 2, 60ms apart', '', [60, 60], {
  prevented: [0],
});
await beside('prevented: the second of 2, 60ms apart', '', [60, 60], {
  prevented: [1],
});
await beside('prevented: the second of 3, 60ms apart', '', [60, 60, 60], {
  prevented: [1],
});
await beside('prevented: the second of 2, 330ms apart', '', [330, 330], {
  prevented: [1],
});
await beside(
  'prevented: the last 3 of 4, 60ms apart after 300ms',
  '',
  [300, 60, 60, 60],
  { prevented: [1, 2, 3] },
);
await beside('prevented: the second of 2, 700ms apart', '', [700, 60], {
  prevented: [1],
});
console.log('## a field that is disabled and enabled again');
for (const ms of [0, 60, 250])
  await row(
    'enabled: ' + ms + 'ms after the first input disabled it, 3 notches',
    async () => {
      await page.evaluate((after) => {
        f.addEventListener(
          'input',
          () => {
            f.disabled = true;
            log.push('LOCK');
            setTimeout(() => {
              f.disabled = false;
              log.push('FREE');
            }, after);
          },
          { once: true },
        );
      }, ms);
      for (let i = 0; i < 3; i += 1) {
        await notch();
        await wait(40);
      }
    },
  );
await row('enabled: disabled at rest, and then a notch', async () => {
  await page.evaluate(() => {
    f.disabled = true;
  });
  await notch();
});
await row(
  'enabled: a write of 500 while disabled in the first input',
  async () => {
    await page.evaluate(() => {
      f.addEventListener(
        'input',
        () => {
          f.disabled = true;
          f.value = 500;
        },
        { once: true },
      );
    });
    await notch();
  },
);
console.log('## more ways to change a zoom');
const LONG = { value: 5000, max: 10000 };
const zoomed = async (title, attributes, before, act, after = 1200) => {
  if (!title.includes(only)) return;
  const out = [];
  for (let i = 0; i < Math.min(RUNS, 3); i += 1) {
    await page.evaluate(() => {
      document.documentElement.style.zoom = '';
    });
    await make(attributes, before);
    await point();
    await act();
    await wait(after);
    const r = await read();
    out.push(
      'value ' +
        r.value +
        ', off ' +
        r.off +
        ', events ' +
        (r.log.join(', ') || 'none'),
    );
  }
  await page.evaluate(() => {
    document.documentElement.style.zoom = '';
  });
  console.log(title + ' | ' + tally(out));
};
for (const [name_, attributes] of [
  ['0 to 10000', LONG],
  ['loop', { value: 40, max: 59, loop: '' }],
]) {
  await zoomed('change: the field’s own zoom, ' + name_, attributes, '', () =>
    page.evaluate(() => {
      f.style.zoom = 1.3;
    }),
  );
  await zoomed('change: the root’s zoom, ' + name_, attributes, '', () =>
    page.evaluate(() => {
      document.documentElement.style.zoom = 0.7;
    }),
  );
  await zoomed('change: by 0.01, ' + name_, attributes, '', () =>
    page.evaluate(() => {
      box.style.zoom = 1.01;
    }),
  );
  await zoomed(
    'change: a transition of 3s, ' + name_,
    attributes,
    'zoom:1;transition:zoom 3s linear',
    () =>
      page.evaluate(() => {
        box.style.zoom = 1.1;
      }),
    4000,
  );
  await zoomed(
    'change: a transition in steps, ' + name_,
    attributes,
    'zoom:1;transition:zoom 1s steps(4)',
    () =>
      page.evaluate(() => {
        box.style.zoom = 1.5;
      }),
    2000,
  );
  await zoomed('change: while hidden, ' + name_, attributes, '', () =>
    page.evaluate(async () => {
      box.style.display = 'none';
      await new Promise((r) => setTimeout(r, 100));
      box.style.zoom = 0.6;
      box.style.display = '';
    }),
  );
  await zoomed('change: back within a frame, ' + name_, attributes, '', () =>
    page.evaluate(async () => {
      box.style.zoom = 0.6;
      f.offsetHeight;
      box.style.zoom = 1;
    }),
  );
  await zoomed('change: during a notch, ' + name_, attributes, '', async () => {
    await notch();
    await wait(60);
    await page.evaluate(() => {
      box.style.zoom = 1.5;
    });
  });
}
console.log('## presses under more transforms');
for (const css of [
  'transform:rotate(90deg)',
  'transform:rotate(-30deg)',
  'transform:skewY(20deg)',
  'transform:scaleY(-1)',
  'transform:perspective(400px) rotateX(40deg)',
  'rotate:45deg;scale:0.7',
  'zoom:0.7;transform:rotate(200deg)',
])
  for (const [where, y, want] of [
    ['the next number', 110, 41],
    ['above the field', -8, 39],
    ['below the field', 128, 41],
  ]) {
    const title = 'press: ' + where + ', ' + css;
    if (!title.includes(only)) continue;
    await make(
      LIST,
      'position:absolute;left:300px;top:150px;padding:0;width:max-content;' +
        css,
    );
    const p = await page.evaluate((top) => {
      const mark = document.createElement('i');
      mark.style.cssText =
        'position:absolute;top:' +
        (top - 1) +
        'px;left:40px;width:2px;height:2px';
      f.shadowRoot.append(mark);
      const b = mark.getBoundingClientRect();
      mark.remove();
      return [b.x + b.width / 2, b.y + b.height / 2];
    }, y);
    await page.mouse.click(...p);
    await rest();
    const r = await read();
    console.log(
      title +
        ' | value ' +
        r.value +
        (r.value === want ? '' : ' WRONG, not ' + want) +
        (name === 'chromium'
          ? await (async () => {
              await make(
                LIST,
                'position:absolute;left:300px;top:150px;padding:0;width:max-content;' +
                  css,
              );
              await page.touchscreen.tap(...p);
              await rest();
              const t = await read();
              return ', by a tap ' + t.value;
            })()
          : ''),
    );
  }
console.log('## a listener of the page that reads deltaMode first');
await row('deltaMode: read in the capture phase, one notch', async () => {
  await page.evaluate(() => {
    if (!window.isReading) {
      window.isReading = true;
      window.addEventListener(
        'wheel',
        (e) => {
          void e.deltaMode;
        },
        { capture: true, passive: true },
      );
    }
  });
  await notch();
});
await browser.close();
py?.kill();
process.exit(0);

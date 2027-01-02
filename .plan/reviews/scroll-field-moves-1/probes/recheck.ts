// The recheck of #1354 after its repair (#1291, #1271). It runs the feature proof's probe and the trial's parts on the sources
// of a commit, and adds thirteen parts: single, quick, after, five, size, cost, stall, after-stall, written, press, past, finger and more.
//   Xvfb :98 -screen 0 1280x1000x24 &
//   DISPLAY=:98 node .plan/reviews/scroll-field-moves-1/probes/recheck.ts <chromium|firefox|webkit> <part> [runs] [head|main|first]
// Variants, each with useScrolling.ts of its commit: head is be4333b19, main is 8259bc0b1, first is 6119a9f37.
// Run it from the repository's root, with material-x built.
// @ts-nocheck
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const COMMITS = { head: 'be4333b19', main: '8259bc0b1', first: '6119a9f37' };
const PARTS = String.raw`
const watch = () =>
  page.evaluate(() => {
    window.trace = [];
    const t0 = performance.now();
    const note = (text) => trace.push(Math.round(performance.now() - t0) + 'ms ' + text + ' ' + (s.scrollTop / 52).toFixed(2));
    for (const type of ['wheel', 'scroll', 'scrollend'])
      s.addEventListener(type, (e) => note(type + (e.deltaY ? ' ' + e.deltaY : '')), { capture: true, passive: true });
    const scrollTo = s.scrollTo.bind(s);
    s.scrollTo = (o) => { note('field ' + o.behavior + ' to ' + (o.top / 52).toFixed(2) + ' from'); scrollTo(o); };
  });
if (part === 'single') {
  // One notch of a field at rest whose page does nothing. Each run that doesn't end on 43 has its trace.
  const all = [];
  for (let i = 0; i < RUNS; i += 1) {
    at = await make({ value: '40', max: '1000', min: '5' });
    await hover(at);
    await watch();
    await notch();
    await still();
    const result = await read();
    all.push(result);
    if (!result.startsWith('43,')) console.log(result + ': ' + (await page.evaluate(() => trace.join(' | '))));
  }
  print('one notch, no act', all);
}
if (part === 'quick') {
  // 3 notches, 20ms apart. Each run that doesn't end on 47 has its trace.
  for (const title of variant === 'main' ? ['no act'] : ['no act', 'another min', 'loop, set and removed']) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000' }, CHANGES[title]);
      await hover(at);
      await watch();
      for (let k = 0; k < 3; k += 1) { await notch(); await wait(20); }
      await still();
      const result = await read();
      all.push(result);
      if (!result.startsWith('47,')) console.log(title + ', ' + result + ': ' + (await page.evaluate(() => trace.join(' | '))));
    }
    print('3 quick notches, ' + title, all);
  }
}
if (part === 'after') {
  // A notch down 20ms after the first number of a field at rest changed. Each run that doesn't end on 43 has its trace.
  for (const min of [7, 3]) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000', min: '5' });
      await hover(at);
      await watch();
      await page.evaluate((m) => { trace.push('min ' + m); f.min = m; }, min);
      await wait(20);
      await notch();
      await still();
      const result = await read();
      all.push(result);
      if (!result.startsWith('43,')) console.log('min ' + min + ' for 5, ' + result + ': ' + (await page.evaluate(() => trace.join(' | '))));
    }
    print('a notch down 20ms after min 5 became ' + min, all);
  }
}
if (part === 'five') {
  // 5 notches, 120ms apart, with each of the page's changes in turn, so that each has the same load. A series that ends before 53 or has two changes has its trace.
  const all = {};
  for (let i = 0; i < RUNS; i += 1)
    for (const title of ['no act', 'another min', 'loop, set and removed']) {
      at = await make({ value: '40', max: '1000' }, CHANGES[title]);
      await hover(at);
      await watch();
      for (let k = 0; k < 5; k += 1) { await notch(); await wait(120); }
      await still();
      const result = await read();
      if (Number.parseFloat(result) < 53 || result.includes(' + ')) console.log(title + ', ' + result + ': ' + (await page.evaluate(() => trace.join(' | '))));
      (all[title] ??= []).push(result.replace(/, back.*/, ', goes back on the way'));
    }
  for (const [title, results] of Object.entries(all)) print('5 notches, 120ms apart: ' + title, results);
}
if (part === 'size') {
  // 5 notches, 120ms apart, while the container's height changes much at each row: by loop, by max, and in a plain scroll container. Each in turn.
  const all = {};
  for (let i = 0; i < RUNS; i += 1) {
    for (const [title, act] of [
      ['no act', ''],
      ['loop, set and removed', 'f.loop = n % 2 === 1;'],
      ['max 19999 and 1000 in turn', 'f.max = n % 2 ? 19999 : 1000;'],
      ['max 1007 and 1000 in turn', 'f.max = n % 2 ? 1007 : 1000;'],
    ]) {
      at = await make({ value: '40', max: '1000' }, act);
      await hover(at);
      if (i < 3) await watch();
      for (let k = 0; k < 5; k += 1) { await notch(); await wait(120); }
      await still();
      (all[title] ??= []).push((await read()).replace(/, back.*/, '').replace(/^([\d.]+), (.*)$/, (_, value, changes) => value + ', ' + changes.split('+').length + ' change'));
    }
    for (const isChanged of [false, true]) {
      at = await make({ value: '40', max: '1000' });
      await page.evaluate((changes) => {
        const plain = document.createElement('div');
        plain.style.cssText = 'width:120px;height:120px;overflow:hidden scroll;overscroll-behavior:contain;scrollbar-width:none';
        const content = document.createElement('div');
        content.style.height = 1001 * 52 + 'px';
        plain.append(content);
        box.replaceChildren(plain);
        plain.scrollTop = 40 * 52;
        let row = 40;
        let n = 0;
        plain.addEventListener('scroll', () => {
          const next = Math.round(plain.scrollTop / 52);
          if (next === row || !changes) return;
          row = next;
          n += 1;
          content.style.height = (n % 2 ? 20000 : 1001) * 52 + 'px';
        });
        window.s = plain;
      }, isChanged);
      await hover(at);
      for (let k = 0; k < 5; k += 1) { await notch(); await wait(120); }
      await still();
      const title = 'a plain container, ' + (isChanged ? 'the height changes at each row' : 'no change');
      (all[title] ??= []).push(await page.evaluate(() => (s.scrollTop / 52 - 40).toFixed(1) + ' rows'));
    }
  }
  for (const [title, results] of Object.entries(all)) print('5 notches, 120ms apart: ' + title, results);
}
if (part === 'cost') {
  // What one change of the list costs the page at rest, with the layout that follows it, in milliseconds.
  for (const [title, act] of [['min', 'f.min = n % 2 ? 7 : 0;'], ['max 1007', 'f.max = n % 2 ? 1007 : 1000;'], ['max 19999', 'f.max = n % 2 ? 19999 : 1000;'], ['loop', 'f.loop = n % 2 === 1;']]) {
    at = await make({ value: '40', max: '1000' });
    print('a change of ' + title, [await page.evaluate(async (text) => {
      const run = new Function('f', 'n', text);
      const costs = [];
      const frames = [];
      for (let n = 1; n <= 60; n += 1) {
        const start = performance.now();
        run(f, n);
        s.scrollTop;
        costs.push(performance.now() - start);
        await new Promise(requestAnimationFrame);
        const first = performance.now();
        await new Promise(requestAnimationFrame);
        frames.push(performance.now() - first);
      }
      const middle = (all) => all.toSorted((a, b) => a - b)[30].toFixed(1) + ', at most ' + Math.max(...all).toFixed(1);
      return 'the change ' + middle(costs) + '; the frame after it ' + middle(frames);
    }, act)]);
  }
}
if (part === 'stall') {
  // The scroll of the rows 'should go on with a scroll', 16 times 13px, with one pause of 260ms after a step, as on a busy machine.
  const glide = (pauseAt) => page.evaluate(async (k) => {
    for (let i = 1; i <= 16; i += 1) {
      s.scrollBy({ top: 13, behavior: 'instant' });
      await new Promise(requestAnimationFrame);
      if (i === k) await new Promise((r) => setTimeout(r, 260));
    }
  }, pauseAt);
  for (const [title, act] of variant === 'main' ? [['no act', '']] : [['no act', ''], ['another min', CHANGES['another min']]])
    for (const k of [0, 3, 6, 9, 13, 14, 15]) {
      const all = [];
      for (let i = 0; i < RUNS; i += 1) {
        at = await make({ value: '40', max: '1000' }, act);
        await wait(100);
        await glide(k);
        await still();
        all.push((await read()).replace(/, back.*/, ', goes back'));
      }
      print(title + ', ' + (k ? 'a pause after step ' + k : 'no pause'), all);
    }
  // The rows 'should not move the scroll position': 5 times 13px, and then the page changes the step. The pause comes before the change, or in the two frames after it.
  for (const where of variant === 'main' ? [] : ['none', 'before', 'after']) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000' });
      all.push(await page.evaluate(async (pause) => {
        const sleep = () => { const end = performance.now() + 220; while (performance.now() < end); return new Promise((r) => setTimeout(r)); };
        for (let n = 0; n < 5; n += 1) { s.scrollBy({ top: 13, behavior: 'instant' }); await new Promise(requestAnimationFrame); }
        if (pause === 'before') await sleep();
        const value = f.value;
        const top = s.scrollTop;
        let calls = 0;
        const scrollTo = s.scrollTo.bind(s);
        s.scrollTo = (o) => { calls += 1; scrollTo(o); };
        f.step = 0.5;
        const isSame = s.scrollTop === top && f.value === value;
        if (pause === 'after') await sleep();
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        return 'the position at the change is ' + (isSame ? 'the same' : 'another') + ', and the field scrolled ' + calls + ' times';
      }, where));
    }
    print('another step after a scroll, a pause: ' + where, all);
  }
}
if (part === 'after-stall') {
  // The order of what happens in the reading above with the pause before the change.
  for (let i = 0; i < RUNS; i += 1) {
    at = await make({ value: '40', max: '1000' });
    await watch();
    console.log(await page.evaluate(async () => {
      const mark = (text) => trace.push(text + ' value ' + f.value + ' at ' + (s.scrollTop / 52).toFixed(2));
      for (let n = 0; n < 5; n += 1) { s.scrollBy({ top: 13, behavior: 'instant' }); await new Promise(requestAnimationFrame); }
      mark('SCROLLED');
      const end = performance.now() + 220;
      while (performance.now() < end);
      mark('BLOCKED');
      await new Promise((r) => setTimeout(r));
      mark('BEFORE THE STEP');
      f.step = 0.5;
      mark('AFTER THE STEP');
      await new Promise((r) => setTimeout(r, 900));
      mark('AT THE END');
      return trace.join(' | ');
    }));
  }
}
if (part === 'written') {
  // ArrowDown, while the page writes 60 in the first input. How far the position then goes from the written number's place, in pixels.
  const all = [];
  for (let i = 0; i < RUNS; i += 1) {
    at = await make({ value: '40', max: '1000' }, 'if (n === 1) f.value = 60;');
    await page.evaluate(() => {
      const [s, off] = [window.s, (window.off = [])];
      const end = performance.now() + 900;
      const frame = () => { off.push(Math.abs(s.scrollTop - 60 * 52)); if (performance.now() < end) requestAnimationFrame(frame); };
      f.addEventListener('input', () => requestAnimationFrame(frame), { once: true });
      f.focus();
    });
    await page.keyboard.press('ArrowDown');
    await wait(1000);
    all.push((await read()) + ', at most ' + (await page.evaluate(() => Math.round(Math.max(...off)))) + 'px away');
  }
  print('ArrowDown, and 60 written in its input', all);
}
if (part === 'press') {
  // A press in the area outside the field, 68px from its middle, at each end of the list.
  for (const [value, way] of [['0', -68], ['1000', 68]]) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value, max: '1000' });
      await page.mouse.click(at.x, at.y + way);
      await still();
      all.push((await read()) + ', ' + (await page.evaluate(() => log.join(' '))));
    }
    print('a press outside at ' + value, all);
  }
}
if (part === 'past') {
  // A scrolling that goes on past the number that the list now begins at. Each frame's distance of that number from the middle, in pixels, after it was reached once.
  const users = {
    '8 notches up, 30ms apart': async () => {
      for (let i = 0; i < 8; i += 1) { await notch(-1); await wait(30); }
    },
    ...(name === 'chromium' ? { 'a fling': async () => {
      const start = Date.now();
      for (let i = 0; i <= 8; i += 1) {
        await wait(Math.max(0, start + i * 8 - Date.now()));
        await cdp.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x: at.x, y: at.y + i * 14 }], timestamp: (start + i * 8) / 1000 });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: (start + 64) / 1000 });
    } } : {}),
  };
  for (const [user, does] of Object.entries(users))
    for (const [title, attributes, act] of [
      ['min 495 from the start', { min: '495' }, ''],
      ['min 495 for 0 at the 1st input', {}, 'if (n === 1) f.min = 495;'],
    ]) {
      const all = [];
      for (let i = 0; i < RUNS; i += 1) {
        at = await make({ value: '500', max: '1000', ...attributes }, act);
        await hover(at);
        await page.evaluate(() => {
          const [f, s, off] = [window.f, window.s, (window.off = [])];
          let isReached = false;
          let begun;
          f.addEventListener('change', () => { window.took = Math.round(performance.now() - begun); });
          window.took = undefined;
          const frame = () => {
            if (!f.isConnected) return;
            const c = [...s.children].find((e) => !e.hidden && e.dataset.text === '495');
            const b = s.getBoundingClientRect();
            const r = c?.getBoundingClientRect();
            const d = r ? Math.round(r.y + r.height / 2 - b.y - b.height / 2) : NaN;
            if (!isReached && d >= -2) { isReached = true; begun = performance.now(); }
            if (isReached) off.push(d);
            requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        });
        await does();
        await still();
        all.push((await read()) + ', frames more than 2px away: ' + (await page.evaluate(() => off.filter((d) => !(Math.abs(d) <= 2)).length + ', the farthest ' + Math.max(0, ...off.filter((d) => d === d).map(Math.abs)) + 'px, change after ' + took + 'ms')));
      }
      print(user + ': ' + title, all);
    }
}
if (part === 'finger') {
  // A finger that goes 6 rows towards the start, past the number that the list now begins at, and then 3 rows back, with and without a rest.
  for (const pause of [0, 400])
    for (const [title, attributes, act] of [
      ['min 38 from the start', { min: '38' }, ''],
      ['min 38 for 0 at the 1st input', {}, 'if (n === 1) f.min = 38;'],
      ['min 0 for 37 at the 1st input', { min: '37' }, 'if (n === 1) f.min = 0;'],
    ]) {
      const all = [];
      for (let i = 0; i < RUNS; i += 1) {
        at = await make({ value: '40', max: '1000', ...attributes }, act);
        await touch('touchStart');
        await go(-6 * ROW);
        await wait(pause);
        const first = await page.evaluate(() => f.value);
        await go(3 * ROW);
        const back = await page.evaluate(() => f.value);
        await touch('touchEnd');
        await still();
        all.push('at the far end ' + first + ', back ' + back + ', then ' + (await read()).replace(/, back.*/, ''));
      }
      print('a finger, 6 rows up, ' + pause + 'ms, 3 rows down: ' + title, all);
    }
}
if (part === 'more') {
  const notches = (count, gap, sign = 1) => async () => {
    for (let i = 0; i < count; i += 1) { await notch(sign); await wait(gap); }
  };
  for (const [title, attributes, act, does] of [
    ['6 notches, 500ms apart, no act', {}, '', notches(6, 500)],
    ['6 notches, 500ms apart, min -1000 and 0 in turn in each input', {}, 'f.min = n % 2 ? -1000 : 0;', notches(6, 500)],
    ['6 notches, 250ms apart, no act', {}, '', notches(6, 250)],
    ['6 notches, 250ms apart, min -1000 and 0 in turn in each input', {}, 'f.min = n % 2 ? -1000 : 0;', notches(6, 250)],
    ['5 notches, 120ms apart, step 0.5 at the 1st input', {}, 'if (n === 1) f.step = 0.5;', notches(5, 120)],
    ['5 notches, 120ms apart, step 0.5 from the start', { step: '0.5' }, '', notches(5, 120)],
    ['5 notches, 120ms apart, step 0.5 and 1 in turn at each whole number', {}, 'if (Number.isInteger(f.value)) f.step = f.step === 1 ? 0.5 : 1;', notches(5, 120)],
    ['loop removed at the 1st input in 0 to 30000, 5 notches up, 1s, 12 notches up', { max: '30000', loop: '' }, 'if (n === 1) f.loop = false;', async () => { await notches(5, 120, -1)(); await wait(1000); await notches(12, 120, -1)(); }],
    ['0 to 30000, 5 notches up, 1s, 12 notches up', { max: '30000' }, '', async () => { await notches(5, 120, -1)(); await wait(1000); await notches(12, 120, -1)(); }],
  ]) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000', ...attributes }, act);
      await hover(at);
      await does();
      await still();
      all.push(await read());
    }
    print(title, all);
  }
}
`;

const [, , engine, part, runs = '5', variant = 'head'] = process.argv;
const proof = readFileSync(
  resolve(import.meta.dirname, 'feature-proof.ts'),
  'utf8',
);
const trial = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../scroll-field-moves-1/probes/kept-places.ts',
  ),
  'utf8',
);
const source = execFileSync(
  'git',
  [
    'show',
    COMMITS[variant] +
      ':packages/material-x/src/scroll-field/hooks/useScrolling.ts',
  ],
  { encoding: 'utf8' },
)
  .replace("'../rows.ts'", "'../rows.js'")
  // A mutation, for a question of whether a part of the code has an effect.
  .replace(process.env.FROM ?? '', () => process.env.TO ?? '');
const more = trial.slice(
  trial.indexOf('if (part === '),
  trial.indexOf('`;\n\nconst [, , engine'),
);
// Beside this file, so that its imports resolve.
const probe = resolve(import.meta.dirname, '.recheck-' + process.pid + '.ts');
let text = proof.replace(
  "        if (variant === 'before')",
  () =>
    '        return { code: ' +
    JSON.stringify(source) +
    ".replaceAll('--_places', names[0]).replaceAll('--_middle', names[1]), moduleType: 'ts' };\n        if (variant === 'before')",
);
text = text.replace(
  'await browser.close();',
  () => more + PARTS + '\nawait browser.close();',
);

try {
  writeFileSync(probe, text);
  const { status } = spawnSync(
    process.execPath,
    [probe, engine, part, runs, variant],
    { stdio: 'inherit' },
  );
  process.exitCode = status ?? 1;
} finally {
  rmSync(probe, { force: true });
}

// #615's recheck: what r1's pause and seek may change, and whether an engine
// gives a scrollbar inline space. Copied into
// packages/material-x/tests/navigation/ only while it runs. Prints PROBE lines; asserts nothing.
import { it } from 'vitest';
import { nextFrame } from '../browser.ts';
import { createRail } from './navigation.fixtures.ts';

const WRAP = ['Inbox', 'A destination with a long label', 'Settings'];

it('S scrollbar inline space in this engine', async () => {
  const lines: string[] = [];
  for (const [name, css] of [
    ['plain', ''],
    ['scrollbar-gutter stable', '#probe-s { scrollbar-gutter: stable; }'],
    [
      '::-webkit-scrollbar 16px',
      '#probe-s::-webkit-scrollbar { width: 16px; }',
    ],
    ['scrollbar-width thin', '#probe-s { scrollbar-width: thin; }'],
  ] as const) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    const box = document.createElement('div');
    box.id = 'probe-s';
    box.style.cssText =
      'inline-size: 200px; block-size: 50px; overflow-y: scroll';
    box.innerHTML = '<div style="block-size: 400px"></div>';
    document.body.append(box);
    await nextFrame();
    lines.push(`${name}=${box.offsetWidth - box.clientWidth}px`);
    box.remove();
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
      (s) => s !== sheet,
    );
  }
  console.log(`PROBE S scrollbar space: ${lines.join(', ')}`);
});

it('E transition events and duration of an expansion and a collapse', async () => {
  const { rail } = await createRail({ labels: WRAP });
  const events: string[] = [];
  for (const type of [
    'transitionrun',
    'transitionstart',
    'transitionend',
    'transitioncancel',
  ]) {
    rail.addEventListener(type, (event) => {
      const e = event as TransitionEvent;
      if (e.target === rail && e.propertyName === 'width') {
        events.push(`${type.slice(10)}@${e.elapsedTime.toFixed(2)}`);
      }
    });
  }
  const durations: number[] = [];
  for (const expanded of [true, false]) {
    const ended = new Promise<number>((resolve) => {
      const start = performance.now();
      rail.addEventListener('transitionend', function done(event) {
        if (
          (event as TransitionEvent).propertyName === 'width' &&
          event.target === rail
        ) {
          rail.removeEventListener('transitionend', done);
          resolve(performance.now() - start);
        }
      });
    });
    rail.toggleAttribute('expanded', expanded);
    const timing = rail
      .getAnimations()
      .find((a) => (a as CSSTransition).transitionProperty === 'width');
    const declared = timing?.effect?.getComputedTiming().duration;
    durations.push(Math.round(await ended), Number(declared));
    await nextFrame();
  }
  console.log(
    `PROBE E events ${JSON.stringify(events)}; expand took ${durations[0]} ms of ${durations[1]}, collapse ${durations[2]} ms of ${durations[3]}`,
  );
});

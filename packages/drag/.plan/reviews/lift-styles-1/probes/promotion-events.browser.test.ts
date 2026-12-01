/**
 * Reviewer's probe for #387: what promotion does to a descendant's `color`
 * transition, when the visual's own rules don't set `color`. Run at the head and
 * with `a20aa1ed3`'s `lift.ts`, in each engine.
 */
import { expect, it } from 'vitest';
import {
  basicSortable,
  commands,
  grab,
  makeList,
  onCleanup,
  row,
} from './support/harness.ts';

function addStyle(css: string): void {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  onCleanup(() => style.remove());
}

function watch(target: Element): string[] {
  const events: string[] = [];
  for (const type of [
    'transitionrun',
    'transitionstart',
    'transitionend',
    'transitioncancel',
  ]) {
    target.addEventListener(type, (event) => {
      events.push(`${type}:${(event as TransitionEvent).propertyName}`);
    });
  }
  return events;
}

const frame = async (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

it('probe: idle descendant color transition at promotion', async () => {
  addStyle('.probe-child { transition: color 1s linear; }');
  const list = makeList(3);
  list.style.color = 'rgb(5, 5, 5)';
  const child = document.createElement('span');
  child.className = 'probe-child';
  child.textContent = 'x';
  row('r0').append(child);
  basicSortable(list);
  getComputedStyle(child).color;
  const events = watch(child);

  await grab('#r0');
  await frame();
  await frame();
  const color = getComputedStyle(child).color;
  const animations = child.getAnimations().length;
  console.log(`PROBE idle ${JSON.stringify({ events, color, animations })}`);
  await commands.keyPress('Escape');
  expect(row('r0').isConnected).toBe(true);
});

it('probe: running descendant color transition at promotion', async () => {
  addStyle(
    '.probe-child { transition: color 1s linear; } #list.warm { color: rgb(200, 0, 0); }',
  );
  const list = makeList(3);
  list.style.cssText += ';';
  const child = document.createElement('span');
  child.className = 'probe-child';
  child.textContent = 'x';
  row('r0').append(child);
  basicSortable(list);
  getComputedStyle(child).color;
  list.classList.add('warm');
  getComputedStyle(child).color;
  const [running] = child.getAnimations();
  const events = watch(child);

  await grab('#r0');
  const after = child.getAnimations();
  console.log(
    `PROBE running ${JSON.stringify({
      events,
      sameAnimation: after.length === 1 && after[0] === running,
      count: after.length,
      runningState: running?.playState,
    })}`,
  );
  await commands.keyPress('Escape');
  expect(row('r0').isConnected).toBe(true);
});

// Registered once for the file.
CSS.registerProperty({
  name: '--probe-a',
  syntax: '<number>',
  inherits: false,
  initialValue: '0',
});
CSS.registerProperty({
  name: '--probe-b',
  syntax: '<number>',
  inherits: false,
  initialValue: '0',
});

it('probe: inline transition for a function timing and a shorter list', async () => {
  addStyle(`
    #r0 { transition: --probe-a 1s cubic-bezier(0.2, 0, 0, 1), translate 1s linear; }
    #r1 { transition-property: --probe-a, --probe-b, opacity; transition-duration: 1s; transition-timing-function: linear; }
  `);
  const list = makeList(3);
  basicSortable(list);

  await grab('#r0');
  const r0 = {
    inline: row('r0').style.transition,
    computed: getComputedStyle(row('r0')).transitionProperty,
  };
  await commands.keyPress('Escape');
  await frame();
  await grab('#r1');
  const r1 = {
    inline: row('r1').style.transition,
    computed: getComputedStyle(row('r1')).transitionProperty,
    durations: getComputedStyle(row('r1')).transitionDuration,
  };
  console.log(`PROBE lists ${JSON.stringify({ r0, r1 })}`);
  await commands.keyPress('Escape');
  expect(row('r0').isConnected).toBe(true);
});

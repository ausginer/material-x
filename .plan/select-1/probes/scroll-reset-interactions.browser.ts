// Probe for the architect's ruling 9, on `mx-select` itself: a 40-option
// select with `Item 30` selected, opened by `ArrowDown`. It reads the menu's
// slot's scroll position after the opening, after a position is set and the
// select is left alone, and after a hover on the field, a hover on an option,
// an `ArrowDown` that reveals the next option, and `error`. It logs each
// transition and animation event and each scroll, with the time from the set.
//
// It imports the repository's source, so it runs as a browser row: copy it to
// packages/material-x/tests/select/zz-scroll-interactions.browser.test.ts, and
// from packages/material-x run
//
//   MX_TEST_ENGINES=<engine> aube exec vitest run -c vitest.config.ts \
//     --project <browser|browser/firefox|browser/webkit> --silent=false \
//     tests/select/zz-scroll-interactions.browser.test.ts
import { it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/select/select.ts';

const frame = async (): Promise<void> => {
  await new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
};
const wait = async (ms: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

it('reads which interactions keep the menu scroll position', async () => {
  document.body.style.margin = '0';
  const select = document.createElement('mx-select');
  const label = document.createElement('span');
  label.slot = 'label';
  label.textContent = 'Fruit';
  select.append(label);
  for (let index = 0; index < 40; index++) {
    const option = document.createElement('mx-option');
    option.textContent = `Item ${index}`;
    select.append(option);
  }
  select.value = 'Item 30';
  document.body.replaceChildren(select);
  const menu = select.shadowRoot!.querySelector<HTMLElement>('[part=menu]')!;
  const slot = menu.querySelector('slot')!;
  const log: string[] = [];
  const read = (step: string): void => {
    log.push(`${step}: ${slot.scrollTop}`);
  };
  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  await wait(800);
  read('after open');
  const t0 = performance.now();
  const ev = (e: Event): void => {
    log.push(
      `${e.type}${(e as AnimationEvent).animationName ? ':' + (e as AnimationEvent).animationName : ''}${(e as TransitionEvent).propertyName ? ':' + (e as TransitionEvent).propertyName : ''}@${Math.round(performance.now() - t0)}=${slot.scrollTop}`,
    );
  };
  for (const t of [
    'transitionstart',
    'transitionend',
    'animationstart',
    'animationend',
    'transitionrun',
  ]) {
    select.shadowRoot!.addEventListener(t, ev);
    select.addEventListener(t, ev);
  }
  slot.addEventListener('scroll', () =>
    log.push(`scroll@${Math.round(performance.now() - t0)}=${slot.scrollTop}`),
  );
  slot.scrollTop = 500;
  read('set 500');
  for (let i = 0; i < 20; i++) {
    await frame();
    log.push(`f${i}@${Math.round(performance.now() - t0)}=${slot.scrollTop}`);
  }
  await wait(500);
  read('idle 500ms');
  const field = select.shadowRoot!.querySelector<HTMLElement>('[part=field]')!;
  await userEvent.hover(field);
  await wait(500);
  read('hover field');
  await userEvent.hover(select.querySelectorAll('mx-option')[12]!);
  await wait(500);
  read('hover option');
  slot.scrollTop = 500;
  await wait(100);
  await userEvent.keyboard('{ArrowDown}');
  await wait(500);
  read('ArrowDown (reveals)');
  slot.scrollTop = 300;
  await wait(100);
  select.toggleAttribute('error', true);
  await wait(500);
  read('set 300, then error');
  console.log(
    `PROBE ${navigator.userAgent.includes('Firefox') ? 'firefox' : navigator.userAgent.includes('Chrome') ? 'chromium' : 'webkit'} | ${log.join(' | ')}`,
  );
});

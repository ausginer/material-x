// Probe for the select report's item 6, on `mx-select` itself: whether the
// selected option of a 40-option select, which the select scrolls into the
// menu's view as it opens, is still in view after the opening animations. The
// row logs each scroll of the menu's slot and each `animationend`.
//
// It imports the repository's source, so it runs as a browser row: copy it to
// packages/material-x/tests/select/zz-scroll-reset.browser.test.ts, and from
// packages/material-x run
//
//   MX_TEST_ENGINES=<engine> aube exec vitest run -c vitest.config.ts \
//     --project <browser|browser/firefox|browser/webkit> \
//     tests/select/zz-scroll-reset.browser.test.ts
import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/select/select.ts';

const frame = async (): Promise<void> => {
  await new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
};

it('should keep the selected option in view after the opening animations', async () => {
  const select = document.createElement('mx-select');

  for (let index = 0; index < 40; index++) {
    const option = document.createElement('mx-option');
    option.textContent = `Item ${index}`;
    select.append(option);
  }

  select.value = 'Item 30';
  document.body.append(select);

  const menu = select.shadowRoot!.querySelector<HTMLElement>('[part=menu]')!;
  const slot = menu.querySelector('slot')!;
  const log: string[] = [];

  menu.addEventListener('animationend', (event) => {
    log.push(`end ${event.animationName} at ${slot.scrollTop}`);
  });
  slot.addEventListener('scroll', () => {
    log.push(`scroll ${slot.scrollTop}`);
  });

  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  log.push(`open at ${slot.scrollTop}`);

  for (let index = 0; index < 30; index++) {
    // oxlint-disable-next-line no-await-in-loop
    await frame();
  }

  const view = slot.getBoundingClientRect();
  const option = select
    .querySelectorAll('mx-option')[30]!
    .getBoundingClientRect();
  log.push(`after 30 frames at ${slot.scrollTop}`);

  expect(
    option.top >= view.top && option.bottom <= view.bottom,
    log.join(' | '),
  ).toBe(true);
});

// Probe: in one document, a popover's keyframe animation runs, and then
// `prefers-reduced-motion` starts to match. It reads the `animation-duration` of
// a popover that the same sheet styles, created after the change. No
// `mx-select` is involved.
//
// It runs as a browser row: copy it to
// packages/material-x/tests/select/zz-reduced-motion.browser.test.ts, and from
// packages/material-x run, with MODE `none`, `open` or `close`,
//
//   VITE_PROBE_MODE=<mode> MX_TEST_ENGINES=<engine> aube exec vitest run \
//     -c vitest.config.ts --project <browser|browser/webkit> \
//     tests/select/zz-reduced-motion.browser.test.ts
import { expect, it, onTestFinished } from 'vitest';
import { commands } from 'vitest/browser';

const sheet = new CSSStyleSheet();
sheet.replaceSync(
  '@keyframes k { from { opacity: 0; } } .m:popover-open { animation: k 0.15s; } @media (prefers-reduced-motion: reduce) { .m:popover-open { animation-duration: 0s; } }',
);
const MODE = import.meta.env.VITE_PROBE_MODE ?? 'none';

function mount(): HTMLDivElement {
  const host = document.createElement('section');
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [sheet];
  const div = document.createElement('div');
  div.className = 'm';
  div.popover = 'manual';
  div.textContent = 'x';
  root.append(div);
  return div;
}

it('runs a popover animation, or not', async () => {
  if (MODE !== 'none') {
    const popover = mount();
    popover.showPopover();
    await new Promise((resolve) => {
      setTimeout(resolve, 300);
    });

    if (MODE === 'close') {
      popover.hidePopover();
    }
  }

  document.body.replaceChildren();
});

it('reads a new popover under reduced motion', async () => {
  await commands.emulateReducedMotion(true);
  onTestFinished(() => commands.emulateReducedMotion(false));
  const popover = mount();
  popover.showPopover();

  expect(getComputedStyle(popover).animationDuration).toBe('0s');
});

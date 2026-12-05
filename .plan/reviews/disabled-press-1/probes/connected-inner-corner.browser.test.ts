// Recheck of #559 (#167 r2 property 2): a disabled mx-connected-button-group of
// three mx-buttons, with and without a consumer's
// --md-button-group-inner-corner-size, pressed at the first and the middle
// member. Logs one `READ` line per case: whether any member's .host radii
// change while pressed. An enabled group is the control.
// Copy to packages/material-x/tests/ and run, one engine at a time:
//   MX_TEST_ENGINES=<engine> aube exec vitest run -c vitest.config.ts \
//     tests/connected-inner-corner.browser.test.ts --silent=false
// Reading: ../checks/recheck-337520e09.txt.
import { afterEach, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import { nextFrame, settleAnimations } from './browser.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

const CORNERS = [
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
] as const;

async function radii(members: HTMLElement[]): Promise<string> {
  await Promise.all(members.map(settleAnimations));
  return members
    .map((m) => {
      const s = getComputedStyle(m.shadowRoot!.querySelector('.host')!);
      return CORNERS.map((c) => s.getPropertyValue(c)).join(' ');
    })
    .join(' | ');
}

for (const consumer of [null, '12px']) {
  for (const disabled of [true, false]) {
    for (const index of [0, 1]) {
      it(`inner-corner=${consumer} disabled=${disabled} press ${index}`, async () => {
        const wrapper = document.createElement('div');
        const style =
          consumer == null
            ? ''
            : ` style="--md-button-group-inner-corner-size: ${consumer}"`;
        wrapper.innerHTML = `<mx-connected-button-group${style} ${disabled ? 'disabled' : ''}><mx-button>A</mx-button><mx-button>B</mx-button><mx-button>C</mx-button></mx-connected-button-group>`;
        document.body.append(wrapper);
        await nextFrame();
        await nextFrame();
        const members = [...wrapper.querySelectorAll<HTMLElement>('mx-button')];
        const rest = await radii(members);
        const host = members[index]!.shadowRoot!.querySelector('.host')!;
        const r = host.getBoundingClientRect();
        await commands.pointerPress(r.left + r.width / 2, r.top + r.height / 2);
        await nextFrame();
        const pressed = await radii(members);
        console.log(
          `READ inner-corner=${consumer} disabled=${disabled} press=${index}: ${rest === pressed ? 'same' : `CHANGED rest[${rest}] pressed[${pressed}]`}`,
        );
        wrapper.remove();
      });
    }
  }
}

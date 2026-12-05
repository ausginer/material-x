// Feature proof of #559 (#167 r1 property 2): the radii of each member of a
// disabled mx-connected-button-group (and mx-button-group) of three
// mx-buttons, at rest and while the middle or first member is pressed.
// Run with the tree as it is, and with the groups' `::slotted(:active)` guard
// removed, one engine at a time. Copy to packages/material-x/tests/ and run:
//   MX_TEST_ENGINES=<engine> aube exec vitest run -c vitest.config.ts \
//     tests/connected-group-press.browser.test.ts --silent=false
// Each case logs one `READ` line. Reading: ../checks/connected-group-press.txt.
import { afterEach, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../src/button-group/button-group.ts';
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

for (const group of ['mx-connected-button-group', 'mx-button-group']) {
  for (const disabled of [true, false]) {
    for (const index of [0, 1]) {
      it(`${group} disabled=${disabled} press ${index}`, async () => {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = `<${group} ${disabled ? 'disabled' : ''}><mx-button>A</mx-button><mx-button>B</mx-button><mx-button>C</mx-button></${group}>`;
        document.body.append(wrapper);
        await nextFrame();
        await nextFrame();
        const members = [...wrapper.querySelectorAll<HTMLElement>('mx-button')];
        const rest = await radii(members);
        const widths = () =>
          members
            .map((m) =>
              Math.round(
                m.shadowRoot!.querySelector('.host')!.getBoundingClientRect()
                  .width,
              ),
            )
            .join(',');
        const restWidths = widths();
        const host = members[index]!.shadowRoot!.querySelector('.host')!;
        const r = host.getBoundingClientRect();
        await commands.pointerPress(r.left + r.width / 2, r.top + r.height / 2);
        await nextFrame();
        const pressed = await radii(members);
        const pressedWidths = widths();
        console.log(
          `READ ${group} disabled=${disabled} press=${index}: radii ${rest === pressed ? 'same' : `CHANGED rest[${rest}] pressed[${pressed}]`}; widths ${restWidths === pressedWidths ? 'same' : `CHANGED ${restWidths} -> ${pressedWidths}`}`,
        );
      });
    }
  }
}

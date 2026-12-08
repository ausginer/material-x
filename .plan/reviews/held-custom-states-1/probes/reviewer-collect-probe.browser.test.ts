// #634's feature proof probe: whether the witness's loop empties its WeakRef for a
// text field and for a button, and what each reads after it. Copied into
// packages/material-x/tests/ by probes/probe.sh and removed after the run.
import { internals } from '@ydinjs/core/element.js';
import { it } from 'vitest';
import '../src/button-group/button-group.ts';
import '../src/button/button.ts';
import '../src/text-field/text-field.ts';
import { nextFrame, slotChanged } from './browser.ts';

async function collect(ref: WeakRef<object>, bound = 100): Promise<number> {
  let round = 0;
  for (; round < bound && ref.deref(); round += 1) {
    const garbage: object[] = [];
    for (let index = 0; index < 100_000; index += 1) {
      garbage.push({ index });
    }
    // oxlint-disable-next-line no-await-in-loop -- one task a round
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  }
  return round;
}

it('probe: text field', async () => {
  for (let run = 0; run < 3; run += 1) {
    const field = document.createElement('mx-text-field');
    field.value = 'text';
    document.body.append(field);
    // oxlint-disable-next-line no-await-in-loop -- sequential
    await nextFrame();
    const ref = new WeakRef(internals(field).states);
    // oxlint-disable-next-line no-await-in-loop -- sequential
    const rounds = await collect(ref);
    console.log(
      `PROBE field run ${run}: rounds=${rounds} collected=${!ref.deref()} isPopulated=${field.isPopulated} matches=${field.matches(':state(populated)')} size=${internals(field).states.size}`,
    );
    field.remove();
  }
});

it('probe: button in a disabled group', async () => {
  const wrapper = document.createElement('div');
  wrapper.innerHTML =
    '<mx-button-group disabled><mx-button>Label</mx-button></mx-button-group>';
  document.body.append(wrapper);
  const button = wrapper.querySelector('mx-button')!;
  await slotChanged();
  await nextFrame();
  const ref = new WeakRef(internals(button as never).states);
  const rounds = await collect(ref);
  console.log(
    `PROBE button: rounds=${rounds} collected=${!ref.deref()} has=${internals(button as never).states.has('disabled')} matches=${button.matches(':state(disabled)')}`,
  );
  wrapper.remove();
});

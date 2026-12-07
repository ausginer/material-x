// #620's feature proof: landings that the rows don't build. Copied into
// packages/drag/tests/ only while it runs. Prints PROBE lines; asserts nothing.
import { describe, it } from 'vitest';
import { landing } from '../src/sortable/landing.ts';
import { ReorderResolution } from '../src/sortable.ts';
import {
  basicSortable,
  commands,
  faultMessages,
  frames,
  grab,
  makeList,
  release,
  wait,
} from './support/harness.ts';

type Verdict = 'accept' | 'reject';

async function run(
  name: string,
  change: (list: HTMLElement, item: HTMLElement, other: HTMLElement) => void,
  verdict: Verdict,
): Promise<void> {
  const list = makeList(4);
  const other = document.createElement('div');
  document.body.append(other);
  const outcomes: string[] = [];
  basicSortable(list, {
    landing: landing({ duration: 100 }),
    onReorder({ item }) {
      change(list, item as HTMLElement, other);
      return verdict === 'accept'
        ? ReorderResolution.accept()
        : ReorderResolution.reject('no');
    },
    onEnd(result) {
      outcomes.push(result.type);
    },
  });
  await grab('#r0', 0, 60);
  await release();
  await wait(150);
  await frames();
  console.log(
    `PROBE ${name}: outcomes=${JSON.stringify(outcomes)} faults=${JSON.stringify(faultMessages())}`,
  );
  other.remove();
}

const dropPlaceholder = (list: HTMLElement) =>
  list.querySelector('[data-drag-placeholder]')!.remove();

describe('reviewer probe: landings', () => {
  for (const verdict of ['accept', 'reject'] as const) {
    it(`moved to another list, and the list re-rendered without the placeholder (${verdict})`, async () => {
      await run(
        `moved+placeholder-lost ${verdict}`,
        (list, item, other) => {
          other.append(item);
          dropPlaceholder(list);
        },
        verdict,
      );
    });
    it(`removed, and the list re-rendered without the placeholder (${verdict})`, async () => {
      await run(
        `removed+placeholder-lost ${verdict}`,
        (list, item) => {
          item.remove();
          dropPlaceholder(list);
        },
        verdict,
      );
    });
    it(`moved into a wrapper inside the list (${verdict})`, async () => {
      await run(
        `moved-into-nested ${verdict}`,
        (list, item) => {
          const wrapper = document.createElement('div');
          list.append(wrapper);
          wrapper.append(item);
        },
        verdict,
      );
    });
    it(`placeholder lost, the item in place (${verdict})`, async () => {
      await run(
        `placeholder-lost-item-stays ${verdict}`,
        (list) => {
          dropPlaceholder(list);
        },
        verdict,
      );
    });
  }
  it('unused commands import guard', () => {
    void commands;
  });
});

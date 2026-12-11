/**
 * The feature proof's probe of `repo:RD-156` property 5 on the clock, without
 * seeking: a standard group's width during a real press and release, sampled
 * each frame, and the start times of the member's and the neighbours' springs.
 * The width is the members' extent, from the first member's `.host` to the
 * last one's: the group's own box is a block-level flex container's, which its
 * containing block sizes.
 * Copied into `tests/button-group/` to run, and removed after.
 */
import { afterEach, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button/button.ts';
import { nextFrame, settleAnimations } from '../browser.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

function springs(member: Element): Animation[] {
  return member
    .getAnimations()
    .filter((animation) =>
      (animation.effect as KeyframeEffect)
        .getKeyframes()
        .some((keyframe) =>
          ['--_press', '--_squeeze-before', '--_squeeze-after'].some(
            (name) => name in keyframe,
          ),
        ),
    );
}

/** From the first member's `.host` to the last one's. */
function extentOf(group: Element): number {
  const hosts = [...group.children].map((member) =>
    member.shadowRoot!.querySelector('.host')!,
  );

  return (
    hosts.at(-1)!.getBoundingClientRect().right -
    hosts[0]!.getBoundingClientRect().left
  );
}

async function sample(group: Element, ms: number): Promise<number[]> {
  const widths: number[] = [];
  const end = performance.now() + ms;

  while (performance.now() < end) {
    widths.push(extentOf(group));
    // oxlint-disable-next-line no-await-in-loop -- one frame at a time
    await nextFrame();
  }

  return widths;
}

it.each([0, 1, 2])(
  'should keep the group’s width on the clock for a press of member %i held 100 ms',
  async (index) => {
    const group = document.createElement('mx-button-group');
    group.innerHTML =
      '<mx-button>One</mx-button><mx-button>Two</mx-button><mx-button>Three</mx-button>';
    document.body.append(group);
    await nextFrame();
    await settleAnimations(group);
    const rest = extentOf(group);
    const box = group.getBoundingClientRect().width;
    const target = group.children[index]!.shadowRoot!.querySelector('.host')!;
    const rect = target.getBoundingClientRect();
    await commands.pointerPress(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    const starts = [...group.children].flatMap((member) =>
      springs(member).map((animation) => animation.startTime),
    );
    await Promise.all(
      [...group.children].flatMap((member) =>
        springs(member).map((animation) => animation.ready),
      ),
    );
    const ready = [...group.children].flatMap((member) =>
      springs(member).map((animation) => animation.startTime),
    );
    const pressed = await sample(group, 100);
    await commands.pointerRelease();
    const released = await sample(group, 400);
    const deviation = Math.max(
      ...[...pressed, ...released].map((width) => Math.abs(width - rest)),
    );

    console.log(
      JSON.stringify({
        index,
        box,
        boxAfter: group.getBoundingClientRect().width,
        rest,
        deviation,
        starts,
        ready,
        frames: pressed.length + released.length,
      }),
    );
    expect(new Set(ready).size).toBe(1);
    expect(deviation).toBeLessThan(0.5);
  },
);

import { describe, expect, it, onTestFinished } from 'vitest';
import { cdp, commands, server, userEvent } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button/button.ts';
import { nextFrame, settleAnimations } from '../browser.ts';

/*
 * How often the style is computed while the middle of three buttons starts or
 * ends its press, which moves its own spring and one in each neighbour
 * (`repo:RD-233` property 2). Chromium's trace is the only instrument that
 * counts the style updates within one event.
 */

type TraceEvent = Readonly<{
  name: string;
  pid: number;
  ts: number;
  dur?: number;
  args: Readonly<{ data?: Readonly<{ type?: string }> }>;
}>;

const events: TraceEvent[] = [];
let onComplete: () => void = () => {};

// Vitest's session can't take a listener away, so the file adds each once.
if (server.browser === 'chromium') {
  const session = cdp();

  session.on('Tracing.dataCollected', ({ value }) => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the protocol leaves the trace's events untyped
    events.push(...(value as unknown as TraceEvent[]));
  });
  session.on('Tracing.tracingComplete', () => {
    onComplete();
  });
}

/**
 * The number of style updates during each event of `type` that `act`
 * dispatches in this page.
 */
async function countStyleUpdates(
  type: string,
  act: () => Promise<void> | void,
): Promise<readonly number[]> {
  const session = cdp();
  // The trace has the pages of other test files too, each in its process.
  const mark = crypto.randomUUID();

  events.length = 0;
  await session.send('Tracing.start', {
    transferMode: 'ReportEvents',
    categories: 'devtools.timeline,blink.user_timing',
  });
  performance.mark(mark);
  await act();

  const complete = new Promise<void>((resolve) => {
    onComplete = resolve;
  });

  await session.send('Tracing.end');
  await complete;

  const { pid } = events.find(({ name }) => name === mark)!;
  const own = events.filter((event) => event.pid === pid);

  return own
    .filter(
      ({ name, args }) => name === 'EventDispatch' && args.data?.type === type,
    )
    .map(
      ({ ts, dur = 0 }) =>
        own.filter(
          (event) =>
            event.name === 'UpdateLayoutTree' &&
            event.ts >= ts &&
            event.ts <= ts + dur,
        ).length,
    );
}

describe.runIf(server.browser === 'chromium')(
  '#1030: the middle button of three in mx-button-group',
  () => {
    async function createMiddle(): Promise<HTMLElement> {
      document.body.innerHTML = `
        <mx-button-group>
          <mx-button>One</mx-button>
          <mx-button>Two</mx-button>
          <mx-button>Three</mx-button>
        </mx-button-group>
      `;
      await nextFrame();

      return document.querySelectorAll('mx-button')[1]!;
    }

    /** The middle button, held by the pointer, with its springs settled. */
    async function createPressed(): Promise<HTMLElement> {
      const middle = await createMiddle();
      const { left, top, width, height } = middle
        .shadowRoot!.querySelector('.host')!
        .getBoundingClientRect();

      await commands.pointerPress(left + width / 2, top + height / 2);
      onTestFinished(async () => {
        await commands.pointerRelease();
      });
      await settleAnimations(document.body);
      await nextFrame();

      return middle;
    }

    it('should update the style once in the pointerup that releases it', async () => {
      await createPressed();

      expect(
        await countStyleUpdates('pointerup', async () => {
          await commands.pointerRelease();
        }),
      ).toEqual([1]);
    });

    // A press by a key has no ripple, whose style updates aren't the springs'.
    it('should update the style once in the keydown of Space that presses it', async () => {
      const middle = await createMiddle();

      middle.focus();
      await settleAnimations(document.body);
      await nextFrame();
      onTestFinished(async () => {
        await userEvent.keyboard('{/ }');
      });

      expect(
        await countStyleUpdates('keydown', async () => {
          await userEvent.keyboard('{ >}');
        }),
      ).toEqual([1]);
    });

    it('should update the style once when it leaves the document pressed', async () => {
      const middle = await createPressed();

      // The removal of a focused element updates the style once more.
      middle.blur();
      await nextFrame();
      // The listener's removal is then an event of the trace.
      middle.addEventListener('test-remove', () => {
        middle.remove();
      });

      expect(
        await countStyleUpdates('test-remove', () => {
          middle.dispatchEvent(new Event('test-remove'));
        }),
      ).toEqual([1]);
    });
  },
);

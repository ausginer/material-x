/**
 * Chromium's trace of the page, the only instrument that counts the style
 * updates within one event or one task.
 */
import { cdp, server } from 'vitest/browser';

export type TraceEvent = Readonly<{
  name: string;
  pid: number;
  ts: number;
  dur?: number;
  args: Readonly<{ data?: Readonly<{ type?: string }> }>;
}>;

const events: TraceEvent[] = [];
let onComplete: () => void = () => {};

// Vitest's session can't take a listener away, so each is added once.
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

/** This page's events of the trace while `act` runs. */
export async function trace(
  act: () => Promise<void> | void,
): Promise<readonly TraceEvent[]> {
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

  return events.filter((event) => event.pid === pid);
}

/**
 * The number of style updates during each event of `type` that `act`
 * dispatches in this page.
 */
export async function countStyleUpdates(
  type: string,
  act: () => Promise<void> | void,
): Promise<readonly number[]> {
  const own = await trace(act);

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

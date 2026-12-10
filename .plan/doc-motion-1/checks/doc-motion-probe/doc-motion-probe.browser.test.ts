/**
 * Probe, not a test of the repository: does a document-level sheet carry the
 * reduced-motion multiplier into every root at once? Run with each of
 * mutate.py's variants applied to packages/material-x/src, from
 * packages/material-x, with this file copied to
 * tests/doc-motion-probe.browser.test.ts:
 *
 *   MX_TEST_ENGINES=webkit aube exec vitest run -c vitest.config.ts \
 *     --project 'browser*' tests/doc-motion-probe.browser.test.ts --silent=false
 *
 * The app's query and listener are created before any material-x module is
 * evaluated: the components are imported dynamically in `beforeAll`. So the
 * app's `change` listener runs before useCore's, as CSSOM View orders the
 * events by the creation of their MediaQueryList.
 *
 * Each iteration starts without the preference, draws an element and removes
 * it, then either collects it (#655: no live root with that set at the change)
 * or keeps it (#401: a live, disconnected root). Then the preference turns on,
 * and an element is read:
 *
 *   after        a new element mounted after the page delivered the change;
 *   handler      a new element mounted and read inside the app's listener;
 *   microtask    a new element mounted and read in a microtask queued by the
 *                app's listener, which runs before useCore's listener;
 *   reconnect    the kept old element appended again inside the app's
 *                listener and read there;
 *   reconnect-after  the kept old element appended after the change.
 *
 * The same five then run for the change back, from `reduce` to no preference,
 * where the stale reading is `0`.
 *
 * What is read:
 *   fab          `--_motion` on the host and on a node of its shadow tree;
 *   loading      the loading indicator's `::before` animation names, which
 *                its own @media rule reduces to `rotation`;
 *   circular     an indeterminate circular indicator's `g` animation name,
 *                which its own @media rule sets to `none`.
 */
import { beforeAll, it } from 'vitest';
import { commands } from 'vitest/browser';
import { nextFrame, setReducedMotion } from './browser.ts';

const REDUCE = '(prefers-reduced-motion: reduce)';
const ITERATIONS = 10;

// The app's query, created before material-x's.
const appQuery = matchMedia(REDUCE);
let onAppChange: (() => void) | undefined;
appQuery.addEventListener('change', () => {
  onAppChange?.();
});

beforeAll(async () => {
  await import('../src/fab/fab.ts');
  await import('../src/loading-indicator/loading-indicator.ts');
  await import('../src/progress-indicator/circular-progress-indicator.ts');
});

type Kind = Readonly<{
  name: string;
  html: string;
  // The reading, and whether it is the one the preference asks for.
  read(element: HTMLElement, reduced: boolean): [string, boolean];
}>;

function deepest(root: ShadowRoot): Element {
  let node: Element | null = root.firstElementChild;
  let last: Element = root.host;
  while (node) {
    last = node;
    node = node.firstElementChild;
  }
  return last;
}

const FAB: Kind = {
  name: 'fab',
  html: '<mx-fab>Label</mx-fab>',
  read(element, reduced) {
    const host = getComputedStyle(element).getPropertyValue('--_motion').trim();
    const inner = getComputedStyle(deepest(element.shadowRoot!))
      .getPropertyValue('--_motion')
      .trim();
    const want = (value: string): boolean =>
      reduced ? value === '0' : value === '' || value === '1';
    return [
      `host ${JSON.stringify(host)}, inner ${JSON.stringify(inner)}`,
      want(host) && want(inner),
    ];
  },
};

const LOADING: Kind = {
  name: 'loading',
  html: '<mx-loading-indicator></mx-loading-indicator>',
  read(element, reduced) {
    const names = getComputedStyle(element, '::before').animationName;
    return [names, reduced ? names === 'rotation' : names.includes('morph')];
  },
};

const CIRCULAR: Kind = {
  name: 'circular',
  html: '<mx-circular-progress-indicator></mx-circular-progress-indicator>',
  read(element, reduced) {
    const g = element.shadowRoot!.querySelector('g');
    const name = g ? getComputedStyle(g).animationName : 'no g';
    return [name, reduced ? name === 'none' : name !== 'none'];
  },
};

type Scenario =
  | 'after'
  | 'handler'
  | 'microtask'
  | 'reconnect'
  | 'reconnect-after';

const kept: HTMLElement[] = [];

function create(kind: Kind): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = kind.html;
  return template.content.firstElementChild as HTMLElement;
}

async function once(
  kind: Kind,
  scenario: Scenario,
  reduced: boolean,
): Promise<string> {
  await setReducedMotion(!reduced);
  // Keep the previous iteration's elements alive across the change back.
  const previous = kept.splice(0);

  let old: HTMLElement | undefined = create(kind);
  document.body.append(old);
  await nextFrame();
  await nextFrame();
  old.remove();
  const keep = scenario === 'reconnect' || scenario === 'reconnect-after';

  if (!keep) {
    // Nothing holds the old element, so no live root has its set of sheets.
    old = undefined;
    await nextFrame();
    await commands.requestGC();
  }

  let reading: [string, boolean] | undefined;
  let element: HTMLElement | undefined;

  if (scenario === 'handler' || scenario === 'reconnect') {
    onAppChange = () => {
      element = scenario === 'reconnect' ? old! : create(kind);
      document.body.append(element);
      reading = kind.read(element, appQuery.matches);
    };
  } else if (scenario === 'microtask') {
    onAppChange = () => {
      queueMicrotask(() => {
        element = create(kind);
        document.body.append(element);
        reading = kind.read(element, appQuery.matches);
      });
    };
  }

  await setReducedMotion(reduced);
  onAppChange = undefined;

  if (scenario === 'after' || scenario === 'reconnect-after') {
    element = scenario === 'reconnect-after' ? old! : create(kind);
    document.body.append(element);
    await nextFrame();
    reading = kind.read(element, reduced);
  }

  // The same element one frame later: does it catch up?
  await nextFrame();
  const later = kind.read(element!, reduced);
  element!.remove();
  kept.push(element!);
  previous.length = 0;

  const [text, ok] = reading!;
  return `${ok ? 'ok' : 'STALE'} ${text}; next frame ${later[1] ? 'ok' : 'STALE'}`;
}

const KINDS = [FAB, LOADING, CIRCULAR];
const SCENARIOS: Scenario[] = [
  'after',
  'handler',
  'microtask',
  'reconnect',
  'reconnect-after',
];
const CASES = KINDS.flatMap((kind) =>
  SCENARIOS.flatMap((scenario) =>
    [true, false].map((reduced) => ({ kind, scenario, reduced })),
  ),
);

it.for(CASES)(
  'reading',
  { timeout: 900_000 },
  async ({ kind, scenario, reduced }) => {
    const lines: string[] = [];

    for (let index = 0; index < ITERATIONS; index += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one step at a time
      lines.push(`${index}: ${await once(kind, scenario, reduced)}`);
    }

    const stale = lines.filter((line) => /^\d+: STALE/.test(line)).length;
    const staleNext = lines.filter((line) =>
      line.endsWith('next frame STALE'),
    ).length;
    console.log(
      `READING ${kind.name} ${scenario} ${reduced ? 'to reduce' : 'to no-preference'}: ${stale} stale of ${ITERATIONS}, ${staleNext} still stale a frame later\n${lines.join('\n')}`,
    );
  },
);

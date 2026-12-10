/**
 * The probe of `repo:RD-156`'s plan: how a press value that Web Animations
 * move composes with a CSS transition of the same geometry, and which keys
 * make a button `:active`. Copied to `packages/material-x/tests/` to run, with
 * `--silent=false`, and removed after. Every reading is printed, and none is
 * asserted.
 */
import { afterEach, describe, it } from 'vitest';
import { userEvent } from 'vitest/browser';

CSS.registerProperty({
  name: '--probe-press',
  syntax: '<number>',
  inherits: true,
  initialValue: '0',
});
CSS.registerProperty({
  name: '--probe-rest',
  syntax: '<length>',
  inherits: true,
  initialValue: '0px',
});

// The press value moves on the host, as a button's would, and the geometry is
// drawn inside its shadow tree. The pressed radius is 4px.
const SHEET = `
  :host { display: block; }
  .box { width: 100px; height: 40px; background: gray; }

  /* A: the transition is on the geometry, and the rest value is untyped. */
  :host(.a) { --rest: 10px; }
  :host(.a.selected) { --rest: 30px; }
  :host(.a) .box {
    border-top-left-radius: calc(
      var(--rest) + (4px - var(--rest)) * var(--probe-press)
    );
    transition: border-top-left-radius 1000ms linear;
  }

  /* B: the transition is on a typed rest value, and none is on the geometry. */
  :host(.b) { --probe-rest: 10px; }
  :host(.b.selected) { --probe-rest: 30px; }
  :host(.b) .box {
    border-top-left-radius: calc(
      var(--probe-rest) + (4px - var(--probe-rest)) * var(--probe-press)
    );
    transition: --probe-rest 1000ms linear;
  }
`;

let host: HTMLElement | undefined;

afterEach(() => {
  host?.remove();
  host = undefined;
});

async function frame(): Promise<void> {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });
}

async function create(
  mode: 'a' | 'b',
): Promise<readonly [HTMLElement, HTMLElement]> {
  const created = document.createElement('div');
  host = created;
  created.className = mode;
  const root = created.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(SHEET);
  root.adoptedStyleSheets = [sheet];
  root.innerHTML = '<div class="box"></div>';
  document.body.append(created);
  const box = root.querySelector<HTMLElement>('.box')!;
  // The before-change style exists before any change.
  void getComputedStyle(box).borderTopLeftRadius;
  await frame();
  return [created, box];
}

const pressOf = (element: Element): string =>
  getComputedStyle(element).getPropertyValue('--probe-press');

/** The box's radius, and the press value on the host and on the box. */
function radius(box: HTMLElement): string {
  const { host: owner } = box.getRootNode() as ShadowRoot;
  return `${getComputedStyle(box).borderTopLeftRadius} (press on host ${pressOf(owner)}, on box ${pressOf(box)})`;
}

/** The host's and the box's transitions, after a style flush. */
function transitionsOf(owner: HTMLElement, box: HTMLElement): string {
  void getComputedStyle(box).borderTopLeftRadius;
  const names = [...owner.getAnimations(), ...box.getAnimations()]
    .filter((a): a is CSSTransition => a instanceof CSSTransition)
    .map((a) => a.transitionProperty);
  return names.join(' and ') || 'none';
}

/** The box's running transition, after a style flush, paused at `ms`. */
function seekTransition(box: HTMLElement, ms: number): void {
  void getComputedStyle(box).borderTopLeftRadius;
  const transition = box
    .getAnimations()
    .find((a): a is CSSTransition => a instanceof CSSTransition);

  if (transition) {
    transition.pause();
    transition.currentTime = ms;
  }
}

/** The press value on the host, moved 0 → 1 over 1000 ms, paused at `ms`. */
function pressAt(target: HTMLElement, ms: number): Animation {
  const press = target.animate(
    [{ '--probe-press': 0 }, { '--probe-press': 1 }],
    { duration: 1000, fill: 'forwards' },
  );
  press.pause();
  press.currentTime = ms;
  return press;
}

function log(label: string, value: unknown): void {
  console.log(`PROBE ${label} => ${String(value)}`);
}

describe('press channel', () => {
  it('P1: A, a press alone', async () => {
    const [owner, box] = await create('a');
    const press = pressAt(owner, 500);
    log('P1 A radius, press 0.5 (formula 7px)', radius(box));
    log('P1 A transitions after the seek', transitionsOf(owner, box));
    await frame();
    log('P1 A radius, press 0.5, a frame later (formula 7px)', radius(box));
    press.play();
    await frame();
    await frame();
    log('P1 A transitions while the press plays', transitionsOf(owner, box));
    press.cancel();
  });

  it('P2: A, a selection transition, then a press', async () => {
    const [owner, box] = await create('a');
    owner.classList.add('selected');
    log('P2 A transitions after the selection', transitionsOf(owner, box));
    seekTransition(box, 500);
    log('P2 A radius, selection 0.5, press 0 (formula 20px)', radius(box));
    const press = pressAt(owner, 500);
    log('P2 A radius, selection 0.5, press 0.5 (formula 12px)', radius(box));
    press.currentTime = 1000;
    log('P2 A radius, selection 0.5, press 1 (formula 4px)', radius(box));
    log('P2 A transitions after the seeks', transitionsOf(owner, box));
    press.cancel();
  });

  it('P3: B, a selection transition, then a press', async () => {
    const [owner, box] = await create('b');
    owner.classList.add('selected');
    log('P3 B transitions after the selection', transitionsOf(owner, box));
    seekTransition(box, 500);
    log('P3 B radius, selection 0.5, press 0 (formula 20px)', radius(box));
    const press = pressAt(owner, 500);
    log('P3 B radius, selection 0.5, press 0.5 (formula 12px)', radius(box));
    press.currentTime = 1000;
    log('P3 B radius, selection 0.5, press 1 (formula 4px)', radius(box));
    log('P3 B transitions after the seeks', transitionsOf(owner, box));
    press.cancel();
  });

  it('P4: B, a press, then a selection while it holds', async () => {
    const [owner, box] = await create('b');
    const press = pressAt(owner, 500);
    owner.classList.add('selected');
    log('P4 B transitions after the selection', transitionsOf(owner, box));
    seekTransition(box, 250);
    log('P4 B radius, selection 0.25, press 0.5 (formula 9.5px)', radius(box));
    press.currentTime = 0;
    log('P4 B radius, selection 0.25, press 0 (formula 15px)', radius(box));
    press.cancel();
  });

  it('P5: which keys make a button and its host :active', async () => {
    const owner = document.createElement('div');
    host = owner;
    const root = owner.attachShadow({ mode: 'open', delegatesFocus: true });
    root.innerHTML = '<button type="button">B</button><a href="#probe">L</a>';
    document.body.append(owner);
    const targets = [
      ['button', root.querySelector('button')!],
      ['link', root.querySelector('a')!],
    ] as const;

    for (const [name, element] of targets) {
      for (const key of ['Space', 'Enter']) {
        element.focus();
        await userEvent.keyboard(`{${key}>}`);
        log(
          `P5 ${name}, ${key} held: element :active, host :active`,
          `${element.matches(':active')}, ${owner.matches(':active')}`,
        );
        await userEvent.keyboard(`{/${key}}`);
        log(
          `P5 ${name}, ${key} released: element :active`,
          element.matches(':active'),
        );
      }
    }
  });
});

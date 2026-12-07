// #615's feature proof: cases that the unit's rows don't cover. Copied into
// packages/material-x/tests/navigation/ only while it runs. Each case prints a
// PROBE line and asserts nothing.
import { afterEach, describe, expect, it } from 'vitest';
import { nextFrame } from '../browser.ts';
import {
  anchorOf,
  createRail,
  iconOf,
  labelRect,
  setExpanded,
  widthTransition,
} from './navigation.fixtures.ts';

const LABELS = ['Home', 'Saved articles', 'Inbox', 'More'];
const sheets: CSSStyleSheet[] = [];

function pageRule(css: string): void {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  sheets.push(sheet);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}

afterEach(() => {
  document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
    (sheet) => !sheets.includes(sheet),
  );
  sheets.length = 0;
  document
    .querySelectorAll('mx-navigation-rail')
    .forEach((rail) => rail.remove());
});

type Geometry = ReadonlyArray<readonly [number, number, number]>;

function geometry(rail: HTMLElement, items: readonly HTMLElement[]): Geometry {
  const { left } = rail.getBoundingClientRect();
  return items.map((item) => [
    Math.round(anchorOf(item).getBoundingClientRect().width),
    Math.round(iconOf(item).getBoundingClientRect().left - left),
    Math.round(labelRect(item).height),
  ]);
}

/** Seeks the running width transition to 0.1, 0.5, 0.9, then finishes it. */
async function through(
  rail: HTMLElement,
  items: readonly HTMLElement[],
): Promise<{
  frames: Geometry[];
  widths: number[];
  end: Geometry;
  endWidth: number;
}> {
  const transition = widthTransition(rail);
  if (!transition) {
    return {
      frames: [],
      widths: [],
      end: geometry(rail, items),
      endWidth: rail.offsetWidth,
    };
  }
  transition.pause();
  const duration = Number(transition.effect!.getComputedTiming().duration);
  const widths: number[] = [];
  const frames = [0.1, 0.5, 0.9].map((fraction) => {
    transition.currentTime = duration * fraction;
    widths.push(Math.round(rail.getBoundingClientRect().width));
    return geometry(rail, items);
  });
  transition.finish();
  await nextFrame();
  return {
    frames,
    widths,
    end: geometry(rail, items),
    endWidth: rail.offsetWidth,
  };
}

function report(name: string, r: Awaited<ReturnType<typeof through>>): void {
  const differ = r.frames.filter(
    (frame) => JSON.stringify(frame) !== JSON.stringify(r.end),
  ).length;
  console.log(
    `PROBE ${name}: rail ${JSON.stringify(r.widths)} -> ${r.endWidth}; frames that differ from the end: ${differ}/${r.frames.length}; ` +
      `frames [item width, icon x, label height] ${JSON.stringify(r.frames)}; end ${JSON.stringify(r.end)}`,
  );
}

describe('reviewer probe: mx-navigation-rail width transition', () => {
  it('P1 expansion to a percentage width', async () => {
    pageRule('mx-navigation-rail[expanded] { inline-size: 25%; }');
    const { rail, items } = await createRail({ labels: LABELS });
    const wrapper = document.createElement('div');
    wrapper.style.inlineSize = '1200px';
    rail.before(wrapper);
    wrapper.append(rail);
    await nextFrame();
    rail.getBoundingClientRect();
    rail.toggleAttribute('expanded', true);
    report('P1 percentage 25% of 1200px', await through(rail, items));
    expect(true).toBe(true);
  });

  it('P1b expansion to a calc() width with a percentage', async () => {
    pageRule('mx-navigation-rail[expanded] { inline-size: calc(20% + 60px); }');
    const { rail, items } = await createRail({ labels: LABELS });
    const wrapper = document.createElement('div');
    wrapper.style.inlineSize = '1200px';
    rail.before(wrapper);
    wrapper.append(rail);
    await nextFrame();
    rail.getBoundingClientRect();
    rail.toggleAttribute('expanded', true);
    report('P1b calc(20% + 60px) of 1200px', await through(rail, items));
    expect(true).toBe(true);
  });

  it("P2 a page's width change while expanded stays", async () => {
    const { rail, items } = await createRail({ labels: LABELS });
    await setExpanded(rail, true);
    pageRule('mx-navigation-rail[expanded] { inline-size: 300px; }');
    rail.getBoundingClientRect();
    report('P2 220px -> 300px, expanded stays', await through(rail, items));
    expect(true).toBe(true);
  });

  it('P3 a collapse that reverses an expansion at its half', async () => {
    const { rail, items } = await createRail({ labels: LABELS });
    rail.toggleAttribute('expanded', true);
    const first = widthTransition(rail)!;
    first.currentTime = Number(first.effect!.getComputedTiming().duration) / 2;
    rail.getBoundingClientRect();
    rail.toggleAttribute('expanded', false);
    report('P3 collapse from half an expansion', await through(rail, items));
    await nextFrame();
    console.log(
      `PROBE P3 after the cancel's event: slot inline-size "${rail.shadowRoot!.querySelector<HTMLSlotElement>('slot:not([name])')!.style.inlineSize}"`,
    );
    expect(true).toBe(true);
  });

  it('P4 a rail removed during an expansion and inserted again', async () => {
    const { rail, items } = await createRail({ labels: LABELS });
    rail.toggleAttribute('expanded', true);
    widthTransition(rail);
    const parent = rail.parentNode!;
    rail.remove();
    await nextFrame();
    await nextFrame();
    parent.append(rail);
    await nextFrame();
    await nextFrame();
    const slot =
      rail.shadowRoot!.querySelector<HTMLSlotElement>('slot:not([name])')!;
    pageRule('mx-navigation-rail[expanded] { inline-size: 300px; }');
    rail.getBoundingClientRect();
    widthTransition(rail)?.finish();
    await nextFrame();
    console.log(
      `PROBE P4 removed mid-expansion: slot inline-size "${slot.style.inlineSize}", rail ${rail.offsetWidth}px, items ${JSON.stringify(items.map((item) => Math.round(anchorOf(item).getBoundingClientRect().width)))}`,
    );
    expect(true).toBe(true);
  });

  it('P5 a rail hidden with display: none during an expansion', async () => {
    const { rail, items } = await createRail({ labels: LABELS });
    rail.toggleAttribute('expanded', true);
    widthTransition(rail);
    rail.style.display = 'none';
    rail.getBoundingClientRect();
    await nextFrame();
    await nextFrame();
    rail.style.display = '';
    await nextFrame();
    const slot =
      rail.shadowRoot!.querySelector<HTMLSlotElement>('slot:not([name])')!;
    pageRule('mx-navigation-rail[expanded] { inline-size: 300px; }');
    rail.getBoundingClientRect();
    widthTransition(rail)?.finish();
    await nextFrame();
    console.log(
      `PROBE P5 hidden mid-expansion: slot inline-size "${slot.style.inlineSize}", rail ${rail.offsetWidth}px, items ${JSON.stringify(items.map((item) => Math.round(anchorOf(item).getBoundingClientRect().width)))}`,
    );
    expect(true).toBe(true);
  });
});

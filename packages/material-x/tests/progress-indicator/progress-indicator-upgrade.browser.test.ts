/**
 * #744's property 1: a prerendered progress indicator carries each infinite
 * CSS animation across its upgrade (`repo:RD-175` property 3).
 *
 * The file holds back the indicators' definitions until its hosts, each with
 * a declarative root that holds an upgraded indicator's serialized root, have
 * drawn. One definition of each name then upgrades all of its hosts, so the
 * six cases share one reading.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { nextFrame } from '../browser.ts';

const NAMES = [
  'mx-circular-progress-indicator',
  'mx-linear-progress-indicator',
] as const;

const held = new Map<string, CustomElementConstructor>();
const define = customElements.define.bind(customElements);
customElements.define = (name, constructor, options) => {
  if ((NAMES as readonly string[]).includes(name)) {
    held.set(name, constructor);
  } else {
    define(name, constructor, options);
  }
};
await import('../../src/progress-indicator/circular-progress-indicator.ts');
await import('../../src/progress-indicator/linear-progress-indicator.ts');
customElements.define = define;

const CASES = [
  ['an indeterminate', ''],
  ['a wavy determinate', 'value="0.5" wavy'],
  ['an indeterminate wavy', 'wavy'],
] as const;

const STATES = ['indeterminate', 'wavy', 'flat-wave'];

/**
 * The host's markup with the declarative root that the site's snapshot writes
 * for an upgraded element of `name` with `attributes`: its sheets' rules,
 * each `:state(x)` read as the host's marker attribute, then its tree.
 */
async function serialize(name: string, attributes: string): Promise<string> {
  const copy = `x-${name.slice(3)}`;

  if (!customElements.get(copy)) {
    define(copy, class extends held.get(name)! {});
  }

  const container = document.createElement('div');
  container.innerHTML = `<${copy} ${attributes}></${copy}>`;
  document.body.append(container);
  await nextFrame();

  const element = container.firstElementChild!;
  const root = element.shadowRoot!;
  const styles = root.adoptedStyleSheets
    .map(
      (sheet) =>
        `<style>${[...sheet.cssRules]
          .map(({ cssText }) => cssText)
          .join('')
          .replaceAll(
            /:state\(([\w-]+)\)/gu,
            '[data-snapshot-state~="$1"]',
          )}</style>`,
    )
    .join('');
  const states = STATES.filter((state) =>
    element.matches(`:state(${state})`),
  ).join(' ');
  container.remove();

  return `<${name} ${attributes} data-snapshot-state="${states}"><template shadowrootmode="open">${styles}${root.getHTML()}</template></${name}>`;
}

type Loop = Readonly<{ part: string; name: string; time: number }>;

/** The place of `node` in its root: its indices, without the root's styles. */
function placeOf(node: Element): string {
  const place: number[] = [];

  for (
    let element: Element | null = node;
    element;
    element = element.parentElement
  ) {
    place.unshift(
      (element.parentElement
        ? [...element.parentElement.children]
        : [...(element.getRootNode() as ShadowRoot).children].filter(
            ({ localName }) => localName !== 'style',
          )
      ).indexOf(element),
    );
  }

  return place.join('/');
}

/**
 * Each infinite CSS animation of the host, of its pseudo-elements and of its
 * root's nodes, by its part, its name and its current time.
 */
function readLoops(host: Element): Loop[] {
  return [...host.getAnimations(), ...host.shadowRoot!.getAnimations()]
    .filter(
      (animation): animation is CSSAnimation =>
        animation instanceof CSSAnimation &&
        animation.effect!.getTiming().iterations === Infinity,
    )
    .map((animation) => {
      const { target, pseudoElement } = animation.effect as KeyframeEffect;

      return {
        part: `${target === host ? 'host' : placeOf(target!)}${pseudoElement ?? ''}`,
        name: animation.animationName,
        time: Number(animation.currentTime),
      };
    });
}

type Reading = Readonly<{ before: Loop[]; frames: Loop[][] }>;

const readings = new Map<string, Reading>();

beforeAll(async () => {
  const markup = await Promise.all(
    NAMES.flatMap((name) =>
      CASES.map(([, attributes]) => serialize(name, attributes)),
    ),
  );
  const container = document.createElement('div');
  document.body.append(container);
  container.setHTMLUnsafe(markup.join(''));
  const hosts = [...container.children];

  // Long enough for each loop to have a time that a restart would lose.
  for (let frame = 0; frame < 20; frame += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one frame a turn
    await nextFrame();
  }

  const before = hosts.map(readLoops);

  for (const name of NAMES) {
    define(name, held.get(name)!);
  }

  const frames: Loop[][][] = [];

  for (let frame = 0; frame < 5; frame += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one frame a turn
    await nextFrame();
    frames.push(hosts.map(readLoops));
  }

  for (const [index, host] of hosts.entries()) {
    readings.set(`${host.localName} ${CASES[index % CASES.length]![0]}`, {
      before: before[index]!,
      frames: frames.map((frame) => frame[index]!),
    });
  }
});

describe('#744: the loops of a prerendered progress indicator across its upgrade', () => {
  for (const name of NAMES) {
    for (const [label] of CASES) {
      it(`should carry each loop of ${label} ${name} on from the time that it had reached`, () => {
        const { before, frames } = readings.get(`${name} ${label}`)!;

        expect(before).not.toEqual([]);
        expect(
          frames.map((loops) =>
            before.map(({ part, name: loop, time }) => {
              const after = loops.find(
                (candidate) =>
                  candidate.part === part && candidate.name === loop,
              );

              return `${part} ${loop}: ${after ? (after.time >= time ? 'carried' : `${after.time} < ${time}`) : 'missing'}`;
            }),
          ),
        ).toEqual(
          frames.map(() =>
            before.map(({ part, name: loop }) => `${part} ${loop}: carried`),
          ),
        );
      });
    }
  }
});

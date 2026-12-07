import { describe, expect, it } from 'vitest';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/split-button.ts';
import { nextFrame } from '../browser.ts';

// A connected group gives its end members their outer corners, and a member's
// `.host` transitions its `border-radius`. A page that reads a style or a
// layout value in the task that inserts the group gives the members their
// first style then, so the ends must be marked before that read (#611).

/** The shadow roots under `node`, nested ones included. */
function shadowRoots(node: Node): ShadowRoot[] {
  const children = [...node.childNodes].flatMap(shadowRoots);
  const root = node instanceof Element ? node.shadowRoot : null;

  return root ? [root, ...shadowRoots(root), ...children] : children;
}

/** A connected group and a split button, inserted in one task. */
function insertGroups(): readonly HTMLElement[] {
  const group = document.createElement('mx-connected-button-group');

  for (const label of ['One', 'Two', 'Three']) {
    const button = document.createElement('mx-button');
    button.textContent = label;
    group.append(button);
  }

  const split = document.createElement('mx-split-button');
  split.setAttribute('secondarylabel', 'More');
  split.textContent = 'Save';
  document.body.append(group, split);

  return [group, split];
}

describe('mx-connected-button-group first frame', () => {
  it.each([
    [
      'getComputedStyle()',
      (member: HTMLElement) =>
        getComputedStyle(member).getPropertyValue('border-radius'),
    ],
    ['offsetWidth', (member: HTMLElement) => member.offsetWidth],
  ])(
    "should start no corner transition when the page reads a member's %s as it inserts the group",
    async (_, read) => {
      const groups = insertGroups();
      read(groups[0]!.firstElementChild as HTMLElement);

      await nextFrame();

      const transitions = groups
        .flatMap(shadowRoots)
        .flatMap((root) => root.getAnimations())
        .filter(
          (animation): animation is CSSTransition =>
            animation instanceof CSSTransition &&
            animation.transitionProperty.endsWith('radius'),
        )
        .map((animation) => {
          const target = (animation.effect as KeyframeEffect).target!;
          const { host } = target.getRootNode() as ShadowRoot;

          return `${host.localName} ${animation.transitionProperty}`;
        });

      expect(transitions).toEqual([]);
    },
  );
});

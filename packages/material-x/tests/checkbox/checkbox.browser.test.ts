import { internals } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it } from 'vitest';
import type Checkbox from '../../src/checkbox/checkbox.ts';
import '../../src/checkbox/checkbox.ts';
import { nextFrame } from '../browser.ts';

/**
 * `mx-checkbox` deltas only. The states, focus, keys, activation and form
 * participation shared with `mx-radio` and `mx-switch` are covered once in
 * `tests/core/elements/CheckableCore.browser.test.ts`, and its accessibility in
 * `tests/core/elements/CheckableCore-a11y.browser.test.ts`.
 */
const CHECKED_ICON = 'check_small';
const INDETERMINATE_ICON = 'check_indeterminate_small';

function createCheckbox(): Checkbox {
  const element = document.createElement('mx-checkbox');
  document.body.append(element);
  return element;
}

function getIcon(element: Checkbox): HTMLElement {
  const icon = element.shadowRoot!.querySelector<HTMLElement>('.icon');

  if (!icon) {
    throw new Error('Missing internal icon');
  }

  return icon;
}

/** The glyph's clip-path once fully revealed, as the browser serializes it. */
const REVEALED_CLIP_PATH = 'inset(0px 0% 0px 0px)';

/**
 * The glyph's resting clip-path with any reveal animation cancelled, the
 * appearance that the selected state declares on its own.
 */
function revealedClipPathWithoutAnimation(element: Checkbox): string {
  for (const animation of element.shadowRoot?.getAnimations() ?? []) {
    animation.cancel();
  }

  return getComputedStyle(getIcon(element)).clipPath;
}

describe('mx-checkbox icon', () => {
  it('should render the check icon when checked', () => {
    const element = createCheckbox();

    element.toggleAttribute('checked', true);

    expect(getIcon(element).textContent).toBe(CHECKED_ICON);
  });

  it('should reveal the check glyph without relying on the animation', () => {
    const element = createCheckbox();
    element.toggleAttribute('checked', true);

    expect(revealedClipPathWithoutAnimation(element)).toBe(REVEALED_CLIP_PATH);
  });

  it('should clear the check icon when unchecked again', () => {
    const element = createCheckbox();
    element.toggleAttribute('checked', true);

    element.toggleAttribute('checked', false);

    expect(getIcon(element).textContent).toBe('');
  });
});

describe('mx-checkbox indeterminate', () => {
  it('should render the indeterminate icon when indeterminate', () => {
    const element = createCheckbox();

    element.indeterminate = true;

    expect(getIcon(element).textContent).toBe(INDETERMINATE_ICON);
  });

  it('should stay indeterminate after a click without a handler', () => {
    const element = createCheckbox();
    element.indeterminate = true;

    element.click();

    expect([
      element.indeterminate,
      element.matches(':state(indeterminate)'),
    ]).toStrictEqual([true, true]);
  });

  it('should expose indeterminate as a host custom state', () => {
    const element = createCheckbox();

    element.indeterminate = true;

    expect(element.matches(':state(indeterminate)')).toBe(true);
  });

  it('should clear the indeterminate custom state when reset', () => {
    const element = createCheckbox();
    element.indeterminate = true;

    element.indeterminate = false;

    expect(element.matches(':state(indeterminate)')).toBe(false);
  });

  it('should take visual priority over checked', () => {
    const element = createCheckbox();
    element.toggleAttribute('checked', true);

    element.indeterminate = true;

    expect(getIcon(element).textContent).toBe(INDETERMINATE_ICON);
  });

  it('should keep the indeterminate icon when checked changes while indeterminate', () => {
    const element = createCheckbox();
    element.indeterminate = true;

    element.toggleAttribute('checked', true);

    expect(getIcon(element).textContent).toBe(INDETERMINATE_ICON);
  });

  it('should restore the check icon when indeterminate is cleared while checked', () => {
    const element = createCheckbox();
    element.toggleAttribute('checked', true);
    element.indeterminate = true;

    element.indeterminate = false;

    expect(getIcon(element).textContent).toBe(CHECKED_ICON);
  });

  it('should restore the empty icon when indeterminate is cleared while unchecked', () => {
    const element = createCheckbox();
    element.indeterminate = true;

    element.indeterminate = false;

    expect(getIcon(element).textContent).toBe('');
  });

  it('should reveal the indeterminate glyph without relying on the animation', () => {
    const element = createCheckbox();
    element.indeterminate = true;

    expect(revealedClipPathWithoutAnimation(element)).toBe(REVEALED_CLIP_PATH);
  });

  it('should still contribute its value to the form data when indeterminate and checked', () => {
    const form = document.createElement('form');
    const element = createCheckbox();
    element.setAttribute('name', 'choice');
    element.setAttribute('value', 'yes');
    element.toggleAttribute('checked', true);
    element.indeterminate = true;
    form.append(element);
    document.body.append(form);

    expect([...new FormData(form).entries()]).toContainEqual(['choice', 'yes']);
  });
});

describe('mx-checkbox mixed', () => {
  it('should be mixed while indeterminate, with checked unset and set', () => {
    const element = createCheckbox();
    element.indeterminate = true;
    const states = [internals(element).ariaChecked];

    element.checked = true;
    states.push(internals(element).ariaChecked);
    element.checked = false;
    states.push(internals(element).ariaChecked);

    expect(states).toStrictEqual(['mixed', 'mixed', 'mixed']);
  });

  it('should be mixed when indeterminate is set while checked', () => {
    const element = createCheckbox();
    element.checked = true;

    element.indeterminate = true;

    expect(internals(element).ariaChecked).toBe('mixed');
  });

  it('should follow checked once indeterminate is cleared', () => {
    const element = createCheckbox();
    element.indeterminate = true;
    element.checked = true;

    element.indeterminate = false;
    const states = [internals(element).ariaChecked];
    element.checked = false;
    states.push(internals(element).ariaChecked);

    expect(states).toStrictEqual(['true', 'false']);
  });
});

/** Counts the clicks that a capture listener on `element` sees. */
function countCaptureClicks(element: HTMLElement): () => number {
  let clicks = 0;
  element.addEventListener(
    'click',
    () => {
      clicks += 1;
    },
    { capture: true },
  );
  return () => clicks;
}

describe("mx-checkbox's host listeners", () => {
  it('should give a capture listener added before the first connection one click for each click()', () => {
    const element = document.createElement('mx-checkbox');
    const clicks = countCaptureClicks(element);
    document.body.append(element);

    element.click();

    expect(clicks()).toBe(1);
  });

  it('should give a capture listener added after the connection one click for each click()', () => {
    const element = createCheckbox();
    const clicks = countCaptureClicks(element);

    element.click();

    expect(clicks()).toBe(1);
  });

  it('should give a capture listener added before a move one click for each click()', () => {
    const element = createCheckbox();
    const clicks = countCaptureClicks(element);
    element.remove();
    document.body.append(element);

    element.click();

    expect(clicks()).toBe(1);
  });
});

describe('mx-checkbox out of the document', () => {
  it('should report no error at a click()', () => {
    const element = document.createElement('mx-checkbox');
    document.body.append(element);
    element.remove();

    expect(
      recordErrors(() => {
        element.click();
      }),
    ).toStrictEqual([]);
  });

  it('should fire one click and no input or change at a click()', () => {
    const element = document.createElement('mx-checkbox');
    document.body.append(element);
    element.remove();
    const types: string[] = [];

    for (const type of ['click', 'input', 'change']) {
      element.addEventListener(type, () => {
        types.push(type);
      });
    }

    element.click();

    expect(types).toStrictEqual(['click']);
  });
});

/** Records the errors that listeners report while `run` runs. */
function recordErrors(run: () => void): unknown[] {
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent) => {
    errors.push(event.error);
  };

  window.addEventListener('error', onError);
  try {
    run();
  } finally {
    window.removeEventListener('error', onError);
  }

  return errors;
}

afterEach(() => {
  document.body.replaceChildren();
});

/** The reveal's duration in milliseconds, as the box's sheet reads it. */
function revealDuration(element: Checkbox): number {
  const value = getComputedStyle(element)
    .getPropertyValue('--_check-duration')
    .trim();

  return value.endsWith('ms')
    ? Number.parseFloat(value)
    : Number.parseFloat(value) * 1000;
}

/**
 * Each animation of the box's root, by its name, read once `connect` has
 * connected the box and then on each frame until the reveal's duration has
 * passed. A read that follows `connect` in its task styles the box, so it
 * finds an animation that the box's first style starts.
 */
async function animationsAfter(
  element: Checkbox,
  connect: () => void,
): Promise<string[]> {
  const found = new Set<string>();
  const read = () => {
    for (const animation of element.shadowRoot!.getAnimations()) {
      found.add(
        animation instanceof CSSAnimation
          ? animation.animationName
          : animation instanceof CSSTransition
            ? animation.transitionProperty
            : animation.constructor.name,
      );
    }
  };

  connect();
  read();
  const duration = revealDuration(element);

  expect(duration).toBeGreaterThan(0);
  const end = performance.now() + duration + 50;

  while (performance.now() < end) {
    // oxlint-disable-next-line no-await-in-loop -- one read a frame
    await nextFrame();
    read();
  }

  return [...found];
}

/** A box with `attribute` set, created as a page's parser creates it. */
function parseCheckbox(attribute: string): Checkbox {
  const template = document.createElement('template');
  template.innerHTML = `<mx-checkbox ${attribute}></mx-checkbox>`;

  return template.content.firstElementChild as Checkbox;
}

/**
 * A box with `attribute` set, in a document of its own, whose host holds the
 * declarative root that the site's snapshot writes for it: the root's tree and
 * its sheets' rules, each `:state(x)` read as the host's marker attribute.
 */
async function prerenderCheckbox(attribute: string): Promise<Checkbox> {
  const rendered = document.createElement('mx-checkbox');
  rendered.toggleAttribute(attribute, true);
  document.body.append(rendered);
  await nextFrame();

  const styles = rendered
    .shadowRoot!.adoptedStyleSheets.map(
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
  const states = [
    ...(rendered.matches(':state(checked)') ? ['checked'] : []),
    ...(rendered.matches(':state(indeterminate)') ? ['indeterminate'] : []),
  ].join(' ');
  const html = `<mx-checkbox ${attribute} data-snapshot-state="${states}"><template shadowrootmode="open">${styles}${rendered.shadowRoot!.getHTML()}</template></mx-checkbox>`;
  rendered.remove();

  return Document.parseHTMLUnsafe(html).body.firstElementChild as Checkbox;
}

describe('#741: the mark at rest when the box is first drawn', () => {
  for (const attribute of ['checked', 'indeterminate']) {
    it(`should run no animation on a box ${attribute} in the page's markup`, async () => {
      const element = parseCheckbox(attribute);

      await expect(
        animationsAfter(element, () => {
          document.body.append(element);
        }),
      ).resolves.toEqual([]);
    });

    it(`should run no animation on a box that a script creates ${attribute} before connecting it`, async () => {
      const element = document.createElement('mx-checkbox');
      element.toggleAttribute(attribute, true);

      await expect(
        animationsAfter(element, () => {
          document.body.append(element);
        }),
      ).resolves.toEqual([]);
    });

    it(`should run no animation on a box ${attribute} that is taken out during its reveal and connected again`, async () => {
      const element = document.createElement('mx-checkbox');
      document.body.append(element);
      await nextFrame();
      await nextFrame();
      element.toggleAttribute(attribute, true);
      // Styles the box, so that its reveal starts before it is taken out.
      element.shadowRoot!.getAnimations();
      element.remove();

      await expect(
        animationsAfter(element, () => {
          document.body.append(element);
        }),
      ).resolves.toEqual([]);
    });

    it(`should run no animation on a box that a script sets ${attribute} in the task that connects it`, async () => {
      const element = document.createElement('mx-checkbox');

      await expect(
        animationsAfter(element, () => {
          document.body.append(element);
          element.toggleAttribute(attribute, true);
        }),
      ).resolves.toEqual([]);
    });

    it(`should run no animation on a box ${attribute} that upgrades with a declarative root`, async () => {
      const element = await prerenderCheckbox(attribute);

      expect(element.shadowRoot?.querySelector('.icon')).toBeTruthy();
      await expect(
        animationsAfter(element, () => {
          document.body.append(document.adoptNode(element));
        }),
      ).resolves.toEqual([]);
    });
  }
});

/** A box with `attributes` set, connected to `parent` and drawn. */
async function drawnCheckbox(
  attributes: readonly string[] = [],
  parent: HTMLElement = document.body,
): Promise<Checkbox> {
  const element = document.createElement('mx-checkbox');

  for (const attribute of attributes) {
    element.toggleAttribute(attribute, true);
  }

  parent.append(element);
  await nextFrame();
  await nextFrame();

  return element;
}

describe('#741: the reveal of a change of the mark', () => {
  /** The names of the running animations of the box's mark. */
  function runningReveals(element: Checkbox): string[] {
    return getIcon(element)
      .getAnimations()
      .filter(({ playState }) => playState === 'running')
      .map((animation) => (animation as CSSAnimation).animationName);
  }

  it('should play the check reveal when a drawn box is checked', async () => {
    const element = await drawnCheckbox();

    element.checked = true;

    expect(runningReveals(element)).toEqual(['check-reveal']);
  });

  it('should play the indeterminate reveal when a drawn checked box becomes indeterminate', async () => {
    const element = await drawnCheckbox(['checked']);

    element.indeterminate = true;

    expect(runningReveals(element)).toEqual(['indeterminate-reveal']);
  });

  it('should play the check reveal when a drawn checked box stops being indeterminate', async () => {
    const element = await drawnCheckbox(['checked', 'indeterminate']);

    element.indeterminate = false;

    expect(runningReveals(element)).toEqual(['check-reveal']);
  });
});

describe('#741: the mark at rest when a hidden box returns', () => {
  /**
   * The animations of `element`'s root from the frame where `hidden` has no
   * `display: none` again, after `change` ran while it had one.
   */
  async function animationsOnReturn(
    element: Checkbox,
    hidden: HTMLElement,
    change: () => void,
  ): Promise<string[]> {
    hidden.style.display = 'none';
    await nextFrame();
    change();
    await nextFrame();
    await nextFrame();

    return await animationsAfter(element, () => {
      hidden.style.removeProperty('display');
    });
  }

  for (const attribute of ['checked', 'indeterminate']) {
    it(`should run no animation on a box set ${attribute} under its own display: none when it shows again`, async () => {
      const element = await drawnCheckbox();

      await expect(
        animationsOnReturn(element, element, () => {
          element.toggleAttribute(attribute, true);
        }),
      ).resolves.toEqual([]);
    });

    it(`should run no animation on a box set ${attribute} under its parent's display: none when it shows again`, async () => {
      const parent = document.createElement('div');
      document.body.append(parent);
      const element = await drawnCheckbox([], parent);

      await expect(
        animationsOnReturn(element, parent, () => {
          element.toggleAttribute(attribute, true);
        }),
      ).resolves.toEqual([]);
    });
  }

  for (const attribute of ['checked', 'indeterminate']) {
    it(`should run no animation on a box whose reveal of ${attribute} has ended when it is hidden and shown again`, async () => {
      const element = await drawnCheckbox();
      const revealEnded = new Promise((resolve) => {
        getIcon(element).addEventListener('animationend', resolve, {
          once: true,
        });
      });
      element.toggleAttribute(attribute, true);
      await revealEnded;

      await expect(
        animationsOnReturn(element, element, () => {}),
      ).resolves.toEqual([]);
    });
  }
});

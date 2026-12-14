import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import type Checkbox from '../../src/checkbox/checkbox.ts';
import '../../src/checkbox/checkbox.ts';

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
 * The glyph's resting clip-path with the reveal animation suppressed.
 *
 * The check and indeterminate glyphs are revealed by a keyframe animation, so
 * the selected state must declare its own revealed appearance rather than lean
 * on `forwards` to hold the final frame — otherwise a checked box paints empty
 * anywhere the animation does not run (`prefers-reduced-motion`, print). This
 * cancels the animations to observe the state the CSS describes on its own.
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

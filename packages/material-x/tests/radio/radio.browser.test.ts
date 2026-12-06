import { describe, expect, it } from 'vitest';
import type Radio from '../../src/radio/radio.ts';
import '../../src/radio/radio.ts';

/**
 * `mx-radio` deltas only. The states, focus, keys, activation, its inert
 * checked activation and form participation shared with `mx-checkbox` and
 * `mx-switch` are covered once in
 * `tests/core/elements/CheckableCore.browser.test.ts`, and its accessibility in
 * `tests/core/elements/CheckableCore-a11y.browser.test.ts`.
 */
function createRadio(name?: string): Radio {
  const element = document.createElement('mx-radio');

  if (name !== undefined) {
    element.setAttribute('name', name);
  }

  document.body.append(element);
  return element;
}

describe('mx-radio grouping', () => {
  /**
   * `mx-radio` is a controlled component: single-selection is the host
   * application's job. Each radio is its own control, so native radio
   * grouping doesn't apply, and two same-named radios staying
   * checked together is the documented contract, not a defect. See
   * `src/radio/spec-consistency.md`.
   */
  it('should not deselect a same-named sibling when another is checked', () => {
    const first = createRadio('choice');
    const second = createRadio('choice');
    first.toggleAttribute('checked', true);

    second.toggleAttribute('checked', true);

    expect(first.checked).toBe(true);
    expect(second.checked).toBe(true);
  });

  it('should not deselect a same-named sibling on user activation', () => {
    const first = createRadio('choice');
    const second = createRadio('choice');
    first.toggleAttribute('checked', true);

    second.click();

    expect(first.checked).toBe(true);
  });

  it('should submit every checked same-named radio in the form data', () => {
    const form = document.createElement('form');
    const first = createRadio('choice');
    const second = createRadio('choice');
    first.setAttribute('value', 'a');
    second.setAttribute('value', 'b');
    first.toggleAttribute('checked', true);
    second.toggleAttribute('checked', true);
    form.append(first, second);
    document.body.append(form);

    expect([...new FormData(form).getAll('choice')]).toEqual(['a', 'b']);
  });
});

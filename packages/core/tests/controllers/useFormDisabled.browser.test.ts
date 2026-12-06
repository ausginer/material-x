import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import {
  useFormDisabled,
  type FormDisabledCallback,
} from '../../src/controllers/useFormDisabled.ts';
import { ControlledElement } from '../../src/element.ts';
import { cleanupDOM, host } from '../browser.ts';

class FormElement extends ControlledElement {
  static formAssociated = true;
}

function createControl(callback: FormDisabledCallback): ControlledElement {
  return host((h) => {
    useFormDisabled(h, callback);
  }, FormElement);
}

afterEach(() => {
  cleanupDOM();
});

describe('useFormDisabled', () => {
  it("should pass the state of the element's own disabled attribute", () => {
    const callback: Mock<FormDisabledCallback> = vi.fn();
    const el = createControl(callback);
    document.body.append(el);

    el.setAttribute('disabled', '');
    el.removeAttribute('disabled');

    expect(callback.mock.calls).toEqual([[true], [false]]);
  });

  it('should pass the state that a fieldset around the element gives', () => {
    const callback: Mock<FormDisabledCallback> = vi.fn();
    const fieldset = document.createElement('fieldset');
    const el = createControl(callback);
    fieldset.append(el);
    document.body.append(fieldset);

    fieldset.disabled = true;
    fieldset.disabled = false;

    expect(callback.mock.calls).toEqual([[true], [false]]);
  });

  it("should not run for a fieldset that the element isn't in", () => {
    const callback: Mock<FormDisabledCallback> = vi.fn();
    const fieldset = document.createElement('fieldset');
    const el = createControl(callback);
    document.body.append(fieldset, el);

    fieldset.disabled = true;

    expect(callback).not.toHaveBeenCalled();
  });
});

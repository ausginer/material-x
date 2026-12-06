import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import {
  useFormReset,
  type FormResetCallback,
} from '../../src/controllers/useFormReset.ts';
import { ControlledElement } from '../../src/element.ts';
import { cleanupDOM, host } from '../browser.ts';

class FormElement extends ControlledElement {
  static formAssociated = true;
}

function createControl(callback: FormResetCallback): ControlledElement {
  return host((h) => {
    useFormReset(h, callback);
  }, FormElement);
}

afterEach(() => {
  cleanupDOM();
});

describe('useFormReset', () => {
  it("should run once when the element's form is reset", () => {
    const callback: Mock<FormResetCallback> = vi.fn();
    const form = document.createElement('form');
    form.append(createControl(callback));
    document.body.append(form);

    form.reset();

    expect(callback).toHaveBeenCalledOnce();
  });

  it("should not run when a form that the element isn't in is reset", () => {
    const callback: Mock<FormResetCallback> = vi.fn();
    const form = document.createElement('form');
    document.body.append(form, createControl(callback));

    form.reset();

    expect(callback).not.toHaveBeenCalled();
  });
});

import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import {
  useFormStateRestore,
  type FormStateRestoreCallback,
} from '../../src/controllers/useFormStateRestore.ts';
import { ControlledElement } from '../../src/element.ts';
import { cleanupDOM, host } from '../browser.ts';

class FormElement extends ControlledElement {
  static formAssociated = true;
}

function createControl(callback: FormStateRestoreCallback): ControlledElement {
  return host((h) => {
    useFormStateRestore(h, callback);
  }, FormElement);
}

afterEach(() => {
  cleanupDOM();
});

describe('useFormStateRestore', () => {
  it.each(['restore', 'autocomplete'] as const)(
    'should run once with the state and the mode "%s"',
    (mode) => {
      const callback: Mock<FormStateRestoreCallback> = vi.fn();
      const control = createControl(callback);
      document.body.append(control);

      control.formStateRestoreCallback('state', mode);

      expect(callback.mock.calls).toEqual([['state', mode]]);
    },
  );

  it('should not run when the form is reset', () => {
    const callback: Mock<FormStateRestoreCallback> = vi.fn();
    const form = document.createElement('form');
    form.append(createControl(callback));
    document.body.append(form);

    form.reset();

    expect(callback).not.toHaveBeenCalled();
  });
});

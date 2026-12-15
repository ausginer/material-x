import { describe, expect, it } from 'vitest';
import { useClickActivation } from '../../src/controllers/useClickActivation.ts';
import { useFormActivation } from '../../src/controllers/useFormActivation.ts';
import { ControlledElement } from '../../src/element.ts';
import { host } from '../browser.ts';

/** A plain form-associated host with the `type` field that `Typeable` adds. */
class FormButton extends ControlledElement {
  static readonly formAssociated = true;
  type: string | null = null;
}

type Fixture = Readonly<{
  element: FormButton;
  /** The host's native button, in its shadow tree. */
  button: HTMLButtonElement;
  form: HTMLFormElement;
  input: HTMLInputElement;
  /** The submitter of each `submit` event that the form receives. */
  submitters: Array<HTMLElement | null>;
}>;

/**
 * A host of `type` in a form, with a native button in its shadow tree, as a
 * component has. `beforeConnect` runs on the host before it connects.
 */
function setup(
  type: string | null,
  beforeConnect?: (element: FormButton) => void,
): Fixture {
  let button!: HTMLButtonElement;
  const element = host<FormButton>((instance) => {
    button = instance
      .attachShadow({ mode: 'open' })
      .appendChild(document.createElement('button'));
    useClickActivation(instance, button);
    useFormActivation(instance, button);
  }, FormButton);
  beforeConnect?.(element);
  const form = document.createElement('form');
  const input = document.createElement('input');
  const submitters: Array<HTMLElement | null> = [];

  element.type = type;
  input.defaultValue = 'initial';
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitters.push(event.submitter);
  });
  form.append(input, element);
  document.body.append(form);
  input.value = 'changed';

  return { element, button, form, input, submitters };
}

function cancel(event: Event): void {
  event.preventDefault();
}

describe('useFormActivation', () => {
  it('should submit the form with the host as the submitter by default', () => {
    const { element, submitters } = setup(null);

    element.click();

    expect(submitters).toStrictEqual([element]);
  });

  it('should reset the form when the type is reset', () => {
    const { element, input, submitters } = setup('reset');

    element.click();

    expect({ value: input.value, submits: submitters.length }).toStrictEqual({
      value: 'initial',
      submits: 0,
    });
  });

  it('should neither submit nor reset the form when the type is button', () => {
    const { element, input, submitters } = setup('button');

    element.click();

    expect({ value: input.value, submits: submitters.length }).toStrictEqual({
      value: 'changed',
      submits: 0,
    });
  });

  it('should not submit the form for a click that a consumer cancelled first', () => {
    const { element, submitters } = setup(null, (target) => {
      target.addEventListener('click', cancel);
    });

    element.click();

    expect(submitters).toStrictEqual([]);
  });

  it("should not submit the form for a host's click that a listener added after the connection cancelled", () => {
    const { element, submitters } = setup(null);
    element.addEventListener('click', cancel);

    element.click();

    expect(submitters).toStrictEqual([]);
  });

  it("should not submit the form for a button's click that a listener added after the connection cancelled", () => {
    const { element, button, submitters } = setup(null);
    element.addEventListener('click', cancel);

    button.click();

    expect(submitters).toStrictEqual([]);
  });

  it('should not submit the form for a click that a listener added after a move cancelled', () => {
    const { element, form, submitters } = setup(null);
    element.remove();
    form.append(element);
    element.addEventListener('click', cancel);

    element.click();

    expect(submitters).toStrictEqual([]);
  });

  it("should name another button as the submitter of the form's next submission after a refused one", () => {
    const { element, form, input, submitters } = setup(null);
    const other = document.createElement('button');
    form.append(other);
    input.required = true;
    input.value = '';

    element.click();
    input.value = 'changed';
    other.click();

    expect(submitters).toStrictEqual([other]);
  });
});

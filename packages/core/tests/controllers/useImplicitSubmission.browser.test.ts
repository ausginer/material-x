import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { useClickActivation } from '../../src/controllers/useClickActivation.ts';
import { useFormActivation } from '../../src/controllers/useFormActivation.ts';
import { useImplicitSubmission } from '../../src/controllers/useImplicitSubmission.ts';
import { ControlledElement } from '../../src/element.ts';
import { host } from '../browser.ts';

/** A plain form-associated host with the `type` field that `Typeable` adds. */
class FormHost extends ControlledElement {
  static readonly formAssociated = true;
  type: string | null = null;
}

/** A host of the hook, whose `<input>` is in its shadow tree. */
function createField(): FormHost {
  return host<FormHost>((instance) => {
    const input = document.createElement('input');
    instance.attachShadow({ mode: 'open', delegatesFocus: true }).append(input);
    useImplicitSubmission(instance, input);
  }, FormHost);
}

/** A host of `useFormActivation`, under a name that no package has. */
function createButton(type: string | null = null): FormHost {
  const element = host<FormHost>((instance) => {
    const button = document.createElement('button');
    instance.attachShadow({ mode: 'open' }).append(button);
    useClickActivation(instance, button);
    useFormActivation(instance, button);
  }, FormHost);
  element.type = type;
  return element;
}

function createInput(type: string): HTMLInputElement {
  const input = document.createElement('input');
  input.type = type;
  return input;
}

type Fixture = Readonly<{
  form: HTMLFormElement;
  /** The submitter of each `submit` event that the form receives. */
  submitters: Array<HTMLElement | null>;
}>;

function createForm(...controls: readonly HTMLElement[]): Fixture {
  const form = document.createElement('form');
  const submitters: Array<HTMLElement | null> = [];
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitters.push(event.submitter);
  });
  form.append(...controls);
  document.body.append(form);
  return { form, submitters };
}

/**
 * Presses `keys` in `field`, and waits for a task that is set after the
 * hook's own, which timers of one delay run in order.
 */
async function press(field: HTMLElement, keys = '{Enter}'): Promise<void> {
  field.focus();
  await userEvent.keyboard(keys);
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });
}

function cancelEnter(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault();
  }
}

describe('useImplicitSubmission', () => {
  it('should submit through a host of useFormActivation without a type at Enter', async () => {
    const field = createField();
    const button = createButton();
    const { submitters } = createForm(field, createField(), button);

    await press(field);

    expect(submitters).toStrictEqual([button]);
  });

  it('should press the first submit button in the order of the document, past the buttons of the other types', async () => {
    const field = createField();
    const button = createButton('submit');
    const { submitters } = createForm(
      createButton('button'),
      createButton('reset'),
      button,
      field,
      document.createElement('button'),
    );

    await press(field);

    expect(submitters).toStrictEqual([button]);
  });

  it('should submit nothing at another key', async () => {
    const field = createField();
    const { submitters } = createForm(field, createButton());

    await press(field, 'a');

    expect(submitters).toStrictEqual([]);
  });

  it('should submit at Enter with Shift', async () => {
    const field = createField();
    const button = createButton();
    const { submitters } = createForm(field, button);

    await press(field, '{Shift>}{Enter}{/Shift}');

    expect(submitters).toStrictEqual([button]);
  });

  it('should submit nothing when a listener above the form prevents the keypress', async () => {
    const field = createField();
    const { form, submitters } = createForm(field, createButton());
    const parent = document.createElement('div');
    document.body.append(parent);
    parent.append(form);
    parent.addEventListener('keypress', cancelEnter);

    await press(field);

    expect(submitters).toStrictEqual([]);
  });

  it('should submit when a listener stops the propagation of the keys', async () => {
    const field = createField();
    const button = createButton();
    const { form, submitters } = createForm(field, button);
    for (const type of ['keydown', 'keypress']) {
      form.addEventListener(type, (event) => {
        event.stopPropagation();
      });
    }

    await press(field);

    expect(submitters).toStrictEqual([button]);
  });

  it('should click nothing when a listener of the key takes the form out of the document', async () => {
    const field = createField();
    const button = document.createElement('button');
    const { form } = createForm(field, button);
    let clicks = 0;
    button.addEventListener('click', () => {
      clicks += 1;
    });
    form.addEventListener('keypress', () => {
      form.remove();
    });

    await press(field);

    expect(clicks).toBe(0);
  });

  it('should submit without a submitter when the host is the one text field of a form without a submit button', async () => {
    const field = createField();
    const { submitters } = createForm(field, createButton('button'));

    await press(field);

    expect(submitters).toStrictEqual([null]);
  });

  it('should submit nothing without a submit button beside another host of the hook', async () => {
    const field = createField();
    const { submitters } = createForm(field, createField());

    await press(field);

    expect(submitters).toStrictEqual([]);
  });

  it('should submit without a submit button beside a host of the hook whose target is hidden', async () => {
    const field = createField();
    const other = createField();
    other.shadowRoot!.querySelector('input')!.hidden = true;
    const { submitters } = createForm(field, other);

    await press(field);

    expect(submitters).toStrictEqual([null]);
  });

  it('should submit without a submit button beside a form-associated element of the type text that is neither an input nor a host of the hook', async () => {
    const field = createField();
    const other = host<FormHost>(() => {}, FormHost);
    other.type = 'text';
    const { submitters } = createForm(field, other);

    await press(field);

    expect(submitters).toStrictEqual([null]);
  });

  it.each(['text', 'search', 'tel', 'url', 'email', 'password', 'number'])(
    'should submit nothing without a submit button beside a native input of the type %s',
    async (type) => {
      const field = createField();
      const { submitters } = createForm(field, createInput(type));

      await press(field);

      expect(submitters).toStrictEqual([]);
    },
  );

  it.each(['checkbox', 'date', 'time', 'color', 'range', 'hidden'])(
    'should submit without a submit button beside a native input of the type %s',
    async (type) => {
      const field = createField();
      const { submitters } = createForm(field, createInput(type));

      await press(field);

      expect(submitters).toStrictEqual([null]);
    },
  );
});

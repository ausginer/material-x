import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/slider/slider.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';

/** Enter in a text field submits its form as a native text field's does (#1135). */

const FIELD = '<mx-text-field></mx-text-field>';

type Fixture = Readonly<{
  form: HTMLFormElement;
  /** The form's first element, in which the rows press the key. */
  field: HTMLElement;
  /** Each `change`, `click` and `submit` at the form, with its element. */
  events: string[];
}>;

function createForm(html: string): Fixture {
  const form = document.createElement('form');
  const events: string[] = [];
  form.innerHTML = html;
  document.body.append(form);
  form.addEventListener('change', () => {
    events.push('change');
  });
  form.addEventListener('click', ({ target }) => {
    events.push(`click ${(target as Element).localName}`);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    events.push(`submit by ${event.submitter?.localName ?? 'nothing'}`);
  });
  return { form, field: form.firstElementChild as HTMLElement, events };
}

/**
 * A task that is set after the field's own, which timers of one delay run in
 * order.
 */
async function nextTask(): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });
}

async function press(field: HTMLElement, keys = '{Enter}'): Promise<void> {
  field.focus();
  await userEvent.keyboard(keys);
  await nextTask();
}

function cancelEnter(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault();
  }
}

describe("mx-text-field's Enter in a form", () => {
  describe.each([
    ['button', '<button>Go</button>'],
    ['mx-button', '<mx-button>Go</mx-button>'],
    ['mx-icon-button', '<mx-icon-button aria-label="Go"></mx-icon-button>'],
  ])('with a submit button %s', (tag, button) => {
    it.each([
      ['one field', FIELD],
      ['two fields', FIELD + FIELD],
    ])(
      'should fire change, click the button and submit by it, with %s',
      async (_, fields) => {
        const { field, events } = createForm(fields + button);

        await press(field, 'a{Enter}');

        expect(events).toStrictEqual([
          'change',
          `click ${tag}`,
          `submit by ${tag}`,
        ]);
      },
    );
  });

  it.each([
    ['no type', ''],
    ['the type submit', 'type="submit"'],
    ['a type that names none', 'type="other"'],
  ])(
    'should submit through an mx-button with %s beside two fields',
    async (_, type) => {
      const { field, events } = createForm(
        `${FIELD}${FIELD}<mx-button ${type}>Go</mx-button>`,
      );

      await press(field);

      expect(events).toStrictEqual(['click mx-button', 'submit by mx-button']);
    },
  );

  it.each(['button', 'reset'])(
    'should neither press nor submit through an mx-button of the type %s beside two fields',
    async (type) => {
      const { field, events } = createForm(
        `${FIELD}${FIELD}<mx-button type="${type}">Go</mx-button>`,
      );

      await press(field);

      expect(events).toStrictEqual([]);
    },
  );

  it('should submit through the first of two submit buttons', async () => {
    const { field, events } = createForm(
      `${FIELD}<mx-button>Go</mx-button><button>Other</button>`,
    );

    await press(field);

    expect(events).toStrictEqual(['click mx-button', 'submit by mx-button']);
  });

  it.each([
    ['button', '<button disabled>Go</button>'],
    ['mx-button', '<mx-button disabled>Go</mx-button>'],
    [
      'mx-button of a disabled button group',
      '<mx-button-group disabled><mx-button>Go</mx-button></mx-button-group>',
    ],
  ])(
    'should submit nothing when the first submit button is a disabled %s',
    async (_, button) => {
      const { field, events } = createForm(
        `${FIELD}${button}<button>Other</button>`,
      );

      await press(field);

      expect(events).toStrictEqual([]);
    },
  );

  it("should submit nothing when a listener of the page cancels the button's click", async () => {
    const { form, field, events } = createForm(
      `${FIELD}<mx-button>Go</mx-button>`,
    );
    form.addEventListener('click', (event) => {
      event.preventDefault();
    });

    await press(field);

    expect(events).toStrictEqual(['click mx-button']);
  });

  it('should submit at Enter with Shift', async () => {
    const { field, events } = createForm(`${FIELD}<mx-button>Go</mx-button>`);

    await press(field, '{Shift>}{Enter}{/Shift}');

    expect(events).toStrictEqual(['click mx-button', 'submit by mx-button']);
  });

  // The two events are dispatched, because Playwright's key fires no
  // `keypress` for Control with Enter in Chromium.
  it.each([
    [
      'submit nothing at a keypress of Control with Enter whose charCode is 10',
      { ctrlKey: true, charCode: 10 },
      [],
    ],
    [
      'submit at a keypress of Enter whose charCode is 13',
      { charCode: 13 },
      ['click mx-button', 'submit by mx-button'],
    ],
  ])('should %s', async (_, init, expected) => {
    const { field, events } = createForm(`${FIELD}<mx-button>Go</mx-button>`);

    field.shadowRoot!.querySelector('.input')!.dispatchEvent(
      new KeyboardEvent('keypress', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        composed: true,
        ...init,
      }),
    );
    await nextTask();

    expect(events).toStrictEqual(expected);
  });

  it('should submit without a submit button when the form has no other text field', async () => {
    const { field, events } = createForm(FIELD);

    await press(field);

    expect(events).toStrictEqual(['submit by nothing']);
  });

  it('should submit without a submit button beside a checkbox and a native date input', async () => {
    const { field, events } = createForm(
      `${FIELD}<input type="checkbox"><input type="date">`,
    );

    await press(field);

    expect(events).toStrictEqual(['submit by nothing']);
  });

  it.each([
    ['a second mx-text-field', FIELD],
    ['a disabled native text field', '<input disabled>'],
  ])(
    'should submit nothing without a submit button beside %s',
    async (_, other) => {
      const { field, events } = createForm(FIELD + other);

      await press(field);

      expect(events).toStrictEqual([]);
    },
  );

  it.each(['keydown', 'keypress'] as const)(
    'should submit nothing when a listener on the form prevents the %s',
    async (type) => {
      const { form, field, events } = createForm(
        `${FIELD}<mx-button>Go</mx-button>`,
      );
      form.addEventListener(type, cancelEnter);

      await press(field);

      expect(events).toStrictEqual([]);
    },
  );

  it.each([
    ['isComposing', { isComposing: true }],
    ['the keyCode 229', { keyCode: 229 }],
  ])(
    'should submit nothing at the keydown of an input method, with %s',
    async (_, init) => {
      const { field, events } = createForm(`${FIELD}<mx-button>Go</mx-button>`);

      field.shadowRoot!.querySelector('.input')!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
          composed: true,
          ...init,
        }),
      );
      await nextTask();

      expect(events).toStrictEqual([]);
    },
  );
});

describe("mx-multiline-text-field's Enter in a form", () => {
  it('should start a new line and submit nothing', async () => {
    const { field, events } = createForm(
      '<mx-multiline-text-field></mx-multiline-text-field><mx-button>Go</mx-button>',
    );

    await press(field, 'a{Enter}');

    expect({
      value: (field as HTMLElementTagNameMap['mx-multiline-text-field']).value,
      events,
    }).toStrictEqual({ value: 'a\n', events: [] });
  });
});

describe("mx-slider's Enter in a form", () => {
  it('should submit nothing', async () => {
    const { field, events } = createForm(
      '<mx-slider></mx-slider><mx-button>Go</mx-button>',
    );

    await press(field);

    expect(events).toStrictEqual([]);
  });
});

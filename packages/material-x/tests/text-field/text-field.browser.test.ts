import { beforeAll, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import {
  capture,
  nextFrame,
  nextPaint,
  pixels,
  settleAnimations,
} from '../browser.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';

type FieldTag = 'mx-text-field' | 'mx-multiline-text-field';
type FieldElement = HTMLElement & {
  isPopulated: boolean;
  value: string | null;
};
type InternalFieldElement = HTMLInputElement | HTMLTextAreaElement;

const FIELD_TAGS = ['mx-text-field', 'mx-multiline-text-field'] as const;

function createField(tag: FieldTag): FieldElement {
  return document.createElement(tag);
}

function getInput(field: HTMLElement): InternalFieldElement {
  const input = field.shadowRoot!.querySelector<
    HTMLInputElement | HTMLTextAreaElement
  >('.input');

  if (!input) {
    throw new Error('Missing internal text field');
  }

  return input;
}

function addSlottedContent(
  field: HTMLElement,
  slot: string,
  text = slot,
): HTMLElement {
  const element = document.createElement('span');
  element.slot = slot;
  element.textContent = text;
  field.append(element);
  return element;
}

/**
 * The slot rows find each slot and supporting row by `part`, which no
 * stylesheet rule selects, so a slot whose class disagrees with its stylesheet
 * fails the rule's assertion rather than the lookup. `.notched-outline` and
 * `.input` are found by class; no selector beside `:has-slotted` names either.
 */
function getShadowElement(field: HTMLElement, selector: string): HTMLElement {
  const element = field.shadowRoot!.querySelector<HTMLElement>(selector);

  if (!element) {
    throw new Error(`Missing internal text field element ${selector}`);
  }

  return element;
}

/**
 * Slots a box of fixed inline size, so every column the slot's presence opens
 * has an integer width and the geometry compares exactly.
 */
function addSlottedBox(field: HTMLElement, slot: string): HTMLElement {
  const element = document.createElement('span');
  element.slot = slot;
  element.style.display = 'inline-block';
  element.style.inlineSize = '24px';
  element.style.blockSize = '24px';
  field.append(element);
  return element;
}

/** The inline offset of the internal field's start from the host's start. */
function getInputStart(field: HTMLElement): number {
  return (
    getInput(field).getBoundingClientRect().left -
    field.getBoundingClientRect().left
  );
}

/** The inline offset of the internal field's end from the host's end. */
function getInputEnd(field: HTMLElement): number {
  return (
    field.getBoundingClientRect().right -
    getInput(field).getBoundingClientRect().right
  );
}

const SLOT_TOKENS = [
  'container.icon.padding.inline',
  'container.padding.inline',
  'input-text.prefix.gap',
  'input-text.suffix.gap',
  'supporting-text.row-gap',
] as const;

type SlotTokenValues = Readonly<Record<(typeof SLOT_TOKENS)[number], number>>;

describe.each(FIELD_TAGS)('%s slotted content', (tag) => {
  let tokens: SlotTokenValues;

  beforeAll(async () => {
    const { values } = await commands.resolveTokenContract({
      contract: 'text-field.default',
      state: 'default',
      tokens: SLOT_TOKENS,
    });

    tokens = Object.fromEntries(
      SLOT_TOKENS.map((token) => [token, pixels(values[token]!)]),
    );
  }, 120_000);

  async function renderField(): Promise<FieldElement> {
    const field = createField(tag);
    document.body.append(field);
    await nextFrame();
    return field;
  }

  it('should open the lead column with the icon padding and gap while lead has content', async () => {
    const field = await renderField();
    const empty = getInputStart(field);
    const lead = getShadowElement(field, '[part=lead]');
    const content = addSlottedBox(field, 'lead');

    await nextFrame();

    expect(lead.getBoundingClientRect().width).toBe(
      content.getBoundingClientRect().width,
    );
    expect(getInputStart(field)).toBe(
      tokens['container.icon.padding.inline'] +
        content.getBoundingClientRect().width +
        tokens['container.padding.inline'],
    );

    content.remove();
    await nextFrame();

    expect(getInputStart(field)).toBe(empty);
  });

  it('should open the trail column with the icon padding and gap while trail has content', async () => {
    const field = await renderField();
    const empty = getInputEnd(field);
    const trail = getShadowElement(field, '[part=trail]');
    const content = addSlottedBox(field, 'trail');

    await nextFrame();

    expect(trail.getBoundingClientRect().width).toBe(
      content.getBoundingClientRect().width,
    );
    expect(getInputEnd(field)).toBe(
      tokens['container.icon.padding.inline'] +
        content.getBoundingClientRect().width +
        tokens['container.padding.inline'],
    );

    content.remove();
    await nextFrame();

    expect(getInputEnd(field)).toBe(empty);
  });

  it('should open the prefix column with the prefix gap while prefix has content', async () => {
    const field = await renderField();
    const empty = getInputStart(field);
    const prefix = getShadowElement(field, '[part=prefix]');
    const content = addSlottedBox(field, 'prefix');

    await nextFrame();

    expect(prefix.getBoundingClientRect().width).toBe(
      content.getBoundingClientRect().width,
    );
    expect(getInputStart(field)).toBe(
      tokens['container.padding.inline'] +
        content.getBoundingClientRect().width +
        tokens['input-text.prefix.gap'],
    );

    content.remove();
    await nextFrame();

    expect(getInputStart(field)).toBe(empty);
  });

  it('should open the suffix column with the suffix gap while suffix has content', async () => {
    const field = await renderField();
    const empty = getInputEnd(field);
    const suffix = getShadowElement(field, '[part=suffix]');
    const content = addSlottedBox(field, 'suffix');

    await nextFrame();

    expect(suffix.getBoundingClientRect().width).toBe(
      content.getBoundingClientRect().width,
    );
    expect(getInputEnd(field)).toBe(
      tokens['container.padding.inline'] +
        content.getBoundingClientRect().width +
        tokens['input-text.suffix.gap'],
    );

    content.remove();
    await nextFrame();

    expect(getInputEnd(field)).toBe(empty);
  });

  it.each(['support', 'counter'])(
    'should open the supporting row below the row gap while %s has content',
    async (slot) => {
      const field = await renderField();
      const empty = field.getBoundingClientRect().height;
      const container = getShadowElement(field, '.notched-outline');
      const row = getShadowElement(field, `[part=${slot}]`);
      const rowSlot = getShadowElement(field, `[part=${slot}] slot`);
      const content = addSlottedContent(field, slot);

      await nextFrame();

      expect(row.getBoundingClientRect().height).toBe(
        rowSlot.getBoundingClientRect().height,
      );
      expect(
        row.getBoundingClientRect().top -
          container.getBoundingClientRect().bottom,
      ).toBe(tokens['supporting-text.row-gap']);

      content.remove();
      await nextFrame();

      expect(field.getBoundingClientRect().height).toBe(empty);
    },
  );
});

describe.each(FIELD_TAGS)('%s', (tag) => {
  it('should restore slot label fallback after aria-labelledby removal', async () => {
    const field = createField(tag);

    addSlottedContent(field, 'label', 'Field label');
    field.setAttribute('aria-labelledby', 'external-label');
    document.body.append(field);

    await nextFrame();

    const input = getInput(field);

    expect(input.getAttribute('aria-labelledby')).toBe('external-label');

    field.removeAttribute('aria-labelledby');

    await nextFrame();

    expect(input.getAttribute('aria-labelledby')).toBe('label');
  });

  it('should restore support and counter fallback after aria-describedby removal', async () => {
    const field = createField(tag);

    addSlottedContent(field, 'support', 'Supporting text');
    addSlottedContent(field, 'counter', '1/10');
    field.setAttribute('aria-describedby', 'external-description');
    const external = document.createElement('p');
    external.id = 'external-description';
    document.body.append(external, field);

    await nextFrame();

    const input = getInput(field);

    expect(input.ariaDescribedByElements).toEqual([external]);

    field.removeAttribute('aria-describedby');

    await nextFrame();

    expect(input.getAttribute('aria-describedby')).toBe('support counter');
  });

  it('should restore slot label fallback after aria-labelledby is removed while disconnected', async () => {
    const field = createField(tag);

    addSlottedContent(field, 'label', 'Field label');
    field.setAttribute('aria-labelledby', 'external-label');
    document.body.append(field);

    await nextFrame();

    const input = getInput(field);

    expect(input.getAttribute('aria-labelledby')).toBe('external-label');

    field.remove();
    field.removeAttribute('aria-labelledby');

    await nextFrame();

    document.body.append(field);

    await nextFrame();

    expect(input.getAttribute('aria-labelledby')).toBe('label');
  });

  it('should restore support and counter fallback after aria-describedby is removed while disconnected', async () => {
    const field = createField(tag);

    addSlottedContent(field, 'support', 'Supporting text');
    addSlottedContent(field, 'counter', '1/10');
    field.setAttribute('aria-describedby', 'external-description');
    const external = document.createElement('p');
    external.id = 'external-description';
    document.body.append(external, field);

    await nextFrame();

    const input = getInput(field);

    expect(input.ariaDescribedByElements).toEqual([external]);

    field.remove();
    field.removeAttribute('aria-describedby');

    await nextFrame();

    document.body.append(field);

    await nextFrame();

    expect(input.getAttribute('aria-describedby')).toBe('support counter');
  });

  it('should remove fallback aria-describedby when related slots become empty', async () => {
    const field = createField(tag);
    const support = addSlottedContent(field, 'support', 'Supporting text');
    const counter = addSlottedContent(field, 'counter', '1/10');

    document.body.append(field);

    await nextFrame();

    const input = getInput(field);

    expect(input.getAttribute('aria-describedby')).toBe('support counter');

    support.remove();
    counter.remove();

    await nextFrame();

    expect(input.hasAttribute('aria-describedby')).toBeFalsy();
  });

  it('should update slot label fallback as label content is added and removed', async () => {
    const field = createField(tag);

    document.body.append(field);

    await nextFrame();

    const input = getInput(field);

    expect(input.hasAttribute('aria-labelledby')).toBeFalsy();

    const label = addSlottedContent(field, 'label', 'Field label');

    await nextFrame();

    expect(input.getAttribute('aria-labelledby')).toBe('label');

    label.remove();

    await nextFrame();

    expect(input.hasAttribute('aria-labelledby')).toBeFalsy();
  });

  it('should keep populated state in sync for value setter and input events', async () => {
    const field = createField(tag);

    document.body.append(field);

    await nextFrame();

    const input = getInput(field);

    field.value = 'filled';

    expect(field.isPopulated).toBeTruthy();

    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

    await nextFrame();

    expect(field.isPopulated).toBeFalsy();
  });

  it('should expose the original native-like input event', async () => {
    const field = createField(tag);

    document.body.append(field);

    await nextFrame();

    const input = getInput(field);
    const events: Array<
      Readonly<{ event: Event; target: EventTarget | null }>
    > = [];

    field.addEventListener('input', (event) => {
      events.push({ event, target: event.target });
    });

    const event = new InputEvent('input', {
      bubbles: true,
      composed: true,
      data: 'a',
      inputType: 'insertText',
    });
    input.dispatchEvent(event);

    expect(events).toEqual([{ event, target: field }]);
  });

  it('should bridge change from the internal field to the host', async () => {
    const field = createField(tag);

    document.body.append(field);

    await nextFrame();

    const input = getInput(field);
    const events: Event[] = [];

    field.addEventListener('change', (event) => {
      events.push(event);
    });

    const internalEvent = new Event('change', { bubbles: true });
    input.dispatchEvent(internalEvent);

    expect(events).toHaveLength(1);

    const [event] = events;

    expect(event).not.toBe(internalEvent);
    expect(event?.target).toBe(field);
    expect(event?.bubbles).toBeTruthy();
    expect(event?.composed).toBeFalsy();
    expect(event?.cancelable).toBeFalsy();
  });
});

/**
 * Parses a field named `f` inside a form, so the field upgrades with its
 * attributes as markup declares them.
 */
async function createFieldInForm(
  tag: FieldTag,
  attributes = '',
): Promise<Readonly<{ form: HTMLFormElement; field: FieldElement }>> {
  const form = document.createElement('form');
  form.innerHTML = `<${tag} name="f" ${attributes}></${tag}>`;
  document.body.append(form);

  await nextFrame();

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return { form, field: form.firstElementChild as FieldElement };
}

describe.each(FIELD_TAGS)('%s default value', (tag) => {
  it('should take its value from the value attribute at upgrade', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="initial"');

    expect([
      field.value,
      getInput(field).value,
      field.isPopulated,
      new FormData(form).get('f'),
    ]).toEqual(['initial', 'initial', true, 'initial']);
  });

  it('should submit an empty value before any edit when it has no value attribute', async () => {
    const { form } = await createFieldInForm(tag);

    expect(new FormData(form).get('f')).toBe('');
  });

  it('should follow the value attribute only until a script sets the value', async () => {
    const { field } = await createFieldInForm(tag, 'value="initial"');

    field.setAttribute('value', 'changed');
    const followed = field.value;

    field.value = 'scripted';
    field.setAttribute('value', 'ignored');

    expect([followed, field.value]).toEqual(['changed', 'scripted']);
  });

  it('should stop following the value attribute once the user edits the value', async () => {
    const { field } = await createFieldInForm(tag, 'value="initial"');

    await userEvent.click(getInput(field));
    await userEvent.keyboard('typed');
    field.setAttribute('value', 'ignored');

    expect(field.value).toBe('initialtyped');
  });

  it('should restore the value attribute on form reset after a script set the value', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="initial"');

    field.value = 'scripted';
    form.reset();

    expect([field.value, new FormData(form).get('f')]).toEqual([
      'initial',
      'initial',
    ]);
  });

  it('should restore the value attribute on form reset after the user edited the value', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="initial"');

    await userEvent.click(getInput(field));
    await userEvent.keyboard('typed');
    form.reset();

    expect([field.value, new FormData(form).get('f')]).toEqual([
      'initial',
      'initial',
    ]);
  });

  it('should reset to an empty, unpopulated value when it has no value attribute', async () => {
    const { form, field } = await createFieldInForm(tag);

    field.value = 'scripted';
    form.reset();

    expect([
      field.value,
      field.isPopulated,
      new FormData(form).get('f'),
    ]).toEqual(['', false, '']);
  });

  it('should follow the value attribute again after a form reset', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="initial"');

    field.value = 'scripted';
    form.reset();
    field.setAttribute('value', 'changed');

    expect(field.value).toBe('changed');
  });

  it('should not write the value attribute when a script sets the value', async () => {
    const { field } = await createFieldInForm(tag, 'value="initial"');

    field.value = 'scripted';

    expect(field.getAttribute('value')).toBe('initial');
  });

  it('should empty the value when the value attribute is removed while the value is clean', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="initial"');

    field.removeAttribute('value');

    expect([field.value, new FormData(form).get('f')]).toEqual(['', '']);
  });

  it('should submit an empty value when a script sets the value to null', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="initial"');

    field.value = null;
    const data = new FormData(form);

    expect([field.value, data.has('f'), data.get('f')]).toEqual(['', true, '']);
  });

  it('should restore the value attribute on form reset while disabled', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="initial"');

    field.value = 'scripted';
    field.toggleAttribute('disabled', true);
    form.reset();
    const whileDisabled = [field.value, new FormData(form).has('f')];

    field.toggleAttribute('disabled', false);

    expect([...whileDisabled, new FormData(form).get('f')]).toEqual([
      'initial',
      false,
      'initial',
    ]);
  });

  it('should fire no input or change event on form reset', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="initial"');
    const events: string[] = [];

    field.value = 'scripted';

    for (const type of ['input', 'change']) {
      field.addEventListener(type, () => {
        events.push(type);
      });
    }

    form.reset();
    await nextFrame();

    expect(events).toEqual([]);
  });

  it('should give a clone the value attribute and a clean value, not the edited value', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="initial"');

    field.value = 'scripted';

    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const clone = field.cloneNode(true) as FieldElement;
    form.append(clone);
    await nextFrame();
    const cloned = clone.value;

    clone.setAttribute('value', 'changed');

    expect([cloned, clone.value]).toEqual(['initial', 'changed']);
  });
});

/** The inner field's default value in a serialization of the field's root. */
function readSerializedDefault(field: HTMLElement): string {
  const template = document.createElement('template');
  template.innerHTML = field.shadowRoot!.getHTML();

  return template.content.querySelector<InternalFieldElement>('.input')!
    .defaultValue;
}

describe.each(FIELD_TAGS)('%s enterkeyhint (#1148)', (tag) => {
  it("should give the native field the host's enterkeyhint, follow its change and remove it with the host's", () => {
    const field = createField(tag);
    const read = () => getInput(field).getAttribute('enterkeyhint');

    field.setAttribute('enterkeyhint', 'search');
    const set = read();
    field.setAttribute('enterkeyhint', 'done');
    const changed = read();
    field.removeAttribute('enterkeyhint');

    expect([set, changed, read()]).toEqual(['search', 'done', null]);
  });

  // WebKit has the property on Apple's platforms only, so its Linux build has it
  // on no element, a native field included.
  it.skipIf(!('enterKeyHint' in HTMLElement.prototype))(
    "should give the native field the hint that a script sets on the host's enterKeyHint",
    () => {
      const field = createField(tag);

      field.enterKeyHint = 'send';

      expect(getInput(field).enterKeyHint).toBe('send');
    },
  );
});

describe.each(FIELD_TAGS)('%s default value in the root (#742)', (tag) => {
  it("should serialize the value attribute as the inner field's default value at upgrade", async () => {
    const { field } = await createFieldInForm(tag, 'value="a"');

    expect(readSerializedDefault(field)).toBe('a');
  });

  it('should serialize a change of the value attribute while the value is clean', async () => {
    const { field } = await createFieldInForm(tag, 'value="a"');

    field.setAttribute('value', 'b');

    expect(readSerializedDefault(field)).toBe('b');
  });

  it('should serialize a change of the value attribute while the value is dirty', async () => {
    const { field } = await createFieldInForm(tag, 'value="a"');

    field.value = 'x';
    field.setAttribute('value', 'b');

    expect(readSerializedDefault(field)).toBe('b');
  });

  it('should keep the value attribute in the root when a script sets the value', async () => {
    const { field } = await createFieldInForm(tag, 'value="a"');

    field.value = 'x';

    expect(readSerializedDefault(field)).toBe('a');
  });

  it('should keep the value attribute in the root when the user edits the value', async () => {
    const { field } = await createFieldInForm(tag, 'value="a"');

    await userEvent.click(getInput(field));
    await userEvent.keyboard('typed');

    expect([field.value, readSerializedDefault(field)]).toEqual([
      'atyped',
      'a',
    ]);
  });

  it('should keep the value attribute in the root through a form reset', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="a"');

    field.value = 'x';
    form.reset();

    expect(readSerializedDefault(field)).toBe('a');
  });

  it('should keep showing a dirty value when the value attribute changes, and take the attribute on a form reset', async () => {
    const { form, field } = await createFieldInForm(tag, 'value="a"');

    field.value = 'x';
    field.setAttribute('value', 'b');
    const shown = [field.value, getInput(field).value];

    form.reset();

    expect([...shown, field.value, getInput(field).value]).toEqual([
      'x',
      'x',
      'b',
      'b',
    ]);
  });

  it('should have the caret at the end of the value after the upgrade and after a change of the attribute while the value is clean', async () => {
    const { field } = await createFieldInForm(tag, 'value="Ada"');
    const input = getInput(field);
    const atUpgrade = [input.selectionStart, input.selectionEnd];

    field.setAttribute('value', 'Grace');

    expect([atUpgrade, [input.selectionStart, input.selectionEnd]]).toEqual([
      [3, 3],
      [5, 5],
    ]);
  });
});

describe('mx-text-field type change', () => {
  /** The form value of a native input after the same steps. */
  function readNativeFormValue(
    attributes: string,
    act: (input: HTMLInputElement) => void = () => {},
  ): FormDataEntryValue | null {
    const form = document.createElement('form');
    form.innerHTML = `<input name="f" ${attributes}>`;
    document.body.append(form);
    act(form.querySelector('input')!);

    return new FormData(form).get('f');
  }

  function readField(
    form: HTMLFormElement,
    field: FieldElement,
  ): readonly [
    value: string | null,
    formValue: FormDataEntryValue | null,
    populated: boolean,
  ] {
    return [
      field.value,
      new FormData(form).get('f'),
      field.matches(':state(populated)'),
    ];
  }

  it.each([
    ['value="abc" type="number"', '', false],
    ['value=" a@b.c " type="email"', 'a@b.c', true],
  ])(
    'should submit the value of a native input with %s in the markup',
    async (attributes, value, populated) => {
      const { form, field } = await createFieldInForm(
        'mx-text-field',
        attributes,
      );

      expect(readNativeFormValue(attributes)).toBe(value);
      expect(readField(form, field)).toEqual([value, value, populated]);
    },
  );

  it('should submit an empty value, as a native input does, when the type becomes number after a script set the value', async () => {
    const { form, field } = await createFieldInForm('mx-text-field');
    field.value = 'abc';
    field.setAttribute('type', 'number');

    expect(
      readNativeFormValue('', (input) => {
        input.value = 'abc';
        input.type = 'number';
      }),
    ).toBe('');
    expect(readField(form, field)).toEqual(['', '', false]);
  });

  it('should submit the text without its spaces, as a native input does, when the type becomes email after the user typed it', async () => {
    const { form, field } = await createFieldInForm('mx-text-field');
    await userEvent.click(field);
    await userEvent.keyboard(' a@b.c ');

    expect(new FormData(form).get('f')).toBe(' a@b.c ');

    field.setAttribute('type', 'email');

    expect(
      readNativeFormValue('', (input) => {
        input.value = ' a@b.c ';
        input.type = 'email';
      }),
    ).toBe('a@b.c');
    expect(readField(form, field)).toEqual(['a@b.c', 'a@b.c', true]);
  });

  // The browsers differ in the value that the native input has once the type
  // is removed, so the row compares the element with itself.
  it('should submit its value after the type is removed', async () => {
    const { form, field } = await createFieldInForm(
      'mx-text-field',
      'value="abc" type="number"',
    );
    field.removeAttribute('type');

    expect(readField(form, field)).toEqual([
      field.value,
      field.value,
      !!field.value,
    ]);
  });

  it('should fire no event and keep following the value attribute when the type changes', async () => {
    const { field } = await createFieldInForm('mx-text-field', 'value="5"');
    const events: string[] = [];

    for (const type of ['input', 'change']) {
      field.addEventListener(type, () => {
        events.push(type);
      });
    }

    field.setAttribute('type', 'number');
    field.setAttribute('value', '6');

    expect([field.value, events]).toEqual(['6', []]);
  });
});

describe('mx-multiline-text-field', () => {
  it('should grow the textarea by one line for each line typed', async () => {
    const field = createField('mx-multiline-text-field');

    document.body.append(field);

    await nextFrame();

    const textarea = getInput(field);
    const lineHeight = pixels(getComputedStyle(textarea).lineHeight);
    const oneLine = textarea.getBoundingClientRect().height;

    await userEvent.click(textarea);
    await userEvent.keyboard('first{Enter}second{Enter}third');
    await nextFrame();

    expect([textarea.value, textarea.getBoundingClientRect().height]).toEqual([
      'first\nsecond\nthird',
      oneLine + 2 * lineHeight,
    ]);
  });

  it('should grow the textarea by one line for each line of a value set through the host', async () => {
    const field = createField('mx-multiline-text-field');

    document.body.append(field);

    await nextFrame();

    const textarea = getInput(field);
    const lineHeight = pixels(getComputedStyle(textarea).lineHeight);
    const oneLine = textarea.getBoundingClientRect().height;

    field.value = 'first\nsecond\nthird\nfourth';
    await nextFrame();

    expect([
      textarea.getBoundingClientRect().height,
      textarea.scrollHeight,
    ]).toEqual([oneLine + 3 * lineHeight, 4 * lineHeight]);
  });

  it('should wrap a line that has no break opportunity within the field', async () => {
    const field = createField('mx-multiline-text-field');
    field.style.display = 'block';
    field.style.inlineSize = '300px';

    document.body.append(field);

    await nextFrame();

    const textarea = getInput(field);
    const oneLine = textarea.getBoundingClientRect().height;

    field.value = 'x'.repeat(200);
    await nextFrame();

    expect([
      textarea.scrollWidth,
      textarea.getBoundingClientRect().height > oneLine,
    ]).toEqual([textarea.clientWidth, true]);
  });

  it("should show the value attribute's line breaks after a form reset", async () => {
    const { form, field } = await createFieldInForm(
      'mx-multiline-text-field',
      'value="first&#10;second"',
    );
    const textarea = getInput(field);
    const lineHeight = pixels(getComputedStyle(textarea).lineHeight);

    field.value = 'scripted';
    form.reset();
    await nextFrame();

    expect([field.value, textarea.scrollHeight]).toEqual([
      'first\nsecond',
      2 * lineHeight,
    ]);
  });
});

describe.each(FIELD_TAGS)('%s notched outline part', (tag) => {
  it("should hold the notched outline's three sections where the template includes them", () => {
    const field = createField(tag);
    document.body.append(field);
    const outline = getShadowElement(field, '.notched-outline');

    expect([
      outline.className,
      [...outline.children].map((section) => section.localName),
      outline.querySelectorAll('*').length,
    ]).toEqual(['notched-outline', ['div', 'div', 'div'], 3]);
  });
});

describe.each([
  ['filled', false],
  ['outlined', true],
] as const)(
  'mx-text-field of the type number, %s, whose text is not a number (#819)',
  (_, isOutlined) => {
    /** Types `12e`, which the platform gives an empty value, and leaves. */
    async function renderTyped(): Promise<
      Readonly<{ form: HTMLFormElement; field: FieldElement }>
    > {
      const { form, field } = await createFieldInForm(
        'mx-text-field',
        `type="number" style="inline-size: 300px"${isOutlined ? ' outlined' : ''}`,
      );
      addSlottedContent(field, 'label', 'Weight');

      await userEvent.click(getInput(field));
      await userEvent.keyboard('12e');
      getInput(field).blur();
      await nextPaint();
      await settleAnimations(field);

      return { form, field };
    }

    it('should draw its label above the text', async () => {
      const { field } = await renderTyped();
      const label = field.querySelector('[slot=label]')!;

      expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        getInput(field).getBoundingClientRect().top,
      );
    });

    it('should have an empty value and form value, and not be populated', async () => {
      const { form, field } = await renderTyped();

      expect([
        field.value,
        new FormData(form).get('f'),
        field.matches(':state(populated)'),
      ]).toEqual(['', '', false]);
    });
  },
);

describe.each(FIELD_TAGS)('%s control over its container (#819)', (tag) => {
  it("should paint a page's background of the field part over the filled container", async () => {
    const style = document.createElement('style');
    style.textContent = `${tag}::part(field) { background: rgb(255 200 0); }`;
    const field = createField(tag);
    field.style.inlineSize = '300px';
    document.body.append(style, field);

    const { data, width, height } = await capture(field);
    const centre = (Math.floor(height / 2) * width + Math.floor(width / 2)) * 4;

    expect([...data.slice(centre, centre + 4)]).toEqual([255, 200, 0, 255]);
  });
});

function findTextbox(node: AccessibilityNode): AccessibilityNode | undefined {
  return node.role === 'textbox'
    ? node
    : node.children.map(findTextbox).find(Boolean);
}

// Firefox exposes no accessibility name to the test.
describe.runIf(server.browser === 'chromium' || server.browser === 'webkit')(
  'accessible name and description of a control (#819)',
  () => {
    describe.each(FIELD_TAGS)('%s', (tag) => {
      it.each([
        [
          'the label and the supporting text with them',
          [
            ['label', 'Weight'],
            ['support', 'In kilograms'],
          ],
          { name: 'Weight', description: 'In kilograms' },
        ],
        ['nothing without them', [], { name: '', description: '' }],
      ] as const)('should be %s', async (_, texts, expected) => {
        const field = createField(tag);
        field.id = 'field-host';

        for (const [slot, text] of texts) {
          addSlottedContent(field, slot, text);
        }

        document.body.append(field);
        await nextFrame();

        if (server.browser === 'webkit') {
          // WebKit's inspector gives no description.
          await expect(
            commands.readWebKitAccessibility(tag, '.input'),
          ).resolves.toMatchObject({ name: expected.name });
        } else {
          expect(
            findTextbox(await commands.readAccessibilityTree('#field-host')),
          ).toMatchObject(expected);
        }
      });
    });
  },
);

/** A label that needs more room than a field 300px wide has. */
const LONG_LABEL = 'A label that is as long as the whole field and then some';

describe.each(FIELD_TAGS)('%s outlined label and notch (#748)', (tag) => {
  type OutlinedInit = Readonly<{
    label: string;
    value?: string;
    /** The host's inline size, 300px by default. */
    inlineSize?: string;
    isOutlined?: boolean;
    slots?: readonly string[];
    /** The text of each slot that has one, by the slot's name. */
    texts?: Readonly<Record<string, string>>;
    parent?: HTMLElement;
  }>;

  let padding: number;
  let notchPadding: number;
  let prefixGap: number;

  beforeAll(async () => {
    const [field, outlined] = await Promise.all([
      commands.resolveTokenContract({
        contract: 'text-field.default',
        state: 'default',
        tokens: ['container.padding.inline', 'input-text.prefix.gap'],
      }),
      commands.resolveTokenContract({
        contract: 'text-field.outlined',
        state: 'default',
        tokens: ['label.populated.padding'],
      }),
    ]);

    padding = pixels(field.values['container.padding.inline']!);
    prefixGap = pixels(field.values['input-text.prefix.gap']!);
    notchPadding = pixels(outlined.values['label.populated.padding']!);
  }, 120_000);

  async function renderOutlined({
    label,
    value,
    inlineSize = '300px',
    isOutlined = true,
    slots = [],
    texts = {},
    parent = document.body,
  }: OutlinedInit): Promise<FieldElement> {
    const field = createField(tag);
    field.toggleAttribute('outlined', isOutlined);
    field.style.inlineSize = inlineSize;
    addSlottedContent(field, 'label', label);

    for (const slot of slots) {
      addSlottedBox(field, slot);
    }

    for (const [slot, text] of Object.entries(texts)) {
      addSlottedContent(field, slot, text);
    }

    if (value != null) {
      field.value = value;
    }

    parent.append(field);
    await nextPaint();

    return field;
  }

  /** The room between the notch's sides and the drawn label's. */
  function getNotchPaddings(field: HTMLElement): readonly number[] {
    const notch = getShadowElement(
      field,
      '.notched-outline > :nth-child(2)',
    ).getBoundingClientRect();
    const label = field.querySelector('[slot=label]')!.getBoundingClientRect();

    return [label.left - notch.left, notch.right - label.right];
  }

  /** The inline offset of `part`'s start from the host's start. */
  function getPartStart(field: HTMLElement, part: string): number {
    return (
      getShadowElement(field, `[part=${part}]`).getBoundingClientRect().left -
      field.getBoundingClientRect().left
    );
  }

  /** The inline offset of `part`'s end from the host's end. */
  function getPartEnd(field: HTMLElement, part: string): number {
    return (
      field.getBoundingClientRect().right -
      getShadowElement(field, `[part=${part}]`).getBoundingClientRect().right
    );
  }

  /** The inline offset of the slotted label's start from the host's start. */
  function getLabelStart(field: HTMLElement): number {
    return (
      field.querySelector('[slot=label]')!.getBoundingClientRect().left -
      field.getBoundingClientRect().left
    );
  }

  /**
   * Renders a field that takes its width from its content, in a container with
   * room for it, for each of `values`.
   */
  async function renderContentSized(
    values: ReadonlyArray<string | undefined>,
    init: OutlinedInit,
  ): Promise<readonly FieldElement[]> {
    return await Promise.all(
      values.map(async (value) => {
        const parent = document.createElement('div');
        parent.style.cssText =
          'display: flex; align-items: start; inline-size: 1000px;';
        document.body.append(parent);

        return await renderOutlined({
          ...init,
          value,
          inlineSize: 'auto',
          parent,
        });
      }),
    );
  }

  it('should fit the notch to the drawn label of a populated field', async () => {
    const [start, end] = getNotchPaddings(
      await renderOutlined({ label: 'Email', value: 'a' }),
    );

    expect(start).toBeCloseTo(notchPadding, 1);
    expect(end).toBeCloseTo(notchPadding, 1);
  });

  it("should fit the notch to the label after the label's text changes", async () => {
    const field = await renderOutlined({ label: 'Email', value: 'a' });

    field.querySelector('[slot=label]')!.textContent = 'Another, longer label';

    const [start, end] = getNotchPaddings(field);

    expect(start).toBeCloseTo(notchPadding, 1);
    expect(end).toBeCloseTo(notchPadding, 1);
  });

  it.each([
    ['the value after a prefix', 'field', ['prefix']],
    ['the value after a leading icon', 'field', ['lead']],
    ['the suffix', 'suffix', ['suffix']],
    ['the trailing icon', 'trail', ['trail']],
  ] as const)(
    'should place %s where a label of one letter does, with a label as long as the field',
    async (_, part, slots) => {
      const init = { value: 'a', slots };
      const [short, long] = await Promise.all([
        renderOutlined({ ...init, label: 'A' }),
        renderOutlined({ ...init, label: LONG_LABEL }),
      ]);

      expect(getPartStart(long, part)).toBeCloseTo(
        getPartStart(short, part),
        1,
      );
    },
  );

  it('should place the value where the filled field does when its notch ends past its edge', async () => {
    const init = { label: LONG_LABEL, value: 'a', inlineSize: '200px' };
    const [outlined, filled] = await Promise.all([
      renderOutlined(init),
      renderOutlined({ ...init, isOutlined: false }),
    ]);
    const notch = getShadowElement(
      outlined,
      '.notched-outline > :nth-child(2)',
    );

    expect(notch.getBoundingClientRect().right).toBeGreaterThan(
      outlined.getBoundingClientRect().right,
    );
    expect(getPartStart(outlined, 'field')).toBeCloseTo(
      getPartStart(filled, 'field'),
      1,
    );
    expect(getPartEnd(outlined, 'field')).toBeCloseTo(
      getPartEnd(filled, 'field'),
      1,
    );
  });

  it("should start the value at the prefix's gap after the prefix or later", async () => {
    const field = await renderOutlined({
      label: 'Email',
      value: 'a',
      slots: ['prefix'],
    });
    const prefix = field.querySelector('[slot=prefix]')!;

    expect(
      getInput(field).getBoundingClientRect().left -
        prefix.getBoundingClientRect().right,
    ).toBeGreaterThanOrEqual(prefixGap - 0.1);
  });

  it('should start the label at rest where it starts without a prefix', async () => {
    const [plain, prefixed] = await Promise.all([
      renderOutlined({ label: 'Email' }),
      renderOutlined({ label: 'Email', slots: ['prefix'] }),
    ]);

    expect(getLabelStart(prefixed)).toBeCloseTo(getLabelStart(plain), 1);
  });

  it('should share the second row between the supporting text and the counter as the filled field does', async () => {
    const read = async (isOutlined: boolean) => {
      const field = await renderOutlined({ label: LONG_LABEL, isOutlined });

      addSlottedContent(field, 'support', 'A supporting text');
      addSlottedContent(
        field,
        'counter',
        '12 of 100 characters, and more words than one line holds',
      );
      await nextFrame();

      return getPartStart(field, 'counter');
    };

    expect(await read(true)).toBeCloseTo(await read(false), 1);
  });

  it("should keep its height without a label when the label's line is taller than the input's", async () => {
    const field = await renderOutlined({ label: 'Email' });
    field.style.setProperty('--md-text-field-input-line-height', '16px');
    const { height } = field.getBoundingClientRect();

    field.querySelector('[slot=label]')!.remove();
    await nextFrame();

    expect(field.getBoundingClientRect().height).toBe(height);
  });

  it('should have room for the label at rest when its content gives its width', async () => {
    const field = await renderOutlined({
      label: 'A label at rest',
      inlineSize: 'max-content',
    });
    const label = field.querySelector('[slot=label]')!.getBoundingClientRect();

    expect(label.width).toBeGreaterThan(0);
    expect(label.right).toBeLessThanOrEqual(
      field.getBoundingClientRect().right - padding + 0.5,
    );
  });

  it('should have room for the label at rest before a trailing icon when its content gives its width', async () => {
    const field = await renderOutlined({
      label: 'A label at rest',
      inlineSize: 'max-content',
      slots: ['trail'],
    });

    expect(
      field.querySelector('[slot=label]')!.getBoundingClientRect().right,
    ).toBeLessThanOrEqual(
      field.querySelector('[slot=trail]')!.getBoundingClientRect().left + 0.5,
    );
  });

  it.each([
    ['a supporting text', { support: 'Supporting text' }],
    [
      'a supporting text and a counter',
      { support: 'Supporting text', counter: '0/100' },
    ],
  ])(
    'should be as high as the filled field, and wider by at most its label, with %s when its content gives its width',
    async (_, texts) => {
      const values = [undefined, 'Ann', 'Ann Smith-Jones'];
      const init = { label: 'Name', texts };
      const [outlined, filled] = await Promise.all([
        renderContentSized(values, init),
        renderContentSized(values, { ...init, isOutlined: false }),
      ]);
      const labelWidth = outlined[0]!
        .querySelector('[slot=label]')!
        .getBoundingClientRect().width;

      for (const [index, field] of outlined.entries()) {
        const box = field.getBoundingClientRect();
        const filledBox = filled[index]!.getBoundingClientRect();

        expect(box.height).toBeCloseTo(filledBox.height, 1);
        expect(box.width).toBeGreaterThanOrEqual(filledBox.width - 0.5);
        expect(box.width).toBeLessThanOrEqual(
          filledBox.width + labelWidth + 0.5,
        );
      }
    },
  );

  it('should be as wide with a value shorter than its label as without one when its content gives its width', async () => {
    const [empty, populated] = await renderContentSized([undefined, 'Ann'], {
      label: 'Email address',
    });

    expect(populated!.getBoundingClientRect().width).toBeCloseTo(
      empty!.getBoundingClientRect().width,
      1,
    );
  });
});

describe.each(FIELD_TAGS)('%s filled label room (#828)', (tag) => {
  type RoomInit = Readonly<{
    label: string;
    value?: string;
    isOutlined?: boolean;
    /** The host's inline size, which the field takes from its content by default. */
    inlineSize?: string;
    /** The inline size of the flex container that holds the field. */
    containerSize?: string;
    /** The slots that get a box as wide as an icon. */
    boxes?: readonly string[];
    /** The text of each slot that has one, by the slot's name. */
    texts?: Readonly<Record<string, string>>;
  }>;

  async function renderField({
    label,
    value,
    isOutlined = false,
    inlineSize = 'auto',
    containerSize = '1000px',
    boxes = [],
    texts = {},
  }: RoomInit): Promise<FieldElement> {
    const parent = document.createElement('div');
    parent.style.cssText = `display: flex; align-items: start; inline-size: ${containerSize};`;
    document.body.append(parent);

    const field = createField(tag);
    field.toggleAttribute('outlined', isOutlined);
    field.style.inlineSize = inlineSize;
    addSlottedContent(field, 'label', label);

    for (const slot of boxes) {
      addSlottedBox(field, slot);
    }

    for (const [slot, text] of Object.entries(texts)) {
      addSlottedContent(field, slot, text);
    }

    if (value != null) {
      field.value = value;
    }

    parent.append(field);
    await nextPaint();

    return field;
  }

  /** The inline offset of `part`'s start from the host's start. */
  function getPartStart(field: HTMLElement, part: string): number {
    return (
      getShadowElement(field, `[part=${part}]`).getBoundingClientRect().left -
      field.getBoundingClientRect().left
    );
  }

  it.each([
    ['alone', {}],
    ['beside a leading icon', { boxes: ['lead'] }],
    ['after a prefix', { texts: { prefix: 'USD' } }],
    ['before a suffix', { texts: { suffix: 'kg' } }],
    ['before a trailing icon', { boxes: ['trail'] }],
  ] as const)(
    "should end the label at rest %s in the value's cell when its content gives its width",
    async (_, init) => {
      const field = await renderField({ ...init, label: 'Email address' });
      const label = field
        .querySelector('[slot=label]')!
        .getBoundingClientRect();

      expect(label.width).toBeGreaterThan(0);
      expect(label.right).toBeLessThanOrEqual(
        getInput(field).getBoundingClientRect().right + 0.5,
      );
    },
  );

  const CONTENTS = [
    ['a label alone', {}],
    [
      'icons, a prefix, a suffix, a supporting text and a counter',
      {
        boxes: ['lead', 'trail'],
        texts: {
          prefix: 'USD',
          suffix: 'kg',
          support: 'Supporting text',
          counter: '0/100',
        },
      },
    ],
  ] as const;

  it.each(
    CONTENTS.flatMap(([content, init]) =>
      ['1000px', '100px'].map(
        (containerSize) => [content, containerSize, init] as const,
      ),
    ),
  )(
    'should be as wide as the outlined field with %s in a container %s wide, without a value and with one shorter and one longer than its label',
    async (_, containerSize, init) => {
      const values = [undefined, 'Ann', 'Ann Smith-Jones of the North'];
      const read = async (isOutlined: boolean) =>
        await Promise.all(
          values.map(async (value) => {
            const field = await renderField({
              ...init,
              label: 'Email address',
              value,
              isOutlined,
              containerSize,
            });

            return field.getBoundingClientRect().width;
          }),
        );
      const [filled, outlined] = await Promise.all([read(false), read(true)]);

      for (const [index, width] of filled.entries()) {
        expect(width).toBeCloseTo(outlined[index]!, 1);
      }
    },
  );

  it.each([
    ['the value', 'field', []],
    ['the value after a prefix', 'field', ['prefix']],
    ['the value after a leading icon', 'field', ['lead']],
    ['the suffix', 'suffix', ['suffix']],
    ['the trailing icon', 'trail', ['trail']],
  ] as const)(
    'should place %s where a label of one letter does, with a label longer than a field 200px wide',
    async (_, part, boxes) => {
      const init = { value: 'a', boxes, inlineSize: '200px' };
      const [short, long] = await Promise.all([
        renderField({ ...init, label: 'A' }),
        renderField({ ...init, label: LONG_LABEL }),
      ]);

      expect(getPartStart(long, part)).toBeCloseTo(
        getPartStart(short, part),
        1,
      );
    },
  );
});

/** The cases of #795's properties 2 and 3: two heights and a line height. */
const PLACE_CASES = [
  ['at 40px', { '--md-text-field-container-height': '40px' }, 40],
  ['at 72px', { '--md-text-field-container-height': '72px' }, 72],
  [
    'with an input line height of 30px',
    { '--md-text-field-input-line-height': '30px' },
    56,
  ],
] as const;

/**
 * The cases of #795's property 1, each with the height that the container
 * takes under its custom properties.
 */
const HEIGHT_CASES = [
  ...PLACE_CASES,
  [
    'with an input line height of 20px',
    { '--md-text-field-input-line-height': '20px' },
    56,
  ],
  [
    'with a leading icon of 40px',
    { '--md-text-field-leading-icon-size': '40px' },
    56,
  ],
] as const;

type HeightInit = Readonly<{
  properties: Readonly<Record<string, string>>;
  isOutlined?: boolean;
  hasLabel?: boolean;
  value?: string;
  hasIcons?: boolean;
  hasAffixes?: boolean;
  isFocused?: boolean;
  isInError?: boolean;
  isDisabled?: boolean;
}>;

/**
 * A box of 1em in each slot of an icon, which is as large as the size that
 * the slot's font size gives an icon.
 */
function addSlottedIcon(field: HTMLElement, slot: string): void {
  const element = document.createElement('span');
  element.slot = slot;
  element.style.cssText =
    'display: inline-block; inline-size: 1em; block-size: 1em;';
  field.append(element);
}

async function renderHeightField(
  tag: FieldTag,
  {
    properties,
    isOutlined = false,
    hasLabel = true,
    value,
    hasIcons = false,
    hasAffixes = false,
    isFocused = false,
    isInError = false,
    isDisabled = false,
  }: HeightInit,
): Promise<FieldElement> {
  const field = createField(tag);
  field.toggleAttribute('outlined', isOutlined);
  field.toggleAttribute('error', isInError);
  field.toggleAttribute('disabled', isDisabled);

  for (const [name, propertyValue] of Object.entries(properties)) {
    field.style.setProperty(name, propertyValue);
  }

  if (hasLabel) {
    addSlottedContent(field, 'label', 'Email address');
  }

  if (hasIcons) {
    addSlottedIcon(field, 'lead');
    addSlottedIcon(field, 'trail');
  }

  if (hasAffixes) {
    addSlottedContent(field, 'prefix', 'USD');
    addSlottedContent(field, 'suffix', 'kg');
  }

  if (value != null) {
    field.value = value;
  }

  document.body.append(field);

  if (isFocused) {
    getInput(field).focus();
  }

  await nextPaint();
  await settleAnimations(field);

  return field;
}

/** The block offsets of an element's edges from the host's top edge. */
function readBlockEdges(
  field: HTMLElement,
  element: Element,
): readonly [number, number] {
  const { top } = field.getBoundingClientRect();
  const box = element.getBoundingClientRect();

  return [box.top - top, box.bottom - top];
}

/** The states of a field that the container height rows read. */
const STATES = [
  ['a label at rest', {}],
  ['a label and a value', { value: 'Ann' }],
  ['a value without a label', { hasLabel: false, value: 'Ann' }],
  ['a focused label', { isFocused: true }],
] as const;

describe.each(FIELD_TAGS)('%s container height (#795)', (tag) => {
  /** The block offset of an element's centre from the host's centre. */
  function getCentreOffset(field: HTMLElement, element: Element): number {
    const host = field.getBoundingClientRect();
    const { top, height } = element.getBoundingClientRect();

    return top + height / 2 - (host.top + host.height / 2);
  }

  it.each(
    HEIGHT_CASES.flatMap(([name, properties, height]) =>
      [false, true].map(
        (isOutlined) =>
          [
            isOutlined ? 'outlined' : 'filled',
            height,
            name,
            isOutlined,
            properties,
          ] as const,
      ),
    ),
  )(
    'should make the %s container %ipx high %s, in each state, with and without icons',
    async (_, height, __, isOutlined, properties) => {
      for (const [state, init] of STATES) {
        for (const hasIcons of [false, true]) {
          // oxlint-disable-next-line no-await-in-loop -- one field at a time keeps one focus
          const field = await renderHeightField(tag, {
            ...init,
            properties,
            isOutlined,
            hasIcons,
          });

          expect(
            field.getBoundingClientRect().height,
            `${state}, ${hasIcons ? 'with' : 'without'} icons`,
          ).toBeCloseTo(height, 1);

          field.remove();
        }
      }
    },
  );

  /** The populated label's middle and the value's line from the top edge. */
  const FILLED_PLACES = [
    [PLACE_CASES[0], 8, 16, 40],
    [PLACE_CASES[1], 16, 24, 48],
    [PLACE_CASES[2], 13, 21, 51],
  ] as const;

  it.each(
    FILLED_PLACES.map(
      ([[name, properties], ...places]) =>
        [name, properties, ...places] as const,
    ),
  )(
    'should centre the label of a filled field with a value in its band and start the value where the band ends, %s',
    async (_, properties, labelMiddle, valueStart, valueEnd) => {
      const field = await renderHeightField(tag, { properties, value: 'Ann' });
      const { top } = field.getBoundingClientRect();
      const label = getShadowElement(
        field,
        '[part=label] slot',
      ).getBoundingClientRect();
      const input = getInput(field).getBoundingClientRect();

      expect(label.top + label.height / 2 - top, 'label').toBeCloseTo(
        labelMiddle,
        1,
      );
      expect(input.top - top, 'value start').toBeCloseTo(valueStart, 1);
      expect(input.bottom - top, 'value end').toBeCloseTo(valueEnd, 1);
    },
  );

  it.each(
    // #887 places the parts of a multiline field above 56px at the top.
    PLACE_CASES.filter(
      ([, , height]) => tag === 'mx-text-field' || height <= 56,
    ).flatMap(([name, properties]) =>
      [false, true].map(
        (isOutlined) =>
          [
            isOutlined ? 'outlined' : 'filled',
            name,
            isOutlined,
            properties,
          ] as const,
      ),
    ),
  )(
    'should centre the label at rest and the icons of the %s field %s',
    async (_, __, isOutlined, properties) => {
      const [bare, withIcons] = await Promise.all(
        [false, true].map(
          async (hasIcons) =>
            await renderHeightField(tag, { properties, isOutlined, hasIcons }),
        ),
      );
      const parts = [
        [bare!, '[part=label] slot'],
        [withIcons!, '[part=label] slot'],
        [withIcons!, '[part=lead]'],
        [withIcons!, '[part=trail]'],
      ] as const;

      for (const [field, part] of parts) {
        expect(
          getCentreOffset(field, getShadowElement(field, part)),
          `${part} ${field === bare ? 'without' : 'with'} icons`,
        ).toBeCloseTo(0, 1);
      }
    },
  );

  it.each(PLACE_CASES)(
    'should place the label of an outlined field with a value on the top edge where it is by default, %s',
    async (_, properties) => {
      const [field, reference] = await Promise.all(
        [properties, {}].map(
          async (fieldProperties) =>
            await renderHeightField(tag, {
              properties: fieldProperties,
              isOutlined: true,
              value: 'Ann',
            }),
        ),
      );
      const getLabelCentre = (element: HTMLElement) => {
        const label = getShadowElement(
          element,
          '[part=label] slot',
        ).getBoundingClientRect();

        return (
          label.top + label.height / 2 - element.getBoundingClientRect().top
        );
      };

      expect(getLabelCentre(field!)).toBeCloseTo(getLabelCentre(reference!), 1);
    },
  );
});

/**
 * The cases of #887: an input line height that the field takes by default and
 * one of 30px, at 120px and at the reference height of 56px.
 */
const TALL_LINE_CASES = [
  ['with the default input line height', {}],
  [
    'with an input line height of 30px',
    { '--md-text-field-input-line-height': '30px' },
  ],
] as const;

describe('mx-multiline-text-field above 56px (#887)', () => {
  const TALL = { '--md-text-field-container-height': '120px' } as const;
  const VARIANTS = [
    ['filled', false],
    ['outlined', true],
  ] as const;

  /** The block offset of an element's middle from the host's top edge. */
  function readMiddle(field: HTMLElement, element: Element): number {
    const [top, bottom] = readBlockEdges(field, element);

    return (top + bottom) / 2;
  }

  /** Each state of `STATES`, with and without icons, named for a message. */
  const CASES: ReadonlyArray<
    readonly [string, Omit<HeightInit, 'properties'>]
  > = STATES.flatMap(([state, init]) =>
    [false, true].map(
      (hasIcons) =>
        [
          `${state}, ${hasIcons ? 'with' : 'without'} icons`,
          { ...init, hasIcons },
        ] as const,
    ),
  );

  it.each(VARIANTS)(
    'should keep the %s container 120px high in each state, with and without icons',
    async (_, isOutlined) => {
      for (const [name, init] of CASES) {
        // oxlint-disable-next-line no-await-in-loop -- one field at a time keeps one focus
        const field = await renderHeightField('mx-multiline-text-field', {
          ...init,
          properties: TALL,
          isOutlined,
        });

        expect(field.getBoundingClientRect().height, name).toBeCloseTo(120, 1);

        field.remove();
      }
    },
  );

  it.each(VARIANTS)(
    'should place the middle of the label at rest of the %s field 28px below the top edge, with and without icons',
    async (_, isOutlined) => {
      for (const hasIcons of [false, true]) {
        // oxlint-disable-next-line no-await-in-loop -- the fields are read one at a time
        const field = await renderHeightField('mx-multiline-text-field', {
          properties: TALL,
          isOutlined,
          hasIcons,
        });

        expect(
          readMiddle(field, getShadowElement(field, '[part=label] slot')),
          `${hasIcons ? 'with' : 'without'} icons`,
        ).toBeCloseTo(28, 1);

        field.remove();
      }
    },
  );

  it.each(VARIANTS)(
    'should place the middles of the icons of the %s field 28px below the top edge in each state',
    async (_, isOutlined) => {
      for (const [state, init] of STATES) {
        // oxlint-disable-next-line no-await-in-loop -- one field at a time keeps one focus
        const field = await renderHeightField('mx-multiline-text-field', {
          ...init,
          properties: TALL,
          isOutlined,
          hasIcons: true,
        });

        for (const part of ['lead', 'trail']) {
          expect(
            readMiddle(field, getShadowElement(field, `[part=${part}]`)),
            `${state}, ${part}`,
          ).toBeCloseTo(28, 1);
        }

        field.remove();
      }
    },
  );

  it.each([
    ['filled field with a label', 24, 48, false, true],
    ['filled field without a label', 16, 40, false, false],
    ['outlined field with a label', 16, 40, true, true],
    ['outlined field without a label', 16, 40, true, false],
  ] as const)(
    "should run the value's line of the %s from %ipx to %ipx below the top edge in each state, with and without icons",
    async (_, start, end, isOutlined, hasLabel) => {
      for (const [name, init] of CASES.filter(
        ([, { hasLabel: isLabelled = true }]) => isLabelled === hasLabel,
      )) {
        // oxlint-disable-next-line no-await-in-loop -- one field at a time keeps one focus
        const field = await renderHeightField('mx-multiline-text-field', {
          ...init,
          properties: TALL,
          isOutlined,
        });
        const [top, bottom] = readBlockEdges(field, getInput(field));

        expect(top, `${name}, start`).toBeCloseTo(start, 1);
        expect(bottom, `${name}, end`).toBeCloseTo(end, 1);

        field.remove();
      }
    },
  );

  it.each(
    VARIANTS.flatMap(([variant, isOutlined]) =>
      TALL_LINE_CASES.map(
        ([lineCase, properties]) =>
          [variant, lineCase, isOutlined, properties] as const,
      ),
    ),
  )(
    'should place the label, the icons and the value of the %s field where they are at 56px, %s, in each state',
    async (_, __, isOutlined, properties) => {
      for (const [name, init] of CASES) {
        // oxlint-disable-next-line no-await-in-loop -- one field at a time keeps one focus
        const tall = await renderHeightField('mx-multiline-text-field', {
          ...init,
          properties: { ...properties, ...TALL },
          isOutlined,
        });
        const selectors = [
          ...(init.hasLabel === false ? [] : ['[part=label] slot']),
          ...(init.hasIcons ? ['[part=lead]', '[part=trail]'] : []),
          '.input',
        ];
        const read = (field: HTMLElement) =>
          selectors.map((selector) =>
            readBlockEdges(field, getShadowElement(field, selector)),
          );
        const tallEdges = read(tall);
        tall.remove();

        // oxlint-disable-next-line no-await-in-loop -- one field at a time keeps one focus
        const reference = await renderHeightField('mx-multiline-text-field', {
          ...init,
          properties: {
            ...properties,
            '--md-text-field-container-height': '56px',
          },
          isOutlined,
        });
        const referenceEdges = read(reference);
        reference.remove();

        for (const [index, edges] of tallEdges.entries()) {
          const [top, bottom] = referenceEdges[index]!;

          expect(edges[0], `${name}, ${selectors[index]} top`).toBeCloseTo(
            top,
            1,
          );
          expect(edges[1], `${name}, ${selectors[index]} bottom`).toBeCloseTo(
            bottom,
            1,
          );
        }
      }
    },
  );
});

describe.each(FIELD_TAGS)('%s without a label (#1087)', (tag) => {
  /** The states of a field that the rows read. */
  const UNLABELLED_STATES = [
    ['at rest', {}],
    ['with a value', { value: 'Ann' }],
    ['focused', { isFocused: true }],
    ['focused with a value', { value: 'Ann', isFocused: true }],
    ['in error', { isInError: true }],
    ['in error with a value', { value: 'Ann', isInError: true }],
    ['disabled', { isDisabled: true }],
    ['disabled with a value', { value: 'Ann', isDisabled: true }],
  ] as const;

  it.each([
    ['at 56px', {}, 56],
    ...PLACE_CASES,
    ['at 120px', { '--md-text-field-container-height': '120px' }, 120],
  ] as const)(
    "should place the value's line, the prefix and the suffix of a filled field where an outlined one has them, %s, in each state",
    async (_, properties) => {
      for (const [state, init] of UNLABELLED_STATES) {
        const places: Array<ReadonlyArray<readonly [number, number]>> = [];

        for (const isOutlined of [false, true]) {
          // oxlint-disable-next-line no-await-in-loop -- one field at a time keeps one focus
          const field = await renderHeightField(tag, {
            ...init,
            properties,
            isOutlined,
            hasLabel: false,
            hasAffixes: true,
          });

          places.push(
            ['.input', '[part=prefix]', '[part=suffix]'].map((selector) =>
              readBlockEdges(field, getShadowElement(field, selector)),
            ),
          );
          field.remove();
        }

        const [filled, outlined] = places;

        for (const [index, part] of ['value', 'prefix', 'suffix'].entries()) {
          for (const [edgeIndex, edge] of ['start', 'end'].entries()) {
            expect(
              filled![index]![edgeIndex],
              `${state}, ${part} ${edge}`,
            ).toBeCloseTo(outlined![index]![edgeIndex]!, 1);
          }
        }
      }
    },
  );

  it("should move the value's line of a filled field when a label is added and removed", async () => {
    const field = await renderHeightField(tag, {
      properties: {},
      hasLabel: false,
      value: 'Ann',
    });
    const expectLine = (state: string, start: number, end: number) => {
      const [top, bottom] = readBlockEdges(field, getInput(field));

      expect(top, `${state}, start`).toBeCloseTo(start, 1);
      expect(bottom, `${state}, end`).toBeCloseTo(end, 1);
    };

    expectLine('without a label', 16, 40);

    const label = addSlottedContent(field, 'label', 'Name');
    await nextPaint();
    expectLine('with a label', 24, 48);

    label.remove();
    await nextPaint();
    expectLine('after the label is removed', 16, 40);
  });
});

/** One word that has no break opportunity, so no column narrows it. */
const LONG_WORD = 'Zugangsberechtigungsnachweis';

describe.each(
  FIELD_TAGS.flatMap((tag) => [
    { tag, variant: 'filled' },
    { tag, variant: 'outlined' },
  ]),
)('$tag $variant supporting row (#784)', ({ tag, variant }) => {
  type FieldInit = Readonly<{
    value?: string;
    inlineSize?: string;
    /** The slots that get a box as wide as an icon. */
    boxes?: readonly string[];
    /** The text of each slot that has one, by the slot's name. */
    texts?: Readonly<Record<string, string>>;
    parent?: HTMLElement;
  }>;

  async function renderField({
    value,
    inlineSize = '300px',
    boxes = [],
    texts = {},
    parent = document.body,
  }: FieldInit): Promise<FieldElement> {
    const field = createField(tag);
    field.toggleAttribute('outlined', variant === 'outlined');
    field.style.inlineSize = inlineSize;

    for (const slot of boxes) {
      addSlottedBox(field, slot);
    }

    for (const [slot, text] of Object.entries({ label: 'Name', ...texts })) {
      addSlottedContent(field, slot, text);
    }

    if (value != null) {
      field.value = value;
    }

    parent.append(field);
    await nextPaint();

    return field;
  }

  /** A container that has room for a field that takes its width from its content. */
  function createRoomyParent(): HTMLElement {
    const parent = document.createElement('div');
    parent.style.cssText =
      'display: flex; align-items: start; inline-size: 1000px;';
    document.body.append(parent);
    return parent;
  }

  function getSlotted(field: HTMLElement, slot: string): DOMRect {
    return field.querySelector(`[slot=${slot}]`)!.getBoundingClientRect();
  }

  /** The inline places and the block size of a slot's text in its field. */
  function readText(field: HTMLElement, slot: string): readonly number[] {
    const { left } = field.getBoundingClientRect();
    const text = getSlotted(field, slot);

    return [text.left - left, text.right - left, text.height];
  }

  /** The inline places of the label, the value's cell and each of `slots`. */
  function readFirstRow(
    field: HTMLElement,
    slots: readonly string[],
  ): readonly number[] {
    const { left } = field.getBoundingClientRect();

    return [
      getSlotted(field, 'label'),
      getInput(field).getBoundingClientRect(),
      ...slots.map((slot) => getSlotted(field, slot)),
    ].flatMap((box) => [box.left - left, box.right - left]);
  }

  function expectClose(
    actual: readonly number[],
    expected: readonly number[],
  ): void {
    expect(actual).toHaveLength(expected.length);

    for (const [index, value] of actual.entries()) {
      expect(value).toBeCloseTo(expected[index]!, 1);
    }
  }

  it.each([
    ['the supporting text', 'support', { support: 'At least 8 characters' }],
    [
      'the supporting text beside a counter',
      'support',
      { support: 'At least 8 letters', counter: '0/100' },
    ],
    [
      'the counter beside a supporting text',
      'counter',
      { support: 'Required', counter: '0 of 100 characters' },
    ],
  ] as const)(
    'should lay out %s alike without a value and with one longer than the field',
    async (_, slot, texts) => {
      const init = { inlineSize: '200px', texts };
      const [empty, populated] = await Promise.all([
        renderField(init),
        renderField({
          ...init,
          value: 'Ann Smith-Jones of the Northern Department',
        }),
      ]);

      expectClose(readText(populated, slot), readText(empty, slot));
    },
  );

  it.each([
    ['a leading icon', ['lead'], { support: LONG_WORD }],
    ['a prefix', ['prefix'], { support: LONG_WORD }],
    ['a leading icon and a prefix', ['lead', 'prefix'], { support: LONG_WORD }],
    ['a suffix', ['suffix'], { counter: 'A counter of some words' }],
    ['a trailing icon', ['trail'], { counter: 'A counter of some words' }],
  ] as const)(
    'should keep the label, the value and %s in place beside a supporting text or a counter',
    async (_, boxes, texts) => {
      for (const value of [undefined, 'Ann']) {
        // oxlint-disable-next-line no-await-in-loop
        const [plain, supported] = await Promise.all([
          renderField({ value, boxes }),
          renderField({ value, boxes, texts }),
        ]);

        expectClose(readFirstRow(supported, boxes), readFirstRow(plain, boxes));
      }
    },
  );

  it('should keep the supporting text and the counter on one line when its content gives its width', async () => {
    const texts = { support: 'Supporting text', counter: '0 of 100' };
    const [wide, sized] = await Promise.all([
      renderField({ inlineSize: '1000px', texts }),
      renderField({ inlineSize: 'auto', texts, parent: createRoomyParent() }),
    ]);

    expect(sized.getBoundingClientRect().width).toBeLessThan(500);
    expect(sized.getBoundingClientRect().height).toBeCloseTo(
      wide.getBoundingClientRect().height,
      1,
    );
  });

  it('should be as wide with a value shorter than its supporting text as without one when its content gives its width', async () => {
    const texts = { support: 'At least 8 characters' };
    const [empty, populated] = await Promise.all(
      [undefined, 'Ann'].map((value) =>
        renderField({
          value,
          inlineSize: 'auto',
          texts,
          parent: createRoomyParent(),
        }),
      ),
    );

    expect(populated!.getBoundingClientRect().width).toBeCloseTo(
      empty!.getBoundingClientRect().width,
      1,
    );
  });

  it('should be as wide with a supporting text shorter than its value as without one when its content gives its width', async () => {
    const [plain, supported] = await Promise.all(
      [undefined, { support: 'At least 8 characters' }].map((texts) =>
        renderField({
          value: 'Ann Smith-Jones of the Northern Department',
          inlineSize: 'auto',
          texts,
          parent: createRoomyParent(),
        }),
      ),
    );

    expect(supported!.getBoundingClientRect().width).toBeCloseTo(
      plain!.getBoundingClientRect().width,
      1,
    );
  });

  it('should place the supporting text and the counter at the inline padding of the row, and the gap between them', async () => {
    const { values } = await commands.resolveTokenContract({
      contract: 'text-field.default',
      state: 'default',
      tokens: ['supporting-text.padding-inline', 'supporting-text.column-gap'],
    });
    const padding = pixels(values['supporting-text.padding-inline']!);
    const gap = pixels(values['supporting-text.column-gap']!);
    const field = await renderField({
      inlineSize: 'auto',
      texts: { support: 'Supporting text', counter: '0 of 100' },
      parent: createRoomyParent(),
    });
    const box = field.getBoundingClientRect();
    const support = getSlotted(field, 'support');
    const counter = getSlotted(field, 'counter');

    expectClose(
      [
        support.left - box.left,
        counter.left - support.right,
        box.right - counter.right,
      ],
      [padding, gap, padding],
    );
  }, 120_000);

  describe('parts', () => {
    const TEXTS = { support: 'Supporting text', counter: '0/100' };

    /** Adds a page's rule for a part of the field. */
    function stylePart(part: string, declaration: string): void {
      const style = document.createElement('style');
      style.textContent = `${tag}::part(${part}) { ${declaration} }`;
      document.body.append(style);
    }

    it('should have the box of the supporting text start, and the box of the counter end, at the edges of the field', async () => {
      const field = await renderField({ texts: TEXTS });
      const box = field.getBoundingClientRect();
      const support = getShadowElement(field, '[part=support]');
      const counter = getShadowElement(field, '[part=counter]');

      expectClose(
        [
          support.getBoundingClientRect().left - box.left,
          box.right - counter.getBoundingClientRect().right,
        ],
        [0, 0],
      );
    });

    it.each([0, 40])(
      "should start the supporting text at a page's inline-start padding of %ipx on its part",
      async (padding) => {
        stylePart('support', `padding-inline-start: ${padding}px`);
        const field = await renderField({ texts: TEXTS });

        expect(
          getSlotted(field, 'support').left -
            field.getBoundingClientRect().left,
        ).toBeCloseTo(padding, 1);
      },
    );

    it.each([0, 40])(
      "should end the counter at a page's inline-end padding of %ipx on its part",
      async (padding) => {
        stylePart('counter', `padding-inline-end: ${padding}px`);
        const field = await renderField({ texts: TEXTS });

        expect(
          field.getBoundingClientRect().right -
            getSlotted(field, 'counter').right,
        ).toBeCloseTo(padding, 1);
      },
    );

    it('should keep the counter in place when a page hides the supporting text', async () => {
      const field = await renderField({ texts: TEXTS });
      const place = readText(field, 'counter');

      stylePart('support', 'display: none');
      await nextPaint();

      expectClose(readText(field, 'counter'), place);
    });

    it('should keep the padding after a long supporting text when a page hides the counter', async () => {
      const { values } = await commands.resolveTokenContract({
        contract: 'text-field.default',
        state: 'default',
        tokens: ['supporting-text.padding-inline'],
      });
      stylePart('counter', 'display: none');
      const field = await renderField({
        texts: {
          support: 'Use the address that you gave us in your first letter',
          counter: '0/100',
        },
      });
      const support = getShadowElement(field, '[part=support]');

      expect(
        field.getBoundingClientRect().right -
          support.getBoundingClientRect().right,
      ).toBeCloseTo(pixels(values['supporting-text.padding-inline']!), 1);
    }, 120_000);
  });

  it.runIf(variant === 'outlined')(
    'should have room for the label at rest beside a leading icon and a supporting text when its content gives its width',
    async () => {
      const { values } = await commands.resolveTokenContract({
        contract: 'text-field.default',
        state: 'default',
        tokens: ['container.padding.inline'],
      });
      const field = await renderField({
        inlineSize: 'auto',
        boxes: ['lead'],
        texts: { label: LONG_LABEL, support: LONG_WORD },
        parent: createRoomyParent(),
      });

      expect(getSlotted(field, 'label').right).toBeLessThanOrEqual(
        field.getBoundingClientRect().right -
          pixels(values['container.padding.inline']!) +
          0.5,
      );
    },
    120_000,
  );
});

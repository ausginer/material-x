import { describe, expect, it, vi, type Mock } from 'vitest';
import { server } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import { slotChanged, nextFrame } from '../browser.ts';
import { readLinks } from '../link-form.ts';

type ButtonTag = 'mx-button' | 'mx-icon-button';

/**
 * Firefox doesn't delegate focus from a host whose box is `display: contents`,
 * which every button host's is, so the host's `focus()` forwards to the native
 * control instead (`repo:RF-33`). This row bypasses the forward, so it fails
 * once Firefox delegates and the forward can go.
 */
const itFailsInFirefox = server.browser === 'firefox' ? it.fails : it;

function createElement<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
): HTMLElementTagNameMap[Tag] {
  const element = document.createElement(tag);
  document.body.append(element);
  return element;
}

function getNativeButton(element: HTMLElement): HTMLButtonElement {
  const button = element.shadowRoot!.querySelector<HTMLButtonElement>('.host');

  if (!button) {
    throw new Error('Missing internal native button');
  }

  return button;
}

function getNativeAnchor(element: HTMLElement): HTMLAnchorElement {
  const anchor = element.shadowRoot!.querySelector<HTMLAnchorElement>('.host');

  if (!anchor) {
    throw new Error('Missing internal native anchor');
  }

  return anchor;
}

describe.each<ButtonTag>(['mx-button', 'mx-icon-button'])('%s', (tag) => {
  it('should delegate focus to the native button', () => {
    const element = createElement(tag);

    element.focus();

    expect(element.shadowRoot?.activeElement).toBe(getNativeButton(element));
  });

  it('should expose disabled state to the native button', () => {
    const element = createElement(tag);

    element.disabled = true;

    expect(getNativeButton(element).disabled).toBe(true);
  });

  it('should suppress activation when disabled', () => {
    const element = createElement(tag);
    const click: Mock<EventListener> = vi.fn();
    element.disabled = true;
    element.addEventListener('click', click);

    getNativeButton(element).click();

    expect(click).not.toHaveBeenCalled();
  });
});

describe('mx-button', () => {
  itFailsInFirefox(
    'should delegate focus to the native button through the shadow root alone',
    () => {
      const element = createElement('mx-button');

      HTMLElement.prototype.focus.call(element);

      expect(element.shadowRoot?.activeElement).toBe(getNativeButton(element));
    },
  );

  it('should leave focus where it was when the host is disabled', () => {
    const other = document.createElement('input');
    document.body.append(other);
    other.focus();
    const element = createElement('mx-button');
    element.disabled = true;

    element.focus();

    expect(document.activeElement).toBe(other);
  });

  it('should reflect the name property to the native button', () => {
    const element = createElement('mx-button');

    element.name = 'action';

    expect(getNativeButton(element).name).toBe('action');
  });

  it('should reflect the type property to the native button', () => {
    const element = createElement('mx-button');

    element.type = 'reset';

    expect(getNativeButton(element).type).toBe('reset');
  });

  it('should submit its associated form when activated', () => {
    const form = document.createElement('form');
    const button = document.createElement('mx-button');
    button.setAttribute('type', 'submit');
    form.append(button);
    document.body.append(form);

    const submit: Mock<EventListener> = vi.fn((event) => {
      event.preventDefault();
    });
    form.addEventListener('submit', submit);

    button.click();

    expect(submit).toHaveBeenCalledOnce();
  });

  it('should submit its associated form by default when it has no type', () => {
    const form = document.createElement('form');
    const button = document.createElement('mx-button');
    form.append(button);
    document.body.append(form);

    const submit: Mock<EventListener> = vi.fn((event) => {
      event.preventDefault();
    });
    form.addEventListener('submit', submit);

    button.click();

    expect(submit).toHaveBeenCalledOnce();
  });

  it('should attribute the submission to itself as the submitter', () => {
    const form = document.createElement('form');
    const button = document.createElement('mx-button');
    form.append(button);
    document.body.append(form);

    let submitEvent: SubmitEvent | undefined;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitEvent = event;
    });

    button.click();

    expect(submitEvent?.submitter).toBe(button);
  });

  it('should reset its associated form when activated with type reset', () => {
    const form = document.createElement('form');
    const input = document.createElement('input');
    input.name = 'field';
    input.defaultValue = 'initial';
    input.value = 'changed';
    const button = document.createElement('mx-button');
    button.setAttribute('type', 'reset');
    form.append(input, button);
    document.body.append(form);

    button.click();

    expect(input.value).toBe('initial');
  });

  it('should not submit its associated form with type button', () => {
    const form = document.createElement('form');
    const button = document.createElement('mx-button');
    button.setAttribute('type', 'button');
    form.append(button);
    document.body.append(form);

    const submit: Mock<EventListener> = vi.fn((event) => {
      event.preventDefault();
    });
    form.addEventListener('submit', submit);

    button.click();

    expect(submit).not.toHaveBeenCalled();
  });
});

describe('mx-button in a button group', () => {
  it('should derive disabled state from the group context', async () => {
    const group = document.createElement('mx-button-group');
    group.toggleAttribute('disabled', true);
    const button = document.createElement('mx-button');
    group.append(button);
    document.body.append(group);
    await slotChanged();

    expect(getNativeButton(button).disabled).toBe(true);
  });

  it('should re-enable when the group context clears disabled', async () => {
    const group = document.createElement('mx-button-group');
    group.toggleAttribute('disabled', true);
    const button = document.createElement('mx-button');
    group.append(button);
    document.body.append(group);
    await slotChanged();

    group.toggleAttribute('disabled', false);

    expect(getNativeButton(button).disabled).toBe(false);
  });
});

describe('mx-link-button', () => {
  it('should delegate focus to the native anchor', () => {
    const element = createElement('mx-link-button');
    element.setAttribute('href', '#target');

    element.focus();

    expect(element.shadowRoot?.activeElement).toBe(getNativeAnchor(element));
  });

  it('should expose its destination on the native anchor', () => {
    const element = createElement('mx-link-button');

    element.href = '/destination';

    expect(getNativeAnchor(element).getAttribute('href')).toBe('/destination');
  });

  it('should reflect the navigation target to the native anchor', () => {
    const element = createElement('mx-link-button');

    element.target = '_blank';

    expect(getNativeAnchor(element).target).toBe('_blank');
  });

  it('should remove its destination when disabled', () => {
    const element = createElement('mx-link-button');
    element.href = '/destination';

    element.disabled = true;

    expect(getNativeAnchor(element).hasAttribute('href')).toBe(false);
  });

  it('should restore its destination when re-enabled', () => {
    const element = createElement('mx-link-button');
    element.href = '/destination';
    element.disabled = true;

    element.disabled = false;

    expect(getNativeAnchor(element).getAttribute('href')).toBe('/destination');
  });

  it('should mark the native anchor aria-disabled when disabled', () => {
    const element = createElement('mx-link-button');
    element.href = '/destination';

    element.disabled = true;

    expect(getNativeAnchor(element).getAttribute('aria-disabled')).toBe('true');
  });

  it("should keep the disabled anchor's aria-disabled when it moves after the host lost its own", async () => {
    const element = createElement('mx-link-button');
    const anchor = getNativeAnchor(element);
    element.setAttribute('aria-disabled', 'false');
    await nextFrame();
    expect(anchor.getAttribute('aria-disabled')).toBe('false');

    element.removeAttribute('aria-disabled');
    await nextFrame();
    element.disabled = true;
    document.body.prepend(element);
    await nextFrame();

    expect(anchor.getAttribute('aria-disabled')).toBe('true');
  });

  it("should keep the disabled anchor's aria-disabled set after the host lost its own while disconnected", async () => {
    const element = createElement('mx-link-button');
    const anchor = getNativeAnchor(element);
    element.setAttribute('aria-disabled', 'false');
    await nextFrame();
    expect(anchor.getAttribute('aria-disabled')).toBe('false');

    element.remove();
    element.removeAttribute('aria-disabled');
    await nextFrame();
    element.disabled = true;
    document.body.append(element);
    await nextFrame();

    expect(anchor.getAttribute('aria-disabled')).toBe('true');
  });

  it('should leave the disabled anchor with no tabindex', () => {
    const element = createElement('mx-link-button');
    element.href = '/destination';

    element.disabled = true;

    expect(getNativeAnchor(element)).not.toHaveAttribute('tabindex');
  });

  it('should suppress click propagation when disabled', () => {
    const element = createElement('mx-link-button');
    element.href = '/destination';
    element.disabled = true;
    const click: Mock<EventListener> = vi.fn();
    element.addEventListener('click', click);

    getNativeAnchor(element).click();

    expect(click).not.toHaveBeenCalled();
  });
});

// Only Chromium exposes its accessibility tree to the test.
describe.runIf(server.browser === 'chromium')(
  'mx-link-button accessibility tree',
  () => {
    function create(href: string | null, disabled: boolean): void {
      const element = createElement('mx-link-button');
      element.id = 'link';
      element.textContent = 'Destination';
      element.href = href;
      element.disabled = disabled;
    }

    it('should not be a link without href', async () => {
      create(null, false);

      expect(await readLinks('link')).toEqual([]);
    });

    it('should be a link named by its text when disabled', async () => {
      create('/destination', true);

      expect(await readLinks('link')).toEqual([
        { role: 'link', name: 'Destination' },
      ]);
    });
  },
);

type FormFixture = Readonly<{
  button: HTMLElementTagNameMap['mx-button'];
  form: HTMLFormElement;
  input: HTMLInputElement;
  /** The submitter of each `submit` event that the form receives. */
  submitters: Array<HTMLElement | null>;
}>;

/** An `mx-button` of `type` in a form with a changed input, not connected. */
function createFormButton(type: 'submit' | 'reset'): FormFixture {
  const form = document.createElement('form');
  const input = document.createElement('input');
  const button = document.createElement('mx-button');
  const submitters: Array<HTMLElement | null> = [];

  button.setAttribute('type', type);
  input.defaultValue = 'initial';
  input.value = 'changed';
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitters.push(event.submitter);
  });
  form.append(input, button);

  return { button, form, input, submitters };
}

describe("mx-button's form activation", () => {
  it('should not submit the form for a click that a listener added after the connection cancelled', () => {
    const { button, form, submitters } = createFormButton('submit');
    document.body.append(form);
    button.addEventListener('click', (event) => {
      event.preventDefault();
    });

    button.click();

    expect(submitters).toStrictEqual([]);
  });

  // The listener cancels the host's `click` only. One that cancelled each
  // `click` would cancel a replacement too.
  it('should not submit the form for a click that a listener above the host cancelled', () => {
    const { button, form, submitters } = createFormButton('submit');
    document.body.append(form);
    form.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
      },
      { capture: true, once: true },
    );

    button.click();

    expect(submitters).toStrictEqual([]);
  });

  it('should submit nothing at a click() while its form is out of the document', () => {
    const { button, submitters } = createFormButton('submit');

    button.click();

    expect(submitters).toStrictEqual([]);
  });

  it("should leave no submitter for the form's requestSubmit() after a click() while out of the document", () => {
    const { button, form, submitters } = createFormButton('submit');
    button.click();
    document.body.append(form);

    form.requestSubmit();

    expect(submitters).toStrictEqual([null]);
  });

  it("should leave the form's values at a click() of type reset while out of the document", () => {
    const { button, input } = createFormButton('reset');

    button.click();

    expect(input.value).toBe('changed');
  });
});

describe.each<ButtonTag>(['mx-button', 'mx-icon-button'])(
  "%s at its host's click()",
  (tag) => {
    it('should give a capture listener above the host two clicks and every other listener one', () => {
      const element = createElement(tag);
      const parent = document.createElement('div');
      const clicks: string[] = [];
      document.body.append(parent);
      parent.append(element);
      parent.addEventListener(
        'click',
        () => {
          clicks.push('capture above');
        },
        {
          capture: true,
        },
      );
      parent.addEventListener('click', () => {
        clicks.push('bubble above');
      });
      element.addEventListener('click', () => {
        clicks.push('host');
      });

      element.click();

      expect(clicks).toStrictEqual([
        'capture above',
        'capture above',
        'host',
        'bubble above',
      ]);
    });

    it('should fire no click and submit nothing while its group disables it', async () => {
      const form = document.createElement('form');
      const group = document.createElement('mx-button-group');
      const element = document.createElement(tag);
      const events: string[] = [];
      group.toggleAttribute('disabled', true);
      element.setAttribute('type', 'submit');
      element.addEventListener('click', () => {
        events.push('click');
      });
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        events.push('submit');
      });
      group.append(element);
      form.append(group);
      document.body.append(form);
      await slotChanged();

      element.click();

      expect(events).toStrictEqual([]);
    });
  },
);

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

describe.each(['mx-button', 'mx-icon-button'] as const)(
  '%s out of the document',
  (tag) => {
    it('should report no error at a click()', () => {
      const element = document.createElement(tag);
      document.body.append(element);
      element.remove();

      expect(
        recordErrors(() => {
          element.click();
        }),
      ).toStrictEqual([]);
    });
  },
);

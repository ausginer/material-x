import { describe, expect, it, vi } from 'vitest';
import { ControlledElement, internals, use } from '../src/element.ts';
import { host } from './browser.ts';

class FormHost extends ControlledElement {
  static formAssociated = true;
}

describe('ControlledElement', () => {
  it('should call connected hooks for all registered controllers', () => {
    const firstConnected = vi.fn();
    const secondConnected = vi.fn();

    const h = host((h) => {
      use(h, { connected: firstConnected });
      use(h, { connected: secondConnected });
    });

    document.body.append(h);

    expect(firstConnected).toHaveBeenCalledOnce();
    expect(secondConnected).toHaveBeenCalledOnce();
  });

  it('should call disconnected hooks for all registered controllers', () => {
    const firstDisconnected = vi.fn();
    const secondDisconnected = vi.fn();

    const h = host((h) => {
      use(h, { disconnected: firstDisconnected });
      use(h, { disconnected: secondDisconnected });
    });

    document.body.append(h);
    h.remove();

    expect(firstDisconnected).toHaveBeenCalledOnce();
    expect(secondDisconnected).toHaveBeenCalledOnce();
  });

  it('should forward observed attribute changes to attrChanged hooks', () => {
    const attrChanged = vi.fn();
    const h = host(
      (h) => {
        use(h, { attrChanged });
      },
      { observed: ['data-state'] },
    );

    h.setAttribute('data-state', 'on');
    h.removeAttribute('data-state');

    expect(attrChanged).toHaveBeenCalledTimes(2);
    expect(attrChanged).toHaveBeenNthCalledWith(
      1,
      'data-state',
      null,
      'on',
      null,
    );
    expect(attrChanged).toHaveBeenNthCalledWith(
      2,
      'data-state',
      'on',
      null,
      null,
    );
  });

  it('should preserve controller registration order for host callbacks', () => {
    const calls: string[] = [];

    const h = host(
      (h) => {
        use(h, {
          connected() {
            calls.push('first:connected');
          },
          attrChanged() {
            calls.push('first:attrChanged');
          },
          disconnected() {
            calls.push('first:disconnected');
          },
        });

        use(h, {
          connected() {
            calls.push('second:connected');
          },
          attrChanged() {
            calls.push('second:attrChanged');
          },
          disconnected() {
            calls.push('second:disconnected');
          },
        });
      },
      { observed: ['data-state'] },
    );

    document.body.append(h);
    h.setAttribute('data-state', 'on');
    h.remove();

    expect(calls).toEqual([
      'first:connected',
      'second:connected',
      'first:attrChanged',
      'second:attrChanged',
      'first:disconnected',
      'second:disconnected',
    ]);
  });

  it('should ignore controllers without matching hooks', () => {
    const connected = vi.fn();
    const attrChanged = vi.fn();

    const h = host(
      (h) => {
        use(h, {});
        use(h, { connected, attrChanged });
      },
      { observed: ['data-state'] },
    );

    document.body.append(h);
    h.setAttribute('data-state', 'on');

    expect(connected).toHaveBeenCalledOnce();
    expect(attrChanged).toHaveBeenCalledOnce();
  });

  it('should continue dispatching when a controller hook returns a Promise', () => {
    const calls: string[] = [];

    const firstConnected = vi.fn(async () => {
      calls.push('first:start');
      return await Promise.resolve();
    });
    const secondConnected = vi.fn(() => {
      calls.push('second');
    });

    const h = host(
      (h) => {
        use(h, { connected: firstConnected });
        use(h, { connected: secondConnected });
      },
      { observed: ['data-state'] },
    );

    document.body.append(h);

    expect(firstConnected).toHaveBeenCalledOnce();
    expect(secondConnected).toHaveBeenCalledOnce();
    expect(calls).toEqual(['first:start', 'second']);
  });

  it('should call adopted hooks for all registered controllers', () => {
    const firstAdopted = vi.fn();
    const secondAdopted = vi.fn();

    const h = host((h) => {
      use(h, { adopted: firstAdopted });
      use(h, { adopted: secondAdopted });
    });

    const other = document.implementation.createHTMLDocument();
    other.adoptNode(h);

    expect(firstAdopted).toHaveBeenCalledOnce();
    expect(secondAdopted).toHaveBeenCalledOnce();
  });

  it('should call formAssociated hooks for all registered controllers', () => {
    const firstFormAssociated = vi.fn();
    const secondFormAssociated = vi.fn();

    const h = host((h) => {
      use(h, { formAssociated: firstFormAssociated });
      use(h, { formAssociated: secondFormAssociated });
    }, FormHost);

    const form = document.createElement('form');
    form.append(h);
    document.body.append(form);

    expect(firstFormAssociated).toHaveBeenCalledOnce();
    expect(secondFormAssociated).toHaveBeenCalledOnce();
  });

  it('should call formDisabled hooks for all registered controllers', () => {
    const firstFormDisabled = vi.fn();
    const secondFormDisabled = vi.fn();

    const h = host((h) => {
      use(h, { formDisabled: firstFormDisabled });
      use(h, { formDisabled: secondFormDisabled });
    }, FormHost);

    const form = document.createElement('form');
    const fieldset = document.createElement('fieldset');
    fieldset.append(h);
    form.append(fieldset);
    document.body.append(form);
    fieldset.disabled = true;

    expect(firstFormDisabled).toHaveBeenCalledOnce();
    expect(secondFormDisabled).toHaveBeenCalledOnce();
  });

  it('should call formReset hooks for all registered controllers', () => {
    const firstFormReset = vi.fn();
    const secondFormReset = vi.fn();

    const h = host((h) => {
      use(h, { formReset: firstFormReset });
      use(h, { formReset: secondFormReset });
    }, FormHost);

    const form = document.createElement('form');
    form.append(h);
    document.body.append(form);
    form.reset();

    expect(firstFormReset).toHaveBeenCalledOnce();
    expect(secondFormReset).toHaveBeenCalledOnce();
  });

  it('should call formStateRestore hooks for all registered controllers', () => {
    const firstFormStateRestore = vi.fn();
    const secondFormStateRestore = vi.fn();

    const h = host((h) => {
      use(h, { formStateRestore: firstFormStateRestore });
      use(h, { formStateRestore: secondFormStateRestore });
    }, FormHost);

    h.formStateRestoreCallback('state', 'restore');

    expect(firstFormStateRestore).toHaveBeenCalledOnce();
    expect(secondFormStateRestore).toHaveBeenCalledOnce();
  });

  it('should pass the restored state and its mode to formStateRestore hooks (#214)', () => {
    const formStateRestore = vi.fn();
    const state = new FormData();
    state.append('text', 'typed');

    const h = host((h) => {
      use(h, { formStateRestore });
    }, FormHost);

    h.formStateRestoreCallback(state, 'restore');

    expect(formStateRestore).toHaveBeenCalledWith(state, 'restore');
  });

  it('should return the same ElementInternals instance for the same host', () => {
    const h = host(() => {});

    expect(internals(h)).toBe(internals(h));
  });
});

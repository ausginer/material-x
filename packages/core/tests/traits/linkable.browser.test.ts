import { describe, expect, it, vi, type Mock } from 'vitest';
import { useARIA } from '../../src/controllers/useARIA.ts';
import { useAttributes } from '../../src/controllers/useAttributes.ts';
import type { ControlledElement } from '../../src/element.ts';
import {
  useDisableableLinkable,
  useLinkable,
} from '../../src/traits/linkable.ts';
import { host, nextFrame } from '../browser.ts';

const LINKABLE_ATTRS = ['href', 'target'] as const;
const DISABLEABLE_LINKABLE_ATTRS = [
  'aria-disabled',
  'disabled',
  'href',
  'tabindex',
  'target',
] as const;

describe('useLinkable', () => {
  it('should mirror href to the anchor', () => {
    const native = document.createElement('a');
    const el = host(
      (h) => {
        useLinkable(h, native);
        h.append(native);
      },
      { observed: LINKABLE_ATTRS },
    );

    el.setAttribute('href', '/settings');

    expect(native).toHaveAttribute('href', '/settings');
  });

  it('should mirror target to the anchor', () => {
    const native = document.createElement('a');
    const el = host(
      (h) => {
        useLinkable(h, native);
        h.append(native);
      },
      { observed: LINKABLE_ATTRS },
    );

    el.setAttribute('target', '_blank');

    expect(native.target).toBe('_blank');
  });
});

/** Disables the anchor while the host has its own `disabled` attribute. */
function useDisableableLinkableOnAttribute(
  h: ControlledElement,
  native: HTMLAnchorElement,
): void {
  const setDisabled = useDisableableLinkable(h, native);
  useAttributes(h, { disabled: (_, value) => setDisabled(value != null) });
}

describe('useDisableableLinkable', () => {
  it('should disable the anchor when its function is called, with no disabled attribute', () => {
    const native = document.createElement('a');
    let setDisabled!: (disabled: boolean) => void;
    const el = host(
      (h) => {
        useLinkable(h, native);
        setDisabled = useDisableableLinkable(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );

    el.setAttribute('href', '/settings');
    setDisabled(true);

    expect([
      native.getAttribute('href'),
      native.ariaDisabled,
      native.getAttribute('tabindex'),
    ]).toEqual([null, 'true', null]);
  });

  it('should disable native navigation and focus while disabled', () => {
    const native = document.createElement('a');
    const el = host(
      (h) => {
        useLinkable(h, native);
        useDisableableLinkableOnAttribute(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );

    el.setAttribute('href', '/settings');
    el.setAttribute('disabled', '');

    expect(native).not.toHaveAttribute('href');
    expect(native.ariaDisabled).toBe('true');
    expect(native).not.toHaveAttribute('tabindex');
  });

  it('should give the anchor the link role while disabled', () => {
    const native = document.createElement('a');
    const el = host(
      (h) => {
        useLinkable(h, native);
        useDisableableLinkableOnAttribute(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );

    el.setAttribute('disabled', '');

    expect(native).toHaveAttribute('role', 'link');
  });

  it('should remove the link role when re-enabled', () => {
    const native = document.createElement('a');
    const el = host(
      (h) => {
        useLinkable(h, native);
        useDisableableLinkableOnAttribute(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );

    el.setAttribute('disabled', '');
    el.removeAttribute('disabled');

    expect(native).not.toHaveAttribute('role');
  });

  it('should let a click through once re-enabled', () => {
    const native = document.createElement('a');
    const click: Mock<EventListener> = vi.fn();
    const el = host(
      (h) => {
        useLinkable(h, native);
        useDisableableLinkableOnAttribute(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });

    el.setAttribute('disabled', '');
    el.removeAttribute('disabled');
    el.addEventListener('click', click);
    document.body.append(el);
    native.dispatchEvent(event);

    expect([event.defaultPrevented, click.mock.calls.length]).toEqual([
      false,
      1,
    ]);
  });

  it('should restore the latest host href when re-enabled', () => {
    const native = document.createElement('a');
    const el = host(
      (h) => {
        useLinkable(h, native);
        useDisableableLinkableOnAttribute(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );

    el.setAttribute('disabled', '');
    el.setAttribute('href', '/settings');

    expect(native).not.toHaveAttribute('href');

    el.removeAttribute('disabled');

    expect(native).toHaveAttribute('href', '/settings');
  });

  it('should clear href set by useLinkable when href changes while disabled', () => {
    // useLinkable fires first (sets href), then useDisableableLinkable fires
    // and overrides it (clears href). This relies on controller registration
    // order — useLinkable must be called before useDisableableLinkable.
    const native = document.createElement('a');
    const el = host(
      (h) => {
        useLinkable(h, native);
        useDisableableLinkableOnAttribute(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );

    el.setAttribute('disabled', '');
    el.setAttribute('href', '/new-page');

    expect(native).not.toHaveAttribute('href');
  });

  it.each([
    { anchor: '2', tabindex: 'its own tabindex' },
    { anchor: null, tabindex: 'no tabindex' },
  ])(
    'should give a re-enabled anchor with $tabindex its own back, and not the host tabindex',
    ({ anchor }) => {
      const native = document.createElement('a');
      const el = host(
        (h) => {
          useLinkable(h, native);
          useDisableableLinkableOnAttribute(h, native);
          h.append(native);
        },
        { observed: DISABLEABLE_LINKABLE_ATTRS },
      );

      if (anchor !== null) {
        native.setAttribute('tabindex', anchor);
      }

      el.setAttribute('tabindex', '3');
      el.setAttribute('disabled', '');
      el.removeAttribute('disabled');

      expect(native.getAttribute('tabindex')).toBe(anchor);
    },
  );

  it('should leave a host-provided aria-disabled on a mirrored anchor when re-enabled, and none after the host loses it', async () => {
    const native = document.createElement('a');
    const el = host(
      (h) => {
        useLinkable(h, native);
        useARIA(h, native);
        useDisableableLinkableOnAttribute(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );

    document.body.append(el);
    el.setAttribute('aria-disabled', 'false');
    el.setAttribute('disabled', '');
    await nextFrame();
    el.removeAttribute('disabled');
    await nextFrame();

    expect(native.ariaDisabled).toBe('false');

    el.removeAttribute('aria-disabled');
    await nextFrame();

    expect(native).not.toHaveAttribute('aria-disabled');
  });

  it('should give a disabled mirrored anchor its own aria-disabled after the host gets and loses one', async () => {
    const native = document.createElement('a');
    const el = host(
      (h) => {
        useLinkable(h, native);
        useARIA(h, native);
        useDisableableLinkableOnAttribute(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );

    document.body.append(el);
    el.setAttribute('disabled', '');
    el.setAttribute('aria-disabled', 'false');
    await nextFrame();
    el.removeAttribute('aria-disabled');
    await nextFrame();

    expect(native).toHaveAttribute('aria-disabled', 'true');
  });

  it('should prevent disabled click activation', () => {
    const native = document.createElement('a');
    const click: Mock<EventListener> = vi.fn();
    const el = host(
      (h) => {
        useLinkable(h, native);
        useDisableableLinkableOnAttribute(h, native);
        h.append(native);
      },
      { observed: DISABLEABLE_LINKABLE_ATTRS },
    );
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });

    el.setAttribute('disabled', '');
    el.addEventListener('click', click);
    document.body.append(el);
    native.dispatchEvent(event);

    expect(event.defaultPrevented).toBeTruthy();
    expect(click).not.toHaveBeenCalled();
  });
});

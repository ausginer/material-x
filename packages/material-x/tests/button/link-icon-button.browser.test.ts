import { describe, expect, it, vi, type Mock } from 'vitest';
import { server } from 'vitest/browser';
import '../../src/button/icon-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/icon/icon.ts';
import { describeLinkForm, getAnchor, HREF, readLinks } from '../link-form.ts';

const ICON = '<mx-icon aria-hidden="true">download</mx-icon>';

describeLinkForm('mx-link-icon-button', ICON);

function create(
  attributes: Readonly<Record<string, string>> = { href: HREF },
): HTMLElementTagNameMap['mx-link-icon-button'] {
  const element = document.createElement('mx-link-icon-button');
  element.innerHTML = ICON;

  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }

  document.body.append(element);
  return element;
}

describe('mx-link-icon-button download', () => {
  it.each(['', 'report.pdf'])(
    'should give the anchor download="%s"',
    (value) => {
      const element = create();

      element.download = value;

      expect(getAnchor(element).getAttribute('download')).toBe(value);
    },
  );

  it('should remove download from the anchor with the host one', () => {
    const element = create({ href: HREF, download: '' });

    element.removeAttribute('download');

    expect(getAnchor(element).hasAttribute('download')).toBe(false);
  });

  it('should give the anchor no download without the host one', () => {
    const element = create();

    expect(getAnchor(element).hasAttribute('download')).toBe(false);
  });
});

describe('mx-link-icon-button disabled', () => {
  it('should remove the anchor href', () => {
    const element = create({ href: HREF, disabled: '' });

    expect(getAnchor(element).hasAttribute('href')).toBe(false);
  });

  it('should mark the anchor aria-disabled', () => {
    const element = create({ href: HREF, disabled: '' });

    expect(getAnchor(element).getAttribute('aria-disabled')).toBe('true');
  });

  it('should give the anchor the link role', () => {
    const element = create({ href: HREF, disabled: '' });

    expect(getAnchor(element).getAttribute('role')).toBe('link');
  });

  it('should remove the link role from the anchor when re-enabled', () => {
    const element = create({ href: HREF, disabled: '' });

    element.disabled = false;

    expect(getAnchor(element).hasAttribute('role')).toBe(false);
  });

  it('should leave the disabled anchor with no tabindex', () => {
    const element = create({ href: HREF, disabled: '' });

    expect(getAnchor(element)).not.toHaveAttribute('tabindex');
  });

  it('should stop a click on the anchor', () => {
    const element = create({ href: HREF, disabled: '' });
    const click: Mock<EventListener> = vi.fn();
    element.addEventListener('click', click);

    getAnchor(element).click();

    expect(click).not.toHaveBeenCalled();
  });

  it("should give the anchor back the host's href and no tabindex when re-enabled", () => {
    const element = create({ href: HREF, disabled: '', tabindex: '0' });

    element.disabled = false;

    expect([
      getAnchor(element).getAttribute('href'),
      getAnchor(element).getAttribute('tabindex'),
    ]).toEqual([HREF, null]);
  });
});

// Only Chromium exposes its accessibility tree to the test.
describe.runIf(server.browser === 'chromium')(
  'mx-link-icon-button disabled, accessibility tree',
  () => {
    it("should be a link named by the host's aria-label", async () => {
      const element = create({
        href: HREF,
        disabled: '',
        'aria-label': 'Download',
      });
      element.id = 'link';

      expect(await readLinks('link')).toEqual([
        { role: 'link', name: 'Download' },
      ]);
    });
  },
);

describe('mx-link-icon-button custom states', () => {
  it.each([
    ['width', 'wide'],
    ['width', 'narrow'],
    ['color', 'tonal'],
    ['size', 'large'],
    ['shape', 'square'],
  ])(
    'should have the state that mx-icon-button has for %s="%s"',
    (name, value) => {
      const link = create({ href: HREF, [name]: value });
      const button = document.createElement('mx-icon-button');
      button.setAttribute(name, value);
      document.body.append(button);

      expect([
        link.matches(`:state(${value})`),
        button.matches(`:state(${value})`),
      ]).toEqual([true, true]);
    },
  );
});

import { describe, expect, it } from 'vitest';
import { server } from 'vitest/browser';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/icon/icon.ts';
import { nextFrame } from '../browser.ts';
import { describeLinkForm, HREF, readLinks } from '../link-form.ts';

const ICON = '<mx-icon slot="icon" aria-hidden="true">add</mx-icon>';

describeLinkForm('mx-link-fab', ICON);

function create(
  tag: 'mx-fab' | 'mx-link-fab',
  attributes: Readonly<Record<string, string>>,
): HTMLElement {
  const element = document.createElement(tag);
  element.innerHTML = `${ICON}Get started`;

  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }

  document.body.append(element);
  return element;
}

describe('mx-link-fab custom states', () => {
  it.each([
    [{ extended: 'closed' }, 'extended'],
    [{ extended: 'open' }, 'extended'],
    [{ extended: 'open' }, 'expanded'],
    [{ color: 'primary' }, 'primary'],
    [{ color: 'secondary' }, 'secondary'],
    [{ size: 'medium' }, 'medium'],
    [{ size: 'large' }, 'large'],
    [{ tonal: '' }, 'tonal'],
  ])(
    'should have the state that mx-fab has for %o: %s',
    (attributes, state) => {
      const link = create('mx-link-fab', { href: HREF, ...attributes });
      const button = create('mx-fab', attributes);

      expect([
        link.matches(`:state(${state})`),
        button.matches(`:state(${state})`),
      ]).toEqual([true, true]);
    },
  );
});

// Only Chromium exposes its accessibility tree to the test.
describe.runIf(server.browser === 'chromium')(
  'mx-link-fab extended accessibility tree',
  () => {
    it('should name the open extended link by its label', async () => {
      const element = create('mx-link-fab', { href: HREF, extended: 'open' });
      element.id = 'extended';
      await nextFrame();

      expect(await readLinks('extended')).toEqual([
        { role: 'link', name: 'Get started' },
      ]);
    });
  },
);

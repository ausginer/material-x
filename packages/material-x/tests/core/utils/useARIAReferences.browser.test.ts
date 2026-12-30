import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../../../src/button/button.ts';
import '../../../src/button/icon-button.ts';
import '../../../src/button/link-button.ts';
import '../../../src/button/link-icon-button.ts';
import '../../../src/button/switch-button.ts';
import '../../../src/button/switch-icon-button.ts';
import '../../../src/card/button-card.ts';
import '../../../src/card/link-card.ts';
import '../../../src/carousel/carousel-button-item.ts';
import '../../../src/carousel/carousel-link-item.ts';
import '../../../src/chip/assist-chip.ts';
import '../../../src/chip/filter-chip.ts';
import '../../../src/chip/input-chip.ts';
import '../../../src/chip/suggestion-chip.ts';
import '../../../src/fab/fab.ts';
import '../../../src/fab/link-fab.ts';
import '../../../src/fab-menu/fab-menu-item.ts';
import '../../../src/list/list-button-item.ts';
import '../../../src/list/list-link-item.ts';
import '../../../src/navigation/navigation-item.ts';
import '../../../src/search/search-bar.ts';
import { nextFrame } from '../../browser.ts';
import { findRole } from '../../search/search.a11y.ts';

/**
 * Every native container, whose `.host` is its native element, and the input
 * chip, whose `.primary` button has the host's references.
 */
const TAGS: readonly string[] = [
  'mx-button',
  'mx-icon-button',
  'mx-link-button',
  'mx-link-icon-button',
  'mx-switch-button',
  'mx-switch-icon-button',
  'mx-button-card',
  'mx-link-card',
  'mx-carousel-button-item',
  'mx-carousel-link-item',
  'mx-assist-chip',
  'mx-suggestion-chip',
  'mx-filter-chip',
  'mx-input-chip',
  'mx-fab',
  'mx-link-fab',
  'mx-fab-menu-item',
  'mx-list-button-item',
  'mx-list-link-item',
  'mx-navigation-item',
  'mx-search-bar',
];

const RELATIONS = [
  ['aria-labelledby', 'ariaLabelledByElements'],
  ['aria-describedby', 'ariaDescribedByElements'],
] as const;

type Fixture = Readonly<{
  host: HTMLElement;
  native: HTMLElement;
  first: HTMLElement;
  second: HTMLElement;
}>;

function nativeOf(host: HTMLElement): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>('.host, .primary')!;
}

async function render(tag: string): Promise<Fixture> {
  const first = document.createElement('p');
  first.id = 'first-text';
  first.textContent = 'First text';
  const second = document.createElement('p');
  second.id = 'second-text';
  second.textContent = 'Second text';
  const host = document.createElement(tag);
  host.id = 'host';
  host.textContent = 'Action';
  document.body.append(first, second, host);
  await nextFrame();

  return {
    host,
    native: nativeOf(host),
    first,
    second,
  };
}

describe.each(TAGS)('%s relations', (tag) => {
  describe.each(RELATIONS)('%s', (name, property) => {
    it(`should give the native element the host's ${property}`, async () => {
      const { host, native, first } = await render(tag);
      host[property] = [first];
      await nextFrame();

      expect(native[property]).toEqual([first]);
    });

    it(`should give the native element the elements that the host's ${name} references`, async () => {
      const { host, native, first, second } = await render(tag);
      host.setAttribute(name, `${first.id} ${second.id}`);
      await nextFrame();

      expect(native[property]).toEqual([first, second]);
    });

    it(`should give the native element the host's ${property} when it is set again`, async () => {
      const { host, native, first, second } = await render(tag);
      host[property] = [first];
      await nextFrame();
      host[property] = [second];
      await nextFrame();

      expect(native[property]).toEqual([second]);
    });

    it(`should remove the native element's ${property} when the host's is removed`, async () => {
      const { host, native, first } = await render(tag);
      host[property] = [first];
      await nextFrame();
      host[property] = null;
      await nextFrame();

      expect({
        elements: native[property],
        attribute: native.hasAttribute(name),
      }).toEqual({ elements: null, attribute: false });
    });

    it(`should give the native element the host's ${property} set before the host connects`, async () => {
      const first = document.createElement('p');
      document.body.append(first);
      const host = document.createElement(tag);
      host[property] = [first];
      document.body.append(host);
      await nextFrame();

      expect(nativeOf(host)[property]).toEqual([first]);
    });
  });
});

// The rows read Chromium's tree, the only one a row can read.
describe.runIf(server.browser === 'chromium')(
  'native container relations in the accessibility tree',
  () => {
    async function readButton() {
      return findRole(await commands.readAccessibilityTree('#host'), 'button')!;
    }

    it("should describe the button by the host's ariaDescribedByElements", async () => {
      const { host, first } = await render('mx-button');
      host.ariaDescribedByElements = [first];
      await nextFrame();

      expect((await readButton()).description).toBe('First text');
    });

    it("should describe the button by the host's aria-describedby", async () => {
      const { host, first } = await render('mx-button');
      host.setAttribute('aria-describedby', first.id);
      await nextFrame();

      expect((await readButton()).description).toBe('First text');
    });

    it("should name the button by the host's ariaLabelledByElements", async () => {
      const { host, first } = await render('mx-button');
      host.ariaLabelledByElements = [first];
      await nextFrame();

      expect((await readButton()).name).toBe('First text');
    });

    it("should name the button by the host's aria-labelledby", async () => {
      const { host, first } = await render('mx-button');
      host.setAttribute('aria-labelledby', first.id);
      await nextFrame();

      expect((await readButton()).name).toBe('First text');
    });

    it("should describe the button by the host's ariaDescribedByElements set again", async () => {
      const { host, first, second } = await render('mx-button');
      host.ariaDescribedByElements = [first];
      await nextFrame();
      host.ariaDescribedByElements = [second];
      await nextFrame();

      expect((await readButton()).description).toBe('Second text');
    });

    it("should describe the button by nothing once the host's ariaDescribedByElements is removed", async () => {
      const { host, first } = await render('mx-button');
      host.ariaDescribedByElements = [first];
      await nextFrame();
      host.ariaDescribedByElements = null;
      await nextFrame();

      expect((await readButton()).description).toBe('');
    });

    it("should name the button by its content once the host's ariaLabelledByElements is removed", async () => {
      const { host, first } = await render('mx-button');
      host.ariaLabelledByElements = [first];
      await nextFrame();
      host.ariaLabelledByElements = null;
      await nextFrame();

      expect((await readButton()).name).toBe('Action');
    });
  },
);

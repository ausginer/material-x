import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/card/button-card.ts';
import '../../src/card/card.ts';
import '../../src/card/link-card.ts';
import type ButtonCard from '../../src/card/button-card.ts';
import type LinkCard from '../../src/card/link-card.ts';

export const TAB: string =
  server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

export type InteractiveCard = LinkCard | ButtonCard;

export type InteractiveCardTag = 'mx-link-card' | 'mx-button-card';

/** What the rows that both elements share need to know of each. */
export type InteractiveCardCase = Readonly<{
  tag: InteractiveCardTag;
  native: 'a' | 'button';
  role: 'link' | 'button';
}>;

type AccessibilityNode = Awaited<
  ReturnType<typeof commands.readAccessibilityTree>
>;

/**
 * Creates the card with `html` as its content, in a group named _Fixture_ whose
 * id is `fixture`. A link card gets an `href`, so that it is a link.
 */
export function createInteractiveCard(
  { tag }: InteractiveCardCase,
  html = 'Content',
): InteractiveCard {
  const container = document.createElement('div');
  container.id = 'fixture';
  container.role = 'group';
  container.ariaLabel = 'Fixture';
  const card = document.createElement(tag);
  card.innerHTML = html;

  if (tag === 'mx-link-card') {
    card.setAttribute('href', '#interactive-card');
  }

  container.append(card);
  document.body.append(container);
  return card;
}

export function getNative(card: InteractiveCard): HTMLElement {
  return card.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/**
 * The position of `element`'s centre in the card's box. Playwright doesn't act
 * on an `inert` element, so a row presses the card there.
 */
export function positionOf(
  card: InteractiveCard,
  element: Element,
): Readonly<{ position: Readonly<{ x: number; y: number }> }> {
  const outer = getNative(card).getBoundingClientRect();
  const inner = element.getBoundingClientRect();

  return {
    position: {
      x: inner.left + inner.width / 2 - outer.left,
      y: inner.top + inner.height / 2 - outer.top,
    },
  };
}

/** Focuses a button before the card, so that Tab moves to the card next. */
export function focusBefore(card: InteractiveCard): HTMLButtonElement {
  const before = document.createElement('button');
  before.textContent = 'Before';
  card.parentElement!.before(before);
  before.focus();
  return before;
}

/** The first node of `tree`, in document order, that has `role`. */
export function findRole(
  tree: AccessibilityNode,
  role: string,
): AccessibilityNode | undefined {
  if (tree.role === role) {
    return tree;
  }

  for (const child of tree.children) {
    const found = findRole(child, role);

    if (found) {
      return found;
    }
  }

  return undefined;
}

/** Counts the `click` events that reach the card while the row runs. */
export function countClicks(card: InteractiveCard): () => number {
  let count = 0;
  card.addEventListener('click', (event) => {
    // A link card's click would navigate the test's page.
    event.preventDefault();
    count += 1;
  });

  return () => count;
}

afterEach(() => {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
});

/** The rows that hold for both elements. */
export function describeInteractiveCard(testCase: InteractiveCardCase): void {
  const { tag, native, role } = testCase;
  const create = (html?: string) => createInteractiveCard(testCase, html);

  describe(`${tag} as an interactive card`, () => {
    describe('variant', () => {
      it('should have no variant by default', () => {
        expect(create().variant).toBeNull();
      });

      it('should reflect the property to the attribute and back', () => {
        const card = create();

        card.variant = 'elevated';
        const reflected = card.getAttribute('variant');
        card.setAttribute('variant', 'outlined');

        expect([reflected, card.variant]).toEqual(['elevated', 'outlined']);
      });

      it('should replace the previous state when the variant changes', () => {
        const card = create();
        card.variant = 'elevated';

        card.variant = 'outlined';

        expect({
          elevated: card.matches(':state(elevated)'),
          outlined: card.matches(':state(outlined)'),
        }).toEqual({ elevated: false, outlined: true });
      });

      it('should clear the state when the variant is removed', () => {
        const card = create();
        card.variant = 'outlined';

        card.removeAttribute('variant');

        expect(card.matches(':state(outlined)')).toBe(false);
      });
    });

    describe('shadow tree', () => {
      it(`should hold one ${native}, with the class host and the part impl, that holds the slot`, () => {
        const card = create();
        const { children } = card.shadowRoot!;
        const host = getNative(card);

        expect({
          roots: [...children].map((child) => child.localName),
          className: host.className,
          part: host.getAttribute('part'),
          slot: host.querySelector('slot')?.name,
        }).toEqual({
          roots: [native],
          className: 'host',
          part: 'impl',
          slot: '',
        });
      });

      it("should be the card's box, a block", () => {
        expect(getComputedStyle(create()).display).toBe('flow-root');
      });
    });

    describe('focus', () => {
      it(`should focus the ${native} on focus()`, () => {
        const card = create();

        card.focus();

        expect(card.shadowRoot!.activeElement).toBe(getNative(card));
      });

      it('should be one tab stop', async () => {
        const card = create();
        focusBefore(card);
        const after = document.createElement('button');
        card.parentElement!.after(after);

        await userEvent.keyboard(TAB);
        const first = card.shadowRoot!.activeElement;
        await userEvent.keyboard(TAB);

        expect([first, document.activeElement]).toEqual([
          getNative(card),
          after,
        ]);
      });
    });

    describe('activation', () => {
      it('should fire one click that reaches the host for a pointer click anywhere on the card', async () => {
        const card = create('<div style="block-size: 80px">Content</div>');
        const clicks = countClicks(card);

        await userEvent.click(getNative(card), { position: { x: 4, y: 4 } });
        await userEvent.click(getNative(card));

        expect(clicks()).toBe(2);
      });
    });

    describe('inert content', () => {
      const INSTANCE =
        '<span><button inert>Get started</button></span><span>Buttons</span>';

      it('should keep an inert instance out of the tab order', async () => {
        const card = create(INSTANCE);
        focusBefore(card);
        const after = document.createElement('button');
        card.parentElement!.after(after);

        await userEvent.keyboard(TAB);
        await userEvent.keyboard(TAB);

        expect(document.activeElement).toBe(after);
      });

      it('should activate the card once for a click on an inert instance', async () => {
        const card = create(INSTANCE);
        const instance = card.querySelector('button')!;
        let instanceClicks = 0;
        instance.addEventListener('click', () => {
          instanceClicks += 1;
        });
        const clicks = countClicks(card);

        await userEvent.click(getNative(card), positionOf(card, instance));

        expect([clicks(), instanceClicks]).toEqual([1, 0]);
      });

      it('should hover the card, and not the instance, under the pointer', async () => {
        const card = create(INSTANCE);
        const instance = card.querySelector('button')!;

        await userEvent.hover(getNative(card), positionOf(card, instance));

        // The hit test passes through the instance to what is under it.
        const { x, y } = positionOf(card, instance).position;
        const { left, top } = getNative(card).getBoundingClientRect();
        const hit = document.elementFromPoint(left + x, top + y);

        expect({
          card: card.matches(':hover'),
          instance: instance.matches(':hover'),
          hitsInstance: instance.contains(hit),
          hitsCard: card.contains(hit),
        }).toEqual({
          card: true,
          instance: false,
          hitsInstance: false,
          hitsCard: true,
        });
      });
    });

    describe("a nested mx-card's shape", () => {
      it('should be its own', () => {
        const card = create();
        card.style.setProperty('--md-card-container-shape', '20px');
        const nested = document.createElement('mx-card');
        nested.style.setProperty('--md-card-container-shape', '5px');
        card.append(nested);

        expect(getComputedStyle(nested).borderTopLeftRadius).toBe('5px');
      });
    });

    // Only Chromium exposes its accessibility tree to the test.
    describe.runIf(server.browser === 'chromium')('accessibility tree', () => {
      it(`should be a ${role} named by its content`, async () => {
        create('<h3>Buttons</h3><p>Seven variants</p>');

        const node = findRole(
          await commands.readAccessibilityTree('#fixture'),
          role,
        );

        expect(node?.name).toBe('Buttons Seven variants');
      });

      it("should take the host's aria-label as its name", async () => {
        const card = create();
        card.setAttribute('aria-label', 'Package');

        const node = findRole(
          await commands.readAccessibilityTree('#fixture'),
          role,
        );

        expect(node?.name).toBe('Package');
      });

      it("should leave an inert instance's text out of its name", async () => {
        create(
          '<span><button inert>Get started</button></span><span>Buttons</span>',
        );

        const node = findRole(
          await commands.readAccessibilityTree('#fixture'),
          role,
        );

        expect(node?.name).toBe('Buttons');
      });
    });
  });
}

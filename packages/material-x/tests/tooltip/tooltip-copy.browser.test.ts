/**
 * `repo:RD-155` properties 7 and 14 for a button that the page copies: the
 * tooltip around the copy describes it, and `data-mx-described` marks a button
 * exactly while its description is a tooltip's (#1025).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { nextFrame, slotChanged } from '../browser.ts';
import {
  anchorOf,
  createTooltip,
  NATIVE_BUTTON,
  type TooltipElement,
} from './tooltip.fixtures.ts';

const MARK = 'data-mx-described';

afterEach(() => {
  document.body.replaceChildren();
});

/** A deep clone, whose type `cloneNode()` doesn't keep. */
function copy<T extends Element>(element: T): T {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return element.cloneNode(true) as T;
}

/** The text element of `host`. */
function textOf(host: TooltipElement): HTMLElement {
  return host.querySelector<HTMLElement>('[slot="supporting-text"]')!;
}

/** An element of the page with the id `own`, in the document. */
function createOwn(): HTMLElement {
  const own = document.createElement('p');
  own.id = 'own';
  document.body.append(own);

  return own;
}

describe('a copy of an anchor that mx-tooltip describes', () => {
  it("should have the copied tooltip's text in its list", async () => {
    const clone = copy(await createTooltip(NATIVE_BUTTON));
    document.body.append(clone);
    await slotChanged();

    expect(anchorOf(clone).ariaDescribedByElements).toEqual([textOf(clone)]);
  });

  it("should have a second tooltip's text in its list once it replaces that tooltip's button", async () => {
    const button = copy(anchorOf(await createTooltip(NATIVE_BUTTON)));
    const second = await createTooltip(NATIVE_BUTTON, 'Second');
    anchorOf(second).replaceWith(button);
    await slotChanged();

    expect(button.ariaDescribedByElements).toEqual([textOf(second)]);
  });

  it('should have no element in its list when the page had set an empty list on the button', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    anchorOf(host).ariaDescribedByElements = [];
    await nextFrame();
    const clone = copy(host);
    document.body.append(clone);
    await slotChanged();

    // For an empty attribute, Firefox gives null and the others an empty list.
    expect(anchorOf(clone).ariaDescribedByElements ?? []).toEqual([]);
  });

  it('should keep the id that the page gives it before the insertion, without the mark', async () => {
    createOwn();
    const clone = copy(await createTooltip(NATIVE_BUTTON));
    const anchor = anchorOf(clone);
    anchor.setAttribute('aria-describedby', 'own');
    document.body.append(clone);
    await slotChanged();

    expect([
      anchor.getAttribute('aria-describedby'),
      anchor.hasAttribute(MARK),
    ]).toEqual(['own', false]);
  });

  it('should keep an id that names no element yet', async () => {
    const clone = copy(await createTooltip(NATIVE_BUTTON));
    const anchor = anchorOf(clone);
    anchor.setAttribute('aria-describedby', 'own');
    document.body.append(clone);
    await nextFrame();
    const own = createOwn();

    expect(anchor.ariaDescribedByElements).toEqual([own]);
  });

  it('should keep the element that the page gives it before the insertion, after the element leaves the document for a time', async () => {
    const own = createOwn();
    const clone = copy(await createTooltip(NATIVE_BUTTON));
    const anchor = anchorOf(clone);
    anchor.ariaDescribedByElements = [own];
    document.body.append(clone);
    await nextFrame();
    own.remove();
    await nextFrame();
    textOf(clone).replaceWith(copy(textOf(clone)));
    await nextFrame();
    document.body.append(own);
    await nextFrame();

    expect(anchor.ariaDescribedByElements).toEqual([own]);
  });
});

describe('data-mx-described', () => {
  it('should be on the button in the tooltip, and leave it with aria-describedby once the button moves out', async () => {
    const anchor = anchorOf(await createTooltip(NATIVE_BUTTON));
    const inside = anchor.hasAttribute(MARK);
    document.body.append(anchor);
    await slotChanged();

    expect([
      inside,
      anchor.hasAttribute(MARK),
      anchor.hasAttribute('aria-describedby'),
    ]).toEqual([true, false, false]);
  });

  it('should not be on the button of a tooltip without a text', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    textOf(host).remove();
    await slotChanged();

    expect(anchorOf(host).hasAttribute(MARK)).toBe(false);
  });

  it('should leave a button that the page describes and moves out in one task', async () => {
    createOwn();
    const anchor = anchorOf(await createTooltip(NATIVE_BUTTON));
    anchor.setAttribute('aria-describedby', 'own');
    document.body.append(anchor);
    await slotChanged();

    expect([
      anchor.getAttribute('aria-describedby'),
      anchor.hasAttribute(MARK),
    ]).toEqual(['own', false]);
  });

  // The second tooltip's slot changes first, and describes the button while the
  // first tooltip still holds it.
  it('should stay on a button that replaces the button of a second tooltip in one task with the removal of its own', async () => {
    const first = await createTooltip(NATIVE_BUTTON);
    const second = await createTooltip(NATIVE_BUTTON, 'Second');
    const anchor = anchorOf(first);
    anchorOf(second).remove();
    second.prepend(anchor);
    first.remove();
    await nextFrame();

    expect([anchor.ariaDescribedByElements, anchor.hasAttribute(MARK)]).toEqual(
      [[textOf(second)], true],
    );
  });
});

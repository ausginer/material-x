import { commands } from 'vitest/browser';
import { nextFrame, settleAnimations } from './browser.ts';
import { focusFirst } from './focus-indicator.ts';

/** A state that a row reads both forms in. */
export type ParityState = 'rest' | 'hovered' | 'focused' | 'pressed';

/** The value of `cursor` that is drawn, with `auto` resolved as the engines do. */
function drawnCursor(target: HTMLElement, cursor: string): string {
  if (cursor !== 'auto') {
    return cursor;
  }

  // Over a link, `auto` is the hand, and over a button the arrow.
  return target instanceof HTMLAnchorElement && target.hasAttribute('href')
    ? 'pointer'
    : 'default';
}

function centreOf(target: HTMLElement): readonly [number, number] {
  const { left, top, width, height } = target.getBoundingClientRect();
  return [left + width / 2, top + height / 2];
}

/**
 * The values of `element` that its drawing is made of: its `.host` box with
 * its border, its state layer, its press target, its icon and, when it has
 * one, its label.
 */
function readDrawing(element: HTMLElement): Readonly<Record<string, unknown>> {
  const target = element.shadowRoot!.querySelector<HTMLElement>('.host')!;
  const style = getComputedStyle(target);
  const stateLayer = getComputedStyle(target, '::before');
  const { width, height } = target.getBoundingClientRect();
  const pressTarget = element.shadowRoot!.querySelector('.press-target');
  const icon = getComputedStyle(element.querySelector('mx-icon')!);
  const label = element.shadowRoot!.querySelector('.label');
  const labelStyle = label && getComputedStyle(label);

  return {
    width,
    height,
    backgroundColor: style.backgroundColor,
    borderRadius: [
      style.borderStartStartRadius,
      style.borderStartEndRadius,
      style.borderEndEndRadius,
      style.borderEndStartRadius,
    ],
    padding: [
      style.paddingTop,
      style.paddingRight,
      style.paddingBottom,
      style.paddingLeft,
    ],
    border: [
      style.borderTopWidth,
      style.borderRightWidth,
      style.borderBottomWidth,
      style.borderLeftWidth,
      style.borderTopStyle,
      style.borderTopColor,
    ],
    boxShadow: style.boxShadow,
    cursor: drawnCursor(target, style.cursor),
    textDecorationLine: style.textDecorationLine,
    stateLayer: [stateLayer.backgroundColor, stateLayer.opacity],
    pressTarget: pressTarget && [
      pressTarget.getBoundingClientRect().width,
      pressTarget.getBoundingClientRect().height,
    ],
    icon: [icon.color, icon.fontSize],
    label: labelStyle && [
      labelStyle.color,
      labelStyle.font,
      labelStyle.lineHeight,
      labelStyle.letterSpacing,
    ],
  };
}

/** Reads `element` in `state`, entered by real input, and leaves the state. */
async function readIn(
  element: HTMLElement,
  state: ParityState,
): Promise<Readonly<Record<string, unknown>>> {
  const target = element.shadowRoot!.querySelector<HTMLElement>('.host')!;

  if (state === 'hovered') {
    await commands.pointerMove(...centreOf(target), 1);
  } else if (state === 'pressed') {
    await commands.pointerPress(...centreOf(target));
  } else if (state === 'focused') {
    await focusFirst(element);
  }

  await nextFrame();
  // The FAB's elevation level is a transition on the host, and the open
  // extended FAB's `.host` transitions every property, its shadow included, so
  // the host's finish first.
  for (const animation of element.getAnimations()) {
    animation.finish();
  }

  await settleAnimations(element);
  const drawing = readDrawing(element);

  if (state === 'pressed') {
    await commands.pointerRelease();
  }

  if (state !== 'rest') {
    await commands.pointerMove(innerWidth - 1, innerHeight - 1, 1);
    target.blur();
    await nextFrame();
  }

  return drawing;
}

/**
 * Renders the button form and then the link form with `attributes` and
 * `content`, each alone at the same position, and reads each in `state`. Firefox
 * gives a box whose width isn't a whole pixel a width that depends on where the
 * box is, so the two forms are read in one place. A link row clicks nothing, since
 * the link form's `href` is the page's own. `wrap` gives the element that the
 * fixture holds, such as the container that draws a tab: by default, the form.
 */
export async function readBothForms(
  [buttonTag, linkTag]: readonly [string, string],
  attributes: Readonly<Record<string, string>>,
  content: string,
  state: ParityState,
  wrap: (form: HTMLElement, index: number) => HTMLElement = (form) => form,
): Promise<readonly [unknown, unknown]> {
  const forms = [buttonTag, linkTag].map((tag) => {
    const element = document.createElement(tag);
    element.innerHTML = content;

    for (const [name, value] of Object.entries(attributes)) {
      element.setAttribute(name, value);
    }

    if (tag === linkTag) {
      element.setAttribute('href', '#link-form-parity');
    }

    return element;
  });
  const fixture = document.createElement('div');
  fixture.style.cssText = 'display: flex; padding: 32px';
  document.body.append(fixture);
  // One form at a time, so each is read alone in the fixture.
  const readAlone = async (form: HTMLElement, index: number) => {
    fixture.replaceChildren(wrap(form, index));
    await nextFrame();
    return await readIn(form, state);
  };
  const button = await readAlone(forms[0]!, 0);
  const link = await readAlone(forms[1]!, 1);

  return [button, link];
}

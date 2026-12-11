import { describe, expect, it, onTestFinished } from 'vitest';
import type Card from '../src/card/card.ts';
import '../src/card/card.ts';
import type Checkbox from '../src/checkbox/checkbox.ts';
import '../src/checkbox/checkbox.ts';
import type InputChip from '../src/chip/input-chip.ts';
import '../src/chip/input-chip.ts';
import { restoredReset } from './browser.ts';

/** A universal reset as Tailwind's preflight writes it. */
const RESET =
  '*, ::before, ::after { margin: 0; padding: 0; border: 0 solid; box-sizing: border-box; }';

/** A page's styles, for the current test. */
function addPageStyle(css: string): void {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  onTestFinished(() => style.remove());
}

function createCheckbox(): Checkbox {
  const checkbox = document.createElement('mx-checkbox');
  document.body.append(checkbox);
  onTestFinished(() => checkbox.remove());
  return checkbox;
}

function createCard(): Card {
  const card = document.createElement('mx-card');
  card.append(document.createElement('div'));
  document.body.append(card);
  onTestFinished(() => card.remove());
  return card;
}

function createInputChip(): InputChip {
  const chip = document.createElement('mx-input-chip');
  chip.textContent = 'Ping Qiang';
  document.body.append(chip);
  onTestFinished(() => chip.remove());
  return chip;
}

/** The border width of the checkbox's container, its `::after`. */
function containerBorder(checkbox: Checkbox): string {
  return getComputedStyle(checkbox, '::after').borderTopWidth;
}

/** The distance from the card's start edge to its content's. */
function contentInset(card: Card): number {
  return (
    card.firstElementChild!.getBoundingClientRect().left -
    card.getBoundingClientRect().left
  );
}

describe('preflight-restore.css', () => {
  it("should give back the checkbox container's border that the reset sets to 0", () => {
    const own = containerBorder(createCheckbox());
    addPageStyle(`@layer base { ${RESET} }`);
    const reset = containerBorder(createCheckbox());
    addPageStyle(restoredReset(RESET));

    expect({
      reset,
      restored: containerBorder(createCheckbox()),
    }).toStrictEqual({ reset: '0px', restored: own });
  });

  it("should give back the input chip's outline, which its host draws, that the reset sets to 0", () => {
    const outline = (chip: InputChip) => getComputedStyle(chip).borderTopWidth;
    const own = outline(createInputChip());
    addPageStyle(`@layer base { ${RESET} }`);
    const reset = outline(createInputChip());
    addPageStyle(restoredReset(RESET));

    expect({
      reset,
      restored: outline(createInputChip()),
    }).toStrictEqual({ reset: '0px', restored: own });
  });

  it('should leave a page rule that names the element before it in the same layer', () => {
    addPageStyle(
      `@layer base { ${RESET} } @layer base { mx-card { padding: 8px; } }`,
    );
    addPageStyle(restoredReset(''));

    expect(contentInset(createCard())).toBe(8);
  });

  it('should leave the reset in force when it comes before the reset in the same layer', () => {
    // The README places the restore after the reset, in the reset's layer.
    addPageStyle(restoredReset(''));
    addPageStyle(`@layer base { ${RESET} }`);

    expect(contentInset(createCard())).toBe(0);
  });
});

import '../../src/button/split-button.ts';

/** The family of `keyboard-arrow-down.ttf`, which holds the chevron's glyph. */
export const ARROW_FAMILY = 'Split Arrow';

function appendSplitButton(row: HTMLElement, size: string, open: boolean) {
  const split = document.createElement('mx-split-button');

  if (size) {
    split.setAttribute('size', size);
  }

  split.toggleAttribute('open', open);
  split.setAttribute('secondarylabel', 'More');

  // A character that the loaded Roboto faces hold, so that no system font
  // renders part of the fixture.
  const glyph = document.createElement('span');
  glyph.slot = 'icon';
  glyph.textContent = '+';
  split.append(glyph, 'Save');
  row.append(split);

  return split;
}

/**
 * The fixture of the split button's sizes screenshot: a row per size, each
 * with a closed and an open split button. Returns the fixture, appended to
 * the body, and its split buttons.
 */
export function appendSizesFixture(): Readonly<{
  fixture: HTMLElement;
  splits: readonly HTMLElement[];
}> {
  const fixture = document.createElement('div');
  fixture.className = 'mx-test-fixture';
  fixture.dataset['testid'] = 'split-sizes';
  fixture.style.cssText = `flex-direction: column; align-items: start; --md-icon-font: ${ARROW_FAMILY};`;
  document.body.append(fixture);

  const splits = ['xsmall', '', 'medium', 'large', 'xlarge'].flatMap((size) => {
    const row = document.createElement('div');
    row.style.cssText = 'display: flex; align-items: center; gap: 16px;';
    fixture.append(row);

    return [false, true].map((open) => appendSplitButton(row, size, open));
  });

  return { fixture, splits };
}

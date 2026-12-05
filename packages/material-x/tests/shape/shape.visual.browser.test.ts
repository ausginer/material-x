import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { SHAPE_NAMES, type ShapeName } from '../../src/shape/definitions.ts';
import { shapeFile } from '../../src/shape/polygon.ts';

/** Adds the shapes' files to the document. */
function addShapes(names: readonly ShapeName[]): void {
  const style = document.createElement('style');
  style.textContent = names.map((name) => shapeFile(name)).join('\n');
  document.head.append(style);
}

function createSwatch(name: ShapeName, width: number, height: number) {
  const swatch = document.createElement('div');
  swatch.style.cssText = `width: ${width}px; height: ${height}px; background: #6750a4; clip-path: var(--md-shape-${name});`;

  return swatch;
}

describe('the shape library visual regression', () => {
  it('should match the 35 shapes at 48px', async () => {
    addShapes(SHAPE_NAMES);
    const fixture = document.createElement('div');
    fixture.className = 'mx-test-fixture';
    fixture.dataset['testid'] = 'gallery';
    fixture.style.cssText =
      'display: inline-grid; grid-template-columns: repeat(7, 48px); gap: 16px; padding: 16px; background: white';
    fixture.append(...SHAPE_NAMES.map((name) => createSwatch(name, 48, 48)));
    document.body.append(fixture);

    await expect
      .element(page.getByTestId('gallery'))
      .toMatchScreenshot('shape-gallery.png');
  });

  it('should stretch a shape to a box that is not square', async () => {
    addShapes(['cookie-9-sided']);
    const fixture = document.createElement('div');
    fixture.className = 'mx-test-fixture';
    fixture.dataset['testid'] = 'stretched';
    fixture.style.cssText =
      'display: inline-block; padding: 16px; background: white';
    fixture.append(createSwatch('cookie-9-sided', 300, 200));
    document.body.append(fixture);

    await expect
      .element(page.getByTestId('stretched'))
      .toMatchScreenshot('shape-stretched.png');
  });
});

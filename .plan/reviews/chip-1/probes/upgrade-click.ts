/**
 * The recheck's probe of `RD-154` property 2 as amended: a page listener on an
 * input chip's host, added before the element is defined, and the host's
 * `click()` after the upgrade. Copied to `tests/chip/` as a browser test file
 * to run, and removed after. The file imports the chip only after the page's
 * listener exists.
 */
import { expect, it } from 'vitest';

it('should give a listener added before the upgrade one click at click() on the host', async () => {
  const chip = document.createElement('mx-input-chip');
  chip.textContent = 'Label';
  document.body.append(chip);
  const log: string[] = [];

  for (const type of ['click', 'remove']) {
    chip.addEventListener(type, () => log.push(type));
  }

  await import('../../src/chip/input-chip.ts');
  await customElements.whenDefined('mx-input-chip');
  await new Promise(requestAnimationFrame);
  chip.click();

  console.log(JSON.stringify(log));
  expect(log).toEqual(['click']);
});

/**
 * The commands that only Playwright performs, for the rows tagged `playwright`
 * alone. A Safari project skips those rows (`repo:RD-12`), and no other engine
 * of the gate fails on an untagged one, so the refusal here is in every engine.
 *
 * A tagged row takes an engine's condition from its `describe`: `it.skipIf` and
 * `it.runIf` set the row's own `skip`, which wins over the tag's.
 *
 * An emulation lasts until the row that turned it on ends, so a row turns it
 * off only to read what follows.
 */
import { onTestFinished, TestRunner } from 'vitest';
import { commands } from 'vitest/browser';
import { setReducedMotion } from '../browser.ts';

const playwright = { ...commands };

function requireTag(command: string): void {
  if (!TestRunner.getCurrentTest()?.tags?.includes('playwright')) {
    throw new Error(
      `${command} needs Playwright: only a row tagged 'playwright' can call it`,
    );
  }
}

commands.emulateForcedColors = async (forced) => {
  requireTag('emulateForcedColors');

  if (forced) {
    onTestFinished(async () => {
      await playwright.emulateForcedColors(false);
    });
  }

  await playwright.emulateForcedColors(forced);
};

commands.emulateReducedMotion = async (reduced) => {
  requireTag('emulateReducedMotion');

  if (reduced) {
    // The page has delivered the change before the next row.
    onTestFinished(async () => {
      await setReducedMotion(false);
    });
  }

  await playwright.emulateReducedMotion(reduced);
};

commands.requestGC = async () => {
  requireTag('requestGC');
  await playwright.requestGC();
};

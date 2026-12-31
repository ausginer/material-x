/**
 * The commands that only Playwright performs, for the rows tagged `playwright`
 * alone. A Safari project skips those rows (`repo:RD-12`), and no other engine
 * of the gate fails on an untagged one, so the refusal here is in every engine.
 *
 * An emulation lasts until the row that turned it on ends, so a row turns it
 * off only to read what follows. A key that a row holds is released then too.
 */
import { beforeEach, onTestFinished, TestRunner } from 'vitest';
import { commands, server } from 'vitest/browser';
import { resolveComputed, setReducedMotion } from '../browser.ts';

const playwright = { ...commands };

// `it.skipIf` and `it.runIf` set the row's own `skip`, also when it is false,
// and it wins over the one that the tag has in a Safari project.
if (server.browser === 'safari') {
  beforeEach(({ skip, task }) => {
    if (task.tags?.includes('playwright')) {
      skip();
    }
  });
}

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

  // When WebKit frees memory, it drops the document's style resolver, and until
  // the next style computation it misses a change of the setting: the root keeps
  // its old style (#671). A style that is up to date isn't computed again, so
  // this reads the one of a new element.
  resolveComputed('color', 'red');
  await playwright.emulateReducedMotion(reduced);
};

const heldKeys = new Set<string>();

commands.keyPress = async (key) => {
  requireTag('keyPress');

  if (!heldKeys.has(key)) {
    heldKeys.add(key);
    onTestFinished(async () => {
      if (heldKeys.has(key)) {
        await commands.keyRelease(key);
      }
    });
  }

  await playwright.keyPress(key);
};

commands.keyRelease = async (key) => {
  heldKeys.delete(key);
  await playwright.keyRelease(key);
};

commands.readFirstContentfulPaint = async (html) => {
  requireTag('readFirstContentfulPaint');
  return await playwright.readFirstContentfulPaint(html);
};

commands.requestGC = async () => {
  requireTag('requestGC');
  await playwright.requestGC();
};

commands.wheel = async (...step) => {
  requireTag('wheel');
  await playwright.wheel(...step);
};

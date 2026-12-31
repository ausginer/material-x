import { cdp } from 'vitest/browser';
import { nextPaint } from './browser.ts';

/**
 * Draws every text of the page at `percent` of its size, as a phone's browser
 * does for a visitor who enlarges the text: after the styles are computed.
 * Chromium alone does it, and only while it emulates a phone.
 */
export async function enlargeText(percent: number): Promise<void> {
  await emulatePhone(true);
  document.documentElement.style.setProperty('text-size-adjust', `${percent}%`);
  await nextPaint();
}

/** Ends the emulation that {@link enlargeText} starts. */
export async function restoreText(): Promise<void> {
  document.documentElement.style.removeProperty('text-size-adjust');
  await emulatePhone(false);
}

async function emulatePhone(mobile: boolean): Promise<void> {
  // The metrics are the ones of the page that holds the tests' frame.
  const { innerWidth: width, innerHeight: height } = window.top!;

  await cdp().send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });
}

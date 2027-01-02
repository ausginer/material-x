import { cdp } from 'vitest/browser';
import { nextPaint, readPng } from './browser.ts';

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

/**
 * The pixels that `frame` paints while {@link enlargeText} holds. The picture
 * that `capture` takes isn't enlarged, because Playwright's screenshot ends the
 * emulation of a phone.
 */
export async function captureEnlarged(frame: HTMLElement): Promise<ImageData> {
  await nextPaint();
  const page = window.frameElement!.getBoundingClientRect();
  const { left, top, width, height } = frame.getBoundingClientRect();
  const { data } = await cdp().send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: page.left + left, y: page.top + top, width, height, scale: 1 },
  });

  return await readPng(data);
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

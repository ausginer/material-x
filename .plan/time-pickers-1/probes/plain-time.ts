// Probe for the time pickers plan (#939): what Temporal.PlainTime gives the picker's value, its attribute and its form
// value, in Playwright's Chromium, Firefox and WebKit, one engine at a time.
//
// node .plan/time-pickers-1/probes/plain-time.ts <chromium|firefox|webkit>
import { chromium, firefox, webkit } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const browser = await { chromium, firefox, webkit }[name].launch();
const page = await browser.newPage();
const lines = await page.evaluate(() => {
  const { PlainDate, PlainTime } = (globalThis as any).Temporal;
  const read = (run: () => unknown) => {
    try {
      return String(run());
    } catch (error) {
      return `throws ${(error as Error).name}`;
    }
  };
  const minute = (time: any) =>
    time.round({ smallestUnit: 'minute', roundingMode: 'trunc' });
  const time = PlainTime.from('07:30:59.9');

  return [
    `String(07:30) = ${PlainTime.from('07:30')}`,
    `toString({ smallestUnit: 'minute' }) of 07:30:59.9 = ${time.toString({ smallestUnit: 'minute' })}`,
    `07:30:59.9 cut to the minute = ${minute(time)}, equals 07:30: ${minute(time).equals('07:30')}, equals 07:30:59.9: ${minute(time).equals(time)}`,
    `23:59:59 cut to the minute = ${minute(PlainTime.from('23:59:59'))}`,
    `new PlainTime() = ${new PlainTime()}`,
    `toPlainDateTime(07:30) = ${PlainDate.from('2026-12-22').toPlainDateTime(PlainTime.from('07:30'))}`,
    `two of 07:30: === ${PlainTime.from('07:30') === PlainTime.from('07:30')}, equals ${PlainTime.from('07:30').equals(PlainTime.from('07:30'))}`,
    ...[
      '07:30',
      '07:30:15',
      '7:30',
      '24:00',
      '07:60',
      '7:30 PM',
      'noon',
      '',
      ' 07:30',
      '2026-12-22T07:30',
    ].map(
      (text) =>
        `PlainTime.from(${JSON.stringify(text)}) = ${read(() => PlainTime.from(text))}`,
    ),
    `PlainTime.from(null) = ${read(() => PlainTime.from(null))}`,
  ];
});
for (const line of lines) {
  console.log(`${name} ${line}`);
}
await browser.close();

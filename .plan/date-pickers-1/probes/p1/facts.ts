import { chromium, firefox, webkit } from 'playwright';
for (const [n, e] of Object.entries({ chromium, firefox, webkit })) {
  const b = await e.launch();
  const p = await b.newPage();
  console.log(
    n,
    b.version(),
    await p.evaluate(() =>
      JSON.stringify(
        {
          scrollend: 'onscrollend' in window,
          closedby: 'closedBy' in HTMLDialogElement.prototype,
          requestClose: 'requestClose' in HTMLDialogElement.prototype,
          posArea: CSS.supports('position-area', 'block-end span-inline-end'),
          hasSlotted: CSS.supports('selector(:has-slotted)'),
          wk: ['en-US', 'de', 'ru', 'ja', 'ar-EG', 'fa', 'th'].map((l) => {
            const L = new Intl.Locale(l) as any;
            const w = L.getWeekInfo?.() ?? L.weekInfo;
            const f = new Intl.DateTimeFormat(l, {
              month: 'long',
              year: 'numeric',
            });
            const s = new Intl.DateTimeFormat(l, { month: 'short' });
            const h = new Intl.DateTimeFormat(l, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            });
            const r = new Intl.DateTimeFormat(l, {
              month: 'short',
              day: 'numeric',
            });
            const d = Temporal.PlainDate.from('2025-08-17');
            return [
              l,
              w?.firstDay,
              f.format(d),
              s.format(d),
              h.format(d),
              (r as any).formatRange(d, d.add({ days: 6 })),
              (r as any).formatRange(d, d.add({ days: 300 })),
              f.resolvedOptions().calendar,
              f.resolvedOptions().numberingSystem,
            ].join(' | ');
          }),
        },
        null,
        1,
      ),
    ),
  );
  await b.close();
}

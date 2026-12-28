import { createRequire } from 'node:module';
const pw = createRequire(new URL('../../../package.json', import.meta.url))(
  'playwright',
);
for (const n of ['chromium', 'firefox', 'webkit']) {
  const b = await pw[n].launch();
  const p = await b.newPage();
  await p.setContent(
    '<div style="overflow:auto;width:100px"><div id=a style="width:900px;height:9px"></div></div>',
  );
  console.log(
    n,
    b.version(),
    JSON.stringify(
      await p.evaluate(() => {
        const s = (...a) => CSS.supports(...a);
        return {
          timeline: s('animation-timeline', 'view(inline)'),
          named: s('view-timeline-name', '--a'),
          range: s('animation-range', 'entry 0% exit 100%'),
          scope: s('timeline-scope', '--a'),
          ST: 'ScrollTimeline' in window,
          VT: 'ViewTimeline' in window,
          siblingIndex: s('width', 'calc(sibling-index() * 1px)'),
          siblingCount: s('width', 'calc(sibling-count() * 1px)'),
          progress: s('width', 'calc(progress(1px, 0px, 2px) * 1px)'),
          round: s('width', 'round(down, 10px, 3px)'),
          cq: s('container-type', 'inline-size'),
          snapchange: 'onscrollsnapchange' in window,
          scrollend: 'onscrollend' in window,
          scrollInitial: s('scroll-initial-target', 'nearest'),
          containerSS: s('container-type', 'scroll-state'),
          anchor: s('anchor-name', '--a'),
          marker: s('scroll-marker-group', 'after'),
          typedAttr: s('width', 'attr(data-x type(<number>))'),
          regprop: 'registerProperty' in CSS,
          inert: s('interactivity', 'inert'),
          cornerShape: s('corner-shape', 'squircle'),
        };
      }),
    ),
  );
  await b.close();
}

// Provisional probe of the carousel's geometry. Host = scroller, items = cells one pitch apart, the box inside each cell is placed by a ScrollTimeline.
const G = 8,
  PAD = 16;
export function arrange(layout, room, max, n) {
  const S = Math.min(56, Math.max(40, room * 0.15));
  let a, sizes; // sizes: the items that aren't large, from the largest
  if (layout === 'multi-browse') {
    a = Math.max(1, Math.ceil((room - 1.5 * S - G - max / 2) / (max + G)));
    if (a + 2 > n) return arrange('hero', room, max, n);
    const L = Math.floor((room - 1.5 * S - (a + 1) * G) / (a + 0.5));
    return { a, L, sizes: [room - a * L - S - (a + 1) * G, S], before: 0 };
  }
  const c = layout === 'center-aligned-hero' ? 2 : 1;
  a = Math.max(1, Math.ceil((room - c * S - (c - 1) * G) / (max + G)));
  if (a + c > n) {
    a = n;
    return { a, L: (room - (n - 1) * G) / n, sizes: [], before: 0 };
  }
  return {
    a,
    L: (room - c * S - (a + c - 1) * G) / a,
    sizes: Array(c).fill(S),
    before: c === 2 ? 1 : 0,
  };
}
// The boxes of every item at the stop j: item j is the first large one.
export function stop(j, n, { a, L, sizes, before }) {
  const v = a + sizes.length,
    first = Math.max(0, Math.min(j - before, n - v)),
    q = j - first;
  const lead = sizes.slice(sizes.length - q).reverse(),
    trail = sizes.slice(0, sizes.length - q);
  const widths = [...lead, ...Array(a).fill(L), ...trail];
  const S = sizes.at(-1) ?? L;
  const out = [];
  let o = 0;
  for (let i = 0; i < n; i++) {
    if (i < first)
      out.push({ o: -(S + PAD) - (first - 1 - i) * (S + G), w: S });
    else if (i < first + v) {
      const w = widths[i - first];
      out.push({ o, w });
      o += w + G;
    } else out.push({ o: o - G + PAD + (i - first - v) * (S + G), w: S });
  }
  return out;
}
class Item extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true }).innerHTML = `
<style>:host{display:block;position:relative;scroll-snap-align:start;container-type:normal}
button{all:unset;position:absolute;inset-block:0;inset-inline-start:0;inline-size:100%;overflow:clip;border-radius:28px;background:#ddd;container-type:inline-size;contain:strict}
button:focus-visible{outline:3px solid #625b71;outline-offset:2px}
.c{position:absolute;inset-block:0;inset-inline-start:50%;inline-size:var(--l);margin-inline-start:calc(var(--l) / -2)}
.b{inline-size:100%;will-change:translate,clip-path}</style><button class=h><div class=c><slot></slot></div><slot name=label></slot></button>`;
  }
}
customElements.define('p-item', Item);
class Carousel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `
<style>:host{--m:1;display:block;overflow:auto hidden;scrollbar-width:none;scroll-snap-type:inline mandatory;scroll-padding-inline:16px;box-sizing:border-box}
@media (prefers-reduced-motion:reduce){:host{--m:0}}slot{display:grid;grid-auto-flow:column;box-sizing:border-box;inline-size:max-content;block-size:100%;padding-block:8px;padding-inline:16px calc(16px + var(--rest,0px) * var(--m));grid-auto-columns:var(--l,100%);column-gap:8px}</style><slot></slot>`;
    this.t = new ScrollTimeline({ source: this, axis: 'inline' });
    new ResizeObserver(() => this.lay()).observe(this);
  }
  lay() {
    const items = [...this.children],
      n = items.length,
      room = this.clientWidth - 2 * PAD;
    const arr = arrange(
      this.getAttribute('layout') ?? 'multi-browse',
      room,
      +(this.getAttribute('max') ?? 200),
      n,
    );
    this.arr = arr;
    const { a, L } = arr,
      p = L + G,
      J = n - a;
    const slot = this.shadowRoot.querySelector('slot');
    slot.style.setProperty('--l', L + 'px');
    slot.style.setProperty('--rest', room - (a * p - G) + 'px');
    const stops = Array.from({ length: J + 1 }, (_, j) => stop(j, n, arr));
    this.stops = stops;
    const mode = this.getAttribute('mode') ?? 'layout';
    items.forEach((it, i) => {
      const h = it.shadowRoot.querySelector('button');
      h.getAnimations().forEach((x) => x.cancel());
      const lo = Math.max(0, i - a - arr.sizes.length),
        hi = Math.min(J, i + 2);
      const kf = [];
      for (let j = lo; j <= hi; j++) {
        const { o, w } = stops[j][i],
          x = i * p - j * p;
        kf.push(
          mode === 'layout'
            ? {
                offset: J ? j / J : 0,
                insetInlineStart: 'calc(' + (o - x) + 'px * var(--m))',
                inlineSize: 'calc(' + L + 'px + ' + (w - L) + 'px * var(--m))',
              }
            : {
                offset: J ? j / J : 0,
                translate: o + w / 2 - (x + L / 2) + 'px',
                clipPath: 'inset(0 ' + (L - w) / 2 + 'px round 28px)',
              },
        );
      }
      if (kf[0].offset > 0) kf.unshift({ ...kf[0], offset: 0 });
      if (kf.at(-1).offset < 1) kf.push({ ...kf.at(-1), offset: 1 });
      if (J)
        it.anim = h.animate(kf, {
          timeline: this.t,
          fill: 'both',
          duration: 'auto',
        });
      else
        Object.assign(h.style, {
          insetInlineStart: kf[0].insetInlineStart,
          inlineSize: kf[0].inlineSize,
        });
    });
  }
}
customElements.define('p-carousel', Carousel);
window.make = (n, attrs = {}, w = 412, dir = 'ltr') => {
  document.body.innerHTML = '';
  document.body.dir = dir;
  document.body.style.margin = 0;
  const c = document.createElement('p-carousel');
  for (const [k, x] of Object.entries(attrs)) c.setAttribute(k, x);
  c.style.cssText = 'width:' + w + 'px;height:221px';
  for (let i = 0; i < n; i++) {
    const it = document.createElement('p-item');
    it.innerHTML =
      '<div style="block-size:100%;background:linear-gradient(90deg,hsl(' +
      i * 40 +
      ' 70% 60%),#fff)">' +
      i +
      '</div>';
    c.append(it);
  }
  document.body.append(c);
  return c;
};
window.frame = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
window.boxes = (c) => {
  const R = c.getBoundingClientRect(),
    rtl = document.body.dir === 'rtl';
  return [...c.children].map((it) => {
    const b = it.shadowRoot.querySelector('button').getBoundingClientRect();
    return {
      o: +(rtl ? R.right - PAD - b.right : b.left - R.left - PAD).toFixed(2),
      w: +b.width.toFixed(2),
    };
  });
};
window.ready = true;

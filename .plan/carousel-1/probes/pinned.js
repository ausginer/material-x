// Provisional stand-in for two drawings of the carousel's boxes, with no
// material-x code. In both, an item's host is a cell of the scroll: it snaps,
// and scrollIntoView() reaches it.
//
// - cell: the box is placed inside its cell, as in prototype P1. The scroll
//   moves the box, and the animation corrects its place and width.
// - pinned: the box is in a track that spans the whole scroll, and in it a
//   sticky element holds the box still against the scroll. The animation alone
//   gives the box its place and width. With the multiplier at 0, the same
//   keyframes keep the box on its cell.
import {
  arrange,
  placeItems,
} from '../../../packages/material-x/src/carousel/arrange.ts';

const PADDING = 16;
const GAP = 8;

class Item extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>
:host { display: block; scroll-snap-align: start; pointer-events: none; min-inline-size: 0 }
.track, .pin { position: absolute; inset: 0 }
button { all: unset; position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 100%; overflow: clip; border-radius: 28px; background: var(--c); pointer-events: auto; container-type: inline-size }
button:focus-visible { outline: 3px solid #625b71; outline-offset: 2px }
:host([cell]) { position: relative }
:host(:not([cell])) .track { inset-block: 8px }
:host(:not([cell])) .pin { position: sticky; inset: 0 auto auto 0; inset-inline: 16px auto; inline-size: 0; block-size: 100% }
</style><div class="track"><div class="pin"><button><slot></slot></button></div></div>`;
    this.box = this.shadowRoot.querySelector('button');
  }
}
customElements.define('p-item', Item);

class Carousel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>
:host { --m: 1; display: block; box-sizing: border-box; overflow: auto hidden; scrollbar-width: none; scroll-snap-type: inline mandatory; scroll-padding-inline: 16px }
@media (prefers-reduced-motion: reduce) { :host { --m: 0 } }
slot { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: var(--l, 100%); column-gap: 8px; box-sizing: border-box; inline-size: max-content; block-size: 100%; padding-block: 8px; padding-inline: 16px calc(16px + var(--rest, 0px) * var(--m)) }
</style><slot></slot>`;
    this.timeline = new ScrollTimeline({ source: this, axis: 'inline' });
    new ResizeObserver(() => this.run()).observe(this);
  }
  run() {
    const items = [...this.children];
    const count = items.length;
    const room = this.clientWidth - 2 * PADDING;
    const arrangement = arrange(
      this.getAttribute('layout') ?? 'multi-browse',
      room,
      +(this.getAttribute('max') ?? 200),
      count,
    );
    const { largeCount, largeWidth, restWidths } = arrangement;
    const pitch = largeWidth + GAP;
    const last = count - largeCount;
    this.pitch = pitch;
    this.last = last;
    const rest = room - (largeCount * pitch - GAP);
    const slot = this.shadowRoot.querySelector('slot');
    slot.style.setProperty('--l', largeWidth + 'px');
    slot.style.setProperty('--rest', room - (largeCount * pitch - GAP) + 'px');
    const stops = Array.from({ length: last + 1 }, (_, stop) =>
      placeItems(arrangement, count, stop),
    );
    this.stops = stops;
    const reach = largeCount + restWidths.length;
    items.forEach((item, index) => {
      const cell = item.hasAttribute('cell');
      const from = Math.max(0, index - reach);
      const to = Math.min(last, index + reach);
      // Where the box stands inside its element, by the multiplier. At 0 the box
      // is on its cell. The end space has no width then, so the scroll is
      // shorter, and a pinned box adds the part of it that has passed.
      const place = (stop, start, width) => {
        const home = cell ? 0 : (index - stop) * pitch;
        const drift = cell ? 0 : (stop / last) * rest;
        return {
          offset: stop / last,
          insetInlineStart: `calc(${home + drift}px + ${start - (index - stop) * pitch - drift}px * var(--m))`,
          inlineSize: `calc(${largeWidth}px + ${width - largeWidth}px * var(--m))`,
        };
      };
      // Further away than one hidden place, a pinned box stands on its cell, so
      // that a browser that brings it into view scrolls towards it.
      const far = (stop) => place(stop, (index - stop) * pitch, largeWidth);
      const frames = [];
      for (let stop = from; stop <= to; stop++) {
        const { start, width } = stops[stop][index];
        frames.push(place(stop, start, width));
      }
      if (from > 0)
        frames.unshift(...(from > 1 ? [far(0)] : []), far(from - 1));
      if (to < last)
        frames.push(far(to + 1), ...(to + 1 < last ? [far(last)] : []));
      item.animation?.cancel();
      item.animation = item.box.animate(frames, {
        timeline: this.timeline,
        fill: 'both',
        duration: 'auto',
      });
    });
  }
}
customElements.define('p-carousel', Carousel);

window.make = (
  drawing,
  { count = 10, layout = 'multi-browse', width = 412, dir = 'ltr', max } = {},
) => {
  document.body.innerHTML = '';
  document.body.dir = dir;
  document.body.style.cssText = 'margin: 24px; background: #fff';
  const carousel = document.createElement('p-carousel');
  carousel.setAttribute('layout', layout);
  if (max) carousel.setAttribute('max', max);
  carousel.style.cssText = 'width:' + width + 'px; height: 221px';
  for (let i = 0; i < count; i++) {
    const item = document.createElement('p-item');
    item.toggleAttribute('cell', drawing === 'cell');
    item.style.setProperty('--c', 'hsl(' + ((i * 47) % 360) + ' 70% 60%)');
    item.textContent = String(i);
    carousel.append(item);
  }
  document.body.append(carousel);
  return carousel;
};
window.ready = true;

import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';

/** A coordinate of a path's `d`. */
const COORDINATE = /-?[\d.]+/gu;

/**
 * Gives the path `arc` the shape of the wave while the indicator is wavy and
 * its wave isn't flat, and else the circle's. The two `<animate>` elements of
 * `arc` are `grow`, toward the wave, and `shrink`, toward the circle.
 *
 * A change of the shape begins the `<animate>` toward it, whose `from` is the
 * shape on the screen. Without a `from`, it would start from what lies under
 * it, and beginning it again ends an effect that may lie under the other one.
 * During another change, that shape is computed from the SVG's clock. The path's
 * geometry would force a layout, and in WebKit it is out of date for the rest
 * of a task that moved an `<animate>`.
 *
 * Until the connection's callback, the path itself takes the shape, so the
 * first drawing shows it. An element upgraded in the document is already
 * connected while its constructor and its attributes' callbacks run, so
 * `isConnected` can't tell that time. On a connection, and under reduced motion,
 * the change starts from its end and takes 1ms: SMIL doesn't read the media
 * query.
 *
 * @returns The function that reads the host's states again. With `immediate`,
 *   the shape changes at once.
 */
export function useArcShape(
  host: ControlledElement,
  arc: Element,
  grow: SVGAnimateElement,
  shrink: SVGAnimateElement,
): (immediate: boolean) => void {
  const { states } = internals(host);
  // In ms, as the template writes it.
  const duration = Number.parseFloat(grow.getAttribute('dur')!);
  let wave: boolean | undefined;
  let connected = false;
  // The last change that takes time: the amplitude that it started from, where 0
  // is the ring and 1 is the wave, and its begin on the SVG's clock, in seconds.
  let startAmplitude = 0;
  let begunAt = -Infinity;

  const update = (immediate: boolean) => {
    const next = states.has('wavy') && !states.has('flat-wave');

    if (next === wave && !immediate) {
      return;
    }

    wave = next;
    const [animate, other] = next ? [grow, shrink] : [shrink, grow];
    const end = animate.getAttribute('to')!;

    if (!connected) {
      arc.setAttribute('d', end);
      return;
    }

    const instant =
      immediate || matchMedia('(prefers-reduced-motion: reduce)').matches;
    let start = end;

    if (instant) {
      begunAt = -Infinity;
    } else {
      const now = animate.getCurrentTime();
      const elapsed = (now - begunAt) * 1000;

      if (elapsed < duration) {
        // The other element's change runs. The browser evaluates its easing at
        // that time on an animation that never plays, whose `fill` keeps the
        // progress at 1 if the browser rounds the time up to the end.
        const former = new Animation(
          new KeyframeEffect(null, null, {
            duration,
            easing: `cubic-bezier(${other.getAttribute('keySplines')!.replaceAll(' ', ',')})`,
            fill: 'forwards',
          }),
        );
        former.currentTime = elapsed;
        startAmplitude +=
          (Number(!next) - startAmplitude) *
          former.effect!.getComputedTiming().progress!;
        // The ring and the wave are the same lines, so a shape between them is
        // each coordinate's mix at one amplitude.
        const waves = grow.getAttribute('to')!.match(COORDINATE)!;
        start = shrink
          .getAttribute('to')!
          .replace(COORDINATE, (ring) =>
            String(
              Number(ring) +
                (Number(waves.shift()) - Number(ring)) * startAmplitude,
            ),
          );
      } else {
        startAmplitude = Number(!next);
        start = other.getAttribute('to')!;
      }

      begunAt = now;
    }

    animate.setAttribute('from', start);
    animate.setAttribute('dur', `${instant ? 1 : duration}ms`);
    // Of two that begin at the same time, the later in the document wins, and
    // the SVG's clock can stand still between two changes.
    // oxlint-disable-next-line ydin/no-added-nodes -- It reorders the template's own two elements in their parent, and adds none.
    arc.append(animate);
    animate.beginElement();
  };

  update(false);

  use(host, {
    connected: () => {
      connected = true;
      update(true);
    },
    disconnected: () => {
      connected = false;
    },
  });

  return update;
}

import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';
import { AMPLITUDE, BOX, RADIUS } from '../styles/circular/wave.ts';

/** A coordinate of a path's `d`. */
const COORDINATE = /-?[\d.]+/gu;

/**
 * Gives the path `arc` the shape of the wave while the indicator is wavy and
 * its wave isn't flat, and else the circle's.
 *
 * A change of the shape begins the `<animate>` toward it, whose `from` is the
 * shape on the screen. Without a `from`, it would start from what lies under
 * it, and beginning it again ends an effect that may lie under the other one.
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
  arc: SVGPathElement,
): (immediate: boolean) => void {
  const { states } = internals(host);
  const [grow, shrink] = arc.querySelectorAll('animate');
  const duration = grow!.getAttribute('dur')!;
  let wave: boolean | undefined;
  let connected = false;
  // On the SVG's clock, in seconds.
  let settledAt = 0;

  // The ring and the wave are the same lines, so a shape between them is each
  // coordinate's mix at one amplitude. The path's middle is the trough at 6
  // o'clock, where the amplitude moves the path straight up.
  const readShape = () => {
    const amplitude =
      (BOX / 2 + RADIUS - arc.getPointAtLength(arc.getTotalLength() / 2).y) /
      (2 * AMPLITUDE);
    const ends = grow!.getAttribute('to')!.match(COORDINATE)!;

    return shrink!
      .getAttribute('to')!
      .replace(COORDINATE, (start) =>
        String(
          Number(start) + (Number(ends.shift()) - Number(start)) * amplitude,
        ),
      );
  };

  const update = (immediate: boolean) => {
    const next = states.has('wavy') && !states.has('flat-wave');

    if (next === wave && !immediate) {
      return;
    }

    wave = next;
    const [animate, other] = next ? [grow!, shrink!] : [shrink!, grow!];
    const end = animate.getAttribute('to')!;

    if (!connected) {
      arc.setAttribute('d', end);
      return;
    }

    const instant =
      immediate || matchMedia('(prefers-reduced-motion: reduce)').matches;
    let start = end;

    if (!instant) {
      // Reading the shape forces a layout, so only a change during another one
      // reads it.
      start =
        animate.getCurrentTime() < settledAt
          ? readShape()
          : other.getAttribute('to')!;
    }

    animate.setAttribute('from', start);
    animate.setAttribute('dur', instant ? '1ms' : duration);
    settledAt = instant
      ? 0
      : animate.getCurrentTime() + animate.getSimpleDuration();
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

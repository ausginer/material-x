import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';

/**
 * Gives the path `arc` the shape of the wave while the indicator is wavy and
 * its wave isn't flat, and else the circle's.
 *
 * A change of the shape begins the `<animate>` toward it, which starts from
 * the current shape. Until the connection's callback, the path itself takes the
 * shape, so the first drawing shows it. An element upgraded in the document is
 * already connected while its constructor and its attributes' callbacks run, so
 * `isConnected` can't tell that time. On a connection, and under reduced motion,
 * the change takes 1ms: SMIL doesn't read the media query.
 *
 * @returns The function that reads the host's states again. With `immediate`,
 *   the shape changes at once.
 */
export function useArcShape(
  host: ControlledElement,
  arc: Element,
): (immediate: boolean) => void {
  const { states } = internals(host);
  const [grow, shrink] = arc.querySelectorAll('animate');
  const duration = grow!.getAttribute('dur')!;
  let wave: boolean | undefined;
  let connected = false;

  const update = (immediate: boolean) => {
    const next = states.has('wavy') && !states.has('flat-wave');

    if (next === wave && !immediate) {
      return;
    }

    wave = next;
    const animate = next ? grow! : shrink!;

    if (!connected) {
      arc.setAttribute('d', animate.getAttribute('to')!);
      return;
    }

    animate.setAttribute(
      'dur',
      immediate || matchMedia('(prefers-reduced-motion: reduce)').matches
        ? '1ms'
        : duration,
    );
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

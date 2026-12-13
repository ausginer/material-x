/**
 * How many new sizes the engine draws for each of `elements` in the
 * `frames` frames after `input` resolves. A ResizeObserver records each
 * element's border box, and the frames are awaited with
 * `requestAnimationFrame` alone: nothing reads style or layout from script
 * between `input` and the last frame. Firefox's style flush from script
 * updates an animation that it throttles, so a row that read style between
 * frames couldn't see a value drawn in steps (#728).
 *
 * `input`, such as a real mouse press, runs once the observer has delivered
 * each element's size at rest. A size delivered while `input` runs isn't
 * counted, and the first count compares with it.
 *
 * @returns For each element, the deliveries whose size differs from the one
 *   before it, in its order.
 */
export async function countDrawnSizes(
  elements: readonly Element[],
  input: () => Promise<void>,
  frames: number,
): Promise<number[]> {
  const sizes = new Map<Element, number>();
  const counts = new Map<Element, number>(
    elements.map((element) => [element, 0]),
  );
  let isRecording = false;
  const observer = new ResizeObserver((entries) => {
    for (const { target, borderBoxSize } of entries) {
      const size = borderBoxSize[0]!.inlineSize;

      if (isRecording && sizes.get(target) !== size) {
        counts.set(target, counts.get(target)! + 1);
      }

      sizes.set(target, size);
    }
  });

  for (const element of elements) {
    observer.observe(element, { box: 'border-box' });
  }

  // The observer delivers each element's size at rest in the next frames.
  await awaitFrames(2);
  await input();
  isRecording = true;
  await awaitFrames(frames);
  observer.disconnect();

  return elements.map((element) => counts.get(element)!);
}

async function awaitFrames(count: number): Promise<void> {
  for (let frame = 0; frame < count; frame += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  }
}

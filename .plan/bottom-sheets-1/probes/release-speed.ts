// How each way of reading a release's speed reads a flick at a constant speed.
// Move k is at k * 16 ms, as in the feature proof's flick probe. A pure
// calculation, with no browser: `node .plan/bottom-sheets-1/probes/release-speed.ts`.
// - P1 (7a9001b10): a weighted mean that starts at 0, at the press.
// - head (2081d97f4): the same mean, from the move that starts the drag.
// - window: the distance between the first and the last move of the last 50 ms,
//   over the time between them.
type Sample = readonly [time: number, y: number];

const WINDOW = 50;
const FAST = 0.5;

function weighted(samples: readonly Sample[]): number {
  let speed = 0;

  for (let i = 1; i < samples.length; i += 1) {
    const elapsed = samples[i]![0] - samples[i - 1]![0];
    speed +=
      ((samples[i]![1] - samples[i - 1]![1]) / elapsed - speed) *
      Math.min(1, elapsed / WINDOW);
  }

  return speed;
}

function mean(samples: readonly Sample[]): number {
  const last = samples.at(-1)!;
  const first = samples.find(([time]) => last[0] - time <= WINDOW)!;

  return last === first ? 0 : (last[1] - first[1]) / (last[0] - first[0]);
}

const flick = (from: Sample, speed: number, moves: number): Sample[] =>
  Array.from({ length: moves }, (_, k) => [
    from[0] + (k + 1) * 16,
    from[1] + (k + 1) * 16 * speed,
  ]);
const show = (speed: number) =>
  `${speed.toFixed(2)} ${speed > FAST ? 'fast' : 'slow'}`;

console.log('speed | moves | P1 | head | window');

for (const speed of [0.4, 0.6, 0.8, 0.9, 1.2, 1.5]) {
  for (const moves of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const samples = flick([0, 0], speed, moves);
    console.log(
      [
        speed,
        moves,
        show(weighted([[0, 0], ...samples])),
        show(weighted(samples)),
        show(mean(samples)),
      ].join(' | '),
    );
  }
}

console.log('\nafter 20 moves at 0.1px/ms: speed | moves | head | window');

for (const speed of [0.6, 0.8, 1.2]) {
  for (const moves of [2, 3, 4, 5]) {
    const slow = flick([0, 0], 0.1, 20);
    const samples = [...slow, ...flick(slow.at(-1)!, speed, moves)];
    console.log(
      [speed, moves, show(weighted(samples)), show(mean(samples))].join(' | '),
    );
  }
}

import { defaultTokens } from '../default/tokens.ts';
import css from './main.styles.css';
import { circularTokens } from './tokens.ts';
import { CRESTS } from './wave.ts';

/**
 * `retreat`'s spins, from `CircularIndeterminateRetreatAnimatorDelegate`:
 * `DELAY_SPINS_IN_MS` into the `TOTAL_DURATION_IN_MS` cycle, each
 * `DURATION_SPIN_IN_MS` long.
 */
const SPIN_DELAYS = [0, 1500, 3000, 4500] as const;
const SPIN_DURATION = 500;
const CYCLE = 6000;

const share = (ms: number) => `${(100 * ms) / CYCLE}%`;

const turn = (spins: number) =>
  `{rotate:calc(${spins} * var(--_indeterminate-spin-rotation))}`;

/*
 * Each spin holds its angle until the next one starts, so only the spins take
 * the animation's timing function.
 */
const spins = `@keyframes spins{${SPIN_DELAYS.map(
  (delay, i) =>
    `${share(delay)}${turn(i)}${share(delay + SPIN_DURATION)}${turn(i + 1)}`,
).join('')}to${turn(SPIN_DELAYS.length)}}`;

/*
 * The wave travels by a rotation of its path against the arc's direction and a
 * shift of its dash along the path, so the arc stays and the crests turn. A
 * whole wavelength is a crest's angle, and the drawing then repeats.
 */
const travel = `.arc{rotate:calc(var(--_progress-indicator-phase) * -1turn / ${CRESTS});stroke-dashoffset:calc(var(--_progress-indicator-phase) * -100px / ${CRESTS})}`;

const styles: string = [
  defaultTokens.value.render(),
  circularTokens.value.render(),
  css,
  spins,
  travel,
].join('\n\n');

export default styles;

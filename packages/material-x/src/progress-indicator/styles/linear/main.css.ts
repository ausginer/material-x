import { defaultTokens } from '../default/tokens.ts';
import css from './main.styles.css';
import { linearTokens } from './tokens.ts';
import { WAVE_PATH_WAVELENGTH } from './wave.ts';

/**
 * Compose's indeterminate lines, as [delay, duration] in ms into the 1750 ms
 * cycle, from `ProgressIndicator.kt`'s `LinearIndeterminateProgressIndicator`
 * constants: each end runs from 0 to 1 on emphasized accelerate.
 */
const LINE_ENDS: Readonly<Record<string, readonly [number, number]>> = {
  head1: [0, 1000],
  tail1: [250, 1000],
  head2: [650, 850],
  tail2: [900, 850],
};

const CYCLE = 1750;

const share = (ms: number) => `${(100 * ms) / CYCLE}%`;

/*
 * Each end holds 0 until its delay and 1 after its run, so only its run takes
 * the animation's timing function.
 */
const keyframes = Object.entries(LINE_ENDS)
  .map(
    ([end, [delay, duration]]) =>
      `@keyframes ${end}{0%,${share(delay)}{--_progress-indicator-${end}:0}${share(delay + duration)},to{--_progress-indicator-${end}:1}}`,
  )
  .join('');

const generated = `:host{--_wave-path-wavelength:${WAVE_PATH_WAVELENGTH}px}${keyframes}`;

const styles: string = [
  defaultTokens.value.render(),
  linearTokens.value.render(),
  css,
  generated,
].join('\n\n');

export default styles;

import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { TokenSet } from '@ydinjs/tproc/utils.js';
import { SPRING_DURATION, springEasing } from './spring.ts';

/** The motion that both progress indicators share, as Compose gives it. */
const SPECIAL_PROGRESS_INDICATOR_TOKENS: TokenSet = {
  // Compose's `ProgressIndicatorDefaults.ProgressAnimationSpec`, a spring with
  // no bounce at `StiffnessVeryLow`, for a change of a flat indicator's value.
  'progress.duration': `${SPRING_DURATION}ms`,
  'progress.easing': springEasing(),
  // Compose's `WavyProgressIndicatorDefaults.ProgressAnimationSpec`, 500 ms
  // linear, for a change of a wavy indicator's value.
  'wavy.progress.duration': 'md.sys.motion.duration.long2',
  'wavy.progress.easing': 'linear',
  // Compose's wavy `indicatorAmplitude` animations: the wave grows over 500 ms
  // on standard and flattens over 500 ms on emphasized accelerate.
  'wave.amplitude.duration': 'md.sys.motion.duration.long2',
  'wave.amplitude.increase.easing': 'md.sys.motion.easing.standard',
  'wave.amplitude.decrease.easing':
    'md.sys.motion.easing.emphasized.accelerate',
  // Compose's default wave speed: one wavelength per second.
  'wave.travel.duration': '1000ms',
};

/**
 * The colors that both progress indicators draw, and their shared motion. The
 * set's sizes are deprecated, and each shape's set carries its own. The caps
 * are round by construction, so the shapes aren't selected either.
 */
export const defaultTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.progress-indicator')
    .select((_, tokenName) => tokenName?.endsWith('.color') ?? false)
    .append('default', SPECIAL_PROGRESS_INDICATOR_TOKENS)
    .build(),
);

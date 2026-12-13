import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import store from '@ydinjs/tproc/store/index.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../../core/styles/utils.ts';

const SET_NAME = 'md.comp.switch';

/**
 * The switch's tokens, without the deprecated ones, and the handle's motion,
 * Compose's fast spatial scheme: its place's and its size's at rest, and the
 * spring of its press. `md.comp.switch` names no spring, so the press takes the
 * system spatial spring (`repo:RD-165` property 2). A full shape is half the track's height on
 * the track, and a circle on the square handle and state layer.
 */
export const defaultTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .select(
      (_, tokenName) =>
        !store.isTokenDeprecated(store.getToken(`${SET_NAME}.${tokenName}`)!),
    )
    .append('default', {
      'handle.easing': motionEffects['expressive.fast-spatial'],
      'handle.duration': motionEffects['expressive.fast-spatial.duration'],
      'press.stiffness': 'md.sys.motion.spring.fast.spatial.stiffness',
      'press.damping': 'md.sys.motion.spring.fast.spatial.damping',
    })
    .adjustTokens(
      createFullShapeFix(
        `calc(${CSSVariable.ref('track.height')} / 2)`,
        (entry) => entry.includes('track.shape'),
      ),
      createFullShapeFix('50%'),
    )
    .build(),
);

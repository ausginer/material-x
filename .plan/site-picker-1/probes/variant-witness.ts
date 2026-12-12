/*
 * RD-170 property 3's witness: which variant and colour specification version
 * of @material/material-color-utilities 0.4.0 reproduce the default export's
 * light and dark schemes from its seed. Run from packages/site:
 * node ../../.plan/site-picker-1/probes/variant-witness.ts
 * The package imports one module without its extension, so a resolution hook
 * adds it (s6-readings.txt §4).
 */
import { registerHooks } from 'node:module';
import { readFile } from 'node:fs/promises';

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (error) {
      if (specifier.startsWith('.') && !specifier.endsWith('.js')) {
        return next(`${specifier}.js`, context);
      }
      throw error;
    }
  },
});

const mcu = await import('@material/material-color-utilities');
const theme = JSON.parse(await readFile('material-theme.json', 'utf8'));
const seed = mcu.Hct.fromInt(mcu.argbFromHex(theme.seed));
const VARIANTS = {
  'tonal-spot': mcu.SchemeTonalSpot,
  vibrant: mcu.SchemeVibrant,
  expressive: mcu.SchemeExpressive,
  content: mcu.SchemeContent,
  fidelity: mcu.SchemeFidelity,
  neutral: mcu.SchemeNeutral,
};
const colors = new mcu.MaterialDynamicColors();

function hexOf(scheme, role) {
  return mcu.hexFromArgb(colors[role]().getArgb(scheme)).toUpperCase();
}

console.log(
  'seed',
  theme.seed,
  'roles',
  Object.keys(theme.schemes.light).length,
);
for (const [name, Scheme] of Object.entries(VARIANTS)) {
  for (const spec of ['2021', '2025']) {
    const differences = [];
    for (const mode of ['light', 'dark']) {
      const scheme = new Scheme(seed, mode === 'dark', 0, spec);
      for (const [role, expected] of Object.entries(theme.schemes[mode])) {
        const actual = hexOf(scheme, role);
        if (actual !== expected.toUpperCase()) {
          differences.push(`${mode} ${role} ${expected} ${actual}`);
        }
      }
    }
    console.log(`${name} ${spec}: ${differences.length} differences`);
    if (differences.length > 0 && differences.length <= 12) {
      console.log('  ' + differences.join('\n  '));
    }
  }
}

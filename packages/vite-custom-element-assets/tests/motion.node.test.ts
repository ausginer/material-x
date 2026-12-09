/**
 * `repo:RD-148` properties 2 to 4: `transform` writes the reduced-motion
 * multiplier into each duration and delay that animates motion, and fails the
 * build on what it can't classify.
 */
import { describe, expect, it } from 'vitest';
import { isMotion } from '../src/css/motion.ts';
import transform from '../src/css/transform.ts';

const FILE = 'case.css';

const compile = (css: string, motionMultiplier?: string): string =>
  transform(css, FILE, { motionMultiplier }).code;

/** `time` multiplied, as the visitor writes it. */
const m = (time: string, name = '--_motion'): string =>
  `calc(${time} * var(${name}, 1))`;

const KEYFRAMES = `
@keyframes reveal { to { clip-path: inset(0); } }
@keyframes fade { to { opacity: 0; } }
`;

describe('repo:RD-148 the motion multiplier', () => {
  it('should class every property by RD-148 property 3', () => {
    const kept = [
      'opacity',
      'color',
      'background-color',
      'border-color',
      'fill',
      'stroke',
      'display',
      'overlay',
      'visibility',
      'content-visibility',
    ];
    const motion = [
      'scale',
      'translate',
      'transform',
      'clip-path',
      'border-radius',
      'padding-inline',
      'font-size',
      'border',
      'outline',
      'background',
      '--_level',
      '--_icon-color',
    ];

    expect(kept.filter(isMotion)).toEqual([]);
    expect(motion.filter((property) => !isMotion(property))).toEqual([]);
  });

  describe('a transition', () => {
    it('should multiply the duration and the delay of each motion segment of a shorthand, and no other', () => {
      expect(
        compile(
          ':host { transition: scale var(--d) ease 1s, color var(--d) ease 1s; }',
        ),
      ).toContain(
        `transition: scale ${m('var(--d)')} ease ${m('1s')}, color var(--d) ease 1s;`,
      );
    });

    it('should multiply the motion items of the longhands, and no other', () => {
      const code = compile(
        ':host { transition-property: scale, opacity; transition-duration: var(--d), var(--d); transition-delay: 1s, 1s; }',
      );

      expect(code).toContain(`transition-duration: ${m('var(--d)')},var(--d);`);
      expect(code).toContain(`transition-delay: ${m('1s')},1s;`);
    });

    it('should follow a shorthand of parsed times with the longhands that carry the multiplier', () => {
      const code = compile(':host { transition: scale 1s 2s, opacity 1s; }');

      expect(code).toContain('transition: scale 1s 2s, opacity 1s;');
      expect(code).toContain(`transition-duration: ${m('1s')},1s;`);
      expect(code).toContain(`transition-delay: ${m('2s')},0s;`);
    });

    it('should class a shorthand by a transition-property after it in the same rule', () => {
      const motion = compile(
        ':host { transition: var(--d) var(--e); transition-property: grid-template-columns, gap; }',
      );
      const kept = compile(
        ':host { transition: var(--d) var(--e); transition-property: opacity; }',
      );

      expect(motion).toContain(`transition: ${m('var(--d)')} var(--e);`);
      expect(kept).toContain('transition: var(--d) var(--e);');
      expect(kept).not.toContain('--_motion');
    });

    it('should write one duration over motion and a colour once for each property', () => {
      const code = compile(
        ':host { transition-property: translate, scale, font-size, color; transition-duration: var(--d); }',
      );

      expect(code).toContain(
        `transition-duration: ${m('var(--d)')},${m('var(--d)')},${m('var(--d)')},var(--d);`,
      );
    });

    it('should leave a transition that keeps its time as it is', () => {
      const css =
        ':host {\n  transition: opacity var(--d), background-color 15ms linear, display var(--d) allow-discrete;\n}\n';

      expect(compile(css)).not.toContain('--_motion');
    });

    it('should multiply a transition in the declarations of a conditional rule nested in a style rule', () => {
      expect(
        compile(
          ':host { color: red; @media (width >= 1px) { transition: scale var(--d); } }',
        ),
      ).toContain(`transition: scale ${m('var(--d)')};`);
    });

    it('should multiply a transition in @starting-style nested in a style rule', () => {
      expect(
        compile(
          ':host { color: red; @starting-style { transition: scale var(--d); } }',
        ),
      ).toContain(`transition: scale ${m('var(--d)')};`);
    });

    it('should write the name that it is given', () => {
      expect(
        compile(':host { transition: scale var(--d); }', '--_q'),
      ).toContain(`transition: scale ${m('var(--d)', '--_q')};`);
    });
  });

  describe('an animation', () => {
    it('should multiply the duration and the delay of each motion segment of a shorthand, and no other', () => {
      expect(
        compile(
          `${KEYFRAMES} :host { animation: reveal var(--d) 1s forwards, fade var(--d) 1s; }`,
        ),
      ).toContain(
        `animation: reveal ${m('var(--d)')} ${m('1s')} forwards, fade var(--d) 1s;`,
      );
    });

    it('should multiply the motion items of the longhands, and no other', () => {
      const code = compile(
        `${KEYFRAMES} :host { animation-name: reveal, fade; animation-duration: var(--d), var(--d); animation-delay: 1s, 1s; }`,
      );

      expect(code).toContain(`animation-duration: ${m('var(--d)')},var(--d);`);
      expect(code).toContain(`animation-delay: ${m('1s')},1s;`);
    });

    it('should follow a shorthand of parsed times with the longhands that carry the multiplier', () => {
      const code = compile(
        `${KEYFRAMES} :host { animation: reveal 1s 2s forwards; }`,
      );

      expect(code).toContain(`animation-duration: ${m('1s')};`);
      expect(code).toContain(`animation-delay: ${m('2s')};`);
    });

    it('should leave an infinite animation as it is', () => {
      const code = compile(
        '@keyframes spin { to { rotate: 1turn; } } :host { animation: spin var(--d) linear infinite; }',
      );

      expect(code).toContain('animation: spin var(--d) linear infinite;');
      expect(code).not.toContain('--_motion');
    });

    it('should class an animation by the properties that its keyframes animate, not by their easing', () => {
      expect(
        compile(
          '@keyframes f { from { opacity: 0; animation-timing-function: ease-in; } to { opacity: 1; } } :host { animation: f var(--d); }',
        ),
      ).not.toContain('--_motion');
    });

    it('should class an animation by @keyframes in a nested rule', () => {
      expect(
        compile(
          '@media (min-width: 1px) { @keyframes grow { to { scale: 2; } } } :host { animation: grow var(--d); }',
        ),
      ).toContain(`animation: grow ${m('var(--d)')};`);
    });
  });

  describe('what it fails the build on', () => {
    it.each([
      ['a transition of all', ':host { transition: all 1s; }', 'transition'],
      [
        'a transition whose rule names no property',
        ':host { transition: var(--d) ease; }',
        'transition',
      ],
      [
        'a segment that is one var()',
        ':host { transition: var(--t); }',
        'transition',
      ],
      [
        'an animation whose @keyframes are not in the sheet',
        ':host { animation: elsewhere var(--d); }',
        'animation',
      ],
      [
        'a duration longhand in a rule that names no properties',
        ':host { transition-duration: 1s; }',
        'transition-duration',
      ],
      [
        'a duration longhand in nested declarations that name no properties',
        ':host { transition: scale 0s; @media (width >= 1px) { transition-duration: 1s; } }',
        'transition-duration',
      ],
      [
        'a delay longhand in a rule that names no animations',
        ':host { animation-delay: var(--d); }',
        'animation-delay',
      ],
      [
        'a rule that sets transition-property and no duration',
        ':host { transition: opacity 1s; } :host(:hover) { transition-property: scale; }',
        'transition-property',
      ],
      [
        'nested declarations that set transition-property and no duration',
        ':host { transition: opacity 1s; @media (width >= 1px) { transition-property: scale; } }',
        'transition-property',
      ],
      [
        'a rule that sets animation-name and no duration',
        `${KEYFRAMES} :host { animation: fade 1s; } :host(:hover) { animation-name: reveal; }`,
        'animation-name',
      ],
      [
        'a rule that sets animation-iteration-count and no duration',
        `${KEYFRAMES} :host { animation: reveal 1s infinite; } :host(:hover) { animation-iteration-count: 1; }`,
        'animation-iteration-count',
      ],
      [
        'a rule that sets transition-property and a delay and no duration',
        ':host { transition: opacity 1s; } :host(:hover) { transition-property: scale; transition-delay: 1s; }',
        'transition-property',
      ],
      [
        'a rule that sets animation-name and a delay and no duration',
        `${KEYFRAMES} :host { animation: fade 1s; } :host(:hover) { animation-name: reveal; animation-delay: 1s; }`,
        'animation-name',
      ],
    ])(
      'should fail on %s, naming the file and the declaration',
      (_, css, property) => {
        expect(() => compile(css)).toThrow(
          new RegExp(`^${FILE}: .+, in "${property}: `, 'u'),
        );
      },
    );

    it('should leave transition-property: none in a rule that sets no duration as it is', () => {
      expect(
        compile(
          ':host { transition: opacity 1s; } :host(:hover) { transition-property: none; }',
        ),
      ).toMatch(/:host\(:hover\) \{\s*transition-property: none;\s*\}/u);
    });

    it('should multiply the duration of a rule that names what it animates and sets no delay', () => {
      expect(
        compile(
          ':host { transition: opacity 1s 1s; } :host(:hover) { transition-property: scale; transition-duration: 1s; }',
        ),
      ).toContain(`transition-duration: ${m('1s')};`);
    });

    it('should not fail on a zero duration in a rule that names no properties', () => {
      expect(compile(':host { transition-duration: 0s; }')).not.toContain(
        '--_motion',
      );
    });
  });
});

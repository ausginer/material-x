// Feature proof of #524 (unit S1) at 27dc05b9a: does `Spring` move a numeric
// CSS property whose name has a hyphen, such as `flex-grow`, in either
// spelling? `opacity` is the control.
//
// Copy it to packages/core/tests/utils/ and run, from packages/core, one
// engine at a time:
//   MX_TEST_ENGINES=<engine> aube exec vitest run -c vitest.config.ts \
//     tests/utils/property-name.browser.test.ts --silent=false
// Each case logs one `PROPERTY` line. Reading: ../checks/property-name.txt.
import { it } from 'vitest';
import { Spring } from '../../src/utils/spring.ts';

for (const [name, read] of [
  ['opacity', 'opacity'],
  ['flex-grow', 'flex-grow'],
  ['flexGrow', 'flex-grow'],
  ['z-index', 'z-index'],
] as const) {
  it(`moves ${name}`, () => {
    const element = document.createElement('div');

    element.style.setProperty('--k', '800');
    element.style.setProperty('--z', '0.6');
    element.style.position = 'relative';
    document.body.append(element);

    const start = getComputedStyle(element).getPropertyValue(read);
    let error = '';

    try {
      new Spring(element, name, '--k', '--z').to(name === 'opacity' ? 0 : 5);
    } catch (e) {
      error = String(e);
    }

    const [animation] = element.getAnimations();
    let middle = 'none';
    let end = 'none';

    if (animation) {
      animation.pause();
      animation.currentTime = 100;
      middle = getComputedStyle(element).getPropertyValue(read);
      animation.currentTime = 100_000;
      end = getComputedStyle(element).getPropertyValue(read);
    }

    console.log(
      `PROPERTY ${name}: start ${start}; animations ${element.getAnimations().length}; ` +
        `keyframe props ${animation ? JSON.stringify(Object.keys((animation.effect as KeyframeEffect).getKeyframes()[0]!)) : '-'}; ` +
        `duration ${animation?.effect?.getComputedTiming().endTime ?? '-'}; at 100 ms ${middle}; at end ${end}${error ? `; threw ${error}` : ''}`,
    );
    element.remove();
  });
}

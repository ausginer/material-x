import { describe, expect, it } from 'vitest';
import './parts/with-ripple.ts';
import './parts/without-ripple.ts';

/**
 * A part goes with the class that lists it: two classes over one template with
 * `<!--#ripple-->`, one with `@withParts($ripple)` and one without.
 */
describe('a template with a part marker', () => {
  it('should hold the part in the shadow root of the class that lists it', () => {
    const host = document.createElement('test-with-ripple');
    document.body.append(host);

    expect(host.shadowRoot!.querySelectorAll('button > .ripple')).toHaveLength(
      1,
    );
  });

  it("should not hold the part in the shadow root of a class that doesn't list it", () => {
    const host = document.createElement('test-without-ripple');
    document.body.append(host);

    expect([
      host.shadowRoot!.querySelectorAll('.ripple').length,
      host.shadowRoot!.querySelector('button')!.childNodes.length,
    ]).toEqual([0, 0]);
  });
});

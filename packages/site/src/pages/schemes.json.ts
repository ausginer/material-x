import { SCHEMES_DATA } from '../theme/schemes.ts';

/** The picker's schemes, which a page fetches on the picker's first use. */
export function GET(): Response {
  return new Response(JSON.stringify(SCHEMES_DATA), {
    headers: { 'content-type': 'application/json' },
  });
}

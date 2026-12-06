import { renderTheme } from '../theme/theme-css.ts';

export function GET(): Response {
  return new Response(renderTheme(), {
    headers: { 'content-type': 'text/css' },
  });
}

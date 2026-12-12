/**
 * `/llms.txt` at the base's root (`repo:RD-162` property 9).
 */
import type { APIRoute } from 'astro';
import { llmsText } from '../spec/llms.ts';

export const GET: APIRoute = async ({ site }) =>
  new Response(await llmsText(site), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });

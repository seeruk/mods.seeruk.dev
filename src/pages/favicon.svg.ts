import type { APIRoute } from 'astro';
import { buildFaviconSvg, loadIcon } from '../lib/icons.ts';

export const GET: APIRoute = () => {
  const svg = buildFaviconSvg(loadIcon('santa-sack', 'backpack'));
  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
};

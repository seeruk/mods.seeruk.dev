import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { buildFaviconSvg, loadIcon } from '../lib/icons.ts';

export const GET: APIRoute = async () => {
  const svg = buildFaviconSvg(loadIcon('santa-sack', 'backpack'), '#c26a3d', 96);
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};

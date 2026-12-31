import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SYMBOL_DIR = resolve(process.cwd(), 'node_modules/pixelarticons/svg');

/**
 * Loads the inner markup of a PixelArtIcons SVG directly from node_modules at build time,
 * keeping Pro icons out of git. Falls back to a simple alternative if a Pro icon is absent.
 */
export function loadIcon(name: string, fallback = 'box'): string {
  const target = resolve(SYMBOL_DIR, `${name}.svg`);
  const path = existsSync(target) ? target : resolve(SYMBOL_DIR, `${fallback}.svg`);
  if (!existsSync(path)) return '';
  return readFileSync(path, 'utf8')
    .replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '')
    .replace(/\s(fill|stroke)="[^"]*"/g, '')
    .trim();
}

export function buildFaviconSvg(symbolInner: string, colour = '#c26a3d', size?: number): string {
  const sizeAttrs = size ? ` width="${size}" height="${size}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 20 20"${sizeAttrs} shape-rendering="crispEdges"><g fill="${colour}">${symbolInner}</g></svg>`;
}

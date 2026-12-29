import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadIcon } from './icons.ts';
import { SiteManifestSchema, type SiteManifest } from './schema.ts';

const EMPTY_MANIFEST: SiteManifest = {
  schemaVersion: 1,
  generatedAt: new Date(0).toISOString(),
  mcVersions: [],
  loaders: [],
  projects: [],
};

function iconDataUrl(
  symbol: string,
  colour: string,
  fallback: string,
  symbolColour = '#ffffff',
): string {
  const inner = loadIcon(symbol, fallback);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="${colour}"/><g transform="translate(100 100) scale(13)" fill="${symbolColour}" shape-rendering="crispEdges">${inner}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function loadManifest(): SiteManifest {
  const filePath = resolve(process.cwd(), 'data/releases.generated.json');
  if (!existsSync(filePath)) {
    return EMPTY_MANIFEST;
  }
  const raw = JSON.parse(readFileSync(filePath, 'utf8'));
  const manifest = SiteManifestSchema.parse(raw);

  // Render PixelArtIcons specs from release-meta.json at build time; falls back to iconUrl
  for (const project of manifest.projects) {
    if (project.icon) {
      project.iconUrl = iconDataUrl(
        project.icon.symbol,
        project.icon.colour,
        'box',
        project.icon.symbolColour ?? '#ffffff',
      );
    }
  }
  return manifest;
}

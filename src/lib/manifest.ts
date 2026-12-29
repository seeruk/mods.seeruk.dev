import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SiteManifestSchema, type SiteManifest } from './schema.ts';

const EMPTY_MANIFEST: SiteManifest = {
  schemaVersion: 1,
  generatedAt: new Date(0).toISOString(),
  mcVersions: [],
  loaders: [],
  projects: [],
};

export function loadManifest(): SiteManifest {
  const filePath = resolve(process.cwd(), 'data/releases.generated.json');
  if (!existsSync(filePath)) {
    return EMPTY_MANIFEST;
  }
  const raw = JSON.parse(readFileSync(filePath, 'utf8'));
  return SiteManifestSchema.parse(raw);
}

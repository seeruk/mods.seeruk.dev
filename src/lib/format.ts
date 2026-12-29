import { KNOWN_CATEGORIES, type ProjectRecord, type Sides } from './schema.ts';

export function categoryLabel(slug: string): string {
  return (KNOWN_CATEGORIES as Record<string, string>)[slug] ?? slug.replace(/-/g, ' ');
}

export function projectPath(project: Pick<ProjectRecord, 'id' | 'docsPath'>): string {
  if (project.docsPath) return project.docsPath;
  return project.id === 'scry' ? '/scry/' : `/mods/${project.id}/`;
}

export function sideLabel(sides?: Sides): string {
  if (!sides) return 'Library';
  if (sides.server === 'required' && sides.client === 'optional') return 'Client optional';
  if (sides.server === 'required' && sides.client === 'none' && sides.singleplayer === false) {
    return 'Dedicated server';
  }
  if (sides.server === 'required' && sides.client === 'none') return 'Server-side';
  if (sides.client === 'required' && sides.server === 'none') return 'Client-side';
  return 'Client & server';
}

export function sideBucket(sides?: Sides): 'optional-client' | 'server-only' | 'dedicated-only' | 'other' {
  if (!sides) return 'other';
  if (sides.client === 'optional') return 'optional-client';
  if (sides.singleplayer === false) return 'dedicated-only';
  if (sides.server === 'required' && sides.client === 'none') return 'server-only';
  return 'other';
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb < 10 ? 1 : 0)} MB`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function osLabel(os: string): string {
  if (os === 'darwin') return 'macOS';
  if (os === 'windows') return 'Windows';
  if (os === 'linux') return 'Linux';
  return os;
}

export function archLabel(arch: string): string {
  if (arch === 'amd64') return 'x64 (amd64)';
  if (arch === 'arm64') return 'ARM64';
  return arch;
}

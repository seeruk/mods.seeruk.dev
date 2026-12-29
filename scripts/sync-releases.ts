import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  ReleaseMetaSchema,
  SiteManifestSchema,
  type Dependency,
  type ProjectRecord,
  type ReleaseRecord,
  type ResolvedModrinth,
  type SiteManifest,
} from '../src/lib/schema.ts';

const REPOS = ['seeruk/bundle', 'seeruk/scry'] as const;
const META_ASSET_NAME = 'release-meta.json';
const OUT_DATA_PATH = resolve(process.cwd(), 'data/releases.generated.json');
const OUT_PUBLIC_PATH = resolve(process.cwd(), 'public/data/releases.json');
const USER_AGENT = 'mods.seeruk.dev-sync (+https://mods.seeruk.dev)';

const args = new Set(process.argv.slice(2));
const offline = args.has('--offline');

interface GitHubAsset {
  name: string;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  assets: GitHubAsset[];
}

interface ModrinthVersion {
  version_number: string;
  version_type: string;
  date_published: string;
  game_versions: string[];
  loaders: string[];
  files: Array<{
    url: string;
    filename: string;
    primary: boolean;
    hashes: {
      sha512?: string;
      sha1?: string;
    };
  }>;
  project_id: string;
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': USER_AGENT,
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function parseNextLink(linkHeader: string | null): string | null {
  if (!linkHeader) return null;
  for (const part of linkHeader.split(',')) {
    const match = part.match(/<([^>]+)>;\s*rel="next"/);
    if (match) return match[1];
  }
  return null;
}

async function fetchAllReleases(repo: string): Promise<GitHubRelease[]> {
  const releases: GitHubRelease[] = [];
  let url: string | null = `https://api.github.com/repos/${repo}/releases?per_page=100`;

  while (url) {
    const res = await fetch(url, { headers: githubHeaders() });
    if (!res.ok) {
      throw new Error(`GitHub API ${res.status} for ${url}: ${await res.text()}`);
    }
    const page = (await res.json()) as GitHubRelease[];
    releases.push(...page);
    url = parseNextLink(res.headers.get('link'));
  }

  return releases;
}

const modrinthCache = new Map<string, Promise<ModrinthVersion[]>>();

function fetchModrinthVersions(slug: string, loader: string, mcVersion: string): Promise<ModrinthVersion[]> {
  const key = `${slug}:${loader}:${mcVersion}`;
  let pending = modrinthCache.get(key);
  if (!pending) {
    const params = new URLSearchParams({
      loaders: JSON.stringify([loader]),
      game_versions: JSON.stringify([mcVersion]),
    });
    const url = `https://api.modrinth.com/v2/project/${encodeURIComponent(slug)}/version?${params}`;
    pending = fetch(url, { headers: { 'User-Agent': USER_AGENT } }).then(async (res) => {
      if (!res.ok) {
        console.warn(`[sync] Modrinth API ${res.status} for ${key}`);
        return [];
      }
      return (await res.json()) as ModrinthVersion[];
    });
    modrinthCache.set(key, pending);
  }
  return pending;
}

function pickModrinthVersion(versions: ModrinthVersion[], slug: string): ResolvedModrinth | undefined {
  const candidates = versions
    .filter((v) => v.version_type === 'release')
    .sort((a, b) => b.date_published.localeCompare(a.date_published));
  const chosen = candidates[0] ?? versions[0];
  if (!chosen) return undefined;

  const file = chosen.files.find((f) => f.primary) ?? chosen.files[0];
  if (!file) return undefined;

  return {
    projectId: chosen.project_id,
    versionNumber: chosen.version_number,
    gameVersions: chosen.game_versions,
    loaders: chosen.loaders,
    filename: file.filename,
    url: file.url,
    hashes: {
      sha512: file.hashes.sha512,
      sha1: file.hashes.sha1,
    },
    pageUrl: `https://modrinth.com/mod/${slug}/version/${encodeURIComponent(chosen.version_number)}`,
  };
}

async function resolveDependencies(release: ReleaseRecord): Promise<Dependency[]> {
  const modArtifacts = release.artifacts.filter((a) => a.kind === 'mod');
  const mcVersions = [...new Set(modArtifacts.flatMap((a) => a.mcVersions ?? []))];
  const loaders = [...new Set(modArtifacts.flatMap((a) => a.loaders ?? []))];
  const primaryMc = mcVersions[0];
  const primaryLoader = loaders[0] ?? 'fabric';

  if (!primaryMc) {
    return release.dependencies;
  }

  return Promise.all(
    release.dependencies.map(async (dep) => {
      if (dep.source !== 'modrinth' || dep.relation === 'embedded' || dep.relation === 'breaks') {
        return dep;
      }
      const loader = dep.loaders?.[0] ?? primaryLoader;
      const versions = await fetchModrinthVersions(dep.slug, loader, primaryMc);
      const resolved = pickModrinthVersion(versions, dep.slug);
      return resolved ? { ...dep, resolved } : dep;
    }),
  );
}

function writeManifest(manifest: SiteManifest): void {
  const validated = SiteManifestSchema.parse(manifest);
  const json = `${JSON.stringify(validated, null, 2)}\n`;
  for (const outPath of [OUT_DATA_PATH, OUT_PUBLIC_PATH]) {
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, json, 'utf8');
  }
}

async function sync(): Promise<void> {
  if (offline && existsSync(OUT_DATA_PATH)) {
    console.log('[sync] --offline set; keeping existing releases.generated.json');
    return;
  }

  const releaseRecords: ReleaseRecord[] = [];
  const mcVersionSet = new Set<string>();
  const loaderSet = new Set<string>();

  for (const repo of REPOS) {
    const releases = await fetchAllReleases(repo);
    let matched = 0;

    for (const release of releases) {
      if (release.draft) continue;
      const metaAsset = release.assets.find((a) => a.name === META_ASSET_NAME);
      if (!metaAsset) continue;

      const metaRes = await fetch(metaAsset.browser_download_url, {
        headers: { 'User-Agent': USER_AGENT },
      });
      if (!metaRes.ok) {
        throw new Error(`Failed to fetch ${metaAsset.browser_download_url}: ${metaRes.status}`);
      }

      const rawMeta = await metaRes.json();
      const meta = ReleaseMetaSchema.parse(rawMeta);

      const assetUrls = new Map(release.assets.map((a) => [a.name, a.browser_download_url]));
      const record: ReleaseRecord = {
        ...meta,
        artifacts: meta.artifacts.map((artifact) => {
          const authoritativeUrl = assetUrls.get(artifact.filename);
          return authoritativeUrl ? { ...artifact, url: authoritativeUrl } : artifact;
        }),
        releaseUrl: release.html_url,
        prerelease: release.prerelease,
      };
      record.dependencies = await resolveDependencies(record);

      for (const artifact of record.artifacts) {
        for (const mc of artifact.mcVersions ?? []) mcVersionSet.add(mc);
        for (const loader of artifact.loaders ?? []) loaderSet.add(loader);
      }

      releaseRecords.push(record);
      matched++;
    }

    console.log(`[sync] ${repo}: ${matched} release(s) with ${META_ASSET_NAME} (out of ${releases.length})`);
  }

  const byProject = new Map<string, ReleaseRecord[]>();
  for (const record of releaseRecords) {
    const list = byProject.get(record.id) ?? [];
    list.push(record);
    byProject.set(record.id, list);
  }

  const projects: ProjectRecord[] = [...byProject.entries()]
    .map(([id, records]) => {
      const sorted = [...records].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
      const latest = sorted.find((r) => !r.prerelease) ?? sorted[0];
      const kinds = [...new Set(sorted.flatMap((r) => r.artifacts.map((a) => a.kind)))];

      return {
        id,
        name: latest.name,
        summary: latest.summary,
        repo: latest.repo,
        kinds,
        license: latest.license,
        categories: latest.categories,
        sides: latest.sides,
        icon: latest.icon,
        iconUrl: latest.iconUrl,
        docsPath: latest.docsPath,
        latestVersion: latest.version,
        releases: sorted,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const manifest: SiteManifest = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    mcVersions: [...mcVersionSet].sort().reverse(),
    loaders: [...loaderSet].sort(),
    projects,
  };

  writeManifest(manifest);
  console.log(`[sync] wrote ${projects.length} project(s), ${releaseRecords.length} release(s)`);
}

sync().catch((err: unknown) => {
  if (existsSync(OUT_DATA_PATH)) {
    console.warn('[sync] failed, keeping cached releases.generated.json:', err);
    return;
  }
  if (!process.env.CI) {
    console.warn('[sync] failed with no cache; writing empty manifest for local build:', err);
    writeManifest({
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      mcVersions: [],
      loaders: [],
      projects: [],
    });
    return;
  }
  console.error('[sync] failed:', err);
  process.exit(1);
});

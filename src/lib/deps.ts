import type {
  Artifact,
  Dependency,
  ProjectRecord,
  ReleaseRecord,
  ResolvedModrinth,
  SiteManifest,
} from './schema.ts';
import { compareVersions, formatRange, matchesRange } from './semver.ts';

export function getModArtifact(
  release: ReleaseRecord,
  mcVersion?: string,
  loader = 'fabric',
): Artifact | undefined {
  return release.artifacts.find((artifact) => {
    if (artifact.kind !== 'mod') return false;
    if (loader && artifact.loaders && !artifact.loaders.includes(loader)) return false;
    if (!mcVersion) return true;
    if (artifact.mcVersions?.includes(mcVersion)) return true;
    if (artifact.mcRange) return matchesRange(mcVersion, artifact.mcRange);
    return false;
  });
}

export function getLatestCompatibleRelease(
  project: ProjectRecord,
  mcVersion?: string,
  loader = 'fabric',
): { release: ReleaseRecord; artifact: Artifact } | undefined {
  const candidates = [...project.releases].sort((a, b) => compareVersions(b.version, a.version));
  for (const release of candidates) {
    const artifact = getModArtifact(release, mcVersion, loader);
    if (artifact) return { release, artifact };
  }
  return undefined;
}

export interface ResolvedInternalItem {
  project: ProjectRecord;
  release: ReleaseRecord;
  artifact: Artifact;
  reason: 'selected' | 'dependency';
  requiredBy: string[];
}

export interface ResolvedModrinthItem {
  slug: string;
  name: string;
  resolved?: ResolvedModrinth;
  ranges: string[];
  requiredBy: string[];
  compatible: boolean;
}

export interface CompatibilityIssue {
  severity: 'error' | 'warning';
  message: string;
}

export interface ResolutionResult {
  selected: ResolvedInternalItem[];
  autoDeps: ResolvedInternalItem[];
  modrinth: ResolvedModrinthItem[];
  optionalSuggestions: Array<{ project: ProjectRecord; from: string }>;
  issues: CompatibilityIssue[];
}

export function resolveSelection(
  manifest: SiteManifest,
  selectedIds: string[],
  mcVersion: string,
  loader = 'fabric',
): ResolutionResult {
  const projectMap = new Map(manifest.projects.map((p) => [p.id, p]));
  const selectedSet = new Set(selectedIds.filter((id) => projectMap.has(id)));
  const included = new Map<string, ResolvedInternalItem>();
  const modrinthMap = new Map<string, ResolvedModrinthItem>();
  const issues: CompatibilityIssue[] = [];
  const queue: Array<{ id: string; reason: 'selected' | 'dependency'; from?: string }> = [
    ...[...selectedSet].map((id) => ({ id, reason: 'selected' as const })),
  ];

  while (queue.length > 0) {
    const next = queue.shift()!;
    const project = projectMap.get(next.id);
    if (!project) continue;

    const existing = included.get(next.id);
    if (existing) {
      if (next.from && !existing.requiredBy.includes(next.from)) {
        existing.requiredBy.push(next.from);
      }
      continue;
    }

    const match = getLatestCompatibleRelease(project, mcVersion, loader);
    if (!match) {
      issues.push({
        severity: 'error',
        message: `${project.name} has no compatible ${loader} release for Minecraft ${mcVersion}.`,
      });
      continue;
    }

    included.set(next.id, {
      project,
      release: match.release,
      artifact: match.artifact,
      reason: next.reason,
      requiredBy: next.from ? [next.from] : [],
    });

    for (const dep of match.release.dependencies) {
      if (dep.relation !== 'required') continue;
      if (dep.source === 'internal') {
        if (projectMap.has(dep.id)) {
          queue.push({ id: dep.id, reason: 'dependency', from: project.name });
        }
      } else if (dep.source === 'modrinth') {
        const entry = modrinthMap.get(dep.slug) ?? {
          slug: dep.slug,
          name: dep.name ?? dep.slug,
          resolved: dep.resolved,
          ranges: [],
          requiredBy: [],
          compatible: true,
        };
        if (!entry.resolved && dep.resolved) entry.resolved = dep.resolved;
        if (dep.versionRange) {
          const formatted = formatRange(dep.versionRange);
          if (!entry.ranges.includes(formatted)) entry.ranges.push(formatted);
          if (entry.resolved && !matchesRange(entry.resolved.versionNumber, dep.versionRange)) {
            entry.compatible = false;
          }
        }
        if (!entry.requiredBy.includes(project.name)) entry.requiredBy.push(project.name);
        modrinthMap.set(dep.slug, entry);
      }
    }
  }

  // Validate required ranges & breaks rules across all included projects
  for (const item of included.values()) {
    for (const dep of item.release.dependencies) {
      if (dep.source !== 'internal') continue;
      const target = included.get(dep.id);
      if (!target) continue;

      if (dep.relation === 'required' && dep.versionRange) {
        if (!matchesRange(target.release.version, dep.versionRange)) {
          issues.push({
            severity: 'error',
            message: `${item.project.name} requires ${target.project.name} ${formatRange(dep.versionRange)}, but ${target.release.version} is selected.`,
          });
        }
      } else if (dep.relation === 'breaks' && dep.versionRange) {
        if (matchesRange(target.release.version, dep.versionRange)) {
          issues.push({
            severity: 'error',
            message: `${item.project.name} ${item.release.version} is incompatible with ${target.project.name} ${target.release.version} (breaks ${formatRange(dep.versionRange)}).`,
          });
        }
      }
    }
  }

  for (const mr of modrinthMap.values()) {
    if (!mr.resolved) {
      issues.push({
        severity: 'warning',
        message: `Could not resolve ${mr.name} on Modrinth for Minecraft ${mcVersion}.`,
      });
    } else if (!mr.compatible) {
      issues.push({
        severity: 'warning',
        message: `${mr.name} ${mr.resolved.versionNumber} may not satisfy ${mr.ranges.join(', ')}.`,
      });
    }
  }

  // Collect optional integrations not yet selected
  const suggestionMap = new Map<string, { project: ProjectRecord; from: string }>();
  for (const item of included.values()) {
    for (const dep of item.release.dependencies) {
      if (dep.source !== 'internal' || dep.relation !== 'optional') continue;
      if (included.has(dep.id) || suggestionMap.has(dep.id)) continue;
      const target = projectMap.get(dep.id);
      if (target) suggestionMap.set(dep.id, { project: target, from: item.project.name });
    }
  }

  const all = [...included.values()].sort((a, b) => a.project.name.localeCompare(b.project.name));
  return {
    selected: all.filter((item) => item.reason === 'selected'),
    autoDeps: all.filter((item) => item.reason === 'dependency'),
    modrinth: [...modrinthMap.values()].sort((a, b) => a.name.localeCompare(b.name)),
    optionalSuggestions: [...suggestionMap.values()].sort((a, b) =>
      a.project.name.localeCompare(b.project.name),
    ),
    issues,
  };
}

export function groupDependencies(deps: Dependency[]): {
  required: Dependency[];
  optional: Dependency[];
  embedded: Dependency[];
  breaks: Dependency[];
} {
  return {
    required: deps.filter((d) => d.relation === 'required'),
    optional: deps.filter((d) => d.relation === 'optional'),
    embedded: deps.filter((d) => d.relation === 'embedded'),
    breaks: deps.filter((d) => d.relation === 'breaks'),
  };
}

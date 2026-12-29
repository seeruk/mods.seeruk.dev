import { z } from 'zod';

export const ArtifactKindSchema = z.enum([
  'mod',
  'server-binary',
  'container-image',
  'library',
  'datapack',
]);
export type ArtifactKind = z.infer<typeof ArtifactKindSchema>;

export const SideRequirementSchema = z.enum(['required', 'optional', 'none']);
export type SideRequirement = z.infer<typeof SideRequirementSchema>;

export const SidesSchema = z.object({
  server: SideRequirementSchema,
  client: SideRequirementSchema,
  singleplayer: z.boolean().optional(),
});
export type Sides = z.infer<typeof SidesSchema>;

export const KNOWN_CATEGORIES = {
  adventure: 'Adventure',
  cursed: 'Cursed',
  decoration: 'Decoration',
  economy: 'Economy',
  equipment: 'Equipment',
  food: 'Food',
  'game-mechanics': 'Game Mechanics',
  library: 'Library',
  magic: 'Magic',
  management: 'Management',
  minigame: 'Minigame',
  mobs: 'Mobs',
  optimization: 'Optimization',
  social: 'Social',
  storage: 'Storage',
  technology: 'Technology',
  transportation: 'Transportation',
  utility: 'Utility',
  'world-generation': 'World Generation',
} as const;

export const CategorySchema = z.string().regex(/^[a-z0-9-]+$/);
export type Category = z.infer<typeof CategorySchema>;

export const HashesSchema = z.object({
  sha256: z.string().regex(/^[0-9a-f]{64}$/i).optional(),
  sha512: z.string().regex(/^[0-9a-f]{128}$/i).optional(),
  sha1: z.string().regex(/^[0-9a-f]{40}$/i).optional(),
});
export type Hashes = z.infer<typeof HashesSchema>;

export const AttestationSchema = z.object({
  repo: z.string(),
  signerWorkflow: z.string(),
  subject: z.string(),
  verifyCommand: z.string(),
});
export type Attestation = z.infer<typeof AttestationSchema>;

export const VersionRangeSchema = z.union([z.string(), z.array(z.string())]);

export const PlatformSchema = z.object({
  os: z.enum(['linux', 'darwin', 'windows', 'multi']),
  arch: z.enum(['amd64', 'arm64', 'multi']),
});

export const ArtifactSchema = z.object({
  kind: ArtifactKindSchema,
  filename: z.string(),
  url: z.string(),
  license: z.string().optional(),
  sizeBytes: z.number().int().nonnegative().optional(),
  hashes: HashesSchema.default({}),
  // Populated for mod / datapack artifacts
  mcVersions: z.array(z.string()).optional(),
  mcRange: VersionRangeSchema.optional(),
  loaders: z.array(z.string()).optional(),
  javaVersion: z.string().optional(),
  // Populated for server-binary artifacts
  platform: PlatformSchema.optional(),
  // Populated for container-image artifacts
  image: z.string().optional(),
  digest: z.string().optional(),
  tags: z.array(z.string()).optional(),
  platforms: z.array(z.string()).optional(),
  // Populated for library artifacts (e.g. Maven Central)
  maven: z
    .object({
      groupId: z.string(),
      artifactId: z.string(),
      version: z.string(),
      repositoryUrl: z.string(),
    })
    .optional(),
  attestation: AttestationSchema.optional(),
});
export type Artifact = z.infer<typeof ArtifactSchema>;

export const DepRelationSchema = z.enum(['required', 'optional', 'breaks', 'embedded']);

export const ResolvedModrinthSchema = z.object({
  projectId: z.string(),
  versionNumber: z.string(),
  gameVersions: z.array(z.string()),
  loaders: z.array(z.string()),
  filename: z.string(),
  url: z.string(),
  hashes: HashesSchema,
  pageUrl: z.string(),
});
export type ResolvedModrinth = z.infer<typeof ResolvedModrinthSchema>;

export const DependencySchema = z.discriminatedUnion('source', [
  z.object({
    source: z.literal('internal'),
    id: z.string(),
    relation: DepRelationSchema,
    versionRange: VersionRangeSchema.optional(),
    loaders: z.array(z.string()).optional(),
  }),
  z.object({
    source: z.literal('modrinth'),
    slug: z.string(),
    name: z.string().optional(),
    relation: DepRelationSchema,
    versionRange: VersionRangeSchema.optional(),
    loaders: z.array(z.string()).optional(),
    resolved: ResolvedModrinthSchema.optional(),
  }),
  z.object({
    source: z.literal('maven'),
    coordinates: z.string(),
    relation: DepRelationSchema,
    versionRange: VersionRangeSchema.optional(),
    url: z.string().optional(),
  }),
]);
export type Dependency = z.infer<typeof DependencySchema>;

export const IconSpecSchema = z.object({
  symbol: z.string(),
  colour: z.string(),
  symbolColour: z.string().optional(),
});
export type IconSpec = z.infer<typeof IconSpecSchema>;

/**
 * Contract emitted as `release-meta.json` on each GitHub Release by `bundle` and `scry`.
 * Releases without this asset are ignored by `scripts/sync-releases.ts`.
 */
export const ReleaseMetaSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string(),
  name: z.string(),
  summary: z.string().optional(),
  repo: z.string(),
  version: z.string(),
  tag: z.string(),
  publishedAt: z.string(),
  license: z.string().optional(),
  categories: z.array(CategorySchema).default([]),
  sides: SidesSchema.optional(),
  icon: IconSpecSchema.optional(),
  iconUrl: z.string().optional(),
  docsPath: z.string().optional(),
  // Optional Scry-style wire/storage format compatibility versions (e.g. maps, chunks, asset_pack...)
  formats: z.record(z.string(), z.number().int().positive()).optional(),
  artifacts: z.array(ArtifactSchema),
  dependencies: z.array(DependencySchema).default([]),
  changelog: z.string().default(''),
});
export type ReleaseMeta = z.infer<typeof ReleaseMetaSchema>;

export const ReleaseRecordSchema = ReleaseMetaSchema.extend({
  releaseUrl: z.string(),
  prerelease: z.boolean(),
});
export type ReleaseRecord = z.infer<typeof ReleaseRecordSchema>;

export const ProjectRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  summary: z.string().optional(),
  repo: z.string(),
  kinds: z.array(ArtifactKindSchema),
  license: z.string().optional(),
  categories: z.array(CategorySchema).default([]),
  sides: SidesSchema.optional(),
  icon: IconSpecSchema.optional(),
  iconUrl: z.string().optional(),
  docsPath: z.string().optional(),
  latestVersion: z.string().optional(),
  releases: z.array(ReleaseRecordSchema),
});
export type ProjectRecord = z.infer<typeof ProjectRecordSchema>;

export const SiteManifestSchema = z.object({
  schemaVersion: z.literal(1),
  generatedAt: z.string(),
  mcVersions: z.array(z.string()),
  loaders: z.array(z.string()),
  projects: z.array(ProjectRecordSchema),
});
export type SiteManifest = z.infer<typeof SiteManifestSchema>;

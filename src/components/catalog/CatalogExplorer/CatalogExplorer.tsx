import { useEffect, useMemo, useState } from 'react';
import type { ProjectRecord, SiteManifest } from '../../../lib/schema.ts';
import { getLatestCompatibleRelease } from '../../../lib/deps.ts';
import { categoryLabel, sideBucket } from '../../../lib/format.ts';
import { readSelection, subscribeSelection, toggleSelection, writeSelection } from '../../../lib/selection.ts';
import { CatalogFilters, type SideFilter } from './CatalogFilters.tsx';
import { ModCard } from './ModCard.tsx';
import styles from './CatalogExplorer.module.css';

interface Props {
  manifest: SiteManifest;
}

export function CatalogExplorer({ manifest }: Props) {
  const [query, setQuery] = useState('');
  const [mcVersion, setMcVersion] = useState(manifest.mcVersions[0] ?? '');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [sideFilter, setSideFilter] = useState<SideFilter>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedIds(readSelection());
    return subscribeSelection(setSelectedIds);
  }, []);

  const allCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of manifest.projects) {
      for (const c of p.categories) counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    return [...counts.entries()].sort(([a], [b]) =>
      categoryLabel(a).localeCompare(categoryLabel(b)),
    );
  }, [manifest.projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manifest.projects.filter((project) => {
      if (mcVersion && !getLatestCompatibleRelease(project, mcVersion)) return false;
      if (activeCategory && !project.categories.includes(activeCategory)) return false;
      if (sideFilter !== 'all' && sideBucket(project.sides) !== sideFilter) return false;
      if (q) {
        const hay = `${project.name} ${project.id} ${project.summary ?? ''} ${project.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [manifest.projects, query, mcVersion, activeCategory, sideFilter]);

  const sections: Array<{
    key: string;
    title: string;
    note: string;
    items: ProjectRecord[];
    action?: React.ReactNode;
  }> = [
    {
      key: 'client-optional',
      title: 'Optional on client',
      note: 'Required on the server. Players can also install these for extra client features.',
      items: filtered.filter(
        (p) => !p.categories.includes('library') && sideBucket(p.sides) === 'optional-client',
      ),
    },
    {
      key: 'server-only',
      title: 'Server-only',
      note: 'Only needed on the server. Vanilla clients connect with nothing to install.',
      items: filtered.filter(
        (p) => !p.categories.includes('library') && sideBucket(p.sides) !== 'optional-client',
      ),
    },
    {
      key: 'libraries',
      title: 'Libraries',
      note: 'Shared dependencies, auto-included by the Download Builder when needed.',
      items: filtered.filter((p) => p.categories.includes('library')),
    },
  ].filter((s) => s.items.length > 0);

  const clientItems = sections.find((s) => s.key === 'client-optional')?.items ?? [];
  const allClientAdded =
    clientItems.length > 0 && clientItems.every((p) => selectedIds.includes(p.id));
  const hasFilters = Boolean(query || activeCategory || sideFilter !== 'all');

  function addAllClientOptional() {
    writeSelection([...new Set([...selectedIds, ...clientItems.map((p) => p.id)])]);
  }

  function handleCategoryClick(cat: string) {
    setActiveCategory((prev) => (prev === cat ? null : cat));
  }

  return (
    <div className={styles.wrap}>
      <CatalogFilters
        query={query}
        mcVersions={manifest.mcVersions}
        mcVersion={mcVersion}
        sideFilter={sideFilter}
        categories={allCategories}
        activeCategory={activeCategory}
        totalCount={manifest.projects.length}
        onQueryChange={setQuery}
        onMcChange={setMcVersion}
        onSideChange={setSideFilter}
        onCategoryChange={setActiveCategory}
      />

      {sections.length === 0 ? (
        <div className={styles.empty}>
          <p>No mods match those filters.</p>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setQuery('');
                setActiveCategory(null);
                setSideFilter('all');
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        sections.map((section) => (
          <section key={section.key} className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <h2 className={styles.sectionTitle}>
                  {section.title} ({section.items.length})
                </h2>
                <p className={styles.sectionNote}>{section.note}</p>
              </div>
              {section.key === 'client-optional' && (
                <button
                  type="button"
                  className="btn btn-sm btn-soft"
                  onClick={addAllClientOptional}
                  disabled={allClientAdded}
                >
                  {allClientAdded ? '✓ All added' : '+ Add all'}
                </button>
              )}
            </div>
            <div className={styles.grid}>
              {section.items.map((project) => (
                <ModCard
                  key={project.id}
                  project={project}
                  version={
                    getLatestCompatibleRelease(project, mcVersion || undefined)?.release.version ??
                    project.latestVersion
                  }
                  isSelected={selectedIds.includes(project.id)}
                  activeCategory={activeCategory}
                  onToggle={toggleSelection}
                  onCategoryClick={handleCategoryClick}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

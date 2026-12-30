import { useEffect, useMemo, useState } from 'react';
import type { SiteManifest } from '../../../lib/schema.ts';
import { resolveSelection } from '../../../lib/deps.ts';
import { sideBucket } from '../../../lib/format.ts';
import { readSelection, subscribeSelection, writeSelection } from '../../../lib/selection.ts';
import {
  buildQueryUrl,
  readQueryParams,
  useSyncQueryParams,
} from '../../../hooks/useQueryState.ts';
import { ServiceCard } from '../../project/ServiceCard/ServiceCard.tsx';
import { DownloadSummary } from './DownloadSummary.tsx';
import { ModPicker } from './ModPicker.tsx';
import styles from './DownloadBuilder.module.css';

interface Props {
  manifest: SiteManifest;
}

export function DownloadBuilder({ manifest }: Props) {
  const [mcVersion, setMcVersion] = useState(manifest.mcVersions[0] ?? '');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSheetOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [sheetOpen]);

  useEffect(() => {
    const validIds = new Set(manifest.projects.map((p) => p.id));
    const params = readQueryParams();
    const urlMc = params.get('mc');
    const urlMods = params.get('mods');

    if (urlMc && manifest.mcVersions.includes(urlMc)) {
      setMcVersion(urlMc);
    }

    if (urlMods !== null) {
      const parsed = urlMods
        .split(',')
        .map((s) => s.trim())
        .filter((id) => validIds.has(id));
      setSelectedIds(parsed);
      writeSelection(parsed);
    } else {
      setSelectedIds(readSelection().filter((id) => validIds.has(id)));
    }
    setReady(true);

    return subscribeSelection((ids) => {
      setSelectedIds(ids.filter((id) => validIds.has(id)));
    });
  }, [manifest]);

  const sortedModsParam = useMemo(
    () => (selectedIds.length > 0 ? [...selectedIds].sort().join(',') : null),
    [selectedIds],
  );

  useSyncQueryParams({ mc: mcVersion || null, mods: sortedModsParam }, ready);

  const resolution = useMemo(
    () => resolveSelection(manifest, selectedIds, mcVersion),
    [manifest, selectedIds, mcVersion],
  );

  const autoDepIds = useMemo(
    () => new Set(resolution.autoDeps.map((d) => d.project.id)),
    [resolution.autoDeps],
  );

  const visibleProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manifest.projects.filter((p) => {
      if (!q) return true;
      return `${p.name} ${p.id} ${p.summary ?? ''}`.toLowerCase().includes(q);
    });
  }, [manifest.projects, query]);

  const serviceItems = useMemo(
    () =>
      [...resolution.selected, ...resolution.autoDeps].filter((item) =>
        item.release.artifacts.some(
          (a) => a.kind === 'server-binary' || a.kind === 'container-image',
        ),
      ),
    [resolution],
  );

  const verifyLines = useMemo(
    () =>
      [...resolution.selected, ...resolution.autoDeps]
        .map((item) => item.artifact.attestation?.verifyCommand)
        .filter((cmd): cmd is string => Boolean(cmd))
        .join('\n'),
    [resolution],
  );

  const shareUrl = useMemo(
    () => buildQueryUrl('/downloads/', { mc: mcVersion || null, mods: sortedModsParam }),
    [mcVersion, sortedModsParam],
  );

  const totalJars =
    resolution.selected.length + resolution.autoDeps.length + resolution.modrinth.length;

  function toggle(id: string) {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    writeSelection(next);
  }

  function selectClientOptional() {
    const ids = manifest.projects
      .filter((p) => !p.categories.includes('library') && sideBucket(p.sides) === 'optional-client')
      .map((p) => p.id);
    writeSelection([...new Set([...selectedIds, ...ids])]);
  }

  function selectAllBundle() {
    const ids = manifest.projects
      .filter((p) => !p.categories.includes('library') && p.id !== 'scry')
      .map((p) => p.id);
    writeSelection(ids);
  }

  return (
    <div className={styles.layout}>
      <ModPicker
        projects={visibleProjects}
        mcVersions={manifest.mcVersions}
        mcVersion={mcVersion}
        query={query}
        selectedIds={selectedIds}
        autoDepIds={autoDepIds}
        onQueryChange={setQuery}
        onMcChange={setMcVersion}
        onToggle={toggle}
        onSelectClientOptional={selectClientOptional}
        onSelectAllBundle={selectAllBundle}
        onClear={() => writeSelection([])}
      />

      {sheetOpen && (
        <div
          className={styles.sheetBackdrop}
          onClick={() => setSheetOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="downloads-summary-panel"
        className={`${styles.summaryCol} ${sheetOpen ? styles.summaryColOpen : ''}`}
      >
        <div className={styles.sheetBar}>
          <span className={styles.sheetHandle} aria-hidden="true" />
          <div className={styles.sheetHeaderRow}>
            <span className={styles.sheetTitle}>
              Your Downloads {totalJars > 0 ? `(${totalJars})` : ''}
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setSheetOpen(false)}
            >
              Done
            </button>
          </div>
        </div>

        <div className={styles.summaryScroll}>
          <DownloadSummary
            mcVersion={mcVersion}
            resolution={resolution}
            hasSelection={selectedIds.length > 0}
            shareUrl={shareUrl}
            verifyLines={verifyLines}
            onToggle={toggle}
          />

          {serviceItems.map((item) => (
            <ServiceCard
              key={item.project.id}
              release={item.release}
              subtitle={`Run alongside ${item.project.name}.`}
              compact
            />
          ))}
        </div>
      </aside>

      <div className={styles.mobileBar}>
        <div className={styles.mobileBarMeta}>
          <span className={styles.mobileBarTitle}>
            {totalJars === 0
              ? 'No mods selected'
              : `${totalJars} ${totalJars === 1 ? 'JAR' : 'JARs'} ready`}
          </span>
          <span className={styles.mobileBarSub}>Minecraft {mcVersion}</span>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          aria-expanded={sheetOpen}
          aria-controls="downloads-summary-panel"
          onClick={() => setSheetOpen(true)}
        >
          View downloads
        </button>
      </div>
    </div>
  );
}

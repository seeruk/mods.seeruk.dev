import type { ProjectRecord } from '../../../lib/schema.ts';
import { getLatestCompatibleRelease } from '../../../lib/deps.ts';
import { sideBucket, sideLabel } from '../../../lib/format.ts';
import { Dropdown } from '../../ui/Dropdown/Dropdown.tsx';
import styles from './DownloadBuilder.module.css';

interface Props {
  projects: ProjectRecord[];
  mcVersions: string[];
  mcVersion: string;
  query: string;
  selectedIds: string[];
  autoDepIds: Set<string>;
  onQueryChange: (query: string) => void;
  onMcChange: (mc: string) => void;
  onToggle: (id: string) => void;
  onSelectClientOptional: () => void;
  onSelectAllBundle: () => void;
  onClear: () => void;
}

export function ModPicker({
  projects,
  mcVersions,
  mcVersion,
  query,
  selectedIds,
  autoDepIds,
  onQueryChange,
  onMcChange,
  onToggle,
  onSelectClientOptional,
  onSelectAllBundle,
  onClear,
}: Props) {
  const clientOptional = projects.filter(
    (p) => !p.categories.includes('library') && sideBucket(p.sides) === 'optional-client',
  );
  const serverOnly = projects.filter(
    (p) => !p.categories.includes('library') && sideBucket(p.sides) !== 'optional-client',
  );
  const libraries = projects.filter((p) => p.categories.includes('library'));

  function renderRow(project: ProjectRecord, allowAuto = false) {
    const checked = selectedIds.includes(project.id);
    const isAuto = allowAuto && !checked && autoDepIds.has(project.id);
    const match = getLatestCompatibleRelease(project, mcVersion);

    return (
      <label
        key={project.id}
        className={`${styles.row} ${checked || isAuto ? styles.rowChecked : ''} ${!match ? styles.rowDisabled : ''}`}
      >
        <input
          type="checkbox"
          checked={checked || isAuto}
          disabled={isAuto || !match}
          onChange={() => onToggle(project.id)}
        />
        {project.iconUrl && (
          <img
            src={project.iconUrl}
            alt=""
            width={34}
            height={34}
            className={`${project.id === 'scry' ? 'pixel-icon' : 'mod-icon'} ${styles.rowIcon}`}
          />
        )}
        <div className={styles.rowBody}>
          <div className={styles.rowTop}>
            <span className={styles.rowName}>{project.name}</span>
            {isAuto ? (
              <span className="badge badge-accent">Auto-included</span>
            ) : (
              <span className={styles.rowVer}>
                {match ? match.release.version : `No ${mcVersion} build`}
              </span>
            )}
          </div>
          <span className={styles.rowSub}>
            {allowAuto ? project.summary : `${sideLabel(project.sides)} · ${project.summary}`}
          </span>
        </div>
      </label>
    );
  }

  return (
    <div className={styles.pickerCol}>
      <div className={styles.toolbar}>
        <input
          type="search"
          className={styles.search}
          placeholder="Filter mods..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        {mcVersions.length > 0 && (
          <div className={styles.versionRow}>
            <Dropdown
              value={mcVersion}
              onChange={onMcChange}
              ariaLabel="Minecraft version"
              fullWidth
              compact
              options={mcVersions.map((v) => ({ value: v, label: `Minecraft ${v}` }))}
            />
          </div>
        )}
        <div className={styles.actionRow}>
          <button type="button" className="btn btn-sm btn-soft" onClick={onSelectClientOptional}>
            + Client optional
          </button>
          <button type="button" className="btn btn-sm" onClick={onSelectAllBundle}>
            All bundle mods
          </button>
          <button
            type="button"
            className={`btn btn-sm ${styles.clearBtn}`}
            onClick={onClear}
            disabled={selectedIds.length === 0}
          >
            Clear
          </button>
        </div>
      </div>

      {clientOptional.length > 0 && (
        <div className={styles.listGroup}>
          <h2 className={styles.groupTitle}>Optional on client</h2>
          <div className={styles.list}>{clientOptional.map((p) => renderRow(p))}</div>
        </div>
      )}

      {serverOnly.length > 0 && (
        <div className={styles.listGroup}>
          <h2 className={styles.groupTitle}>Server-only</h2>
          <div className={styles.list}>{serverOnly.map((p) => renderRow(p))}</div>
        </div>
      )}

      {libraries.length > 0 && (
        <div className={styles.listGroup}>
          <h2 className={styles.groupTitle}>Libraries (auto-included when needed)</h2>
          <div className={styles.list}>{libraries.map((p) => renderRow(p, true))}</div>
        </div>
      )}
    </div>
  );
}

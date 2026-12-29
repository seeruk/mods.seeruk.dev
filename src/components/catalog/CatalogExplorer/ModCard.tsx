import type { ProjectRecord } from '../../../lib/schema.ts';
import { categoryLabel, projectPath, sideBucket, sideLabel } from '../../../lib/format.ts';
import styles from './CatalogExplorer.module.css';

interface Props {
  project: ProjectRecord;
  version?: string;
  isSelected: boolean;
  activeCategory: string | null;
  onToggle: (id: string) => void;
  onCategoryClick: (category: string) => void;
}

export function ModCard({
  project,
  version,
  isSelected,
  activeCategory,
  onToggle,
  onCategoryClick,
}: Props) {
  const href = projectPath(project);
  const bucket = sideBucket(project.sides);
  const hasService = project.kinds.some((k) => k === 'server-binary' || k === 'container-image');

  return (
    <article className={`${styles.card} ${isSelected ? styles.cardSelected : ''}`}>
      <div className={styles.cardTop}>
        <a href={href} className={styles.iconLink} aria-label={project.name}>
          {project.iconUrl ? (
            <img
              src={project.iconUrl}
              alt=""
              width={48}
              height={48}
              className={project.id === 'scry' ? 'pixel-icon' : 'mod-icon'}
              loading="lazy"
            />
          ) : (
            <span className={styles.iconFallback}>{project.name[0]}</span>
          )}
        </a>
        <div className={styles.cardTitleWrap}>
          <div className={styles.titleRow}>
            <a href={href} className={styles.cardTitle}>
              {project.name}
            </a>
            {version && <span className={styles.version}>{version}</span>}
          </div>
          <p className={styles.summary}>{project.summary}</p>
        </div>
        <div className={styles.cardActions}>
          <button
            type="button"
            className={`btn btn-sm ${isSelected ? 'btn-soft' : ''}`}
            onClick={() => onToggle(project.id)}
            aria-pressed={isSelected}
          >
            {isSelected ? '✓ Added' : '+ Add'}
          </button>
        </div>
      </div>

      <div className={styles.cardMeta}>
        <span
          className={`badge ${
            bucket === 'optional-client'
              ? 'badge-info'
              : bucket === 'dedicated-only'
                ? 'badge-warn'
                : bucket === 'server-only'
                  ? 'badge-success'
                  : ''
          }`}
        >
          {sideLabel(project.sides)}
        </span>
        {hasService && <span className="badge badge-accent">Includes daemon</span>}
        {project.categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`${styles.catPill} ${activeCategory === cat ? styles.catPillActive : ''}`}
            onClick={() => onCategoryClick(cat)}
          >
            {categoryLabel(cat)}
          </button>
        ))}
      </div>
    </article>
  );
}

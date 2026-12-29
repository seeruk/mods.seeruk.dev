import { useEffect, useState } from 'react';
import type { ProjectRecord } from '../../../lib/schema.ts';
import { categoryLabel, projectPath, sideBucket, sideLabel } from '../../../lib/format.ts';
import { readSelection, subscribeSelection, toggleSelection } from '../../../lib/selection.ts';
import styles from './IconRibbon.module.css';

interface Props {
  projects: ProjectRecord[];
}

export function IconRibbon({ projects }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [displayedId, setDisplayedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedIds(readSelection());
    return subscribeSelection(setSelectedIds);
  }, []);

  const ordered = [...projects].sort((a, b) => a.name.localeCompare(b.name));

  const isOpen = activeId !== null;
  const active = ordered.find((p) => p.id === (activeId ?? displayedId)) ?? null;
  const isInBuilder = active ? selectedIds.includes(active.id) : false;
  const activeBucket = active ? sideBucket(active.sides) : 'other';

  function handlePick(id: string) {
    if (activeId === id) {
      setActiveId(null);
    } else {
      setDisplayedId(id);
      setActiveId(id);
    }
  }

  function handleDrawerTransitionEnd(event: React.TransitionEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && event.propertyName === 'grid-template-rows' && !activeId) {
      setDisplayedId(null);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.ribbon} role="tablist" aria-label="Explore the bundle">
        {ordered.map((project) => {
          const isOpen = activeId === project.id;
          return (
            <button
              key={project.id}
              type="button"
              role="tab"
              aria-selected={isOpen}
              aria-label={project.name}
              title={project.name}
              className={`${styles.tile} ${isOpen ? styles.tileActive : ''}`}
              onClick={() => handlePick(project.id)}
            >
              {project.iconUrl ? (
                <img
                  src={project.iconUrl}
                  alt=""
                  width={36}
                  height={36}
                  className={project.id === 'scry' ? 'pixel-icon' : 'mod-icon'}
                />
              ) : (
                <span className={styles.fallback}>{project.name[0]}</span>
              )}
            </button>
          );
        })}
      </div>

      <p className={styles.hint}>
        {isOpen && active
          ? `Showing ${active.name}. Select again to close.`
          : 'Select an icon to see what a mod does.'}
      </p>

      <div
        className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ''}`}
        aria-live="polite"
        aria-hidden={!isOpen}
        onTransitionEnd={handleDrawerTransitionEnd}
      >
        <div className={styles.drawerInner}>
          {active && (
            <article key={active.id} className={styles.card}>
              <div className={styles.cardLeft}>
                <a href={projectPath(active)} className={styles.cardIcon}>
                  {active.iconUrl && (
                    <img
                      src={active.iconUrl}
                      alt=""
                      width={56}
                      height={56}
                      className={active.id === 'scry' ? 'pixel-icon' : 'mod-icon'}
                    />
                  )}
                </a>
                <div className={styles.cardInfo}>
                  <div className={styles.titleRow}>
                    <a href={projectPath(active)} className={styles.title}>
                      {active.name}
                    </a>
                    {active.latestVersion && (
                      <span className={styles.version}>{active.latestVersion}</span>
                    )}
                  </div>
                  <p className={styles.summary}>{active.summary}</p>
                  <div className={styles.badges}>
                    <span
                      className={`badge ${
                        activeBucket === 'optional-client'
                          ? 'badge-info'
                          : activeBucket === 'dedicated-only'
                            ? 'badge-warn'
                            : activeBucket === 'server-only'
                              ? 'badge-success'
                              : ''
                      }`}
                    >
                      {sideLabel(active.sides)}
                    </span>
                    {(active.kinds.includes('server-binary') ||
                      active.kinds.includes('container-image')) && (
                      <span className="badge badge-accent">Includes daemon</span>
                    )}
                    {active.categories.map((cat) => (
                      <span key={cat} className="badge">
                        {categoryLabel(cat)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.cardActions}>
                <a href={projectPath(active)} className="btn btn-primary btn-sm">
                  View mod →
                </a>
                <button
                  type="button"
                  className={`btn btn-sm ${isInBuilder ? 'btn-soft' : ''}`}
                  onClick={() => toggleSelection(active.id)}
                >
                  {isInBuilder ? '✓ In builder' : '+ Add to builder'}
                </button>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setActiveId(null)}
                  aria-label="Close preview"
                >
                  ×
                </button>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

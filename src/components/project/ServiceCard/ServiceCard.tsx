import { useMemo, useState } from 'react';
import type { ReleaseRecord } from '../../../lib/schema.ts';
import { BinaryPanel } from './BinaryPanel.tsx';
import { DockerPanel } from './DockerPanel.tsx';
import styles from './ServiceCard.module.css';

interface Props {
  release: ReleaseRecord;
  title?: string;
  subtitle?: string;
  composeSnippet?: string;
  formatsLabel?: string;
  compact?: boolean;
}

export function ServiceCard({
  release,
  title,
  subtitle = 'Companion service distributed alongside this release.',
  composeSnippet,
  formatsLabel = 'Supported formats',
  compact = false,
}: Props) {
  const binaries = useMemo(
    () => release.artifacts.filter((a) => a.kind === 'server-binary' && a.platform),
    [release],
  );
  const imageArtifact = useMemo(
    () => release.artifacts.find((a) => a.kind === 'container-image'),
    [release],
  );

  const hasDocker = Boolean(imageArtifact);
  const hasBinary = binaries.length > 0;
  const [mode, setMode] = useState<'docker' | 'binary'>(hasDocker ? 'docker' : 'binary');

  if (!hasDocker && !hasBinary) {
    return null;
  }

  const effectiveMode =
    mode === 'docker' && hasDocker ? 'docker' : hasBinary ? 'binary' : 'docker';

  const imageTag = imageArtifact
    ? imageArtifact.image
      ? `${imageArtifact.image}:${release.version}`
      : imageArtifact.filename
    : '';

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>{title ?? `${release.name} Service ${release.version}`}</h3>
          <p className={styles.sub}>{subtitle}</p>
        </div>
        {hasDocker && hasBinary && (
          <div className={styles.modeSwitch} role="tablist" aria-label="Deployment method">
            <button
              type="button"
              role="tab"
              aria-selected={effectiveMode === 'docker'}
              className={`${styles.modeBtn} ${effectiveMode === 'docker' ? styles.modeActive : ''}`}
              onClick={() => setMode('docker')}
            >
              Docker
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={effectiveMode === 'binary'}
              className={`${styles.modeBtn} ${effectiveMode === 'binary' ? styles.modeActive : ''}`}
              onClick={() => setMode('binary')}
            >
              Binary
            </button>
          </div>
        )}
      </div>

      {effectiveMode === 'docker' && imageArtifact ? (
        <DockerPanel
          imageTag={imageTag}
          artifact={imageArtifact}
          composeSnippet={composeSnippet}
          compact={compact}
        />
      ) : (
        <BinaryPanel binaries={binaries} />
      )}

      {release.formats && Object.keys(release.formats).length > 0 && (
        <div className={styles.formats}>
          <span className={styles.formatsLabel}>{formatsLabel}</span>
          <div className={styles.formatList}>
            {Object.entries(release.formats)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([name, ver]) => (
                <span key={name} className="badge">
                  {name} v{ver}
                </span>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

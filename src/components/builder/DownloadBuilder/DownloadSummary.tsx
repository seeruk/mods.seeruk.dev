import type { ResolutionResult } from '../../../lib/deps.ts';
import { formatBytes, projectPath } from '../../../lib/format.ts';
import { CopyButton } from '../../ui/CopyButton.tsx';
import styles from './DownloadBuilder.module.css';

interface Props {
  mcVersion: string;
  resolution: ResolutionResult;
  hasSelection: boolean;
  shareUrl: string;
  verifyLines: string;
  onToggle: (id: string) => void;
}

export function DownloadSummary({
  mcVersion,
  resolution,
  hasSelection,
  shareUrl,
  verifyLines,
  onToggle,
}: Props) {
  const totalJars =
    resolution.selected.length + resolution.autoDeps.length + resolution.modrinth.length;

  return (
    <div className={styles.summaryCard}>
      <div className={styles.summaryHead}>
        <div>
          <h2 className={styles.summaryTitle}>
            Your Downloads {totalJars > 0 ? `(${totalJars} JARs)` : ''}
          </h2>
          <p className={styles.summarySub}>
            Direct GitHub &amp; Modrinth links for Minecraft {mcVersion} (Fabric).
          </p>
        </div>
        {hasSelection && <CopyButton text={shareUrl} label="Share link" />}
      </div>

      {resolution.issues.length > 0 && (
        <div className={styles.issues}>
          {resolution.issues.map((issue, idx) => (
            <div
              key={idx}
              className={`${styles.issue} ${issue.severity === 'error' ? styles.issueError : styles.issueWarn}`}
            >
              {issue.message}
            </div>
          ))}
        </div>
      )}

      {totalJars === 0 ? (
        <p className={styles.emptyText}>
          Select one or more mods to resolve all required dependencies and get direct download
          links.
        </p>
      ) : (
        <>
          {resolution.selected.length > 0 && (
            <div className={styles.dlSection}>
              <h3 className={styles.dlTitle}>Selected mods</h3>
              <ul className={styles.dlList}>
                {resolution.selected.map((item) => (
                  <li key={item.project.id} className={styles.dlItem}>
                    <div className={styles.dlInfo}>
                      <a href={projectPath(item.project)} className={styles.dlName}>
                        {item.project.name}
                      </a>
                      <code className={styles.dlFile}>
                        {item.artifact.filename} · {formatBytes(item.artifact.sizeBytes)}
                      </code>
                    </div>
                    <a href={item.artifact.url} className="btn btn-primary btn-sm">
                      JAR
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {resolution.autoDeps.length > 0 && (
            <div className={styles.dlSection}>
              <h3 className={styles.dlTitle}>Required Seer's dependencies</h3>
              <ul className={styles.dlList}>
                {resolution.autoDeps.map((item) => (
                  <li key={item.project.id} className={styles.dlItem}>
                    <div className={styles.dlInfo}>
                      <a href={projectPath(item.project)} className={styles.dlName}>
                        {item.project.name}
                      </a>
                      <code className={styles.dlFile}>{item.artifact.filename}</code>
                      <span className={styles.dlMeta}>
                        Needed by {item.requiredBy.join(', ')}
                      </span>
                    </div>
                    <a href={item.artifact.url} className="btn btn-sm">
                      JAR
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {resolution.modrinth.length > 0 && (
            <div className={styles.dlSection}>
              <h3 className={styles.dlTitle}>Required third-party (Modrinth)</h3>
              <ul className={styles.dlList}>
                {resolution.modrinth.map((mr) => (
                  <li key={mr.slug} className={styles.dlItem}>
                    <div className={styles.dlInfo}>
                      <a
                        href={mr.resolved?.pageUrl ?? `https://modrinth.com/mod/${mr.slug}`}
                        className={styles.dlName}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {mr.name}
                      </a>
                      <code className={styles.dlFile}>
                        {mr.resolved ? mr.resolved.filename : `range ${mr.ranges.join(', ')}`}
                      </code>
                    </div>
                    {mr.resolved ? (
                      <a href={mr.resolved.url} className="btn btn-sm">
                        JAR
                      </a>
                    ) : (
                      <a
                        href={`https://modrinth.com/mod/${mr.slug}`}
                        className="btn btn-sm"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Modrinth
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {resolution.optionalSuggestions.length > 0 && (
            <div className={styles.dlSection}>
              <h3 className={styles.dlTitle}>Optional integrations</h3>
              <div className={styles.suggestions}>
                {resolution.optionalSuggestions.map(({ project, from }) => (
                  <button
                    key={project.id}
                    type="button"
                    className={styles.suggestionBtn}
                    onClick={() => onToggle(project.id)}
                    title={`Integrates with ${from}`}
                  >
                    + {project.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {verifyLines && (
            <details className={styles.verifyBox}>
              <summary>Verify downloaded JARs (GitHub attestations)</summary>
              <div className={styles.verifyInner}>
                <div className={styles.verifyHead}>
                  <span>Run in your downloads folder</span>
                  <CopyButton text={verifyLines} label="Copy all" />
                </div>
                <pre>
                  <code>{verifyLines}</code>
                </pre>
              </div>
            </details>
          )}
        </>
      )}
    </div>
  );
}

import type { Artifact } from '../../../lib/schema.ts';
import { CopyButton } from '../../ui/CopyButton.tsx';
import styles from './ServiceCard.module.css';

interface Props {
  imageTag: string;
  artifact: Artifact;
  composeSnippet?: string;
  compact?: boolean;
}

export function DockerPanel({ imageTag, artifact, composeSnippet, compact = false }: Props) {
  return (
    <div className={styles.panel}>
      <div className={styles.codeRow}>
        <code className={styles.imageRef}>{imageTag}</code>
        <CopyButton text={`docker pull ${imageTag}`} label="Copy pull" />
      </div>
      {artifact.digest && (
        <p className={styles.meta}>
          Digest: <code className={styles.monoSmall}>{artifact.digest}</code>
        </p>
      )}
      {artifact.platforms && artifact.platforms.length > 0 && (
        <p className={styles.meta}>Platforms: {artifact.platforms.join(', ')}</p>
      )}
      {!compact && composeSnippet && (
        <div className={styles.preWrap}>
          <div className={styles.preHead}>
            <span>compose.yml</span>
            <CopyButton text={composeSnippet} label="Copy snippet" />
          </div>
          <pre>
            <code>{composeSnippet}</code>
          </pre>
        </div>
      )}
      {artifact.attestation && (
        <div className={styles.verifyRow}>
          <code className={styles.monoSmall}>{artifact.attestation.verifyCommand}</code>
          <CopyButton text={artifact.attestation.verifyCommand} label="Copy" />
        </div>
      )}
    </div>
  );
}

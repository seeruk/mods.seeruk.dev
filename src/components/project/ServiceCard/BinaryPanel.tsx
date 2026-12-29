import { useMemo, useState } from 'react';
import type { Artifact } from '../../../lib/schema.ts';
import { archLabel, formatBytes, osLabel } from '../../../lib/format.ts';
import { CopyButton } from '../../ui/CopyButton.tsx';
import { Dropdown } from '../../ui/Dropdown/Dropdown.tsx';
import styles from './ServiceCard.module.css';

interface Props {
  binaries: Artifact[];
}

export function BinaryPanel({ binaries }: Props) {
  const osOptions = useMemo(
    () => [...new Set(binaries.map((b) => b.platform!.os))],
    [binaries],
  );
  const [selectedOs, setSelectedOs] = useState<string>(
    osOptions.includes('linux') ? 'linux' : (osOptions[0] ?? 'linux'),
  );
  const archOptions = useMemo(
    () => binaries.filter((b) => b.platform!.os === selectedOs).map((b) => b.platform!.arch),
    [binaries, selectedOs],
  );
  const [selectedArch, setSelectedArch] = useState<string>(
    archOptions.includes('amd64') ? 'amd64' : (archOptions[0] ?? 'amd64'),
  );

  const activeBinary =
    binaries.find((b) => b.platform!.os === selectedOs && b.platform!.arch === selectedArch) ??
    binaries.find((b) => b.platform!.os === selectedOs) ??
    binaries[0];

  function handleOsChange(nextOs: string) {
    setSelectedOs(nextOs);
    const nextArches = binaries.filter((b) => b.platform!.os === nextOs).map((b) => b.platform!.arch);
    if (!nextArches.includes(selectedArch as 'amd64' | 'arm64' | 'multi')) {
      setSelectedArch(nextArches[0] ?? 'amd64');
    }
  }

  return (
    <div className={styles.panel}>
      <div className={styles.pickers}>
        <div className={styles.field}>
          <span>OS</span>
          <Dropdown
            value={selectedOs}
            ariaLabel="Operating system"
            fullWidth
            options={osOptions.map((os) => ({ value: os, label: osLabel(os) }))}
            onChange={handleOsChange}
          />
        </div>
        <div className={styles.field}>
          <span>Architecture</span>
          <Dropdown
            value={activeBinary?.platform?.arch ?? selectedArch}
            ariaLabel="Architecture"
            fullWidth
            align="right"
            options={archOptions.map((arch) => ({ value: arch, label: archLabel(arch) }))}
            onChange={setSelectedArch}
          />
        </div>
      </div>

      {activeBinary && (
        <>
          <div className={styles.downloadRow}>
            <div className={styles.fileInfo}>
              <code className={styles.imageRef}>{activeBinary.filename}</code>
              <span className={styles.meta}>
                {formatBytes(activeBinary.sizeBytes)}
                {activeBinary.license ? ` · ${activeBinary.license}` : ''}
              </span>
            </div>
            <a href={activeBinary.url} className="btn btn-primary btn-sm">
              Download
            </a>
          </div>
          {activeBinary.hashes.sha256 && (
            <div className={styles.verifyRow}>
              <code className={styles.monoSmall}>sha256: {activeBinary.hashes.sha256}</code>
              <CopyButton text={activeBinary.hashes.sha256} label="Copy" />
            </div>
          )}
          {activeBinary.attestation && (
            <div className={styles.verifyRow}>
              <code className={styles.monoSmall}>{activeBinary.attestation.verifyCommand}</code>
              <CopyButton text={activeBinary.attestation.verifyCommand} label="Copy" />
            </div>
          )}
        </>
      )}
    </div>
  );
}

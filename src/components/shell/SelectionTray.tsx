import { useEffect, useState } from 'react';
import { readSelection, subscribeSelection, writeSelection } from '../../lib/selection.ts';

export function SelectionTray() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    setIds(readSelection());
    return subscribeSelection(setIds);
  }, []);

  if (ids.length === 0) return null;

  const href = `/downloads/?mods=${encodeURIComponent(ids.join(','))}`;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '1.15rem',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.6rem 0.7rem 0.6rem 1rem',
        borderRadius: '12px',
        background: 'var(--bg-elevated)',
        border: '1px solid var(--accent-border)',
        boxShadow: 'var(--shadow-lg)',
        maxWidth: 'calc(100vw - 2rem)',
      }}
    >
      <span style={{ fontSize: '0.88rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
        <strong style={{ color: 'var(--accent)' }}>{ids.length}</strong>{' '}
        {ids.length === 1 ? 'mod' : 'mods'} selected
      </span>
      <button
        type="button"
        className="btn btn-sm"
        onClick={() => writeSelection([])}
      >
        Clear
      </button>
      <a href={href} className="btn btn-primary btn-sm">
        Open Builder →
      </a>
    </div>
  );
}

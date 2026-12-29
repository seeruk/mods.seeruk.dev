import { useEffect, useState } from 'react';
import { readSelection, subscribeSelection, toggleSelection } from '../../lib/selection.ts';

interface Props {
  id: string;
  size?: 'sm' | 'md';
}

export function AddToBuilderButton({ id, size = 'md' }: Props) {
  const [selected, setSelected] = useState(false);

  useEffect(() => {
    setSelected(readSelection().includes(id));
    return subscribeSelection((ids) => setSelected(ids.includes(id)));
  }, [id]);

  const cls = [
    'btn',
    size === 'sm' ? 'btn-sm' : '',
    selected ? 'btn-soft' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={cls}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSelection(id);
      }}
      aria-pressed={selected}
    >
      {selected ? '✓ In builder' : '+ Add to builder'}
    </button>
  );
}

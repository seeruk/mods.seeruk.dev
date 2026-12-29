import { useEffect, useState } from 'react';
import { readSelection, subscribeSelection } from '../../lib/selection.ts';

export function HeaderNavBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(readSelection().length);
    return subscribeSelection((ids) => setCount(ids.length));
  }, []);

  if (count === 0) return null;
  return (
    <span
      className="badge badge-accent"
      style={{ padding: '0.05rem 0.42rem', fontSize: '0.7rem', lineHeight: 1.35 }}
    >
      {count}
    </span>
  );
}

import { categoryLabel } from '../../../lib/format.ts';
import { Dropdown } from '../../ui/Dropdown/Dropdown.tsx';
import styles from './CatalogExplorer.module.css';

export type SideFilter = 'all' | 'optional-client' | 'server-only' | 'dedicated-only';

interface Props {
  query: string;
  mcVersions: string[];
  mcVersion: string;
  sideFilter: SideFilter;
  categories: Array<[string, number]>;
  activeCategory: string | null;
  totalCount: number;
  onQueryChange: (value: string) => void;
  onMcChange: (value: string) => void;
  onSideChange: (value: SideFilter) => void;
  onCategoryChange: (value: string | null) => void;
}

export function CatalogFilters({
  query,
  mcVersions,
  mcVersion,
  sideFilter,
  categories,
  activeCategory,
  totalCount,
  onQueryChange,
  onMcChange,
  onSideChange,
  onCategoryChange,
}: Props) {
  return (
    <div className={styles.controls}>
      <div className={styles.searchRow}>
        <label className={styles.searchBox}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            placeholder="Search mods, features, categories..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </label>

        {mcVersions.length > 0 && (
          <Dropdown
            value={mcVersion}
            onChange={onMcChange}
            ariaLabel="Minecraft version"
            fullWidth
            options={mcVersions.map((v) => ({ value: v, label: `Minecraft ${v}` }))}
          />
        )}

        <Dropdown
          value={sideFilter}
          onChange={(next) => onSideChange(next as SideFilter)}
          ariaLabel="Filter by environment"
          align="right"
          fullWidth
          options={[
            { value: 'all', label: 'All sides' },
            { value: 'optional-client', label: 'Client optional' },
            { value: 'server-only', label: 'Server-side' },
            { value: 'dedicated-only', label: 'Dedicated server' },
          ]}
        />
      </div>

      <div className={styles.chipRow} role="group" aria-label="Filter by category">
        <button
          type="button"
          className={`${styles.chip} ${activeCategory === null ? styles.chipActive : ''}`}
          onClick={() => onCategoryChange(null)}
        >
          All ({totalCount})
        </button>
        {categories.map(([cat, count]) => (
          <button
            key={cat}
            type="button"
            className={`${styles.chip} ${activeCategory === cat ? styles.chipActive : ''}`}
            onClick={() => onCategoryChange(activeCategory === cat ? null : cat)}
          >
            {categoryLabel(cat)} <span className={styles.chipCount}>{count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

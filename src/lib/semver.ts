interface ParsedVersion {
  nums: number[];
  pre: string[];
}

function parseVersion(raw: string): ParsedVersion | null {
  const cleaned = raw.trim().replace(/^\s*v/, '').split('+')[0];
  if (!cleaned) return null;
  const [core, ...preParts] = cleaned.split('-');
  const segments = core.split('.');
  const nums: number[] = [];
  for (const seg of segments) {
    if (!/^\d+$/.test(seg)) return null;
    nums.push(Number.parseInt(seg, 10));
  }
  const pre = preParts.length > 0 ? preParts.join('-').split('.') : [];
  return { nums, pre };
}

function compareCore(a: number[], b: number[]): number {
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}

function comparePre(a: string[], b: string[]): number {
  if (a.length === 0 && b.length === 0) return 0;
  if (a.length === 0) return 1;
  if (b.length === 0) return -1;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] === undefined) return -1;
    if (b[i] === undefined) return 1;
    const aNum = /^\d+$/.test(a[i]);
    const bNum = /^\d+$/.test(b[i]);
    if (aNum && bNum) {
      const diff = Number(a[i]) - Number(b[i]);
      if (diff !== 0) return diff;
    } else if (aNum !== bNum) {
      return aNum ? -1 : 1;
    } else if (a[i] !== b[i]) {
      return a[i] < b[i] ? -1 : 1;
    }
  }
  return 0;
}

export function compareVersions(a: string, b: string): number {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  if (!pa || !pb) return a.localeCompare(b, undefined, { numeric: true });
  const coreDiff = compareCore(pa.nums, pb.nums);
  if (coreDiff !== 0) return coreDiff;
  return comparePre(pa.pre, pb.pre);
}

function matchesSingleTerm(version: string, term: string): boolean {
  const trimmed = term.trim();
  if (!trimmed || trimmed === '*' || trimmed === 'x' || trimmed === 'X') return true;

  const parsed = parseVersion(version);
  if (!parsed) return trimmed === version;

  if (trimmed.startsWith('~')) {
    const base = parseVersion(trimmed.slice(1));
    if (!base) return false;
    if (compareVersions(version, trimmed.slice(1)) < 0) return false;
    const upper = [...base.nums];
    if (upper.length >= 3) {
      upper[1] = (upper[1] ?? 0) + 1;
      upper[2] = 0;
    } else if (upper.length === 2) {
      upper[1] = (upper[1] ?? 0) + 1;
    } else {
      upper[0] = (upper[0] ?? 0) + 1;
    }
    const upperStr = upper.slice(0, Math.max(2, upper.length)).join('.');
    return compareVersions(version, upperStr) < 0;
  }

  if (trimmed.startsWith('^')) {
    const base = parseVersion(trimmed.slice(1));
    if (!base) return false;
    if (compareVersions(version, trimmed.slice(1)) < 0) return false;
    const upper = [...base.nums];
    upper[0] = (upper[0] ?? 0) + 1;
    return compareVersions(version, `${upper[0]}.0.0`) < 0;
  }

  const opMatch = trimmed.match(/^(>=|<=|>|<|=)(.+)$/);
  if (opMatch) {
    const [, op, target] = opMatch;
    const cmp = compareVersions(version, target);
    if (op === '>=') return cmp >= 0;
    if (op === '<=') return cmp <= 0;
    if (op === '>') return cmp > 0;
    if (op === '<') return cmp < 0;
    return cmp === 0;
  }

  // Wildcard like 26.4.x or 1.x
  if (trimmed.includes('.x') || trimmed.includes('.X') || trimmed.includes('.*')) {
    const prefix = trimmed.split('.').filter((s) => /^\d+$/.test(s)).map(Number);
    for (let i = 0; i < prefix.length; i++) {
      if ((parsed.nums[i] ?? 0) !== prefix[i]) return false;
    }
    return true;
  }

  return compareVersions(version, trimmed) === 0;
}

/**
 * Evaluates a Fabric Loader version range string (space-separated AND terms)
 * or array of range strings (OR across elements, matching `breaks` semantics).
 */
export function matchesRange(version: string, range?: string | string[]): boolean {
  if (!range) return true;
  const alternatives = Array.isArray(range) ? range : [range];
  return alternatives.some((alt) => {
    const terms = alt.trim().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return true;
    return terms.every((term) => matchesSingleTerm(version, term));
  });
}

export function formatRange(range?: string | string[]): string {
  if (!range) return 'any';
  return Array.isArray(range) ? range.join(' || ') : range;
}

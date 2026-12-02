import { RepoItem } from '../types';

export function formatSizeKB(kb: number): string {
  if (kb <= 0) return '0 KB';
  if (kb < 1024) {
    return `${kb.toLocaleString('en-US')} KB`;
  }
  const mb = kb / 1024;
  if (mb < 1024) {
    return `${mb.toFixed(mb >= 100 ? 1 : 2)} MB`;
  }
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  const diffYears = Math.floor(diffMonths / 12);
  return `${diffYears}y ago`;
}

/**
 * Calibrated editorial pigment palette:
 * Distinct per-language identities harmonized for print-grade contrast
 * on both warm paper light and matte obsidian dark surfaces.
 */
const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#2B6CB0',
  JavaScript: '#B78C20',
  Python: '#365F87',
  Rust: '#B85A3A',
  Go: '#1F7F8E',
  Java: '#9B5A24',
  'C++': '#9E3F5E',
  C: '#4E5358',
  'C#': '#2F7D4C',
  Ruby: '#8E2E3B',
  PHP: '#5A5E8C',
  Swift: '#C94B2B',
  Kotlin: '#6E5696',
  Dart: '#267B75',
  HTML: '#BD5132',
  CSS: '#5C4C7D',
  SCSS: '#9C4872',
  Shell: '#4D7C46',
  Vue: '#3B8064',
  Svelte: '#C44D2D',
  Dockerfile: '#3E5B66',
  Jupyter: '#B55B24',
  'Jupyter Notebook': '#B55B24',
  Lua: '#3B4978',
  Elixir: '#6A4A7A',
  Zig: '#BA7932',
};

export function getLanguageColor(language: string | null): string {
  if (!language) return '#6B675E';
  return LANGUAGE_COLORS[language] || '#5C6B73';
}

export function sanitizeFilenameSegment(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '');
  return cleaned || 'export';
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildReposCSV(repos: RepoItem[]): string {
  const headers = [
    'Repository',
    'Visibility',
    'Fork',
    'Archived',
    'Language',
    'Size (KB)',
    'Size (Formatted)',
    'Stars',
    'Last Updated',
    'URL',
  ];

  const rows = repos.map((r) => [
    r.full_name,
    r.private ? 'Private' : 'Public',
    r.fork ? 'Yes' : 'No',
    r.archived ? 'Yes' : 'No',
    r.language || 'Unknown',
    String(r.size),
    formatSizeKB(r.size),
    String(r.stargazers_count),
    r.updated_at,
    r.html_url,
  ]);

  return [
    headers.join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\n');
}

export function exportReposToCSV(repos: RepoItem[], username: string): void {
  const csvContent = buildReposCSV(repos);

  downloadBlob(
    new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }),
    `total-repo-weight-${sanitizeFilenameSegment(username)}.csv`
  );
}

export function exportReposToJSON(repos: RepoItem[], username: string): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    account: username,
    totalRepos: repos.length,
    totalSizeKB: repos.reduce((acc, r) => acc + r.size, 0),
    repositories: repos.map((r) => ({
      full_name: r.full_name,
      private: r.private,
      fork: r.fork,
      archived: r.archived,
      language: r.language,
      size_kb: r.size,
      size_formatted: formatSizeKB(r.size),
      stargazers_count: r.stargazers_count,
      updated_at: r.updated_at,
      html_url: r.html_url,
    })),
  };

  downloadBlob(
    new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    `total-repo-weight-${sanitizeFilenameSegment(username)}.json`
  );
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

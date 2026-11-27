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

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Rust: '#dea584',
  Go: '#00ADD8',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SCSS: '#c6538c',
  Shell: '#89e051',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Dockerfile: '#384d54',
  Jupyter: '#DA5B0B',
  'Jupyter Notebook': '#DA5B0B',
  Lua: '#000080',
  Elixir: '#6e4a7e',
  Zig: '#ec915c',
};

export function getLanguageColor(language: string | null): string {
  if (!language) return '#71717a';
  return LANGUAGE_COLORS[language] || '#10b981';
}

export function exportReposToCSV(repos: RepoItem[], username: string): void {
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

  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');

  downloadBlob(
    new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }),
    `total-repo-weight-${username}.csv`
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
    `total-repo-weight-${username}.json`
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

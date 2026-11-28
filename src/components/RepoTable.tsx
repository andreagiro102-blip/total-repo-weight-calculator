import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Star,
} from 'lucide-react';
import { RepoItem, SortDirection, SortField } from '../types';
import { formatRelativeDate, formatSizeKB, getLanguageColor } from '../utils/format';

interface RepoTableProps {
  repos: RepoItem[];
}

export const RepoTable: React.FC<RepoTableProps> = ({ repos }) => {
  const [sortField, setSortField] = useState<SortField>('size');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  const totalSizeKB = useMemo(() => repos.reduce((acc, r) => acc + r.size, 0), [repos]);
  const maxRepoSize = useMemo(
    () => repos.reduce((max, r) => Math.max(max, r.size), 1),
    [repos]
  );

  const sortedRepos = useMemo(() => {
    return [...repos].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'size':
          cmp = a.size - b.size;
          break;
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'stargazers_count':
          cmp = a.stargazers_count - b.stargazers_count;
          break;
        case 'updated_at':
          cmp = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [repos, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 opacity-35" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3" style={{ color: 'var(--accent)' }} />
    ) : (
      <ArrowDown className="w-3 h-3" style={{ color: 'var(--accent)' }} />
    );
  };

  return (
    <div className="surface-card rounded-[6px] overflow-hidden">
      <div
        className="px-5 py-3.5 flex items-center justify-between gap-2"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: 'var(--ink-muted)' }}
          >
            LEDGER
          </span>
          <h2 className="font-display text-sm font-semibold tracking-[-0.01em]">
            Repository Breakdown{' '}
            <span className="font-mono font-normal" style={{ color: 'var(--ink-muted)' }}>
              ({repos.length})
            </span>
          </h2>
        </div>
        <span className="font-mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          Click headers to sort
        </span>
      </div>

      {repos.length === 0 ? (
        <div
          className="p-10 text-center font-mono text-xs"
          style={{ color: 'var(--ink-muted)' }}
        >
          No repositories match the active filters.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className="font-mono text-[10.5px] uppercase tracking-[0.08em]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderBottom: '1px solid var(--border)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <th className="py-2.5 px-5 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Repository <SortIcon field="name" />
                  </button>
                </th>
                <th className="py-2.5 px-4 font-medium">Language</th>
                <th className="py-2.5 px-4 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('size')}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Weight <SortIcon field="size" />
                  </button>
                </th>
                <th className="py-2.5 px-4 font-medium text-right">Share</th>
                <th className="py-2.5 px-4 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('stargazers_count')}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Stars <SortIcon field="stargazers_count" />
                  </button>
                </th>
                <th className="py-2.5 px-5 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('updated_at')}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Updated <SortIcon field="updated_at" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody
              className="divide-y text-sm"
              style={{ borderColor: 'var(--border)' }}
            >
              {sortedRepos.map((repo) => {
                const pct =
                  totalSizeKB > 0 ? ((repo.size / totalSizeKB) * 100).toFixed(1) : '0.0';
                const barWidth = Math.max(
                  2,
                  Math.round((repo.size / maxRepoSize) * 100)
                );
                const langColor = getLanguageColor(repo.language);

                return (
                  <tr
                    key={repo.id}
                    className="transition-colors group hover:bg-[var(--bg-subtle)]/55"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <td className="py-3 px-5 max-w-md">
                      <div className="flex items-center gap-2 flex-wrap">
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-[13.5px] hover:underline inline-flex items-center gap-1.5"
                        >
                          <span>{repo.name}</span>
                          <ExternalLink
                            className="w-3 h-3 opacity-0 group-hover:opacity-65 transition-opacity"
                            style={{ color: 'var(--ink-muted)' }}
                          />
                        </a>

                        {repo.private && (
                          <span
                            className="font-mono text-[9.5px] uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-[3px]"
                            style={{
                              backgroundColor: 'var(--private-soft)',
                              color: 'var(--private)',
                            }}
                          >
                            Private
                          </span>
                        )}
                        {repo.fork && (
                          <span
                            className="font-mono text-[9.5px] uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-[3px]"
                            style={{
                              backgroundColor: 'var(--warn-soft)',
                              color: 'var(--warn)',
                            }}
                          >
                            Fork
                          </span>
                        )}
                        {repo.archived && (
                          <span
                            className="font-mono text-[9.5px] uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-[3px]"
                            style={{
                              backgroundColor: 'var(--bg-subtle)',
                              color: 'var(--ink-muted)',
                            }}
                          >
                            Archived
                          </span>
                        )}
                      </div>
                      {repo.description && (
                        <p
                          className="text-xs truncate mt-0.5"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {repo.description}
                        </p>
                      )}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {repo.language ? (
                        <span
                          className="inline-flex items-center gap-1.5 text-xs"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          <span
                            className="w-2 h-2 rounded-[2px]"
                            style={{ backgroundColor: langColor }}
                          />
                          {repo.language}
                        </span>
                      ) : (
                        <span
                          className="font-mono text-xs"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          —
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap min-w-[170px]">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-xs font-medium">
                          {formatSizeKB(repo.size)}
                        </span>
                      </div>
                      <div
                        className="w-full h-[4px] rounded-[2px] overflow-hidden"
                        style={{ backgroundColor: 'var(--bg-subtle)' }}
                      >
                        <div
                          className="h-full rounded-[2px]"
                          style={{
                            width: `${barWidth}%`,
                            backgroundColor: langColor,
                          }}
                        />
                      </div>
                    </td>

                    <td
                      className="py-3 px-4 text-right font-mono text-xs whitespace-nowrap"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {pct}%
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <span
                        className="inline-flex items-center gap-1 text-xs font-mono"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <Star
                          className="w-3 h-3"
                          style={{ color: 'var(--ink-muted)' }}
                        />
                        {repo.stargazers_count.toLocaleString('en-US')}
                      </span>
                    </td>

                    <td
                      className="py-3 px-5 text-right font-mono text-xs whitespace-nowrap"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {formatRelativeDate(repo.updated_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Lock,
  GitFork,
  Archive,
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
    if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-emerald-400" />
    );
  };

  return (
    <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-100">
          Repository Breakdown{' '}
          <span className="text-zinc-500 font-normal">({repos.length})</span>
        </h2>
        <span className="text-xs text-zinc-500">Click column headers to sort</span>
      </div>

      {repos.length === 0 ? (
        <div className="p-10 text-center text-sm text-zinc-500">
          No repositories match the current filters.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800/80 bg-zinc-950/40 text-[11px] uppercase tracking-wider text-zinc-400">
                <th className="py-3 px-5 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1.5 hover:text-zinc-200 cursor-pointer"
                  >
                    Repository <SortIcon field="name" />
                  </button>
                </th>
                <th className="py-3 px-4 font-medium">Language</th>
                <th className="py-3 px-4 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('size')}
                    className="inline-flex items-center gap-1.5 hover:text-zinc-200 cursor-pointer"
                  >
                    Weight <SortIcon field="size" />
                  </button>
                </th>
                <th className="py-3 px-4 font-medium text-right">Share</th>
                <th className="py-3 px-4 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('stargazers_count')}
                    className="inline-flex items-center gap-1.5 hover:text-zinc-200 cursor-pointer"
                  >
                    Stars <SortIcon field="stargazers_count" />
                  </button>
                </th>
                <th className="py-3 px-5 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('updated_at')}
                    className="inline-flex items-center gap-1.5 hover:text-zinc-200 cursor-pointer"
                  >
                    Updated <SortIcon field="updated_at" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-sm">
              {sortedRepos.map((repo) => {
                const pct =
                  totalSizeKB > 0 ? ((repo.size / totalSizeKB) * 100).toFixed(1) : '0.0';
                const barWidth = Math.max(
                  2,
                  Math.round((repo.size / maxRepoSize) * 100)
                );

                return (
                  <tr
                    key={repo.id}
                    className="hover:bg-zinc-800/35 transition-colors group"
                  >
                    <td className="py-3.5 px-5 max-w-md">
                      <div className="flex items-center gap-2 flex-wrap">
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-zinc-100 hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5"
                        >
                          <span>{repo.name}</span>
                          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-70 transition-opacity" />
                        </a>

                        {repo.private && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                            <Lock className="w-2.5 h-2.5" /> Private
                          </span>
                        )}
                        {repo.fork && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            <GitFork className="w-2.5 h-2.5" /> Fork
                          </span>
                        )}
                        {repo.archived && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-700/60 text-zinc-300 border border-zinc-600/40">
                            <Archive className="w-2.5 h-2.5" /> Archived
                          </span>
                        )}
                      </div>
                      {repo.description && (
                        <p className="text-xs text-zinc-500 truncate mt-0.5">
                          {repo.description}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {repo.language ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-300">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: getLanguageColor(repo.language) }}
                          />
                          {repo.language}
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-600">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap min-w-[170px]">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-xs font-medium text-zinc-100">
                          {formatSizeKB(repo.size)}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500/80"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono text-xs text-zinc-400 whitespace-nowrap">
                      {pct}%
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-400 font-mono">
                        <Star className="w-3 h-3 text-zinc-500" />
                        {repo.stargazers_count.toLocaleString('en-US')}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right text-xs text-zinc-400 whitespace-nowrap">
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

import React from 'react';
import { HardDrive, FolderGit2, BarChart3, Flame } from 'lucide-react';
import { RepoItem } from '../types';
import { formatSizeKB } from '../utils/format';

interface SummaryCardsProps {
  repos: RepoItem[];
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ repos }) => {
  const totalSizeKB = repos.reduce((acc, r) => acc + r.size, 0);
  const repoCount = repos.length;
  const avgSizeKB = repoCount > 0 ? Math.round(totalSizeKB / repoCount) : 0;

  const sortedSizes = [...repos].map((r) => r.size).sort((a, b) => a - b);
  const medianSizeKB =
    repoCount === 0
      ? 0
      : repoCount % 2 === 1
      ? sortedSizes[Math.floor(repoCount / 2)]
      : Math.round((sortedSizes[repoCount / 2 - 1] + sortedSizes[repoCount / 2]) / 2);

  const heaviest = repos.reduce<RepoItem | null>(
    (max, r) => (!max || r.size > max.size ? r : max),
    null
  );
  const heaviestPct =
    heaviest && totalSizeKB > 0 ? ((heaviest.size / totalSizeKB) * 100).toFixed(1) : '0';

  const publicCount = repos.filter((r) => !r.private).length;
  const privateCount = repos.filter((r) => r.private).length;
  const forkCount = repos.filter((r) => r.fork).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Storage */}
      <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Total Weight
          </span>
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
            <HardDrive className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-tight">
            {formatSizeKB(totalSizeKB)}
          </div>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            {totalSizeKB.toLocaleString('en-US')} KB total
          </p>
        </div>
      </div>

      {/* Repo Count */}
      <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Repositories
          </span>
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
            <FolderGit2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-tight">
            {repoCount.toLocaleString('en-US')}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-xs text-zinc-400">
            <span>{publicCount} public</span>
            {privateCount > 0 && (
              <>
                <span className="text-zinc-600">·</span>
                <span className="text-indigo-300">{privateCount} private</span>
              </>
            )}
            <span className="text-zinc-600">·</span>
            <span>{forkCount} forks</span>
          </div>
        </div>
      </div>

      {/* Average & Median */}
      <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Average / Median
          </span>
          <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
            <BarChart3 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-tight">
            {formatSizeKB(avgSizeKB)}
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Median:{' '}
            <span className="font-mono text-zinc-200">{formatSizeKB(medianSizeKB)}</span>
          </p>
        </div>
      </div>

      {/* Heaviest Repo */}
      <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Heaviest Repo
          </span>
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
            <Flame className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          {heaviest ? (
            <>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-tight">
                {formatSizeKB(heaviest.size)}
              </div>
              <p className="text-xs text-zinc-400 mt-1 truncate" title={heaviest.full_name}>
                <a
                  href={heaviest.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-300 hover:underline font-medium"
                >
                  {heaviest.name}
                </a>{' '}
                <span className="text-zinc-500">({heaviestPct}%)</span>
              </p>
            </>
          ) : (
            <div className="text-2xl font-bold font-mono text-zinc-600">—</div>
          )}
        </div>
      </div>
    </div>
  );
};

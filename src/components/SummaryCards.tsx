import React from 'react';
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
  const heaviestPctNum =
    heaviest && totalSizeKB > 0 ? (heaviest.size / totalSizeKB) * 100 : 0;
  const heaviestPct = heaviestPctNum.toFixed(1);

  const publicCount = repos.filter((r) => !r.private).length;
  const privateCount = repos.filter((r) => r.private).length;
  const forkCount = repos.filter((r) => r.fork).length;

  return (
    <div className="surface-card rounded-[6px] overflow-hidden">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {/* 01 / Total Footprint */}
        <div
          className="p-5 flex flex-col justify-between gap-4 border-b lg:border-b-0 sm:border-r"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between">
            <span
              className="font-mono text-[11px] uppercase tracking-[0.08em]"
              style={{ color: 'var(--ink-muted)' }}
            >
              01 · Total Footprint
            </span>
            <span
              className="w-2 h-2 rounded-[2px]"
              style={{ backgroundColor: 'var(--accent)' }}
            />
          </div>
          <div className="font-display text-3xl font-bold tracking-[-0.03em] tabular-nums leading-none">
            {formatSizeKB(totalSizeKB)}
          </div>
          <p
            className="font-mono text-[11px] leading-none"
            style={{ color: 'var(--ink-muted)' }}
          >
            {totalSizeKB.toLocaleString('en-US')} KB exact
          </p>
        </div>

        {/* 02 / Repositories */}
        <div
          className="p-5 flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r"
          style={{ borderColor: 'var(--border)' }}
        >
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: 'var(--ink-muted)' }}
          >
            02 · Repositories
          </span>
          <div className="font-display text-3xl font-bold tracking-[-0.03em] tabular-nums leading-none">
            {repoCount.toLocaleString('en-US')}
          </div>
          <div
            className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] leading-none"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <span>{publicCount} pub</span>
            {privateCount > 0 && (
              <>
                <span style={{ color: 'var(--border-strong)' }}>/</span>
                <span style={{ color: 'var(--private)' }}>{privateCount} priv</span>
              </>
            )}
            <span style={{ color: 'var(--border-strong)' }}>/</span>
            <span>{forkCount} forks</span>
          </div>
        </div>

        {/* 03 / Mean & Median */}
        <div
          className="p-5 flex flex-col justify-between gap-4 border-b sm:border-b-0 sm:border-r"
          style={{ borderColor: 'var(--border)' }}
        >
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: 'var(--ink-muted)' }}
          >
            03 · Mean / Median
          </span>
          <div className="font-display text-3xl font-bold tracking-[-0.03em] tabular-nums leading-none">
            {formatSizeKB(avgSizeKB)}
          </div>
          <p
            className="font-mono text-[11px] leading-none"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Median{' '}
            <span style={{ color: 'var(--ink)' }}>{formatSizeKB(medianSizeKB)}</span>
          </p>
        </div>

        {/* 04 / Heaviest Repository */}
        <div className="p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span
              className="font-mono text-[11px] uppercase tracking-[0.08em]"
              style={{ color: 'var(--ink-muted)' }}
            >
              04 · Heaviest Repo
            </span>
            {heaviest && (
              <span
                className="font-mono text-[11px] font-medium"
                style={{ color: 'var(--accent)' }}
              >
                {heaviestPct}%
              </span>
            )}
          </div>
          <div className="font-display text-3xl font-bold tracking-[-0.03em] tabular-nums leading-none">
            {heaviest ? formatSizeKB(heaviest.size) : '—'}
          </div>
          {heaviest ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <a
                  href={heaviest.html_url}
                  target="_blank"
                  rel="noreferrer"
                  title={heaviest.full_name}
                  className="font-mono text-[11px] leading-none truncate hover:underline"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {heaviest.name}
                </a>
                <div
                  className="h-[3px] w-14 rounded-full overflow-hidden shrink-0"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(4, heaviestPctNum))}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <p className="font-mono text-[11px] leading-none" style={{ color: 'var(--ink-muted)' }}>
              No repositories
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

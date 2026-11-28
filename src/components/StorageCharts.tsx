import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { ExternalLink } from 'lucide-react';
import { RepoItem } from '../types';
import { formatSizeKB, getLanguageColor } from '../utils/format';
import { RepoTreemap } from './RepoTreemap';

interface StorageChartsProps {
  repos: RepoItem[];
}

export const StorageCharts: React.FC<StorageChartsProps> = ({ repos }) => {
  const [hoveredLang, setHoveredLang] = useState<string | null>(null);

  const totalSizeKB = useMemo(() => repos.reduce((acc, r) => acc + r.size, 0), [repos]);

  const topRepos = useMemo(() => {
    const sorted = [...repos].sort((a, b) => b.size - a.size).slice(0, 10);
    const maxSize = sorted[0]?.size || 1;
    return sorted.map((r, index) => ({
      rank: String(index + 1).padStart(2, '0'),
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      size: r.size,
      ratio: Math.max(2, (r.size / maxSize) * 100),
      language: r.language || 'Other',
      color: getLanguageColor(r.language),
      url: r.html_url,
      isPrivate: r.private,
      isFork: r.fork,
    }));
  }, [repos]);

  const languageBreakdown = useMemo(() => {
    const map = new Map<string, { size: number; count: number }>();
    for (const r of repos) {
      const lang = r.language || 'Unknown';
      const prev = map.get(lang) || { size: 0, count: 0 };
      map.set(lang, { size: prev.size + r.size, count: prev.count + 1 });
    }
    const sorted = Array.from(map.entries())
      .map(([name, info]) => ({
        name,
        size: info.size,
        count: info.count,
        color: getLanguageColor(name === 'Unknown' ? null : name),
      }))
      .sort((a, b) => b.size - a.size);

    if (sorted.length <= 7) return sorted;

    const top6 = sorted.slice(0, 6);
    const others = sorted.slice(6).reduce(
      (acc, item) => ({ size: acc.size + item.size, count: acc.count + item.count }),
      { size: 0, count: 0 }
    );
    return [...top6, { name: 'Other', size: others.size, count: others.count, color: '#6B675E' }];
  }, [repos]);

  const stats = useMemo(() => {
    const forksSize = repos.filter((r) => r.fork).reduce((a, r) => a + r.size, 0);
    const originalsSize = totalSizeKB - forksSize;
    const privateSize = repos.filter((r) => r.private).reduce((a, r) => a + r.size, 0);
    const publicSize = totalSizeKB - privateSize;
    const archivedSize = repos.filter((r) => r.archived).reduce((a, r) => a + r.size, 0);
    const activeSize = totalSizeKB - archivedSize;

    const heavyForks = repos.filter((r) => r.fork && r.size >= 10240);
    const heavyArchived = repos.filter((r) => r.archived && r.size >= 10240);
    const top3Size = [...repos]
      .sort((a, b) => b.size - a.size)
      .slice(0, 3)
      .reduce((a, r) => a + r.size, 0);
    const top3Pct = totalSizeKB > 0 ? Math.round((top3Size / totalSizeKB) * 100) : 0;

    return {
      forksSize,
      originalsSize,
      privateSize,
      publicSize,
      archivedSize,
      activeSize,
      heavyForks,
      heavyArchived,
      top3Size,
      top3Pct,
    };
  }, [repos, totalSizeKB]);

  if (repos.length === 0) return null;

  const pct = (part: number) =>
    totalSizeKB > 0 ? Math.round((part / totalSizeKB) * 100) : 0;

  const pctExact = (part: number) =>
    totalSizeKB > 0 ? ((part / totalSizeKB) * 100).toFixed(1) : '0.0';

  const activeLangSlice = languageBreakdown.find((l) => l.name === hoveredLang) || null;

  return (
    <div className="space-y-5">
      {/* FIG 01: Interactive Treemap */}
      <RepoTreemap repos={repos} />

      {/* FIG 02 & FIG 03: Ranked Bar Chart + Live-Readout Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* FIG 02: Precision Ranked Heaviest Repositories */}
        <div className="lg:col-span-7 surface-card rounded-[6px] flex flex-col overflow-hidden">
          <div
            className="px-5 py-3.5 flex items-center justify-between gap-2"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono text-[11px] uppercase tracking-[0.08em]"
                style={{ color: 'var(--ink-muted)' }}
              >
                FIG 02
              </span>
              <h2 className="font-display text-sm font-semibold tracking-[-0.01em]">
                Top {topRepos.length} Heaviest Repositories
              </h2>
            </div>
            <span className="font-mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Relative to #1
            </span>
          </div>

          <div className="p-5 space-y-3 flex-1 flex flex-col justify-center">
            {topRepos.map((repo) => (
              <a
                key={repo.id}
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                className="group block space-y-1"
              >
                <div className="flex items-baseline justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="font-mono text-[10px] w-4 shrink-0"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {repo.rank}
                    </span>
                    <span
                      className="w-2 h-2 rounded-[2px] shrink-0"
                      style={{ backgroundColor: repo.color }}
                    />
                    <span className="font-medium truncate group-hover:underline">
                      {repo.name}
                    </span>
                    <ExternalLink
                      className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-60 transition-opacity"
                      style={{ color: 'var(--ink-muted)' }}
                    />
                  </div>
                  <div className="flex items-baseline gap-2.5 font-mono shrink-0">
                    <span className="text-[12px] font-medium">
                      {formatSizeKB(repo.size)}
                    </span>
                    <span
                      className="text-[10.5px] w-10 text-right"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {pctExact(repo.size)}%
                    </span>
                  </div>
                </div>

                {/* Proportional gauge bar */}
                <div
                  className="h-[6px] w-full rounded-[2px] overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  <div
                    className="h-full rounded-[2px] transition-all duration-300 group-hover:brightness-110"
                    style={{
                      width: `${repo.ratio}%`,
                      backgroundColor: repo.color,
                    }}
                  />
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* FIG 03: Storage by Language Donut with Live Center Telemetry */}
        <div className="lg:col-span-5 surface-card rounded-[6px] flex flex-col overflow-hidden">
          <div
            className="px-5 py-3.5 flex items-center justify-between gap-2"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono text-[11px] uppercase tracking-[0.08em]"
                style={{ color: 'var(--ink-muted)' }}
              >
                FIG 03
              </span>
              <h2 className="font-display text-sm font-semibold tracking-[-0.01em]">
                Storage by Language
              </h2>
            </div>
            <span className="font-mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              {languageBreakdown.length} groups
            </span>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
            <div className="relative h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={languageBreakdown}
                    dataKey="size"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={1.5}
                    stroke="none"
                    isAnimationActive={false}
                    onMouseEnter={(_, idx) => {
                      const slice = languageBreakdown[idx];
                      if (slice) setHoveredLang(slice.name);
                    }}
                    onMouseLeave={() => setHoveredLang(null)}
                  >
                    {languageBreakdown.map((entry, idx) => (
                      <Cell
                        key={`slice-${idx}`}
                        fill={entry.color}
                        fillOpacity={
                          hoveredLang && hoveredLang !== entry.name ? 0.35 : 0.96
                        }
                        style={{ cursor: 'pointer', transition: 'fill-opacity 140ms ease' }}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={() => null} />
                </PieChart>
              </ResponsiveContainer>

              {/* Live Center Readout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-6">
                <span
                  className="font-mono text-[10px] uppercase tracking-[0.08em]"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {activeLangSlice ? activeLangSlice.name : 'Total Footprint'}
                </span>
                <span className="font-display text-xl font-bold tracking-[-0.02em] mt-0.5 tabular-nums">
                  {formatSizeKB(activeLangSlice ? activeLangSlice.size : totalSizeKB)}
                </span>
                <span
                  className="font-mono text-[11px] mt-0.5"
                  style={{ color: activeLangSlice ? 'var(--accent)' : 'var(--ink-secondary)' }}
                >
                  {activeLangSlice
                    ? `${pctExact(activeLangSlice.size)}% · ${activeLangSlice.count} repos`
                    : `${repos.length} repositories`}
                </span>
              </div>
            </div>

            {/* Tabular Language Breakdown */}
            <div
              className="divide-y"
              style={{ borderColor: 'var(--border)' }}
            >
              {languageBreakdown.map((lang) => {
                const isActive = hoveredLang === lang.name;
                return (
                  <div
                    key={lang.name}
                    onMouseEnter={() => setHoveredLang(lang.name)}
                    onMouseLeave={() => setHoveredLang(null)}
                    className="py-1.5 flex items-center justify-between text-xs cursor-default transition-colors"
                    style={{
                      borderColor: 'var(--border)',
                      opacity: hoveredLang && !isActive ? 0.5 : 1,
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                        style={{ backgroundColor: lang.color }}
                      />
                      <span className="truncate font-medium">{lang.name}</span>
                      <span
                        className="font-mono text-[10px]"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        ({lang.count})
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono shrink-0">
                      <span>{formatSizeKB(lang.size)}</span>
                      <span
                        className="w-9 text-right"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {pct(lang.size)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* FIG 04 & FIG 05: Storage Split + Audit Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Storage Split Proportion Meters */}
        <div className="lg:col-span-6 surface-card rounded-[6px] overflow-hidden">
          <div
            className="px-5 py-3.5 flex items-center justify-between"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono text-[11px] uppercase tracking-[0.08em]"
                style={{ color: 'var(--ink-muted)' }}
              >
                FIG 04
              </span>
              <h3 className="font-display text-sm font-semibold tracking-[-0.01em]">
                Storage Composition
              </h3>
            </div>
            <span className="font-mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Share of total
            </span>
          </div>

          <div className="p-5 space-y-5">
            {/* Original vs Forks */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Original vs. Forks</span>
                <span className="font-mono" style={{ color: 'var(--ink-secondary)' }}>
                  {formatSizeKB(stats.originalsSize)} / {formatSizeKB(stats.forksSize)}
                </span>
              </div>
              <div
                className="h-2.5 rounded-[2px] overflow-hidden flex gap-[2px]"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${pct(stats.originalsSize)}%`,
                    backgroundColor: 'var(--ink)',
                  }}
                />
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${pct(stats.forksSize)}%`,
                    backgroundColor: 'var(--warn)',
                  }}
                />
              </div>
              <div
                className="flex justify-between font-mono text-[11px]"
                style={{ color: 'var(--ink-muted)' }}
              >
                <span>Original {pct(stats.originalsSize)}%</span>
                <span>Forks {pct(stats.forksSize)}%</span>
              </div>
            </div>

            {/* Public vs Private */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Public vs. Private</span>
                <span className="font-mono" style={{ color: 'var(--ink-secondary)' }}>
                  {formatSizeKB(stats.publicSize)} / {formatSizeKB(stats.privateSize)}
                </span>
              </div>
              <div
                className="h-2.5 rounded-[2px] overflow-hidden flex gap-[2px]"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${pct(stats.publicSize)}%`,
                    backgroundColor: '#1F7F8E',
                  }}
                />
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${pct(stats.privateSize)}%`,
                    backgroundColor: 'var(--private)',
                  }}
                />
              </div>
              <div
                className="flex justify-between font-mono text-[11px]"
                style={{ color: 'var(--ink-muted)' }}
              >
                <span>Public {pct(stats.publicSize)}%</span>
                <span>Private {pct(stats.privateSize)}%</span>
              </div>
            </div>

            {/* Active vs Archived */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Active vs. Archived</span>
                <span className="font-mono" style={{ color: 'var(--ink-secondary)' }}>
                  {formatSizeKB(stats.activeSize)} / {formatSizeKB(stats.archivedSize)}
                </span>
              </div>
              <div
                className="h-2.5 rounded-[2px] overflow-hidden flex gap-[2px]"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${pct(stats.activeSize)}%`,
                    backgroundColor: '#3B8064',
                  }}
                />
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${pct(stats.archivedSize)}%`,
                    backgroundColor: 'var(--ink-muted)',
                  }}
                />
              </div>
              <div
                className="flex justify-between font-mono text-[11px]"
                style={{ color: 'var(--ink-muted)' }}
              >
                <span>Active {pct(stats.activeSize)}%</span>
                <span>Archived {pct(stats.archivedSize)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Storage Audit Ledger */}
        <div className="lg:col-span-6 surface-card rounded-[6px] overflow-hidden flex flex-col">
          <div
            className="px-5 py-3.5 flex items-center justify-between"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono text-[11px] uppercase tracking-[0.08em]"
                style={{ color: 'var(--ink-muted)' }}
              >
                AUDIT
              </span>
              <h3 className="font-display text-sm font-semibold tracking-[-0.01em]">
                Automated Storage Findings
              </h3>
            </div>
            <span className="font-mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Live calculation
            </span>
          </div>

          <div
            className="divide-y flex-1"
            style={{ borderColor: 'var(--border)' }}
          >
            <div
              className="px-5 py-3.5 flex items-start justify-between gap-4"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="space-y-0.5">
                <span
                  className="font-mono text-[10px] uppercase tracking-[0.08em]"
                  style={{ color: 'var(--accent)' }}
                >
                  TOP-3 CONCENTRATION
                </span>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  Your three largest repositories account for{' '}
                  <strong style={{ color: 'var(--ink)' }}>{stats.top3Pct}%</strong> of total
                  disk weight ({formatSizeKB(stats.top3Size)}).
                </p>
              </div>
              <span className="font-mono text-sm font-semibold shrink-0">
                {stats.top3Pct}%
              </span>
            </div>

            {stats.heavyForks.length > 0 && (
              <div
                className="px-5 py-3.5 flex items-start justify-between gap-4"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="space-y-0.5">
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.08em]"
                    style={{ color: 'var(--warn)' }}
                  >
                    HEAVY FORKS (&ge;10 MB)
                  </span>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    <strong style={{ color: 'var(--ink)' }}>
                      {stats.heavyForks.length}
                    </strong>{' '}
                    fork{stats.heavyForks.length > 1 ? 's' : ''} occupy{' '}
                    <strong style={{ color: 'var(--ink)' }}>
                      {formatSizeKB(stats.forksSize)}
                    </strong>
                    . Pruning stale forks is the fastest way to trim bloat.
                  </p>
                </div>
                <span
                  className="font-mono text-xs font-semibold px-2 py-0.5 rounded-[3px] shrink-0"
                  style={{
                    backgroundColor: 'var(--warn-soft)',
                    color: 'var(--warn)',
                  }}
                >
                  {formatSizeKB(stats.forksSize)}
                </span>
              </div>
            )}

            {stats.heavyArchived.length > 0 && (
              <div
                className="px-5 py-3.5 flex items-start justify-between gap-4"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="space-y-0.5">
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.08em]"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    ARCHIVED REPOSITORIES
                  </span>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    <strong style={{ color: 'var(--ink)' }}>
                      {stats.heavyArchived.length}
                    </strong>{' '}
                    archived repositor{stats.heavyArchived.length > 1 ? 'ies' : 'y'} hold{' '}
                    <strong style={{ color: 'var(--ink)' }}>
                      {formatSizeKB(stats.archivedSize)}
                    </strong>{' '}
                    of inactive history and build artifacts.
                  </p>
                </div>
                <span
                  className="font-mono text-xs font-medium shrink-0"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {formatSizeKB(stats.archivedSize)}
                </span>
              </div>
            )}

            {stats.privateSize > 0 && (
              <div
                className="px-5 py-3.5 flex items-start justify-between gap-4"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="space-y-0.5">
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.08em]"
                    style={{ color: 'var(--private)' }}
                  >
                    PRIVATE STORAGE
                  </span>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Private repositories account for{' '}
                    <strong style={{ color: 'var(--ink)' }}>
                      {formatSizeKB(stats.privateSize)}
                    </strong>{' '}
                    ({pct(stats.privateSize)}% of your account footprint).
                  </p>
                </div>
                <span
                  className="font-mono text-xs font-semibold px-2 py-0.5 rounded-[3px] shrink-0"
                  style={{
                    backgroundColor: 'var(--private-soft)',
                    color: 'var(--private)',
                  }}
                >
                  {pct(stats.privateSize)}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

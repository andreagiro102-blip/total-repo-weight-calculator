import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { Lightbulb, GitFork, Archive, Lock, PieChart as PieIcon, BarChart2 } from 'lucide-react';
import { RepoItem } from '../types';
import { formatSizeKB, getLanguageColor } from '../utils/format';
import { RepoTreemap } from './RepoTreemap';

interface StorageChartsProps {
  repos: RepoItem[];
}

export const StorageCharts: React.FC<StorageChartsProps> = ({ repos }) => {
  const totalSizeKB = useMemo(() => repos.reduce((acc, r) => acc + r.size, 0), [repos]);

  const topRepos = useMemo(() => {
    return [...repos]
      .sort((a, b) => b.size - a.size)
      .slice(0, 10)
      .map((r) => ({
        name: r.name.length > 22 ? `${r.name.slice(0, 20)}…` : r.name,
        fullName: r.full_name,
        size: r.size,
        language: r.language || 'Other',
        color: getLanguageColor(r.language),
        url: r.html_url,
      }));
  }, [repos]);

  const languageBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of repos) {
      const lang = r.language || 'Unknown';
      map.set(lang, (map.get(lang) || 0) + r.size);
    }
    const sorted = Array.from(map.entries())
      .map(([name, size]) => ({
        name,
        size,
        color: getLanguageColor(name === 'Unknown' ? null : name),
      }))
      .sort((a, b) => b.size - a.size);

    if (sorted.length <= 7) return sorted;

    const top6 = sorted.slice(0, 6);
    const othersSize = sorted.slice(6).reduce((acc, item) => acc + item.size, 0);
    return [...top6, { name: 'Other', size: othersSize, color: '#52525b' }];
  }, [repos]);

  const stats = useMemo(() => {
    const forksSize = repos.filter((r) => r.fork).reduce((a, r) => a + r.size, 0);
    const originalsSize = totalSizeKB - forksSize;
    const privateSize = repos.filter((r) => r.private).reduce((a, r) => a + r.size, 0);
    const publicSize = totalSizeKB - privateSize;
    const archivedSize = repos.filter((r) => r.archived).reduce((a, r) => a + r.size, 0);

    const heavyForks = repos.filter((r) => r.fork && r.size >= 10240); // >= 10MB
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
      heavyForks,
      heavyArchived,
      top3Pct,
    };
  }, [repos, totalSizeKB]);

  if (repos.length === 0) return null;

  const pct = (part: number) =>
    totalSizeKB > 0 ? Math.round((part / totalSizeKB) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Interactive Treemap */}
      <RepoTreemap repos={repos} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top 10 Heaviest Repositories Bar Chart */}
        <div className="lg:col-span-7 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-zinc-100">
                Top {topRepos.length} Heaviest Repositories
              </h2>
            </div>
            <span className="text-xs text-zinc-500">Color coded by language</span>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topRepos}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <XAxis
                  type="number"
                  tickFormatter={(val) => formatSizeKB(val)}
                  tick={{ fill: '#71717a', fontSize: 11 }}
                  axisLine={{ stroke: '#27272a' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={162}
                  tick={{ fill: '#d4d4d8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 shadow-xl text-xs">
                        <p className="font-semibold text-zinc-100">{item.fullName}</p>
                        <p className="text-emerald-400 font-mono mt-1">
                          {formatSizeKB(item.size)} ({pct(item.size)}%)
                        </p>
                        <p className="text-zinc-400 mt-0.5">Language: {item.language}</p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="size"
                  radius={[0, 6, 6, 0]}
                  barSize={20}
                  onClick={(data) => {
                    if (data?.url) window.open(data.url, '_blank', 'noopener,noreferrer');
                  }}
                  className="cursor-pointer"
                >
                  {topRepos.map((entry, idx) => (
                    <Cell key={`bar-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Storage by Language Donut Chart */}
        <div className="lg:col-span-5 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-zinc-100">Storage by Language</h2>
            </div>
            <span className="text-xs text-zinc-500">
              {languageBreakdown.length} groups
            </span>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languageBreakdown}
                  dataKey="size"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke="none"
                >
                  {languageBreakdown.map((entry, idx) => (
                    <Cell key={`slice-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 shadow-xl text-xs">
                        <p className="font-semibold text-zinc-100">{item.name}</p>
                        <p className="text-zinc-300 font-mono mt-0.5">
                          {formatSizeKB(item.size)} ({pct(item.size)}%)
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="mt-3 space-y-2 flex-1">
            {languageBreakdown.map((lang) => (
              <div
                key={lang.name}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: lang.color }}
                  />
                  <span className="text-zinc-300 truncate">{lang.name}</span>
                </div>
                <div className="flex items-center gap-2 font-mono shrink-0">
                  <span className="text-zinc-200">{formatSizeKB(lang.size)}</span>
                  <span className="text-zinc-500 w-9 text-right">{pct(lang.size)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Breakdown & Cleanup Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-zinc-100">Storage Distribution</h3>

          {/* Original vs Forks */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Original vs Forks</span>
              <span className="font-mono text-zinc-300">
                {formatSizeKB(stats.originalsSize)} / {formatSizeKB(stats.forksSize)}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full transition-all"
                style={{ width: `${pct(stats.originalsSize)}%` }}
                title={`Original: ${formatSizeKB(stats.originalsSize)}`}
              />
              <div
                className="bg-amber-400 h-full transition-all"
                style={{ width: `${pct(stats.forksSize)}%` }}
                title={`Forks: ${formatSizeKB(stats.forksSize)}`}
              />
            </div>
            <div className="flex justify-between text-[11px] text-zinc-500">
              <span>Original ({pct(stats.originalsSize)}%)</span>
              <span>Forks ({pct(stats.forksSize)}%)</span>
            </div>
          </div>

          {/* Public vs Private */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Public vs Private</span>
              <span className="font-mono text-zinc-300">
                {formatSizeKB(stats.publicSize)} / {formatSizeKB(stats.privateSize)}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden flex">
              <div
                className="bg-sky-500 h-full transition-all"
                style={{ width: `${pct(stats.publicSize)}%` }}
              />
              <div
                className="bg-indigo-500 h-full transition-all"
                style={{ width: `${pct(stats.privateSize)}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-zinc-500">
              <span>Public ({pct(stats.publicSize)}%)</span>
              <span>Private ({pct(stats.privateSize)}%)</span>
            </div>
          </div>
        </div>

        {/* Smart Insights */}
        <div className="lg:col-span-6 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3.5">
            <Lightbulb className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-zinc-100">Storage Insights</h3>
          </div>

          <ul className="space-y-2.5 text-xs text-zinc-300">
            <li className="flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/70">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
              <span>
                Your top 3 repositories account for{' '}
                <strong className="text-white font-mono">{stats.top3Pct}%</strong> of your
                total storage footprint.
              </span>
            </li>

            {stats.heavyForks.length > 0 && (
              <li className="flex items-start gap-2.5 p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <GitFork className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                <span>
                  Found <strong className="text-amber-200">{stats.heavyForks.length}</strong>{' '}
                  heavy fork{stats.heavyForks.length > 1 ? 's' : ''} (&ge;10 MB) taking up{' '}
                  <strong className="font-mono text-amber-200">
                    {formatSizeKB(stats.forksSize)}
                  </strong>
                  . Deleting unused forks is an easy cleanup win.
                </span>
              </li>
            )}

            {stats.heavyArchived.length > 0 && (
              <li className="flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/70">
                <Archive className="w-3.5 h-3.5 text-zinc-400 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-zinc-100">{stats.heavyArchived.length}</strong>{' '}
                  archived repositor{stats.heavyArchived.length > 1 ? 'ies' : 'y'} occupy{' '}
                  <strong className="font-mono text-zinc-100">
                    {formatSizeKB(stats.archivedSize)}
                  </strong>
                  .
                </span>
              </li>
            )}

            {stats.privateSize > 0 && (
              <li className="flex items-start gap-2.5 p-2.5 rounded-xl bg-indigo-500/5 border border-indigo-500/20">
                <Lock className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" />
                <span>
                  Private repositories make up{' '}
                  <strong className="font-mono text-indigo-200">
                    {formatSizeKB(stats.privateSize)}
                  </strong>{' '}
                  ({pct(stats.privateSize)}% of total).
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

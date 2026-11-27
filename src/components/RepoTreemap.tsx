import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, Treemap, Tooltip } from 'recharts';
import { LayoutGrid, Layers } from 'lucide-react';
import { RepoItem } from '../types';
import { formatSizeKB, getLanguageColor } from '../utils/format';

interface RepoTreemapProps {
  repos: RepoItem[];
}

interface TreemapDatum {
  name: string;
  fullName: string;
  size: number;
  color: string;
  language: string;
  isPrivate?: boolean;
  isFork?: boolean;
  url?: string;
  repoCount?: number;
  [key: string]: unknown;
}

interface CustomCellProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  name?: string;
  size?: number;
  color?: string;
  url?: string;
  depth?: number;
}

const CustomizedTreemapCell: React.FC<CustomCellProps> = (props) => {
  const { x = 0, y = 0, width = 0, height = 0, name = '', size = 0, color = '#10b981', url, depth } = props;

  if (depth !== 1 || width < 4 || height < 4) return null;

  const showTitle = width > 68 && height > 30;
  const showSize = width > 68 && height > 48;
  const maxChars = Math.max(4, Math.floor((width - 14) / 7));
  const label = name.length > maxChars ? `${name.slice(0, maxChars - 1)}…` : name;

  return (
    <g
      onClick={() => {
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
      }}
      style={{ cursor: url ? 'pointer' : 'default' }}
    >
      <rect
        x={x + 1.5}
        y={y + 1.5}
        width={Math.max(0, width - 3)}
        height={Math.max(0, height - 3)}
        rx={6}
        ry={6}
        fill={color}
        fillOpacity={0.82}
        stroke="#09090b"
        strokeWidth={2}
        className="transition-opacity hover:opacity-100"
      />
      <rect
        x={x + 1.5}
        y={y + 1.5}
        width={Math.max(0, width - 3)}
        height={Math.max(0, height - 3)}
        rx={6}
        ry={6}
        fill="url(#treemapSheen)"
        pointerEvents="none"
      />
      {showTitle && (
        <text
          x={x + 10}
          y={y + 22}
          fill="#ffffff"
          stroke="none"
          fontSize={width > 140 ? 13 : 11.5}
          fontWeight={600}
          style={{ pointerEvents: 'none' }}
        >
          {label}
        </text>
      )}
      {showSize && (
        <text
          x={x + 10}
          y={y + 40}
          fill="rgba(255,255,255,0.9)"
          stroke="none"
          fontSize={11}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          style={{ pointerEvents: 'none' }}
        >
          {formatSizeKB(size)}
        </text>
      )}
    </g>
  );
};

export const RepoTreemap: React.FC<RepoTreemapProps> = ({ repos }) => {
  const [groupBy, setGroupBy] = useState<'repo' | 'language'>('repo');

  const totalSizeKB = useMemo(() => repos.reduce((acc, r) => acc + r.size, 0), [repos]);

  const treemapData: TreemapDatum[] = useMemo(() => {
    const nonEmpty = repos.filter((r) => r.size > 0);
    if (groupBy === 'repo') {
      const sorted = [...nonEmpty].sort((a, b) => b.size - a.size);
      const top = sorted.slice(0, 28).map((r) => ({
        name: r.name,
        fullName: r.full_name,
        size: r.size,
        color: getLanguageColor(r.language),
        language: r.language || 'Unknown',
        isPrivate: r.private,
        isFork: r.fork,
        url: r.html_url,
      }));
      if (sorted.length > 28) {
        const restSize = sorted.slice(28).reduce((acc, r) => acc + r.size, 0);
        top.push({
          name: `+${sorted.length - 28} others`,
          fullName: `${sorted.length - 28} smaller repositories`,
          size: restSize,
          color: '#3f3f46',
          language: 'Mixed',
          isPrivate: false,
          isFork: false,
          url: '',
        });
      }
      return top;
    }

    // Group by language
    const map = new Map<string, { size: number; count: number }>();
    for (const r of nonEmpty) {
      const lang = r.language || 'Unknown';
      const prev = map.get(lang) || { size: 0, count: 0 };
      map.set(lang, { size: prev.size + r.size, count: prev.count + 1 });
    }
    return Array.from(map.entries())
      .map(([lang, info]) => ({
        name: lang,
        fullName: `${lang} (${info.count} ${info.count === 1 ? 'repo' : 'repos'})`,
        size: info.size,
        color: getLanguageColor(lang === 'Unknown' ? null : lang),
        language: lang,
        repoCount: info.count,
      }))
      .sort((a, b) => b.size - a.size);
  }, [repos, groupBy]);

  if (treemapData.length === 0) return null;

  const pct = (part: number) =>
    totalSizeKB > 0 ? ((part / totalSizeKB) * 100).toFixed(1) : '0.0';

  return (
    <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-4 h-4 text-teal-400" />
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              Interactive Storage Treemap
            </h2>
            <p className="text-xs text-zinc-500">
              Area proportional to repository weight · Click any block to open repository
            </p>
          </div>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-zinc-950 border border-zinc-800 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setGroupBy('repo')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              groupBy === 'repo'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>By Repository</span>
          </button>
          <button
            type="button"
            onClick={() => setGroupBy('language')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              groupBy === 'language'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>By Language</span>
          </button>
        </div>
      </div>

      <div className="h-72 sm:h-80 w-full rounded-xl overflow-hidden bg-zinc-950/70 p-1">
        <ResponsiveContainer width="100%" height="100%">
          <Treemap
            data={treemapData}
            dataKey="size"
            aspectRatio={16 / 9}
            stroke="#09090b"
            isAnimationActive={false}
            content={<CustomizedTreemapCell />}
          >
            <defs>
              <linearGradient id="treemapSheen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity={0.14} />
                <stop offset="100%" stopColor="#000000" stopOpacity={0.22} />
              </linearGradient>
            </defs>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0].payload as TreemapDatum;
                return (
                  <div className="bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 shadow-2xl text-xs">
                    <p className="font-semibold text-zinc-100">{item.fullName}</p>
                    <p className="text-emerald-400 font-mono mt-1">
                      {formatSizeKB(item.size)} ({pct(item.size)}% of total)
                    </p>
                    {groupBy === 'repo' && (
                      <div className="flex items-center gap-2 mt-1 text-zinc-400">
                        <span>{item.language}</span>
                        {item.isPrivate && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px]">
                            Private
                          </span>
                        )}
                        {item.isFork && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                            Fork
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              }}
            />
          </Treemap>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

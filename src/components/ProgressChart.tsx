import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface ChartSeriesConfig {
  key: string;
  name: string;
  color: string;
}

interface ProgressChartProps {
  title: string;
  subtitle?: string;
  type: 'area' | 'bar';
  data: Array<Record<string, string | number>>;
  xKey: string;
  series: ChartSeriesConfig[];
  height?: number;
  unitSuffix?: string;
  emptyMessage?: string;
}

export const ProgressChart: React.FC<ProgressChartProps> = ({
  title,
  subtitle,
  type,
  data,
  xKey,
  series,
  height = 250,
  unitSuffix = '',
  emptyMessage,
}) => {
  const hasAnyValue = data.some((row) =>
    series.some((s) => Number(row[s.key] ?? 0) > 0)
  );

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold text-white">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {series.map((s) => (
            <div key={s.key} className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              <span>{s.name}</span>
            </div>
          ))}
        </div>
      </div>

      {!hasAnyValue && emptyMessage ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 text-center"
          style={{ height }}
        >
          <p className="text-sm font-medium text-slate-300">No logged data yet</p>
          <p className="mt-1 max-w-sm text-xs text-slate-500">{emptyMessage}</p>
        </div>
      ) : (
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer width="100%" height="100%">
            {type === 'area' ? (
              <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  {series.map((s) => (
                    <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={s.color} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid stroke="rgba(148,179,232,0.08)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey={xKey}
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1426',
                    borderColor: 'rgba(148,179,232,0.2)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(value: number | string) => [`${value}${unitSuffix}`, '']}
                />
                {series.map((s) => (
                  <Area
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.name}
                    stroke={s.color}
                    strokeWidth={2.2}
                    fill={`url(#grad-${s.key})`}
                  />
                ))}
              </AreaChart>
            ) : (
              <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="rgba(148,179,232,0.08)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey={xKey}
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#0D1426',
                    borderColor: 'rgba(148,179,232,0.2)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(value: number | string) => [`${value}${unitSuffix}`, '']}
                />
                {series.map((s) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    name={s.name}
                    fill={s.color}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                ))}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

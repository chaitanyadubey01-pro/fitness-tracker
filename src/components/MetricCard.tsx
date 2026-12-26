import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '../utilities/cn';

interface MetricCardProps {
  title: string;
  value: string | number;
  target?: string;
  subtitle?: string;
  icon: LucideIcon;
  accent?: 'blue' | 'green' | 'cyan' | 'amber';
  progressPct?: number;
  badge?: string;
  onClick?: () => void;
  className?: string;
}

const accentStyles = {
  blue: {
    iconBg: 'bg-[#2F80FF]/15 text-[#5DA3FF] border-[#2F80FF]/30',
    bar: 'from-[#2F80FF] to-[#38BDF8]',
    glow: 'bg-[#2F80FF]/10',
  },
  green: {
    iconBg: 'bg-[#10F5A0]/15 text-[#10F5A0] border-[#10F5A0]/30',
    bar: 'from-[#10F5A0] to-[#22C55E]',
    glow: 'bg-[#10F5A0]/10',
  },
  cyan: {
    iconBg: 'bg-sky-400/15 text-sky-300 border-sky-400/30',
    bar: 'from-sky-400 to-[#2F80FF]',
    glow: 'bg-sky-400/10',
  },
  amber: {
    iconBg: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
    bar: 'from-amber-400 to-orange-400',
    glow: 'bg-amber-400/10',
  },
};

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  target,
  subtitle,
  icon: Icon,
  accent = 'blue',
  progressPct,
  badge,
  onClick,
  className,
}) => {
  const style = accentStyles[accent];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      onClick={onClick}
      className={cn(
        'glass-panel-hover relative overflow-hidden rounded-2xl p-5',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div
        className={cn(
          'pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl',
          style.glow
        )}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {value}
            </span>
            {target && <span className="text-xs font-medium text-slate-400">{target}</span>}
          </div>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>

        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', style.iconBg)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {badge && (
        <div className="relative mt-3 inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
          {badge}
        </div>
      )}

      {typeof progressPct === 'number' && (
        <div className="relative mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(0, Math.min(100, progressPct))}%` }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className={cn('h-full rounded-full bg-gradient-to-r', style.bar)}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
};

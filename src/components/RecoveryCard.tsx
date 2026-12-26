import React from 'react';
import { BatteryCharging, Droplets, Moon, Activity } from 'lucide-react';
import { cn } from '../utilities/cn';

interface RecoveryCardProps {
  sleepQuality: number | null;
  muscleSoreness: number | null;
  energyLevel: number | null;
  onLogClick?: () => void;
  className?: string;
}

const renderDots = (value: number | null, activeColor: string) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map((dot) => (
      <span
        key={dot}
        className={cn(
          'h-1.5 w-4 rounded-full transition-colors',
          value !== null && dot <= Math.round(value) ? activeColor : 'bg-white/10'
        )}
      />
    ))}
  </div>
);

export const RecoveryCard: React.FC<RecoveryCardProps> = ({
  sleepQuality,
  muscleSoreness,
  energyLevel,
  onLogClick,
  className,
}) => {
  const hasLogs = sleepQuality !== null || muscleSoreness !== null || energyLevel !== null;

  return (
    <div className={cn('glass-panel rounded-2xl p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold text-white">Recovery Indicators</h3>
          <p className="text-xs text-slate-400">
            {hasLogs ? 'Weekly averages from recovery logs' : 'Targets from program dashboard'}
          </p>
        </div>
        {onLogClick && (
          <button
            onClick={onLogClick}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-[#5DA3FF] transition-colors hover:border-[#2F80FF]/40 hover:bg-[#2F80FF]/10"
          >
            {hasLogs ? 'Update' : 'Log Recovery'}
          </button>
        )}
      </div>

      <div className="mt-4 space-y-3.5">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2F80FF]/15 text-[#5DA3FF]">
              <Moon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-white">Sleep Quality</p>
              <p className="text-[11px] text-slate-400">Target: 4-5 / 5 (7-9h)</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="font-mono text-xs font-semibold text-white">
              {sleepQuality !== null ? `${sleepQuality} / 5` : '— / 5'}
            </span>
            {renderDots(sleepQuality, 'bg-[#2F80FF]')}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-white">Muscle Soreness</p>
              <p className="text-[11px] text-slate-400">Target: 1-2 / 5 (mild)</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="font-mono text-xs font-semibold text-white">
              {muscleSoreness !== null ? `${muscleSoreness} / 5` : '— / 5'}
            </span>
            {renderDots(
              muscleSoreness,
              muscleSoreness !== null && muscleSoreness >= 4 ? 'bg-rose-400' : 'bg-amber-400'
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10F5A0]/15 text-[#10F5A0]">
              <BatteryCharging className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-white">Energy Level</p>
              <p className="text-[11px] text-slate-400">Target: 4-5 / 5</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="font-mono text-xs font-semibold text-white">
              {energyLevel !== null ? `${energyLevel} / 5` : '— / 5'}
            </span>
            {renderDots(energyLevel, 'bg-[#10F5A0]')}
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-white/[0.05] bg-[#0B1222]/60 px-3 py-2 text-[11px] text-slate-400">
        <Droplets className="h-3.5 w-3.5 shrink-0 text-sky-400" />
        <span>Daily baseline: Sleep 7-9 h · Hydrate 2-3 L/day · Protein at each meal</span>
      </div>
    </div>
  );
};

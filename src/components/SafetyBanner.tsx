import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldAlert, HeartHandshake, AlertTriangle } from 'lucide-react';
import { getSafetyGuidelinesFor } from '../data/workbookData';
import { cn } from '../utilities/cn';

interface SafetyBannerProps {
  context: 'gym' | 'cardio' | 'progression' | 'recovery';
  defaultExpanded?: boolean;
  className?: string;
}

export const SafetyBanner: React.FC<SafetyBannerProps> = ({
  context,
  defaultExpanded = false,
  className,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const guidelines = getSafetyGuidelinesFor(context);

  if (guidelines.length === 0) return null;

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-amber-400/25 bg-gradient-to-r from-amber-500/[0.06] to-[#0D1426]/80',
        className
      )}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-white/[0.02]"
      >
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <span className="text-xs font-semibold text-amber-200">
              Beginner Training Safety ({guidelines.length} guidelines)
            </span>
            <span className="ml-2 hidden text-[11px] text-slate-400 sm:inline">
              No max lifting · Stop on pain · Moderate beginner progression
            </span>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>

      {expanded && (
        <div className="grid gap-3 border-t border-white/[0.06] p-4 sm:grid-cols-2">
          {guidelines.map((g) => {
            const Icon =
              g.severity === 'critical'
                ? ShieldAlert
                : g.severity === 'recovery'
                ? HeartHandshake
                : AlertTriangle;
            const iconColor =
              g.severity === 'critical'
                ? 'text-rose-300'
                : g.severity === 'recovery'
                ? 'text-[#10F5A0]'
                : 'text-amber-300';
            return (
              <div
                key={g.id}
                className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#070C17]/70 p-3"
              >
                <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconColor)} />
                <div>
                  <p className="text-xs font-semibold text-white">{g.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                    {g.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

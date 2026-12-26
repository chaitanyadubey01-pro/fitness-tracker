import React from 'react';
import { AlertTriangle, CheckCircle2, HeartHandshake, Info } from 'lucide-react';
import { RecoveryRecommendation } from '../utilities/achievements';
import { cn } from '../utilities/cn';

interface RecoveryRecommendationBannerProps {
  recommendation: RecoveryRecommendation;
  className?: string;
}

export const RecoveryRecommendationBanner: React.FC<RecoveryRecommendationBannerProps> = ({
  recommendation,
  className,
}) => {
  const styles = {
    low: {
      wrap: 'border-amber-400/35 bg-gradient-to-r from-amber-500/[0.12] to-rose-500/[0.04]',
      icon: AlertTriangle,
      iconColor: 'text-amber-300',
      titleColor: 'text-amber-200',
    },
    moderate: {
      wrap: 'border-sky-400/25 bg-sky-500/[0.06]',
      icon: HeartHandshake,
      iconColor: 'text-sky-300',
      titleColor: 'text-sky-200',
    },
    optimal: {
      wrap: 'border-[#10F5A0]/30 bg-[#10F5A0]/[0.06]',
      icon: CheckCircle2,
      iconColor: 'text-[#10F5A0]',
      titleColor: 'text-[#10F5A0]',
    },
    unlogged: {
      wrap: 'border-white/10 bg-white/[0.025]',
      icon: Info,
      iconColor: 'text-[#5DA3FF]',
      titleColor: 'text-slate-200',
    },
  }[recommendation.status];

  const Icon = styles.icon;

  return (
    <div className={cn('rounded-2xl border p-4', styles.wrap, className)}>
      <div className="flex items-start gap-3">
        <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', styles.iconColor)} />
        <div className="min-w-0">
          <p className={cn('text-xs font-bold uppercase tracking-wider', styles.titleColor)}>
            {recommendation.title}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-200">{recommendation.message}</p>
          <p className="mt-1 text-[11px] text-slate-400">{recommendation.actionTip}</p>
        </div>
      </div>
    </div>
  );
};

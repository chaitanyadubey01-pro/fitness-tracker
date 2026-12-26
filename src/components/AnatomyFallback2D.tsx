import React, { useMemo } from 'react';
import { cn } from '../utilities/cn';

interface AnatomyFallback2DProps {
  selectedMuscleId: string | null;
  primaryMuscleIds?: string[];
  secondaryMuscleIds?: string[];
  onSelectMuscle: (muscleId: string) => void;
  className?: string;
}

interface SvgMuscleZone {
  id: string;
  label: string;
  d: string;
  side: 'front' | 'back';
}

const SVG_ZONES: SvgMuscleZone[] = [
  // FRONT
  { id: 'delts-front', label: 'Front Delts', side: 'front', d: 'M52,62 C44,64 40,74 42,84 L54,82 C55,74 56,66 52,62 Z M128,62 C136,64 140,74 138,84 L126,82 C125,74 124,66 128,62 Z' },
  { id: 'delts-side', label: 'Side Delts', side: 'front', d: 'M42,66 C34,70 33,82 37,90 L43,86 C42,78 42,71 42,66 Z M138,66 C146,70 147,82 143,90 L137,86 C138,78 138,71 138,66 Z' },
  { id: 'chest-upper', label: 'Upper Chest', side: 'front', d: 'M62,64 L88,68 L88,78 L58,76 Z M118,64 L92,68 L92,78 L122,76 Z' },
  { id: 'chest-middle', label: 'Middle Chest', side: 'front', d: 'M58,77 L88,79 L88,94 C76,97 64,95 57,89 Z M122,77 L92,79 L92,94 C104,97 116,95 123,89 Z' },
  { id: 'biceps', label: 'Biceps', side: 'front', d: 'M37,92 C32,102 32,118 37,128 L46,125 C49,112 49,99 45,90 Z M143,92 C148,102 148,118 143,128 L134,125 C131,112 131,99 135,90 Z' },
  { id: 'forearms', label: 'Forearms', side: 'front', d: 'M34,132 C28,146 25,164 26,178 L34,178 C39,165 44,148 44,132 Z M146,132 C152,146 155,164 154,178 L146,178 C141,165 136,148 136,132 Z' },
  { id: 'abs-upper', label: 'Upper Abs', side: 'front', d: 'M76,98 L104,98 L103,124 L77,124 Z' },
  { id: 'abs-lower', label: 'Lower Abs', side: 'front', d: 'M77,126 L103,126 L98,154 L82,154 Z' },
  { id: 'obliques', label: 'Obliques', side: 'front', d: 'M62,100 L75,102 L76,148 L63,144 C59,130 59,114 62,100 Z M118,100 L105,102 L104,148 L117,144 C121,130 121,114 118,100 Z' },
  { id: 'hip-stabilisers', label: 'Hips', side: 'front', d: 'M58,148 L72,156 L66,176 L56,168 Z M122,148 L108,156 L114,176 L124,168 Z' },
  { id: 'quadriceps', label: 'Quadriceps', side: 'front', d: 'M60,174 L86,174 L84,238 L66,238 C59,218 58,194 60,174 Z M120,174 L94,174 L96,238 L114,238 C121,218 122,194 120,174 Z' },
  { id: 'calves', label: 'Calves', side: 'front', d: 'M66,250 L82,250 L79,302 L68,302 C64,284 63,266 66,250 Z M114,250 L98,250 L101,302 L112,302 C116,284 117,266 114,250 Z' },

  // BACK
  { id: 'upper-back', label: 'Upper Back', side: 'back', d: 'M72,50 L108,50 L122,74 L90,82 L58,74 Z' },
  { id: 'delts-rear', label: 'Rear Delts', side: 'back', d: 'M42,66 C36,72 36,84 42,92 L54,84 L54,68 Z M138,66 C144,72 144,84 138,92 L126,84 L126,68 Z' },
  { id: 'middle-back', label: 'Middle Back', side: 'back', d: 'M73,82 L107,82 L105,122 L75,122 Z' },
  { id: 'lats', label: 'Lats', side: 'back', d: 'M55,80 L72,84 L73,128 L61,126 C55,112 52,96 55,80 Z M125,80 L108,84 L107,128 L119,126 C125,112 128,96 125,80 Z' },
  { id: 'lower-back', label: 'Lower Back', side: 'back', d: 'M74,124 L106,124 L102,150 L78,150 Z' },
  { id: 'triceps', label: 'Triceps', side: 'back', d: 'M36,92 C31,104 32,120 38,130 L47,124 C49,112 49,99 44,90 Z M144,92 C149,104 148,120 142,130 L133,124 C131,112 131,99 136,90 Z' },
  { id: 'forearms', label: 'Forearms', side: 'back', d: 'M33,134 C27,148 25,166 26,178 L34,178 C39,165 44,148 44,134 Z M147,134 C153,148 155,166 154,178 L146,178 C141,165 136,148 136,134 Z' },
  { id: 'glutes', label: 'Glutes', side: 'back', d: 'M62,152 L89,152 L88,186 C74,189 62,184 58,172 Z M118,152 L91,152 L92,186 C106,189 118,184 122,172 Z' },
  { id: 'hamstrings', label: 'Hamstrings', side: 'back', d: 'M62,188 L87,188 L85,238 L66,238 C60,222 59,204 62,188 Z M118,188 L93,188 L95,238 L114,238 C120,222 121,204 118,188 Z' },
  { id: 'calves', label: 'Calves', side: 'back', d: 'M66,248 L83,248 L80,302 L68,302 C63,282 62,264 66,248 Z M114,248 L97,248 L100,302 L112,302 C117,282 118,264 114,248 Z' },
];

export const AnatomyFallback2D: React.FC<AnatomyFallback2DProps> = ({
  selectedMuscleId,
  primaryMuscleIds = [],
  secondaryMuscleIds = [],
  onSelectMuscle,
  className,
}) => {
  const primarySet = useMemo(() => new Set(primaryMuscleIds), [primaryMuscleIds]);
  const secondarySet = useMemo(() => new Set(secondaryMuscleIds), [secondaryMuscleIds]);

  const getFill = (id: string) => {
    if (selectedMuscleId === id) return '#10F5A0';
    if (primarySet.has(id)) return '#2F80FF';
    if (secondarySet.has(id)) return '#38BDF8';
    return '#243554';
  };

  const renderSilhouette = (side: 'front' | 'back', label: string) => (
    <div className="flex flex-1 flex-col items-center">
      <span className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {label}
      </span>
      <svg viewBox="0 0 180 330" className="h-[310px] w-full max-w-[180px] select-none">
        {/* Base neutral head + neck + torso + limbs silhouette */}
        <circle cx="90" cy="30" r="18" fill="#18243b" stroke="rgba(148,179,232,0.2)" strokeWidth="1" />
        <rect x="82" y="46" width="16" height="16" rx="6" fill="#18243b" />
        <path
          d="M52,62 L128,62 L120,152 L118,242 L112,318 L96,318 L90,200 L84,318 L68,318 L62,242 L60,152 Z"
          fill="#121c30"
          stroke="rgba(148,179,232,0.16)"
          strokeWidth="1"
        />
        {/* Interactive muscle zones */}
        {SVG_ZONES.filter((z) => z.side === side).map((zone) => {
          const isSelected = selectedMuscleId === zone.id;
          return (
            <path
              key={`${side}-${zone.id}`}
              d={zone.d}
              fill={getFill(zone.id)}
              fillOpacity={isSelected ? 0.95 : primarySet.has(zone.id) ? 0.88 : 0.72}
              stroke={isSelected ? '#d1fae5' : 'rgba(7,11,20,0.7)'}
              strokeWidth={isSelected ? 1.5 : 1}
              className="cursor-pointer transition-all duration-150 hover:opacity-100 hover:brightness-125"
              onClick={() => onSelectMuscle(zone.id)}
            >
              <title>{zone.label}</title>
            </path>
          );
        })}
      </svg>
    </div>
  );

  return (
    <div
      className={cn(
        'flex h-full min-h-[340px] flex-col items-center justify-center p-4',
        className
      )}
    >
      <div className="flex w-full max-w-md items-center justify-around gap-4">
        {renderSilhouette('front', 'Anterior (Front)')}
        {renderSilhouette('back', 'Posterior (Back)')}
      </div>
      <p className="mt-2 text-[11px] text-slate-400">
        Interactive 2D anatomical view · Click any muscle region to inspect
      </p>
    </div>
  );
};

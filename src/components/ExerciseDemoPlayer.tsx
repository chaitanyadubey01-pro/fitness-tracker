import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import { ExerciseDemoEntry } from '../data/exerciseDemos';
import { ExerciseAnimationCanvas } from './ExerciseAnimationCanvas';
import { cn } from '../utilities/cn';

interface ExerciseDemoPlayerProps {
  demo?: ExerciseDemoEntry;
  exerciseName: string;
  compact?: boolean;
  autoPlay?: boolean;
  showPhaseLabel?: boolean;
  className?: string;
}

export const ExerciseDemoPlayer: React.FC<ExerciseDemoPlayerProps> = ({
  demo,
  exerciseName,
  compact = false,
  autoPlay = false,
  showPhaseLabel = true,
  className,
}) => {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  // Show an illustrative mid-rep pose as default static thumbnail
  const [progress, setProgress] = useState(autoPlay ? 0 : 0.35);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const cycleSec = demo?.cycleDurationSec ?? 4.0;

  useEffect(() => {
    if (!isPlaying || !demo) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
      return;
    }

    const step = (ts: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = ts;
      const dt = (ts - lastTimeRef.current) / 1000;
      lastTimeRef.current = ts;

      setProgress((prev) => (prev + dt / cycleSec) % 1);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, cycleSec, demo]);

  const handleReplay = (e: React.MouseEvent) => {
    e.stopPropagation();
    setProgress(0);
    lastTimeRef.current = null;
    setIsPlaying(true);
  };

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlaying((p) => !p);
  };

  const toggleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFullscreen((f) => !f);
  };

  if (!demo) {
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#080F1E] p-3 text-center text-[11px] text-slate-400',
          compact ? 'h-[86px] w-[132px]' : 'h-[190px] w-full',
          className
        )}
      >
        Visual demonstration unavailable — follow written steps.
      </div>
    );
  }

  const phaseIdx = Math.min(3, Math.floor(progress * 4));
  const currentPhase = demo.phases[phaseIdx];

  const renderViewport = (large: boolean) => (
    <div
      className={cn(
        'group relative overflow-hidden border border-white/[0.09] bg-gradient-to-b from-[#0b1528] to-[#060b16]',
        large ? 'h-[62vh] max-h-[520px] w-full rounded-2xl' : compact ? 'h-[84px] w-[132px] rounded-xl' : 'h-[210px] w-full rounded-2xl'
      )}
    >
      {/* Media layer (supports optional future licensed MP4/GIF URL with fallback) */}
      {demo.mediaUrl && !mediaError ? (
        <img
          src={demo.mediaUrl}
          alt={exerciseName}
          loading="lazy"
          onError={() => setMediaError(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <ExerciseAnimationCanvas rig={demo.rig} progress={progress} />
      )}

      {/* Top badges */}
      {!compact && (
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1.5">
          <span className="glass-pill rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-slate-300">
            {demo.view} view
          </span>
          {demo.isIsometric && (
            <span className="glass-pill rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#10F5A0]">
              Hold
            </span>
          )}
        </div>
      )}

      {/* Phase cue pill */}
      {showPhaseLabel && !compact && (
        <div className="pointer-events-none absolute right-2.5 top-2.5">
          <span className="glass-pill rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-[#7CB5FF]">
            {currentPhase.label}
          </span>
        </div>
      )}

      {/* Bottom control bar */}
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 flex items-center justify-between gap-1.5 bg-gradient-to-t from-[#040812]/90 via-[#040812]/55 to-transparent px-2 pb-1.5 pt-4',
          compact && 'px-1.5 pb-1'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-6 w-6 items-center justify-center rounded-md bg-[#2F80FF]/90 text-white transition-transform hover:scale-105"
            title={isPlaying ? 'Pause demonstration' : 'Play demonstration'}
            aria-label={isPlaying ? 'Pause demonstration' : 'Play demonstration'}
          >
            {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={handleReplay}
            className="flex h-6 w-6 items-center justify-center rounded-md bg-white/15 text-slate-200 hover:bg-white/25"
            title="Replay demonstration"
            aria-label="Replay demonstration"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>

        {!compact && (
          <div className="mx-1 h-1 flex-1 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2F80FF] to-[#10F5A0]"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        )}

        <button
          type="button"
          onClick={toggleFullscreen}
          className="flex h-6 w-6 items-center justify-center rounded-md bg-white/15 text-slate-200 hover:bg-white/25"
          title={large ? 'Exit fullscreen' : 'View fullscreen'}
          aria-label={large ? 'Exit fullscreen' : 'View fullscreen'}
        >
          {large ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className={cn('shrink-0', className)}>{renderViewport(false)}</div>

      {/* Fullscreen overlay viewer */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setIsFullscreen(false)}
        >
          <div className="w-full max-w-3xl space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white">
              <div>
                <h3 className="font-display text-lg font-bold">{exerciseName}</h3>
                <p className="text-xs text-slate-400">{currentPhase.cue}</p>
              </div>
              <button
                onClick={() => setIsFullscreen(false)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Close Fullscreen
              </button>
            </div>
            {renderViewport(true)}
          </div>
        </div>
      )}
    </>
  );
};

import React from 'react';
import { Compass } from 'lucide-react';

interface State {
  hasError: boolean;
}

export class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackMessage?: string },
  State
> {
  constructor(props: { children: React.ReactNode; fallbackMessage?: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0A1020] p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2F80FF]/15 text-[#5DA3FF]">
            <Compass className="h-6 w-6" />
          </div>
          <p className="mt-3 font-display text-sm font-semibold text-white">
            3D WebGL View Unavailable
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-400">
            {this.props.fallbackMessage ??
              'Your browser context could not initialize WebGL. You can still inspect all 22 muscle groups using the selector panel.'}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    // Keep silent in UI beyond state capture; useful if a logger is added later.
    void error;
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#070B14] p-6 text-white">
          <div className="glass-panel max-w-md rounded-3xl p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold">
              Something went wrong
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {this.state.errorMessage}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => window.location.reload()}
                className="btn-primary"
              >
                <RotateCcw className="h-4 w-4" />
                Reload App
              </button>
              <button
                onClick={() => {
                  try {
                    localStorage.removeItem('fitness_tracker_state_v1');
                  } catch {
                    // Ignore
                  }
                  window.location.reload();
                }}
                className="btn-secondary"
              >
                Clear Local Cache
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

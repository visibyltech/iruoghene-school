import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAF8] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#D4E2D8] rounded-2xl p-8 text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#33473A] mb-6 leading-relaxed">
              We encountered an unexpected issue while loading this page. Please refresh or return to the homepage.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="px-5 py-2.5 rounded-lg bg-[#0B3B20] text-white text-sm font-medium hover:bg-[#15803D] transition-colors"
              >
                Return Home
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-lg border border-[#D4E2D8] text-[#102016] text-sm font-medium hover:bg-[#EFF5F0] transition-colors"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

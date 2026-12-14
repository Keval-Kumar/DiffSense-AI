import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('DiffSense UI Boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="max-w-xl mx-auto my-12 p-6 rounded-2xl glass-card border border-rose-500/30 text-center space-y-3">
          <h2 className="font-display text-xl font-bold text-rose-400">
            Something went wrong rendering this view
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {this.state.error?.message || 'Unexpected UI error'}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500"
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

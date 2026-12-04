import React from 'react';
import { useLocation } from 'react-router-dom';

class ErrorBoundaryInner extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  componentDidUpdate(prevProps) {
    // Automatically recover when navigating (including Browser Back / Forward)
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  componentDidCatch(error, info) {
    console.error('RouteErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#090B10] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#11141e] border border-slate-800 p-6 text-center space-y-4">
            <h2 className="text-lg font-bold text-white">Something went wrong loading this page</h2>
            <p className="text-xs text-slate-400 break-words">{this.state.errorMessage}</p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.history.back()}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold text-white transition-colors"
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

export const RouteErrorBoundary = ({ children }) => {
  const location = useLocation();
  return <ErrorBoundaryInner resetKey={location.key || location.pathname}>{children}</ErrorBoundaryInner>;
};

export default RouteErrorBoundary;

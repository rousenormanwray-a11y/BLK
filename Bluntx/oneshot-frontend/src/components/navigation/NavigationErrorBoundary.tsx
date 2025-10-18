import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Warning, ArrowClockwise, House } from 'phosphor-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

class NavigationErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Navigation Error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  handleGoHouse = () => {
    window.location.href = '/dashboard';
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-oneshot-bg flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-oneshot-card border border-oneshot-primary/20 rounded-lg p-6 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Warning className="w-8 h-8 text-red-500" weight="fill" />
            </div>
            
            <h2 className="text-xl font-bold text-oneshot-text mb-2">
              Navigation Error
            </h2>
            
            <p className="text-oneshot-text-muted mb-6">
              Something went wrong with the navigation system. Don't worry, your data is safe.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-left">
                <h3 className="text-sm font-semibold text-red-400 mb-2">Error Details:</h3>
                <pre className="text-xs text-red-300 overflow-auto max-h-32">
                  {this.state.error.message}
                </pre>
                {this.state.errorInfo && (
                  <details className="mt-2">
                    <summary className="text-xs text-red-400 cursor-pointer">Stack Trace</summary>
                    <pre className="text-xs text-red-300 overflow-auto max-h-32 mt-1">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </details>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={this.handleRetry}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-oneshot-primary text-oneshot-bg rounded-lg hover:bg-oneshot-primary/90 transition-colors"
              >
                <ArrowClockwise className="w-4 h-4" />
                Try Again
              </button>
              
              <button
                onClick={this.handleGoHouse}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-oneshot-card border border-oneshot-primary/20 text-oneshot-text rounded-lg hover:bg-oneshot-primary/10 transition-colors"
              >
                <House className="w-4 h-4" />
                Go House
              </button>
            </div>

            <div className="mt-4 text-xs text-oneshot-text-muted">
              If this problem persists, please contact support.
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default NavigationErrorBoundary;

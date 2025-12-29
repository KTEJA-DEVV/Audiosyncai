import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, ExternalLink } from 'lucide-react';
import { Button } from '../ui';
import { cn } from '@/utils/cn';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * ErrorBoundary - Catches React errors
 * Calm Tech: Simple error card, retry button
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReport = () => {
    const { error, errorInfo } = this.state;
    const errorReport = {
      message: error?.message,
      stack: error?.stack,
      componentStack: errorInfo?.componentStack,
      timestamp: new Date().toISOString(),
    };

    // In production, send to error reporting service
    console.error('Error report:', errorReport);
    
    // For now, copy to clipboard or open email
    const emailBody = encodeURIComponent(
      `Error Report:\n\n${JSON.stringify(errorReport, null, 2)}`
    );
    window.open(`mailto:support@audiosync.app?subject=Error Report&body=${emailBody}`);
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4">
          <div className="max-w-md w-full">
            <div className="bg-error/10 border border-error/30 rounded-lg p-6">
              <div className="flex items-start gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-error flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h2 className="text-md text-error font-medium mb-2">
                    Something went wrong
                  </h2>
                  <p className="text-sm text-text-secondary mb-4">
                    An unexpected error occurred. Please try again or report the issue.
                  </p>
                  {this.state.error && (
                    <details className="mb-4">
                      <summary className="text-xs text-text-muted cursor-pointer hover:text-text-secondary mb-2">
                        Error details
                      </summary>
                      <pre className="text-xs text-text-muted bg-surface rounded p-2 overflow-auto max-h-32">
                        {this.state.error.message}
                        {this.state.error.stack && (
                          <>
                            {'\n\n'}
                            {this.state.error.stack}
                          </>
                        )}
                      </pre>
                    </details>
                  )}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      variant="primary"
                      onClick={this.handleRetry}
                      leftIcon={<RefreshCw className="w-4 h-4" />}
                      className="flex-1"
                    >
                      Retry
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={this.handleReport}
                      leftIcon={<ExternalLink className="w-4 h-4" />}
                      className="flex-1"
                    >
                      Report Issue
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;


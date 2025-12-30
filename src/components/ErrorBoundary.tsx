/**
 * Error Boundary Component
 *
 * Catches JavaScript errors in component tree, logs them, and displays a fallback UI.
 * This is a React best practice for handling errors in the component tree.
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log error to console in development
    const isDev = (globalThis as { VITE_API_BASE_URL?: string }).VITE_API_BASE_URL !== undefined;
    if (isDev) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    this.setState({
      error,
      errorInfo,
    });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default fallback UI
      const isDev = (globalThis as { VITE_API_BASE_URL?: string }).VITE_API_BASE_URL !== undefined;

      return (
        <div className="min-h-screen flex items-center justify-center bg-off-white dark:bg-black p-6">
          <div className="max-w-2xl w-full">
            <div className="bg-white dark:bg-gray-900 border-l-4 border-red-500 shadow-lg rounded-lg p-8">
              <h1 className="text-3xl font-display font-bold text-black dark:text-white mb-4">
                Something went wrong
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                An unexpected error occurred. Please try refreshing the page.
              </p>

              {isDev && this.state.error && (
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white">
                    Error Details (Development Only)
                  </summary>
                  <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-auto">
                    <p className="text-sm font-mono text-red-600 dark:text-red-400 mb-2">
                      {this.state.error.toString()}
                    </p>
                    {this.state.errorInfo && (
                      <pre className="text-xs text-gray-700 dark:text-gray-300 mt-2 whitespace-pre-wrap">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    )}
                  </div>
                </details>
              )}

              <button
                onClick={() => window.location.reload()}
                className="mt-6 px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-bold uppercase tracking-widest hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors rounded"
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

export default ErrorBoundary;

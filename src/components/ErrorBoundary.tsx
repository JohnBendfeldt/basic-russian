import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application error boundary caught an unexpected error:', error, info.componentStack);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.assign('/');
    }
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <main className="section error-boundary-fallback" role="alert" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <h1>Something went wrong</h1>
          <p>An unexpected error occurred while rendering this lesson. Your saved progress is safe.</p>
          <button type="button" className="btn btn-primary" onClick={this.handleReset}>
            Return to Basic Russian Home
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

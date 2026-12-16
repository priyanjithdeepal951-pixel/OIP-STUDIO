import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Uncaught application error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060913] px-6 text-[#F8FAFC]">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0D1426] p-6 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-['Outfit'] text-xl font-semibold text-[#F8FAFC]">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            OIP STUDIO encountered a runtime error while loading your workspace.
          </p>
          <p className="mt-3 break-words rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 font-['JetBrains_Mono'] text-xs text-slate-400">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#22D3EE] px-5 py-2.5 text-sm font-semibold text-[#060913] transition-colors hover:bg-[#67E8F9] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reload Studio</span>
          </button>
        </div>
      </div>
    );
  }
}

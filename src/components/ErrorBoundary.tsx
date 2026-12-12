import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { Language } from '../data/economyData';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  lang: Language;
  onRetry?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
    this.props.onRetry?.();
  };

  render() {
    const { lang } = this.props;
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="bg-white dark:bg-slate-900 border border-[#DC143C] rounded-xl p-6 sm:p-8 text-center space-y-4"
        >
          <div className="w-11 h-11 rounded-full bg-red-50 dark:bg-red-950/40 text-[#DC143C] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
            {lang === 'en' ? 'Something went wrong loading this section' : 'यो खण्ड लोड गर्दा समस्या आयो'}
          </h3>
          <p className="text-xs text-neutral-600 dark:text-slate-400 max-w-md mx-auto">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#003893] text-white hover:bg-[#00286B] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'en' ? 'Retry' : 'पुनः प्रयास गर्नुहोस्'}</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

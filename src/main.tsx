import React, { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in SugarCraft App:', error, errorInfo);
  }

  public handleReset = () => {
    try {
      localStorage.clear();
    } catch {
      // ignore
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Something unexpected happened while loading the kitchen. Click below to reload your baking studio!';
      if (this.state.error?.message) {
        try {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed && parsed.operationType) {
            friendlyMessage =
              'Cloud sync could not complete that action. Please sign in with Google and reload the kitchen.';
          }
        } catch {
          // keep default friendly message
        }
      }

      return (
        <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-xl border border-pink-100 text-center space-y-4">
            <div className="w-16 h-16 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center mx-auto text-2xl">
              🧁
            </div>
            <h1 className="text-xl font-bold text-stone-900 font-display">
              K. K.&apos;s Café Treat Planner
            </h1>
            <p className="text-sm text-stone-600">
              {friendlyMessage}
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => window.location.reload()}
                className="w-full py-2.5 px-4 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold shadow-md transition-all text-sm cursor-pointer"
              >
                Reload Studio
              </button>
              <button
                onClick={this.handleReset}
                className="w-full py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl font-medium text-xs transition-all cursor-pointer"
              >
                Reset Saved State &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

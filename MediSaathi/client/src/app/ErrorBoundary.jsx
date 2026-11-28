import { Component } from 'react';
import { t } from '../i18n/index.js';

/** Top-level crash fallback with a Reload button. */
export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error('UI crash', error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-4 text-center">
        <h1 className="text-2xl font-bold">{t('crash.title')}</h1>
        <p className="text-muted">{t('crash.text')}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="min-h-14 rounded-xl bg-primary px-6 text-lg font-semibold text-primary-fg"
        >
          {t('common.reload')}
        </button>
      </main>
    );
  }
}

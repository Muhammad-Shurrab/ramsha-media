import { Component, type ReactNode } from 'react';

/** Last resort: a page that failed to render, or an old tab asking for files a new release replaced. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    document.getElementById('loader')?.remove();
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="wrap grid min-h-dvh place-content-center justify-items-center gap-5 text-center">
        <h1 className="h-section">تعذّر عرض الصفحة</h1>
        <p className="text-lg text-ink-2">حدّث الصفحة لتحميل آخر نسخة من الموقع.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>حدّث الصفحة</button>
      </main>
    );
  }
}

import { Component } from 'react';
export class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { console.error('RailConnect view failed', error, info.componentStack); }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div role="alert" className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center gap-4 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"><h1 className="text-2xl font-semibold">This page could not be displayed</h1><p className="text-slate-500 max-w-md">Please reload to try again. If you were making a payment, check My trips before starting another payment.</p><button className="rc-link-button" onClick={() => window.location.reload()}>Reload page</button><a href="/" className="text-sm underline">Return to home</a></div>;
  }
}

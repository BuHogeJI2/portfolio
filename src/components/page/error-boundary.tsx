import { Component, type ErrorInfo, type ReactNode } from 'react';
import styles from './error-boundary.module.css';

type ErrorBoundaryProps = { children: ReactNode };
type ErrorBoundaryState = { failed: boolean };

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Radio failed to render:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className={styles.screen}>
        <p className={styles.kicker}>BUHOGEJI FM / AIR</p>
        <h1 className={styles.title}>No signal.</h1>
        <p className={styles.text}>
          Something broke inside the radio. Try switching it off and on.
        </p>
        <button
          type="button"
          className={styles.button}
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      </main>
    );
  }
}

import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleHome = () => {
    this.setState({ hasError: false });
    window.location.assign("/");
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-dvh bg-paper text-ink flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl bg-surface border border-line p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl font-bold">
            !
          </div>
          <h1 className="text-xl font-bold tracking-tight text-ink">
            Kutilmagan xatolik yuz berdi
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-2">
            Sahifani ko'rsatishda nosozlik chiqdi. Sahifani yangilab ko'ring yoki
            bosh sahifaga qayting.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={this.handleReload}
              className="h-11 px-5 rounded-full bg-brand hover:bg-brand-deep text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Sahifani yangilash
            </button>
            <button
              type="button"
              onClick={this.handleHome}
              className="h-11 px-5 rounded-full border border-line hover:border-ink text-ink text-sm font-semibold transition-colors cursor-pointer"
            >
              Bosh sahifaga qaytish
            </button>
          </div>
        </div>
      </div>
    );
  }
}

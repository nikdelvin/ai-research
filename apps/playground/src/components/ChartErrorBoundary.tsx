import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ChartErrorBoundaryProps {
  readonly title: string
  readonly minHeightPx: number
  readonly children: ReactNode
}

interface ChartErrorBoundaryState {
  readonly hasError: boolean
  readonly message: string
}

export class ChartErrorBoundary extends Component<ChartErrorBoundaryProps, ChartErrorBoundaryState> {
  constructor(props: ChartErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error: Error): ChartErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Chart render error'
    }
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error is rendered in-place inside the fixed-height HUD frame to prevent CLS.
  }

  private readonly handleRetry = (): void => {
    this.setState({ hasError: false, message: '' })
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="flex w-full flex-col items-center justify-center gap-2 border border-error/40 bg-base-200/80 p-6 text-center"
          style={{ minHeight: `${this.props.minHeightPx}px` }}
          role="alert"
        >
          <span className="badge badge-outline badge-error badge-xs font-mono-tabular uppercase">Render Fault</span>
          <p className="text-sm font-semibold text-base-content">{this.props.title}</p>
          <p className="font-mono-tabular max-w-md text-xs text-base-content/65">{this.state.message}</p>
          <button type="button" className="btn btn-outline btn-xs mt-1" onClick={this.handleRetry}>
            Retry panel
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

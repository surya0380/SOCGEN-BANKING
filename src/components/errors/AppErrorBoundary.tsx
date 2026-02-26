import { Button, Result } from 'antd'
import type { ErrorInfo, ReactNode } from 'react'
import { Component } from 'react'
import i18n from '../../i18n'

interface AppErrorBoundaryProps {
    children: ReactNode
}

interface AppErrorBoundaryState {
    hasError: boolean
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
    state: AppErrorBoundaryState = {
        hasError: false
    }

    static getDerivedStateFromError(): AppErrorBoundaryState {
        return { hasError: true }
    }

    componentDidCatch(_error: Error, _errorInfo: ErrorInfo) { }

    handleReload = () => {
        window.location.href = '/'
    }

    render() {
        if (this.state.hasError) {
            return (
                <Result
                    status="error"
                    title={i18n.t('errorBoundary.title')}
                    subTitle={i18n.t('errorBoundary.subtitle')}
                    extra={
                        <Button type="primary" onClick={this.handleReload}>
                            {i18n.t('errorBoundary.back')}
                        </Button>
                    }
                />
            )
        }

        return this.props.children
    }
}

import { Alert, Card, Col, Row, Spin, Typography } from 'antd'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ExpensePieChart } from '../components/charts/ExpensePieChart'
import { MonthlyExpenseBarChart } from '../components/charts/MonthlyExpenseBarChart'
import { TransactionFilters } from '../components/filters/TransactionFilters'
import { useTransactions } from '../context/TransactionsContext'

const TransactionsGrid = lazy(async () => {
    const module = await import('../components/grid/TransactionsGrid')
    return { default: module.TransactionsGrid }
})

export const DashboardPage = () => {
    const { isLoading, error } = useTransactions()
    const { t } = useTranslation()
    const [showGrid, setShowGrid] = useState(false)

    useEffect(() => {
        const idleCallback = window.requestIdleCallback?.(() => setShowGrid(true))
        const fallbackTimer = window.setTimeout(() => setShowGrid(true), 120)

        return () => {
            if (idleCallback !== undefined) {
                window.cancelIdleCallback?.(idleCallback)
            }
            window.clearTimeout(fallbackTimer)
        }
    }, [])

    return (
        <>
            <header className="dashboard-header">
                <Typography.Title level={2} style={{ marginBottom: 0 }}>
                    {t('dashboard.title')}
                </Typography.Title>
                <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
                    {t('dashboard.subtitle')}
                </Typography.Paragraph>
            </header>

            {error ? <Alert type="error" showIcon message={t('dashboard.dataFetchError')} description={error} /> : null}

            <TransactionFilters />

            {isLoading ? (
                <div className="dashboard-loading">
                    <Spin size="large" />
                </div>
            ) : (
                <>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} md={10}>
                            <ExpensePieChart />
                        </Col>
                        <Col xs={24} md={14}>
                            <MonthlyExpenseBarChart />
                        </Col>
                    </Row>

                    {showGrid ? (
                        <Suspense
                            fallback={
                                <Card className="dashboard-card">
                                    <div className="grid-loading">
                                        <Spin size="large" />
                                    </div>
                                </Card>
                            }
                        >
                            <TransactionsGrid />
                        </Suspense>
                    ) : (
                        <Card className="dashboard-card">
                            <div className="grid-loading">
                                <Spin size="large" />
                            </div>
                        </Card>
                    )}
                </>
            )}
        </>
    )
}

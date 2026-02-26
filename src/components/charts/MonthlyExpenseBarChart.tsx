import { Card, Col, Drawer, Empty, Progress, Row, Space, Statistic, Table, Typography } from 'antd'
import dayjs from 'dayjs'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts'
import { useTransactions } from '../../context/TransactionsContext'
import { formatCurrency } from '../../utils/formatters'

export const MonthlyExpenseBarChart = () => {
    const { monthlyExpenses, transactions, setFilters } = useTransactions()
    const { t } = useTranslation()
    const [selectedMonth, setSelectedMonth] = useState<string | null>(null)
    const [detailsOpen, setDetailsOpen] = useState(false)

    const selectedMonthRows = useMemo(() => {
        if (!selectedMonth) {
            return []
        }

        return transactions
            .filter((row) => dayjs(row.timestamp).format('YYYY-MM') === selectedMonth)
            .sort((a, b) => dayjs(b.timestamp).valueOf() - dayjs(a.timestamp).valueOf())
    }, [selectedMonth, transactions])

    const selectedMonthTotals = useMemo(() => {
        return selectedMonthRows.reduce(
            (accumulator, row) => {
                return {
                    totalCredit: accumulator.totalCredit + row.credit,
                    totalDebit: accumulator.totalDebit + row.debit
                }
            },
            { totalCredit: 0, totalDebit: 0 }
        )
    }, [selectedMonthRows])

    const selectedMonthNetFlow = useMemo(
        () => Number((selectedMonthTotals.totalCredit - selectedMonthTotals.totalDebit).toFixed(2)),
        [selectedMonthTotals]
    )

    const selectedMonthChannelBreakdown = useMemo(() => {
        const grouped = new Map<string, number>()
        let totalDebit = 0

        for (const row of selectedMonthRows) {
            if (row.debit <= 0) {
                continue
            }
            totalDebit += row.debit
            grouped.set(row.channel, (grouped.get(row.channel) ?? 0) + row.debit)
        }

        return Array.from(grouped.entries())
            .map(([channel, amount]) => ({
                key: channel,
                channel,
                amount: Number(amount.toFixed(2)),
                share: totalDebit > 0 ? Number(((amount / totalDebit) * 100).toFixed(1)) : 0
            }))
            .sort((a, b) => b.amount - a.amount)
    }, [selectedMonthRows])

    const selectedMonthStatusBreakdown = useMemo(() => {
        const grouped = new Map<string, number>()

        for (const row of selectedMonthRows) {
            grouped.set(row.status, (grouped.get(row.status) ?? 0) + 1)
        }

        return Array.from(grouped.entries())
            .map(([status, count]) => ({
                status,
                count,
                percent: selectedMonthRows.length > 0 ? Number(((count / selectedMonthRows.length) * 100).toFixed(1)) : 0
            }))
            .sort((a, b) => b.count - a.count)
    }, [selectedMonthRows])

    const selectedMonthDailyTrend = useMemo(() => {
        const grouped = new Map<string, number>()

        for (const row of selectedMonthRows) {
            if (row.debit <= 0) {
                continue
            }
            const dayKey = dayjs(row.timestamp).format('DD MMM')
            grouped.set(dayKey, (grouped.get(dayKey) ?? 0) + row.debit)
        }

        return Array.from(grouped.entries()).map(([day, amount]) => ({
            day,
            amount: Number(amount.toFixed(2))
        }))
    }, [selectedMonthRows])

    const selectedMonthTopDebits = useMemo(() => {
        return selectedMonthRows
            .filter((row) => row.debit > 0)
            .sort((a, b) => b.debit - a.debit)
            .slice(0, 6)
            .map((row) => ({
                key: row.transactionId,
                transactionId: row.transactionId,
                customerName: row.customerName,
                category: row.category,
                debit: row.debit,
                timestamp: row.timestamp
            }))
    }, [selectedMonthRows])

    const applyMonthFilter = (month: string) => {
        const monthStart = dayjs(`${month}-01`).startOf('month').toISOString()
        const monthEnd = dayjs(`${month}-01`).endOf('month').toISOString()

        setFilters((current) => ({
            ...current,
            dateRange: [monthStart, monthEnd]
        }))
    }

    const handleBarClick = (month: string) => {
        setSelectedMonth(month)
        applyMonthFilter(month)
        setDetailsOpen(true)
    }

    const clearMonthFilter = () => {
        setSelectedMonth(null)
        setFilters((current) => ({
            ...current,
            dateRange: null
        }))
    }

    return (
        <Card
            title={t('charts.monthlyTrend.title')}
            className="dashboard-card"
            extra={
                selectedMonth ? (
                    <Typography.Link onClick={clearMonthFilter}>{t('charts.monthlyTrend.clearMonthFilter')}</Typography.Link>
                ) : null
            }
        >
            {monthlyExpenses.length === 0 ? (
                <Empty description={t('charts.monthlyTrend.noData')} />
            ) : (
                <>
                    <div className="chart-container">
                        <ResponsiveContainer>
                            <BarChart data={monthlyExpenses}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis tickFormatter={(value) => `₹${Math.round(value / 1000)}k`} />
                                <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
                                <Bar
                                    dataKey="value"
                                    radius={[8, 8, 0, 0]}
                                    onClick={(entry) => handleBarClick(String(entry?.payload?.month ?? ''))}
                                >
                                    {monthlyExpenses.map((entry) => {
                                        const isActive = selectedMonth === entry.month
                                        const isDimmed = selectedMonth !== null && !isActive

                                        return (
                                            <Cell
                                                key={entry.month}
                                                fill={isDimmed ? '#9bb4de' : '#1677ff'}
                                                fillOpacity={isDimmed ? 0.35 : 1}
                                                cursor="pointer"
                                            />
                                        )
                                    })}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <Typography.Text type="secondary" className="chart-hint">
                        {t('charts.monthlyTrend.hint')}
                    </Typography.Text>
                </>
            )}

            <Drawer
                title={selectedMonth
                    ? t('charts.monthlyTrend.drawerTitle', { month: dayjs(`${selectedMonth}-01`).format('MMMM YYYY') })
                    : t('charts.monthlyTrend.drawerFallbackTitle')}
                open={detailsOpen}
                width={760}
                onClose={() => setDetailsOpen(false)}
            >
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    <Row gutter={[12, 12]}>
                        <Col xs={12} md={6}>
                            <Statistic title={t('drawer.stats.transactions')} value={selectedMonthRows.length} />
                        </Col>
                        <Col xs={12} md={6}>
                            <Statistic title={t('drawer.stats.totalDebit')} value={selectedMonthTotals.totalDebit} formatter={(value) => formatCurrency(Number(value))} />
                        </Col>
                        <Col xs={12} md={6}>
                            <Statistic title={t('drawer.stats.totalCredit')} value={selectedMonthTotals.totalCredit} formatter={(value) => formatCurrency(Number(value))} />
                        </Col>
                        <Col xs={12} md={6}>
                            <Statistic
                                title={t('drawer.stats.netFlow')}
                                value={selectedMonthNetFlow}
                                valueStyle={{ color: selectedMonthNetFlow >= 0 ? '#1f8f5f' : '#ba3d3d' }}
                                formatter={(value) => formatCurrency(Number(value))}
                            />
                        </Col>
                    </Row>

                    <Typography.Title level={5} style={{ margin: 0 }}>
                        {t('charts.monthlyTrend.dailySpendPattern')}
                    </Typography.Title>
                    <div className="drawer-chart-container">
                        <ResponsiveContainer>
                            <LineChart data={selectedMonthDailyTrend}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="day" />
                                <YAxis tickFormatter={(value) => `₹${Math.round(value / 1000)}k`} />
                                <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
                                <Line type="monotone" dataKey="amount" stroke="#1677ff" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <Row gutter={[12, 12]}>
                        <Col xs={24} md={13}>
                            <Typography.Title level={5} style={{ marginTop: 0 }}>
                                {t('charts.monthlyTrend.channelSpendMix')}
                            </Typography.Title>
                            <Table
                                size="small"
                                rowKey="key"
                                dataSource={selectedMonthChannelBreakdown}
                                pagination={false}
                                columns={[
                                    { title: t('drawer.columns.channel'), dataIndex: 'channel' },
                                    {
                                        title: t('drawer.columns.share'),
                                        dataIndex: 'share',
                                        render: (value: number) => <Progress percent={value} size="small" />
                                    },
                                    {
                                        title: t('drawer.columns.amount'),
                                        dataIndex: 'amount',
                                        align: 'right',
                                        render: (value: number) => formatCurrency(value)
                                    }
                                ]}
                            />
                        </Col>

                        <Col xs={24} md={11}>
                            <Typography.Title level={5} style={{ marginTop: 0 }}>
                                {t('charts.monthlyTrend.statusMix')}
                            </Typography.Title>
                            <Table
                                size="small"
                                rowKey="status"
                                dataSource={selectedMonthStatusBreakdown}
                                pagination={false}
                                columns={[
                                    { title: t('drawer.columns.status'), dataIndex: 'status' },
                                    { title: t('drawer.columns.count'), dataIndex: 'count', align: 'right' },
                                    {
                                        title: t('drawer.columns.share'),
                                        dataIndex: 'percent',
                                        align: 'right',
                                        render: (value: number) => `${value}%`
                                    }
                                ]}
                            />
                        </Col>
                    </Row>

                    <Typography.Title level={5} style={{ margin: 0 }}>
                        {t('charts.monthlyTrend.topDebits')}
                    </Typography.Title>
                    <Table
                        size="small"
                        rowKey="key"
                        dataSource={selectedMonthTopDebits}
                        pagination={false}
                        columns={[
                            { title: t('drawer.columns.transactionId'), dataIndex: 'transactionId' },
                            { title: t('drawer.columns.name'), dataIndex: 'customerName' },
                            { title: t('drawer.columns.category'), dataIndex: 'category' },
                            {
                                title: t('drawer.columns.debit'),
                                dataIndex: 'debit',
                                align: 'right',
                                render: (value: number) => formatCurrency(value)
                            },
                            {
                                title: t('drawer.columns.time'),
                                dataIndex: 'timestamp',
                                render: (value: string) => dayjs(value).format('DD MMM, HH:mm')
                            }
                        ]}
                    />

                    <Typography.Text type="secondary">
                        {t('charts.monthlyTrend.drawerNote')}
                    </Typography.Text>
                </Space>
            </Drawer>
        </Card>
    )
}

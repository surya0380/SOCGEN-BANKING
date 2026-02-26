import { Card, Empty, Typography } from 'antd'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useTransactions } from '../../context/TransactionsContext'
import { formatCurrency } from '../../utils/formatters'

const colors = ['#1677ff', '#52c41a', '#faad14', '#ff7875', '#9254de', '#13c2c2', '#2f54eb', '#f759ab']

export const ExpensePieChart = () => {
    const { expenseByCategory } = useTransactions()
    const { t } = useTranslation()
    const [activeIndex, setActiveIndex] = useState<number | null>(null)

    const totalExpense = useMemo(
        () => expenseByCategory.reduce((sum, item) => sum + item.value, 0),
        [expenseByCategory]
    )

    return (
        <Card title={t('charts.expenseShare.title')} className="dashboard-card">
            {expenseByCategory.length === 0 ? (
                <Empty description={t('charts.expenseShare.noData')} />
            ) : (
                <>
                    <div className="chart-container">
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={expenseByCategory}
                                    dataKey="value"
                                    nameKey="category"
                                    innerRadius={60}
                                    outerRadius={95}
                                    onMouseEnter={(_, index) => setActiveIndex(index)}
                                    onMouseLeave={() => setActiveIndex(null)}
                                >
                                    {expenseByCategory.map((entry, index) => (
                                        <Cell
                                            key={entry.category}
                                            fill={activeIndex !== null && activeIndex !== index ? '#a6b2c4' : colors[index % colors.length]}
                                            fillOpacity={activeIndex !== null && activeIndex !== index ? 0.4 : 1}
                                            stroke={activeIndex !== null && activeIndex !== index ? '#a6b2c4' : '#ffffff'}
                                            strokeWidth={2}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="pie-legend" role="list" aria-label={t('charts.expenseShare.legendAria')}>
                        {expenseByCategory.map((item, index) => {
                            const color = colors[index % colors.length]
                            const percentage = totalExpense > 0 ? ((item.value / totalExpense) * 100).toFixed(1) : '0.0'
                            const isMuted = activeIndex !== null && activeIndex !== index

                            return (
                                <button
                                    key={item.category}
                                    type="button"
                                    className={`pie-legend__item${isMuted ? ' pie-legend__item--muted' : ''}`}
                                    title={t('charts.expenseShare.legendTooltip', {
                                        category: item.category,
                                        percentage,
                                        amount: formatCurrency(item.value)
                                    })}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onMouseLeave={() => setActiveIndex(null)}
                                    onFocus={() => setActiveIndex(index)}
                                    onBlur={() => setActiveIndex(null)}
                                >
                                    <span className="pie-legend__dot" style={{ backgroundColor: color }} />
                                    <span className="pie-legend__label">{item.category}</span>
                                </button>
                            )
                        })}
                    </div>

                    <Typography.Paragraph style={{ marginBottom: 0 }}>
                        {t('charts.expenseShare.totalCategories', { count: expenseByCategory.length })}
                    </Typography.Paragraph>
                </>
            )}
        </Card>
    )
}

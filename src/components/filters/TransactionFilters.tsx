import { Button, DatePicker, Flex, InputNumber, Select, Space, Typography } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { useTranslation } from 'react-i18next'
import { useTransactions } from '../../context/TransactionsContext'

const { RangePicker } = DatePicker

export const TransactionFilters = () => {
    const { filters, setFilters, categories, isLoading } = useTransactions()
    const { t } = useTranslation()

    const dateValue = filters.dateRange
        ? ([
            filters.dateRange[0] ? dayjs(filters.dateRange[0]) : null,
            filters.dateRange[1] ? dayjs(filters.dateRange[1]) : null
        ] as [Dayjs | null, Dayjs | null])
        : null

    return (
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Typography.Title level={4} style={{ margin: 0 }}>
                {t('filters.title')}
            </Typography.Title>
            <Flex wrap gap={12}>
                <RangePicker
                    disabled={isLoading}
                    value={dateValue}
                    onChange={(values) =>
                        setFilters((current) => ({
                            ...current,
                            dateRange: values
                                ? [values[0]?.startOf('day').toISOString() ?? null, values[1]?.endOf('day').toISOString() ?? null]
                                : null
                        }))
                    }
                />
                <InputNumber
                    disabled={isLoading}
                    placeholder={t('filters.minAmount')}
                    value={filters.minAmount ?? undefined}
                    onChange={(value) => setFilters((current) => ({ ...current, minAmount: value ?? null }))}
                />
                <InputNumber
                    disabled={isLoading}
                    placeholder={t('filters.maxAmount')}
                    value={filters.maxAmount ?? undefined}
                    onChange={(value) => setFilters((current) => ({ ...current, maxAmount: value ?? null }))}
                />
                <Select
                    disabled={isLoading}
                    style={{ width: 180 }}
                    value={filters.category}
                    options={[{ label: t('filters.allCategories'), value: 'All' }, ...categories.map((value) => ({ label: value, value }))]}
                    onChange={(value) => setFilters((current) => ({ ...current, category: value }))}
                />
                <Button
                    disabled={isLoading}
                    onClick={() =>
                        setFilters(() => ({
                            dateRange: null,
                            minAmount: null,
                            maxAmount: null,
                            category: 'All'
                        }))
                    }
                >
                    {t('filters.reset')}
                </Button>
            </Flex>
        </Space>
    )
}

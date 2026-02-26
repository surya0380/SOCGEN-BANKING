import { Button, Card, Col, Empty, Row, Space, Spin, Statistic, Typography } from 'antd'
import dayjs from 'dayjs'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColDef, IDatasource, IGetRowsParams } from 'ag-grid-community'
import { AgGridReact } from 'ag-grid-react'
import { useTransactions } from '../../context/TransactionsContext'
import { exportTransactionsToExcel, exportTransactionsToPdf } from '../../utils/exporters'
import { formatCurrency } from '../../utils/formatters'
import type { Transaction } from '../../types/transaction'

const amountForFilter = (row: Transaction) => (row.debit > 0 ? row.debit : row.credit)

export const TransactionsGrid = () => {
    const { transactions, filteredTransactions, isLoading } = useTransactions()
    const { t } = useTranslation()
    const [exportingExcel, setExportingExcel] = useState(false)
    const [exportingPdf, setExportingPdf] = useState(false)

    const handleExportExcel = async () => {
        setExportingExcel(true)
        try {
            await exportTransactionsToExcel(filteredTransactions)
        } finally {
            setExportingExcel(false)
        }
    }

    const handleExportPdf = async () => {
        setExportingPdf(true)
        try {
            await exportTransactionsToPdf(filteredTransactions)
        } finally {
            setExportingPdf(false)
        }
    }

    const defaultColDef = useMemo<ColDef<Transaction>>(
        () => ({
            flex: 1,
            minWidth: 130,
            sortable: true,
            filter: true,
            resizable: true
        }),
        []
    )

    const totalDebit = useMemo(
        () => filteredTransactions.reduce((sum, row) => sum + row.debit, 0),
        [filteredTransactions]
    )

    const totalCredit = useMemo(
        () => filteredTransactions.reduce((sum, row) => sum + row.credit, 0),
        [filteredTransactions]
    )

    const columnDefs = useMemo<ColDef<Transaction>[]>(
        () => [
            { field: 'transactionId', headerName: t('grid.columns.transactionId'), minWidth: 140 },
            { field: 'customerName', headerName: t('grid.columns.name'), minWidth: 170 },
            { field: 'category', headerName: t('grid.columns.category'), minWidth: 130 },
            {
                field: 'credit',
                headerName: t('grid.columns.credit'),
                minWidth: 120,
                valueFormatter: ({ value }) => formatCurrency(Number(value ?? 0))
            },
            {
                field: 'debit',
                headerName: t('grid.columns.debit'),
                minWidth: 120,
                valueFormatter: ({ value }) => formatCurrency(Number(value ?? 0))
            },
            {
                field: 'balance',
                headerName: t('grid.columns.balance'),
                minWidth: 140,
                valueFormatter: ({ value }) => formatCurrency(Number(value ?? 0))
            },
            {
                field: 'timestamp',
                headerName: t('grid.columns.timestamp'),
                minWidth: 180,
                valueFormatter: ({ value }) => dayjs(String(value)).format('YYYY-MM-DD HH:mm')
            },
            { field: 'status', headerName: t('grid.columns.status'), minWidth: 110 },
            { field: 'channel', headerName: t('grid.columns.channel'), minWidth: 120 },
            { field: 'reference', headerName: t('grid.columns.reference'), minWidth: 130 }
        ],
        [t]
    )

    const datasource = useMemo<IDatasource>(
        () => ({
            getRows: (params: IGetRowsParams) => {
                const page = filteredTransactions.slice(params.startRow, params.endRow)
                params.successCallback(page, filteredTransactions.length)
            }
        }),
        [filteredTransactions]
    )

    return (
        <Card
            className="dashboard-card"
            title={t('grid.title')}
            extra={
                <Space>
                    <Button loading={exportingExcel} onClick={handleExportExcel}>
                        {t('grid.exportExcel')}
                    </Button>
                    <Button type="primary" loading={exportingPdf} onClick={handleExportPdf}>
                        {t('grid.exportPdf')}
                    </Button>
                </Space>
            }
        >
            <Row gutter={12} style={{ marginBottom: 12 }}>
                <Col span={8}>
                    <Statistic title={t('grid.totalRecords')} value={filteredTransactions.length} suffix={`/ ${transactions.length}`} />
                </Col>
                <Col span={8}>
                    <Statistic title={t('grid.totalDebit')} value={totalDebit} formatter={(value) => formatCurrency(Number(value))} />
                </Col>
                <Col span={8}>
                    <Statistic title={t('grid.totalCredit')} value={totalCredit} formatter={(value) => formatCurrency(Number(value))} />
                </Col>
            </Row>

            <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
                {t('grid.infiniteHint')}
            </Typography.Paragraph>

            {isLoading ? (
                <div className="grid-loading">
                    <Spin size="large" />
                </div>
            ) : filteredTransactions.length === 0 ? (
                <Empty description={t('grid.noTransactions')} />
            ) : (
                <div className="ag-theme-quartz-dark app__grid app__grid--modern">
                    <AgGridReact<Transaction>
                        columnDefs={columnDefs}
                        defaultColDef={defaultColDef}
                        rowModelType="infinite"
                        datasource={datasource}
                        cacheBlockSize={100}
                        maxBlocksInCache={8}
                        rowBuffer={12}
                        animateRows
                        headerHeight={46}
                        rowHeight={42}
                        getRowId={({ data }) => data.transactionId}
                        isRowSelectable={({ data }) => Boolean(data && amountForFilter(data) > 0)}
                    />
                </div>
            )}
        </Card>
    )
}

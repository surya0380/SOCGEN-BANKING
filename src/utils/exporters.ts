import dayjs from 'dayjs'
import type { Transaction } from '../types/transaction'

const normalizeRows = (rows: Transaction[]) =>
    rows.map((row) => ({
        transactionId: row.transactionId,
        customerName: row.customerName,
        category: row.category,
        credit: row.credit,
        debit: row.debit,
        balance: row.balance,
        status: row.status,
        channel: row.channel,
        timestamp: dayjs(row.timestamp).format('YYYY-MM-DD HH:mm'),
        reference: row.reference
    }))

export const exportTransactionsToExcel = async (rows: Transaction[]) => {
    const [{ saveAs }, XLSX] = await Promise.all([import('file-saver'), import('xlsx')])

    const worksheet = XLSX.utils.json_to_sheet(normalizeRows(rows))
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions')
    const binary = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' })
    const blob = new Blob([binary], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
    })
    saveAs(blob, `transactions-${dayjs().format('YYYYMMDD-HHmm')}.xlsx`)
}

export const exportTransactionsToPdf = async (rows: Transaction[]) => {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

    const document = new jsPDF({ orientation: 'landscape' })
    const body = rows.map((row) => [
        row.transactionId,
        row.customerName,
        row.category,
        row.credit.toFixed(2),
        row.debit.toFixed(2),
        row.balance.toFixed(2),
        row.status,
        row.channel,
        dayjs(row.timestamp).format('YYYY-MM-DD HH:mm')
    ])

    autoTable(document, {
        head: [[
            'Transaction ID',
            'Name',
            'Category',
            'Credit',
            'Debit',
            'Balance',
            'Status',
            'Channel',
            'Timestamp'
        ]],
        body,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [22, 119, 255] }
    })

    document.save(`transactions-${dayjs().format('YYYYMMDD-HHmm')}.pdf`)
}

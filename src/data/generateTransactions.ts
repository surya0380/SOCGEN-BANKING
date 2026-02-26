import { faker } from '@faker-js/faker'
import dayjs from 'dayjs'
import type {
    Transaction,
    TransactionCategory,
    TransactionChannel,
    TransactionStatus
} from '../types/transaction'

const categories: TransactionCategory[] = [
    'Groceries',
    'Utilities',
    'Rent',
    'Travel',
    'Dining',
    'Shopping',
    'Healthcare',
    'Entertainment',
    'Investment',
    'Transfer'
]

const statuses: TransactionStatus[] = ['Completed', 'Pending', 'Failed']
const channels: TransactionChannel[] = ['Mobile App', 'Web', 'Card', 'ATM', 'Branch']

const pick = <T,>(items: T[]): T => items[faker.number.int({ min: 0, max: items.length - 1 })]

const randomAmount = (min: number, max: number) => Number(faker.finance.amount({ min, max, dec: 2 }))

export const generateTransactions = (count: number): Transaction[] => {
    faker.seed(2026)
    const rows: Transaction[] = []
    let runningBalance = 50000

    for (let index = 0; index < count; index += 1) {
        const isDebit = faker.datatype.boolean(0.72)
        const amount = randomAmount(10, 4000)
        const debit = isDebit ? amount : 0
        const credit = isDebit ? 0 : amount
        runningBalance = Number((runningBalance + credit - debit).toFixed(2))

        rows.push({
            transactionId: `TXN-${String(index + 1).padStart(6, '0')}`,
            customerName: faker.person.fullName(),
            category: pick(categories),
            credit,
            debit,
            timestamp: dayjs(faker.date.recent({ days: 365 })).toISOString(),
            balance: runningBalance,
            status: pick(statuses),
            channel: pick(channels),
            reference: faker.string.alphanumeric({ length: 12, casing: 'upper' })
        })
    }

    return rows.sort((a, b) => dayjs(b.timestamp).valueOf() - dayjs(a.timestamp).valueOf())
}

export const transactionCategories = categories

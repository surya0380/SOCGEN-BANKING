export type TransactionCategory =
    | 'Groceries'
    | 'Utilities'
    | 'Rent'
    | 'Travel'
    | 'Dining'
    | 'Shopping'
    | 'Healthcare'
    | 'Entertainment'
    | 'Investment'
    | 'Transfer'

export type TransactionStatus = 'Completed' | 'Pending' | 'Failed'
export type TransactionChannel = 'Mobile App' | 'Web' | 'Card' | 'ATM' | 'Branch'

export interface Transaction {
    transactionId: string
    customerName: string
    category: TransactionCategory
    credit: number
    debit: number
    timestamp: string
    balance: number
    status: TransactionStatus
    channel: TransactionChannel
    reference: string
}

export interface TransactionFilters {
    dateRange: [string | null, string | null] | null
    minAmount: number | null
    maxAmount: number | null
    category: TransactionCategory | 'All'
}

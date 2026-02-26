import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { transactionCategories } from '../data/generateTransactions'
import { fetchTransactions } from '../services/transactionApi'
import type { Transaction, TransactionCategory, TransactionFilters } from '../types/transaction'

interface TransactionsContextValue {
    transactions: Transaction[]
    filteredTransactions: Transaction[]
    categories: TransactionCategory[]
    filters: TransactionFilters
    setFilters: (updater: (current: TransactionFilters) => TransactionFilters) => void
    expenseByCategory: Array<{ category: string; value: number }>
    monthlyExpenses: Array<{ month: string; value: number }>
    isLoading: boolean
    error: string | null
}

const defaultFilters: TransactionFilters = {
    dateRange: null,
    minAmount: null,
    maxAmount: null,
    category: 'All'
}

const TransactionsContext = createContext<TransactionsContextValue | null>(null)

export const TransactionsProvider = ({ children }: { children: React.ReactNode }) => {
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [filters, applyFilters] = useState<TransactionFilters>(defaultFilters)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const loadTransactions = async () => {
            setIsLoading(true)
            setError(null)

            try {
                const rows = await fetchTransactions(1500)
                setTransactions(rows)
            } catch (loadError) {
                const message = loadError instanceof Error ? loadError.message : 'Unable to load transaction data'
                setError(message)
                setTransactions([])
            } finally {
                setIsLoading(false)
            }
        }

        loadTransactions()
    }, [])

    const setFilters = (updater: (current: TransactionFilters) => TransactionFilters) => {
        applyFilters((current) => updater(current))
    }

    const filteredTransactions = useMemo(() => {
        return transactions.filter((transaction) => {
            const amount = transaction.debit > 0 ? transaction.debit : transaction.credit

            if (filters.category !== 'All' && transaction.category !== filters.category) {
                return false
            }

            if (filters.minAmount !== null && amount < filters.minAmount) {
                return false
            }

            if (filters.maxAmount !== null && amount > filters.maxAmount) {
                return false
            }

            if (filters.dateRange?.[0] && dayjs(transaction.timestamp).isBefore(dayjs(filters.dateRange[0]), 'day')) {
                return false
            }

            if (filters.dateRange?.[1] && dayjs(transaction.timestamp).isAfter(dayjs(filters.dateRange[1]), 'day')) {
                return false
            }

            return true
        })
    }, [filters, transactions])

    const expenseByCategory = useMemo(() => {
        const grouped = new Map<string, number>()
        for (const row of filteredTransactions) {
            if (row.debit <= 0) {
                continue
            }
            grouped.set(row.category, (grouped.get(row.category) ?? 0) + row.debit)
        }
        return Array.from(grouped.entries())
            .map(([category, value]) => ({ category, value: Number(value.toFixed(2)) }))
            .sort((a, b) => b.value - a.value)
    }, [filteredTransactions])

    const monthlyExpenses = useMemo(() => {
        const grouped = new Map<string, number>()
        for (const row of filteredTransactions) {
            if (row.debit <= 0) {
                continue
            }
            const monthKey = dayjs(row.timestamp).format('YYYY-MM')
            grouped.set(monthKey, (grouped.get(monthKey) ?? 0) + row.debit)
        }
        return Array.from(grouped.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, value]) => ({ month, value: Number(value.toFixed(2)) }))
    }, [filteredTransactions])

    const value = useMemo<TransactionsContextValue>(
        () => ({
            transactions,
            filteredTransactions,
            categories: transactionCategories,
            filters,
            setFilters,
            expenseByCategory,
            monthlyExpenses,
            isLoading,
            error
        }),
        [transactions, filteredTransactions, filters, expenseByCategory, monthlyExpenses, isLoading, error]
    )

    return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>
}

export const useTransactions = () => {
    const context = useContext(TransactionsContext)
    if (!context) {
        throw new Error('useTransactions must be used inside TransactionsProvider')
    }
    return context
}

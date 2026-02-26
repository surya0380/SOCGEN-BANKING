import { generateTransactions } from '../data/generateTransactions'
import type { Transaction } from '../types/transaction'

const sleep = (ms: number) => new Promise((resolve) => {
    setTimeout(resolve, ms)
})

export const fetchTransactions = async (count = 1500): Promise<Transaction[]> => {
    await sleep(700)
    return generateTransactions(count)
}

import { DailySummary, ExpenseRecord, SaleTransaction } from '../types';

export function calculateDailySummary(
  sales: SaleTransaction[],
  expenses: ExpenseRecord[],
  businessDate: string
): DailySummary {
  const daySales = sales.filter((s) => s.business_date === businessDate);
  const dayExpenses = expenses.filter((e) => e.business_date === businessDate);

  let totalSales = 0;
  let totalCashSales = 0;
  let totalQrisSales = 0;
  let cashTransactionCount = 0;
  let qrisTransactionCount = 0;
  let totalItemsSold = 0;

  for (const sale of daySales) {
    totalSales += sale.total_amount;
    if (sale.payment_method === 'TUNAI') {
      totalCashSales += sale.total_amount;
      cashTransactionCount += 1;
    } else {
      totalQrisSales += sale.total_amount;
      qrisTransactionCount += 1;
    }
    for (const item of sale.items) {
      totalItemsSold += item.qty;
    }
  }

  let totalExpenses = 0;
  let cashDrawerExpenses = 0;
  let morningCapitalExpenses = 0;

  for (const exp of dayExpenses) {
    totalExpenses += exp.amount;
    if (exp.source === 'LACI_KASIR') {
      cashDrawerExpenses += exp.amount;
    } else {
      morningCapitalExpenses += exp.amount;
    }
  }

  const netProfit = totalSales - totalExpenses;
  const expectedCashInDrawer = totalCashSales - cashDrawerExpenses;

  return {
    businessDate,
    totalSales,
    totalCashSales,
    totalQrisSales,
    totalExpenses,
    cashDrawerExpenses,
    morningCapitalExpenses,
    netProfit,
    expectedCashInDrawer,
    transactionCount: daySales.length,
    cashTransactionCount,
    qrisTransactionCount,
    expenseCount: dayExpenses.length,
    totalItemsSold,
  };
}

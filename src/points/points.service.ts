import { Injectable, BadRequestException } from '@nestjs/common';
import { Transaction } from './entities/transaction.entity';
import { AddTransactionDto } from './dto/add-transaction.dto';
import { SpendPointsDto } from './dto/spend-points.dto';
import { PayerPointsDto } from './dto/payer-points.dto';

@Injectable()
export class PointsService {
  private transactions: Transaction[] = [];

  addTransaction(dto: AddTransactionDto): { message: string } {
    this.transactions.push(
      new Transaction(dto.payer, dto.points, new Date(dto.timestamp)),
    );
    return { message: 'Transaction added successfully' };
  }

  spendPoints(dto: SpendPointsDto): PayerPointsDto[] {
    const sortedTransactions = [...this.transactions].sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
    );

    const finalBalances = new Map<string, number>();
    for (const t of sortedTransactions) {
      finalBalances.set(t.payer, (finalBalances.get(t.payer) || 0) + t.points);
    }

    const totalAvailable = Array.from(finalBalances.values()).reduce(
      (sum, balance) => sum + Math.max(0, balance),
      0,
    );
    if (dto.points > totalAvailable) {
      throw new BadRequestException(
        `Insufficient points. Available: ${totalAvailable}, Requested: ${dto.points}`,
      );
    }

    const transactionIndices = new Map<Transaction, number>();
    const payerMinBalances = new Map<string, number[]>();

    sortedTransactions.forEach((t, idx) => {
      transactionIndices.set(t, idx);
      if (!payerMinBalances.has(t.payer)) {
        payerMinBalances.set(t.payer, []);
      }
    });

    for (const [payer] of finalBalances) {
      const payerTxs = sortedTransactions
        .map((t, idx) => ({ tx: t, idx }))
        .filter(({ tx }) => tx.payer === payer);

      if (payerTxs.length > 0) {
        const minBalances = new Array(sortedTransactions.length).fill(Infinity);
        let runningBalance = 0;
        const balances: number[] = [];

        for (const { tx } of payerTxs) {
          runningBalance += tx.points;
          balances.push(runningBalance);
        }

        let minFromHere = runningBalance;
        for (let i = payerTxs.length - 1; i >= 0; i--) {
          minFromHere = Math.min(minFromHere, balances[i]);
          minBalances[payerTxs[i].idx] = minFromHere;
        }

        payerMinBalances.set(payer, minBalances);
      }
    }

    const runningBalances = new Map<string, number>();
    const payerSpent = new Map<string, number>();
    const payerUsage = new Map<string, number>();
    let remainingPoints = dto.points;

    for (const transaction of sortedTransactions) {
      if (remainingPoints <= 0) break;

      const payer = transaction.payer;
      const newBalance =
        (runningBalances.get(payer) || 0) + transaction.points;
      runningBalances.set(payer, newBalance);

      if (transaction.points > 0) {
        const alreadySpent = payerSpent.get(payer) || 0;
        const minBalanceFromHere =
          payerMinBalances.get(payer)?.[transactionIndices.get(transaction)!];

        if (
          minBalanceFromHere !== undefined &&
          minBalanceFromHere !== Infinity
        ) {
          const safeToSpend = Math.max(0, minBalanceFromHere - alreadySpent);

          if (safeToSpend > 0) {
            const pointsToUse = Math.min(
              remainingPoints,
              safeToSpend,
              transaction.points,
            );

            if (pointsToUse > 0) {
              payerSpent.set(payer, alreadySpent + pointsToUse);
              remainingPoints -= pointsToUse;
              payerUsage.set(
                payer,
                (payerUsage.get(payer) || 0) + pointsToUse,
              );
            }
          }
        }
      }
    }

    this.applySpending(payerUsage);

    return Array.from(payerUsage.entries())
      .filter(([, points]) => points > 0)
      .map(([payer, points]) => ({ payer, points: -points }));
  }

  private applySpending(payerUsage: Map<string, number>): void {
    this.transactions.sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
    );

    payerUsage.forEach((pointsToDeduct, payer) => {
      let remaining = pointsToDeduct;
      for (const transaction of this.transactions) {
        if (remaining <= 0) break;
        if (transaction.payer === payer && transaction.points > 0) {
          const deduction = Math.min(remaining, transaction.points);
          transaction.points -= deduction;
          remaining -= deduction;
        }
      }
    });
  }

  getBalances(): Record<string, number> {
    const balances: Record<string, number> = {};
    for (const transaction of this.transactions) {
      balances[transaction.payer] =
        (balances[transaction.payer] || 0) + transaction.points;
    }
    return balances;
  }
}


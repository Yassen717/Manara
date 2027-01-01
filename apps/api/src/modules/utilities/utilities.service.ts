import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Bill, CitizenProfile, Transaction } from '../../common/types';
import { nextId } from '../../data/seed';
import { TransactionsStore } from '../../data/transactions.store';
import { BILLS, StoredBill, UTILITY_LABELS } from './data';

@Injectable()
export class UtilitiesService {
  listBills(citizen: CitizenProfile): Bill[] {
    return BILLS.filter((b) => b.nin === citizen.nin).map((b) => this.toPublic(b));
  }

  payBill(citizen: CitizenProfile, id: string): Bill {
    return this.processPayment(citizen, id).bill;
  }

  payBillWithTransaction(citizen: CitizenProfile, id: string): Transaction {
    const result = this.processPayment(citizen, id);
    if (!result.transaction) throw new ConflictException('Bill already paid');
    return result.transaction;
  }

  private processPayment(
    citizen: CitizenProfile,
    id: string,
  ): { bill: Bill; transaction?: Transaction } {
    const bill = BILLS.find((b) => b.id === id && b.nin === citizen.nin);
    if (!bill) throw new NotFoundException('Bill not found');
    if (bill.status === 'paid') return { bill: this.toPublic(bill) };

    bill.status = 'paid';
    const labels = UTILITY_LABELS[bill.utility];
    const transaction = TransactionsStore.add(citizen.nin, {
      id: nextId('tx'),
      type: 'debit',
      amount: bill.amount,
      currency: bill.currency,
      description: `${labels.en} bill ${bill.period}`,
      descriptionAr: `فاتورة ${labels.ar} ${bill.period}`,
      at: new Date().toISOString(),
      category: 'bill_payment',
    });
    return { bill: this.toPublic(bill), transaction };
  }

  private toPublic(b: StoredBill): Bill {
    const { nin: _nin, ...rest } = b;
    return rest;
  }
}

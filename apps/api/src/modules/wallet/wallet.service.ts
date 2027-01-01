import { Injectable, NotFoundException } from '@nestjs/common';
import { CitizenProfile, Transaction, Wallet } from '../../common/types';
import { DEMO_CITIZEN } from '../../data/seed';
import { TransactionsStore } from '../../data/transactions.store';
import { DEMO_WALLET, seedTransactions } from './data';
import { PayBillDto } from './dto/pay-bill.dto';
import { UtilitiesService } from '../utilities/utilities.service';

@Injectable()
export class WalletService {
  constructor(private readonly utilities: UtilitiesService) {}

  // Mock provider seam: swap for a real payment-rail integration later.
  getWallet(citizen: CitizenProfile): Wallet {
    if (citizen.nin !== DEMO_CITIZEN.nin) throw new NotFoundException('Wallet not found');
    return { ...DEMO_WALLET };
  }

  listTransactions(citizen: CitizenProfile): Transaction[] {
    if (citizen.nin === DEMO_CITIZEN.nin) {
      TransactionsStore.seed(citizen.nin, seedTransactions());
    }
    return TransactionsStore.all(citizen.nin);
  }

  payBill(citizen: CitizenProfile, dto: PayBillDto): Transaction {
    return this.utilities.payBillWithTransaction(citizen, dto.billId);
  }
}

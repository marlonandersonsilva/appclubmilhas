import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export interface MilesAccount {
  id: string;
  customer_id: string;
  airline_code: string;
  program_name: string;
  account_number: string;
  balance: number;
  currency: string;
  status: string;
  last_synced: Date | null;
  expiration_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

export class MilesAccountRepository {
  constructor(private pool: Pool) {}

  async getBalance(milesAccountId: string): Promise<number | null> {
    const result = await this.pool.query(
      'SELECT balance FROM miles_accounts WHERE id = $1',
      [milesAccountId]
    );
    return result.rows[0]?.balance ?? null;
  }

  async getCustomerMiles(customerId: string): Promise<MilesAccount[]> {
    const result = await this.pool.query(
      'SELECT * FROM miles_accounts WHERE customer_id = $1 AND status = $2',
      [customerId, 'active']
    );
    return result.rows;
  }

  async updateBalance(milesAccountId: string, newBalance: number): Promise<void> {
    await this.pool.query(
      'UPDATE miles_accounts SET balance = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newBalance, milesAccountId]
    );
  }

  async getTransactionHistory(milesAccountId: string, limit: number = 50): Promise<any[]> {
    const result = await this.pool.query(
      `SELECT * FROM miles_ledger
       WHERE miles_account_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [milesAccountId, limit]
    );
    return result.rows;
  }

  async recordTransaction(
    milesAccountId: string,
    customerId: string,
    type: string,
    amount: number,
    description: string,
    bookingId?: string
  ): Promise<string> {
    const id = uuidv4();
    const currentBalance = await this.getBalance(milesAccountId);
    const newBalance = currentBalance ? currentBalance - amount : 0;

    await this.pool.query(
      `INSERT INTO miles_ledger
       (id, miles_account_id, customer_id, booking_id, transaction_type, amount, balance_before, balance_after, description, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)`,
      [
        id,
        milesAccountId,
        customerId,
        bookingId,
        type,
        amount,
        currentBalance,
        newBalance,
        description,
        'completed'
      ]
    );

    await this.updateBalance(milesAccountId, newBalance);
    return id;
  }

  async checkExpiration(customerId: string): Promise<MilesAccount[]> {
    const result = await this.pool.query(
      `SELECT * FROM miles_accounts
       WHERE customer_id = $1
       AND expiration_date IS NOT NULL
       AND expiration_date < CURRENT_DATE`,
      [customerId]
    );
    return result.rows;
  }
}

import { Router, Request, Response } from 'express';
import { Pool } from 'pg';
import { MilesAccountRepository } from '../models/milesAccount';
import pino from 'pino';

const logger = pino();

export function createMilesRouter(pool: Pool): Router {
  const router = Router();
  const milesRepo = new MilesAccountRepository(pool);

  // Get customer miles balance
  router.get('/balance/:customerId', async (req: Request, res: Response) => {
    try {
      const { customerId } = req.params;
      const accounts = await milesRepo.getCustomerMiles(customerId);

      const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

      res.json({
        customerId,
        totalBalance,
        accounts: accounts.map(acc => ({
          id: acc.id,
          airlineCode: acc.airline_code,
          programName: acc.program_name,
          balance: acc.balance,
          expirationDate: acc.expiration_date,
        })),
      });
    } catch (error) {
      logger.error('Error fetching miles balance:', error);
      res.status(500).json({ error: 'Failed to fetch miles balance' });
    }
  });

  // Get miles account details
  router.get('/account/:milesAccountId', async (req: Request, res: Response) => {
    try {
      const { milesAccountId } = req.params;
      const balance = await milesRepo.getBalance(milesAccountId);

      if (balance === null) {
        return res.status(404).json({ error: 'Miles account not found' });
      }

      res.json({
        milesAccountId,
        balance,
      });
    } catch (error) {
      logger.error('Error fetching account details:', error);
      res.status(500).json({ error: 'Failed to fetch account details' });
    }
  });

  // Get transaction history
  router.get('/transactions/:milesAccountId', async (req: Request, res: Response) => {
    try {
      const { milesAccountId } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;

      const transactions = await milesRepo.getTransactionHistory(milesAccountId, limit);

      res.json({
        milesAccountId,
        transactionCount: transactions.length,
        transactions: transactions.map(t => ({
          id: t.id,
          type: t.transaction_type,
          amount: t.amount,
          balanceBefore: t.balance_before,
          balanceAfter: t.balance_after,
          description: t.description,
          timestamp: t.created_at,
        })),
      });
    } catch (error) {
      logger.error('Error fetching transaction history:', error);
      res.status(500).json({ error: 'Failed to fetch transaction history' });
    }
  });

  // Redeem miles
  router.post('/redeem', async (req: Request, res: Response) => {
    try {
      const { milesAccountId, customerId, amount, bookingId, description } = req.body;

      if (!milesAccountId || !customerId || !amount) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const transactionId = await milesRepo.recordTransaction(
        milesAccountId,
        customerId,
        'redemption',
        amount,
        description || 'Flight booking redemption',
        bookingId
      );

      res.status(201).json({
        transactionId,
        message: 'Miles redeemed successfully',
      });
    } catch (error) {
      logger.error('Error redeeming miles:', error);
      res.status(500).json({ error: 'Failed to redeem miles' });
    }
  });

  // Credit miles
  router.post('/credit', async (req: Request, res: Response) => {
    try {
      const { milesAccountId, customerId, amount, description } = req.body;

      if (!milesAccountId || !customerId || !amount) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const transactionId = await milesRepo.recordTransaction(
        milesAccountId,
        customerId,
        'credit',
        -amount, // Negative for adding miles
        description || 'Miles credit'
      );

      res.status(201).json({
        transactionId,
        message: 'Miles credited successfully',
      });
    } catch (error) {
      logger.error('Error crediting miles:', error);
      res.status(500).json({ error: 'Failed to credit miles' });
    }
  });

  // Check expirations
  router.get('/expirations/:customerId', async (req: Request, res: Response) => {
    try {
      const { customerId } = req.params;
      const expiringAccounts = await milesRepo.checkExpiration(customerId);

      res.json({
        customerId,
        expiringAccountCount: expiringAccounts.length,
        expiringAccounts: expiringAccounts.map(acc => ({
          id: acc.id,
          airlineCode: acc.airline_code,
          programName: acc.program_name,
          balance: acc.balance,
          expirationDate: acc.expiration_date,
        })),
      });
    } catch (error) {
      logger.error('Error checking expirations:', error);
      res.status(500).json({ error: 'Failed to check expirations' });
    }
  });

  // Health check
  router.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'miles-service' });
  });

  return router;
}

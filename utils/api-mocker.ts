import { Page, Route } from '@playwright/test';
import { TransferSuccessResponse, TransferErrorResponse, AccountBalanceResponse, TransactionDetailsResponse } from '../types/api.types';

/**
 * API Mocking Utilities
 * Provides functions to intercept and mock API responses
 */

export class ApiMocker {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Mock successful transfer response
   */
  async mockSuccessfulTransfer(amount: number): Promise<void> {
    await this.page.route('**/transactions', async (route: Route) => {
      if (route.request().method() === 'POST') {
        const response: TransferSuccessResponse = {
          transaction_id: `TXN${Math.floor(Math.random() * 1000000)}`,
          success: true,
          new_balance: 1500.75 - amount,
          timestamp: new Date().toISOString(),
        };
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(response),
        });
      } else {
        await route.continue();
      }
    });
  }

  /**
   * Mock insufficient funds error
   */
  async mockInsufficientFundsError(): Promise<void> {
    await this.page.route('**/transactions', async (route: Route) => {
      if (route.request().method() === 'POST') {
        const response: TransferErrorResponse = {
          success: false,
          error: 'Insufficient funds',
          current_balance: 50.0,
        };
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify(response),
        });
      } else {
        await route.continue();
      }
    });
  }

  /**
   * Mock account balance response
   */
  async mockAccountBalance(accountId: string, balance: number): Promise<void> {
    await this.page.route(`**/accounts/${accountId}/balance`, async (route: Route) => {
      const response: AccountBalanceResponse = {
        account_id: accountId,
        balance: balance,
        currency: 'USD',
        last_updated: new Date().toISOString(),
      };
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(response),
      });
    });
  }

  /**
   * Mock transaction details response
   */
  async mockTransactionDetails(transactionId: string): Promise<void> {
    await this.page.route(`**/transactions/${transactionId}`, async (route: Route) => {
      const response: TransactionDetailsResponse = {
        transaction_id: transactionId,
        from_account: 'ACC001',
        to_account: 'ACC002',
        amount: 100.5,
        currency: 'USD',
        status: 'completed',
        timestamp: new Date().toISOString(),
      };
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(response),
      });
    });
  }

  /**
   * Mock network error
   */
  async mockNetworkError(): Promise<void> {
    await this.page.route('**/transactions', async (route: Route) => {
      await route.abort('failed');
    });
  }

  /**
   * Clear all route mocks
   */
  async clearMocks(): Promise<void> {
    await this.page.unrouteAll();
  }
}

/**
 * Test Helpers
 */

export class TestHelpers {
  /**
   * Generate random transaction ID
   */
  static generateTransactionId(): string {
    return `TXN${Math.floor(Math.random() * 1000000)}`;
  }

  /**
   * Generate random account ID
   */
  static generateAccountId(): string {
    return `ACC${Math.floor(Math.random() * 1000)}`;
  }

  /**
   * Format currency amount
   */
  static formatCurrency(amount: number, currency: string = 'USD'): string {
    return `${currency} ${amount.toFixed(2)}`;
  }

  /**
   * Parse currency string to number
   */
  static parseCurrency(currencyString: string): number {
    return parseFloat(currencyString.replace(/[^0-9.-]+/g, ''));
  }

  /**
   * Wait for specified time
   */
  static async wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Generate current ISO timestamp
   */
  static getCurrentTimestamp(): string {
    return new Date().toISOString();
  }

  /**
   * Validate transaction ID format
   */
  static isValidTransactionId(transactionId: string): boolean {
    return /^TXN\d+/.test(transactionId);
  }

  /**
   * Validate account ID format
   */
  static isValidAccountId(accountId: string): boolean {
    return /^ACC\d+/.test(accountId);
  }
}
import { test as base, expect, APIRequestContext } from '@playwright/test';
import { FundTransferPage } from '../pages/fund-transfer.page';
import { TransferSuccessResponse, TransferErrorResponse, AccountBalanceResponse } from '../types/api.types';

/**
 * Custom fixtures extending Playwright's base test
 * Provides reusable components and assertion helpers
 */

type CustomFixtures = {
  fundTransferPage: FundTransferPage;
  apiContext: APIRequestContext;
  assertionHelpers: AssertionHelpers;
};

export const test = base.extend<CustomFixtures>({
  // Page Object fixture
  fundTransferPage: async ({ page }, use) => {
    const fundTransferPage = new FundTransferPage(page);
    await fundTransferPage.navigate();
    await use(fundTransferPage);
  },

  // API Context fixture
  apiContext: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: 'http://localhost:3000/banking',
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
      },
    });
    await use(context);
    await context.dispose();
  },

  // Custom assertion helpers fixture
  assertionHelpers: async ({}, use) => {
    await use(new AssertionHelpers());
  },
});

/**
 * Custom assertion helpers with proper TypeScript typing
 */
export class AssertionHelpers {
  /**
   * Assert successful transfer response
   */
  assertSuccessfulTransfer(response: TransferSuccessResponse, expectedAmount: number): void {
    expect(response.success).toBe(true);
    expect(response.transaction_id).toMatch(/^TXN\d+/);
    expect(response.new_balance).toBeGreaterThanOrEqual(0);
    expect(response.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/);
    expect(typeof response.new_balance).toBe('number');
  }

  /**
   * Assert error transfer response
   */
  assertErrorTransfer(response: TransferErrorResponse, expectedError: string): void {
    expect(response.success).toBe(false);
    expect(response.error).toBe(expectedError);
    expect(response.current_balance).toBeGreaterThanOrEqual(0);
  }

  /**
   * Assert account balance response
   */
  assertAccountBalance(response: AccountBalanceResponse, accountId: string): void {
    expect(response.account_id).toBe(accountId);
    expect(response.balance).toBeGreaterThanOrEqual(0);
    expect(['USD', 'EUR', 'GBP']).toContain(response.currency);
    expect(response.last_updated).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/);
  }

  /**
   * Assert transaction ID format
   */
  assertTransactionIdFormat(transactionId: string): void {
    expect(transactionId).toMatch(/^TXN\d+/);
    expect(transactionId.length).toBeGreaterThan(3);
  }

  /**
   * Assert amount format (2 decimal places)
   */
  assertAmountFormat(amount: number): void {
    expect(amount).toBeGreaterThan(0);
    const decimalPlaces = (amount.toString().split('.')[1] || '').length;
    expect(decimalPlaces).toBeLessThanOrEqual(2);
  }

  /**
   * Assert currency is valid
   */
  assertValidCurrency(currency: string): void {
    expect(['USD', 'EUR', 'GBP']).toContain(currency);
  }

  /**
   * Assert API response status
   */
  assertResponseStatus(statusCode: number, expectedStatus: number): void {
    expect(statusCode).toBe(expectedStatus);
  }

  /**
   * Assert error message visibility in UI
   */
  async assertErrorMessageVisible(errorText: string, errorElement: any): Promise<void> {
    await expect(errorElement).toBeVisible();
    await expect(errorElement).toHaveText(errorText);
  }

  /**
   * Assert form field validation
   */
  async assertFormFieldError(fieldError: any, expectedMessage: string): Promise<void> {
    await expect(fieldError).toBeVisible();
    await expect(fieldError).toContainText(expectedMessage);
  }

  /**
   * Assert balance has decreased after transfer
   */
  assertBalanceDecreased(initialBalance: number, newBalance: number, amount: number): void {
    const expectedBalance = initialBalance - amount;
    expect(newBalance).toBeCloseTo(expectedBalance, 2);
  }
}

export { expect };
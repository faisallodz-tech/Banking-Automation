import { test, expect } from '../../fixtures/test-fixtures';
import { TransferRequest, TransferSuccessResponse, TransferErrorResponse, AccountBalanceResponse } from '../../types/api.types';
import { TestDataFactory } from '../../test-data/test-data-factory';

/**
 * API Tests for Online Banking Fund Transfer
 * Tests cover: successful transfers, error handling, and account balance validation
 */

test.describe('API Tests - Fund Transfer', () => {
  const baseURL = 'https://api.example.com/banking';

  test.describe('POST /transactions - Initiate Fund Transfer', () => {
    test('should successfully transfer funds between accounts', async ({ apiContext, assertionHelpers }) => {
      // Arrange
      const transferRequest: TransferRequest = TestDataFactory.validTransfer();

      // Act
      const response = await apiContext.post('/transactions', {
        data: transferRequest,
      });

      // Assert
      expect(response.ok()).toBeTruthy();
      assertionHelpers.assertResponseStatus(response.status(), 200);

      const responseBody = (await response.json()) as TransferSuccessResponse;
      assertionHelpers.assertSuccessfulTransfer(responseBody, transferRequest.amount);

      // Verify response structure
      expect(responseBody.transaction_id).toBeDefined();
      expect(responseBody.success).toBe(true);
      expect(responseBody.new_balance).toBeDefined();
      expect(responseBody.timestamp).toBeDefined();
    });

    test('should handle transfer with insufficient funds', async ({ apiContext, assertionHelpers }) => {
      // Arrange
      const transferRequest: TransferRequest = TestDataFactory.insufficientFundsTransfer();

      // Act
      const response = await apiContext.post('/transactions', {
        data: transferRequest,
      });

      // Assert
      assertionHelpers.assertResponseStatus(response.status(), 400);

      const responseBody = (await response.json()) as TransferErrorResponse;
      assertionHelpers.assertErrorTransfer(responseBody, 'Insufficient funds');

      // Verify error response structure
      expect(responseBody.success).toBe(false);
      expect(responseBody.error).toBe('Insufficient funds');
      expect(responseBody.current_balance).toBeDefined();
      expect(responseBody.current_balance).toBeGreaterThanOrEqual(0);
    });

    test('should successfully transfer with EUR currency', async ({ apiContext, assertionHelpers }) => {
      // Arrange
      const transferRequest: TransferRequest = TestDataFactory.validTransferEUR();

      // Act
      const response = await apiContext.post('/transactions', {
        data: transferRequest,
      });

      // Assert
      expect(response.ok()).toBeTruthy();
      const responseBody = (await response.json()) as TransferSuccessResponse;

      assertionHelpers.assertSuccessfulTransfer(responseBody, transferRequest.amount);
      expect(responseBody.success).toBe(true);
    });

    test('should successfully transfer with GBP currency', async ({ apiContext, assertionHelpers }) => {
      // Arrange
      const transferRequest: TransferRequest = TestDataFactory.validTransferGBP();

      // Act
      const response = await apiContext.post('/transactions', {
        data: transferRequest,
      });

      // Assert
      expect(response.ok()).toBeTruthy();
      const responseBody = (await response.json()) as TransferSuccessResponse;

      assertionHelpers.assertSuccessfulTransfer(responseBody, transferRequest.amount);
      expect(responseBody.success).toBe(true);
    });

    test('should validate transaction ID format in response', async ({ apiContext, assertionHelpers }) => {
      // Arrange
      const transferRequest: TransferRequest = TestDataFactory.validTransfer();

      // Act
      const response = await apiContext.post('/transactions', {
        data: transferRequest,
      });

      // Assert
      const responseBody = (await response.json()) as TransferSuccessResponse;
      assertionHelpers.assertTransactionIdFormat(responseBody.transaction_id);
    });
  });

  test.describe('GET /accounts/{account_id}/balance - Get Account Balance', () => {
    test('should fetch account balance successfully', async ({ apiContext, assertionHelpers }) => {
      // Arrange
      const accountId = 'ACC001';

      // Act
      const response = await apiContext.get(`/accounts/${accountId}/balance`);

      // Assert
      expect(response.ok()).toBeTruthy();
      assertionHelpers.assertResponseStatus(response.status(), 200);

      const responseBody = (await response.json()) as AccountBalanceResponse;
      assertionHelpers.assertAccountBalance(responseBody, accountId);

      // Verify response structure
      expect(responseBody.account_id).toBe(accountId);
      expect(responseBody.balance).toBeGreaterThanOrEqual(0);
      expect(responseBody.currency).toBeDefined();
      expect(responseBody.last_updated).toBeDefined();
    });

    test('should validate balance currency format', async ({ apiContext, assertionHelpers }) => {
      // Arrange
      const accountId = 'ACC001';

      // Act
      const response = await apiContext.get(`/accounts/${accountId}/balance`);

      // Assert
      const responseBody = (await response.json()) as AccountBalanceResponse;
      assertionHelpers.assertValidCurrency(responseBody.currency);
    });

    test('should validate balance is non-negative', async ({ apiContext }) => {
      // Arrange
      const accountId = 'ACC001';

      // Act
      const response = await apiContext.get(`/accounts/${accountId}/balance`);

      // Assert
      const responseBody = (await response.json()) as AccountBalanceResponse;
      expect(responseBody.balance).toBeGreaterThanOrEqual(0);
    });
  });

  test.describe('GET /transactions/{transaction_id} - Get Transaction Details', () => {
    test('should fetch transaction details successfully', async ({ apiContext, assertionHelpers }) => {
      // Arrange
      const transactionId = 'TXN123456';

      // Act
      const response = await apiContext.get(`/transactions/${transactionId}`);

      // Assert
      expect(response.ok()).toBeTruthy();
      assertionHelpers.assertResponseStatus(response.status(), 200);

      const responseBody = await response.json();

      // Verify response structure
      expect(responseBody.transaction_id).toBe(transactionId);
      expect(responseBody.from_account).toBeDefined();
      expect(responseBody.to_account).toBeDefined();
      expect(responseBody.amount).toBeGreaterThan(0);
      expect(responseBody.currency).toBeDefined();
      expect(responseBody.status).toBeDefined();
      expect(responseBody.timestamp).toBeDefined();
    });

    test('should validate transaction status values', async ({ apiContext }) => {
      // Arrange
      const transactionId = 'TXN123456';

      // Act
      const response = await apiContext.get(`/transactions/${transactionId}`);

      // Assert
      const responseBody = await response.json();
      expect(['completed', 'pending', 'failed']).toContain(responseBody.status);
    });
  });
});
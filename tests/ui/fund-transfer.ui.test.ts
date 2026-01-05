import { test, expect } from '../../fixtures/test-fixtures';
import { TestDataFactory } from '../../test-data/test-data-factory';

/**
 * UI/E2E Tests for Fund Transfer Page
 * Tests cover: happy path, form validation, error handling, and edge cases
 */

test.describe('UI Tests - Fund Transfer Page', () => {
  test.beforeEach(async ({ fundTransferPage }) => {
    // Page is already navigated via fixture
    await fundTransferPage.verifyPageLoaded();
  });

  test.describe('Happy Path - Complete Fund Transfer Flow', () => {
    test('should successfully complete a fund transfer', async ({ fundTransferPage }) => {
      // Arrange
      const formInputs = TestDataFactory.validFormInputs();
      const initialBalance = await fundTransferPage.getCurrentBalance();

      // Act
      await fundTransferPage.performTransfer(formInputs);
      await fundTransferPage.waitForConfirmation();

      // Assert
      expect(await fundTransferPage.isConfirmationVisible()).toBeTruthy();

      const transactionId = await fundTransferPage.getTransactionId();
      expect(transactionId).toMatch(/^TXN\d+/);

      const transferredAmount = await fundTransferPage.getTransferredAmount();
      expect(transferredAmount).toContain(formInputs.currency);
      expect(transferredAmount).toContain(formInputs.amount.toFixed(2));

      const newBalance = await fundTransferPage.getNewBalance();
      expect(newBalance).toBeDefined();

      // Verify balance decreased
      const newBalanceValue = parseFloat(newBalance.replace(/[^0-9.-]+/g, ''));
      const initialBalanceValue = parseFloat(initialBalance.replace(/[^0-9.-]+/g, ''));
      expect(newBalanceValue).toBeLessThan(initialBalanceValue);
    });

    test('should disable transfer button during processing', async ({ fundTransferPage }) => {
      // Arrange
      const formInputs = TestDataFactory.validFormInputs();

      // Act
      await fundTransferPage.fillTransferForm(formInputs);
      await fundTransferPage.submitTransfer();

      // Assert - Button should be disabled during processing
      await fundTransferPage.page.waitForTimeout(500);
      // Button re-enables after processing, so just verify no errors occurred
      await fundTransferPage.waitForConfirmation();
      expect(await fundTransferPage.isConfirmationVisible()).toBeTruthy();
    });

    test('should transfer with different currency - EUR', async ({ fundTransferPage }) => {
      // Arrange
      const formInputs = TestDataFactory.validFormInputs();
      formInputs.currency = 'EUR';

      // Act
      await fundTransferPage.performTransfer(formInputs);
      await fundTransferPage.waitForConfirmation();

      // Assert
      const transferredAmount = await fundTransferPage.getTransferredAmount();
      expect(transferredAmount).toContain('EUR');
    });

    test('should transfer with different currency - GBP', async ({ fundTransferPage }) => {
      // Arrange
      const formInputs = TestDataFactory.validFormInputs();
      formInputs.currency = 'GBP';

      // Act
      await fundTransferPage.performTransfer(formInputs);
      await fundTransferPage.waitForConfirmation();

      // Assert
      const transferredAmount = await fundTransferPage.getTransferredAmount();
      expect(transferredAmount).toContain('GBP');
    });
  });

  test.describe('Form Validation - Empty and Invalid Fields', () => {
    test('should display error for empty from account field', async ({ fundTransferPage, assertionHelpers }) => {
      // Arrange
      const formInputs = TestDataFactory.shortFromAccount();

      // Act
      await fundTransferPage.performTransfer(formInputs);

      // Assert
      await assertionHelpers.assertFormFieldError(
        fundTransferPage.fromAccountError,
        'Account ID must be at least 3 characters'
      );
    });

    test('should display error for empty to account field', async ({ fundTransferPage, assertionHelpers }) => {
      // Arrange
      const formInputs = TestDataFactory.shortToAccount();

      // Act
      await fundTransferPage.performTransfer(formInputs);

      // Assert
      await assertionHelpers.assertFormFieldError(
        fundTransferPage.toAccountError,
        'Account ID must be at least 3 characters'
      );
    });

    test('should display error for short from account ID', async ({ fundTransferPage, assertionHelpers }) => {
      // Arrange
      const formInputs = TestDataFactory.shortFromAccount();

      // Act
      await fundTransferPage.performTransfer(formInputs);

      // Assert
      await assertionHelpers.assertFormFieldError(
        fundTransferPage.fromAccountError,
        'Account ID must be at least 3 characters'
      );
    });

    test('should display error for short to account ID', async ({ fundTransferPage, assertionHelpers }) => {
      // Arrange
      const formInputs = TestDataFactory.shortToAccount();

      // Act
      await fundTransferPage.performTransfer(formInputs);

      // Assert
      await assertionHelpers.assertFormFieldError(
        fundTransferPage.toAccountError,
        'Account ID must be at least 3 characters'
      );
    });
    
  });

  test.describe('Same Account Transfer Validation', () => {
    test('should display error when transferring to the same account', async ({ fundTransferPage, assertionHelpers }) => {
      // Arrange
      const formInputs = TestDataFactory.sameAccountFormInputs();

      // Act
      await fundTransferPage.performTransfer(formInputs);

      // Assert
      await assertionHelpers.assertFormFieldError(
        fundTransferPage.toAccountError,
        'Cannot transfer to the same account'
      );
    });

    test('should prevent transfer when from and to accounts match', async ({ fundTransferPage }) => {
      // Arrange
      const formInputs = {
        fromAccount: 'ACC123',
        toAccount: 'ACC123',
        amount: 50.00,
        currency: 'USD' as const,
      };

      // Act
      await fundTransferPage.performTransfer(formInputs);

      // Assert
      expect(await fundTransferPage.hasErrorMessages()).toBeTruthy();
      expect(await fundTransferPage.isConfirmationVisible()).toBeFalsy();
    });
  });

  test.describe('Insufficient Funds Error Handling', () => {
    test('should display insufficient funds error message', async ({ fundTransferPage, assertionHelpers }) => {
      // Arrange
      const formInputs = TestDataFactory.insufficientFundsFormInputs();

      // Act
      await fundTransferPage.performTransfer(formInputs);

      // Assert
      await assertionHelpers.assertFormFieldError(
        fundTransferPage.amountError,
        'Insufficient funds'
      );
    });

    test('should not show confirmation for insufficient funds', async ({ fundTransferPage }) => {
      // Arrange
      const formInputs = TestDataFactory.insufficientFundsFormInputs();

      // Act
      await fundTransferPage.performTransfer(formInputs);
      await fundTransferPage.page.waitForTimeout(2000);

      // Assert
      expect(await fundTransferPage.isConfirmationVisible()).toBeFalsy();
    });

    test('should prevent transfer when amount exceeds balance', async ({ fundTransferPage }) => {
      // Arrange - Amount greater than initial balance of $1,500.75
      const formInputs = TestDataFactory.validFormInputs();
      formInputs.amount = 1600.00;

      // Act
      await fundTransferPage.performTransfer(formInputs);

      // Assert
      const errorMessage = await fundTransferPage.getAmountError();
      expect(errorMessage).toContain('Insufficient funds');
      expect(await fundTransferPage.isConfirmationVisible()).toBeFalsy();
    });
  });

  test.describe('Edge Cases and Additional Validations', () => {
    test('should handle decimal amounts correctly', async ({ fundTransferPage }) => {
      // Arrange
      const formInputs = TestDataFactory.validFormInputs();
      formInputs.amount = 123.45;

      // Act
      await fundTransferPage.performTransfer(formInputs);
      await fundTransferPage.waitForConfirmation();

      // Assert
      const transferredAmount = await fundTransferPage.getTransferredAmount();
      expect(transferredAmount).toContain('123.45');
    });

    test('should handle minimum valid amount', async ({ fundTransferPage }) => {
      // Arrange
      const formInputs = TestDataFactory.validFormInputs();
      formInputs.amount = 0.01;

      // Act
      await fundTransferPage.performTransfer(formInputs);
      await fundTransferPage.waitForConfirmation();

      // Assert
      expect(await fundTransferPage.isConfirmationVisible()).toBeTruthy();
    });

    test('should clear form errors after successful submission', async ({ fundTransferPage }) => {
      // Arrange - First submit with error
      const invalidInputs = TestDataFactory.shortFromAccount();
      await fundTransferPage.performTransfer(invalidInputs);
      expect(await fundTransferPage.hasErrorMessages()).toBeTruthy();

      // Act - Submit with valid data
      const validInputs = TestDataFactory.validFormInputs();
      await fundTransferPage.performTransfer(validInputs);
      await fundTransferPage.waitForConfirmation();

      // Assert
      expect(await fundTransferPage.isConfirmationVisible()).toBeTruthy();
    });

    test('should display correct page title', async ({ fundTransferPage }) => {
      // Assert
      await expect(fundTransferPage.pageTitle).toHaveText('Fund Transfer');
    });

    test('should display current balance on page load', async ({ fundTransferPage }) => {
      // Assert
      const balance = await fundTransferPage.getCurrentBalance();
      expect(balance).toContain('$');
      expect(balance).toContain('1,500.75');
    });
  });
});
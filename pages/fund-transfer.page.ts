import { Page, Locator } from '@playwright/test';
import { FormInputs } from '../types/api.types';
import path from 'path';

/**
 * Page Object Model for Fund Transfer Page
 * Encapsulates all page interactions and element locators
 */
export class FundTransferPage {
  readonly page: Page;

  // Locators
  readonly pageTitle: Locator;
  readonly currentBalanceDisplay: Locator;
  readonly fromAccountInput: Locator;
  readonly toAccountInput: Locator;
  readonly amountInput: Locator;
  readonly currencySelect: Locator;
  readonly transferButton: Locator;
  readonly loadingMessage: Locator;
  readonly confirmationMessage: Locator;
  readonly transactionIdText: Locator;
  readonly transferredAmountText: Locator;
  readonly newBalanceText: Locator;

  // Error message locators
  readonly fromAccountError: Locator;
  readonly toAccountError: Locator;
  readonly amountError: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators
    this.pageTitle = page.locator('h1');
    this.currentBalanceDisplay = page.locator('#currentBalance');
    this.fromAccountInput = page.locator('#fromAccount');
    this.toAccountInput = page.locator('#toAccount');
    this.amountInput = page.locator('#amount');
    this.currencySelect = page.locator('#currency');
    this.transferButton = page.locator('#transferButton');
    this.loadingMessage = page.locator('#loadingMessage');
    this.confirmationMessage = page.locator('#confirmationMessage');
    this.transactionIdText = page.locator('#transactionId');
    this.transferredAmountText = page.locator('#transferredAmount');
    this.newBalanceText = page.locator('#newBalance');

    // Error locators
    this.fromAccountError = page.locator('#fromAccountError');
    this.toAccountError = page.locator('#toAccountError');
    this.amountError = page.locator('#amountError');
  }

  /**
   * Navigate to the fund transfer page
   */
  async navigate(): Promise<void> {
    const htmlPath = path.join(process.cwd(), 'fund-transfer.html');
    await this.page.goto(`file://${htmlPath}`);
  }

  /**
   * Get current balance value
   */
  async getCurrentBalance(): Promise<string> {
    return await this.currentBalanceDisplay.textContent() || '';
  }

  /**
   * Fill the transfer form
   */
  async fillTransferForm(inputs: FormInputs): Promise<void> {
    await this.fromAccountInput.fill(inputs.fromAccount);
    await this.toAccountInput.fill(inputs.toAccount);
    await this.amountInput.fill(inputs.amount.toString());
    await this.currencySelect.selectOption(inputs.currency);
  }

  /**
   * Submit the transfer form
   */
  async submitTransfer(): Promise<void> {
    await this.transferButton.click();
  }

  /**
   * Fill form and submit
   */
  async performTransfer(inputs: FormInputs): Promise<void> {
    await this.fillTransferForm(inputs);
    await this.submitTransfer();
  }

  /**
   * Wait for confirmation message to appear
   */
  async waitForConfirmation(): Promise<void> {
    await this.confirmationMessage.waitFor({ state: 'visible', timeout: 3000 });
  }

  /**
   * Get transaction ID from confirmation
   */
  async getTransactionId(): Promise<string> {
    return await this.transactionIdText.textContent() || '';
  }

  /**
   * Get transferred amount from confirmation
   */
  async getTransferredAmount(): Promise<string> {
    return await this.transferredAmountText.textContent() || '';
  }

  /**
   * Get new balance from confirmation
   */
  async getNewBalance(): Promise<string> {
    return await this.newBalanceText.textContent() || '';
  }

  /**
   * Check if confirmation message is visible
   */
  async isConfirmationVisible(): Promise<boolean> {
    return await this.confirmationMessage.isVisible();
  }

  /**
   * Check if loading indicator is visible
   */
  async isLoadingVisible(): Promise<boolean> {
    return await this.loadingMessage.isVisible();
  }

  /**
   * Check if transfer button is disabled
   */
  async isTransferButtonDisabled(): Promise<boolean> {
    return await this.transferButton.isDisabled();
  }

  /**
   * Get error message for from account field
   */
  async getFromAccountError(): Promise<string> {
    return await this.fromAccountError.textContent() || '';
  }

  /**
   * Get error message for to account field
   */
  async getToAccountError(): Promise<string> {
    return await this.toAccountError.textContent() || '';
  }

  /**
   * Get error message for amount field
   */
  async getAmountError(): Promise<string> {
    return await this.amountError.textContent() || '';
  }

  /**
   * Check if any error messages are visible
   */
  async hasErrorMessages(): Promise<boolean> {
    const fromError = await this.fromAccountError.isVisible();
    const toError = await this.toAccountError.isVisible();
    const amountError = await this.amountError.isVisible();
    return fromError || toError || amountError;
  }

  /**
   * Clear all form fields
   */
  async clearForm(): Promise<void> {
    await this.fromAccountInput.clear();
    await this.toAccountInput.clear();
    await this.amountInput.clear();
  }

  /**
   * Verify page is loaded
   */
  async verifyPageLoaded(): Promise<void> {
    await this.pageTitle.waitFor({ state: 'visible' });
    await this.transferButton.waitFor({ state: 'visible' });
  }
}
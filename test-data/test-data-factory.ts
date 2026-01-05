import { TransferRequest, Currency, FormInputs } from '../types/api.types';

/**
 * Test Data Factory with Builder Pattern
 * Provides flexible test data generation for fund transfer scenarios
 */

export class TransferRequestBuilder {
  private data: TransferRequest = {
    from_account: 'ACC001',
    to_account: 'ACC002',
    amount: 100.50,
    currency: 'USD',
  };

  withFromAccount(account: string): this {
    this.data.from_account = account;
    return this;
  }

  withToAccount(account: string): this {
    this.data.to_account = account;
    return this;
  }

  withAmount(amount: number): this {
    this.data.amount = amount;
    return this;
  }

  withCurrency(currency: Currency): this {
    this.data.currency = currency;
    return this;
  }

  build(): TransferRequest {
    return { ...this.data };
  }
}

export class FormInputsBuilder {
  private data: FormInputs = {
    fromAccount: 'ACC001',
    toAccount: 'ACC002',
    amount: 100.50,
    currency: 'USD',
  };

  withFromAccount(account: string): this {
    this.data.fromAccount = account;
    return this;
  }

  withToAccount(account: string): this {
    this.data.toAccount = account;
    return this;
  }

  withAmount(amount: number): this {
    this.data.amount = amount;
    return this;
  }

  withCurrency(currency: Currency): this {
    this.data.currency = currency;
    return this;
  }

  build(): FormInputs {
    return { ...this.data };
  }
}

/**
 * Predefined test data scenarios
 */
export const TestDataFactory = {
  // Valid transfer scenarios
  validTransfer: (): TransferRequest => 
    new TransferRequestBuilder().build(),

  validTransferWithCustomAmount: (amount: number): TransferRequest =>
    new TransferRequestBuilder().withAmount(amount).build(),

  validTransferEUR: (): TransferRequest =>
    new TransferRequestBuilder().withCurrency('EUR').build(),

  validTransferGBP: (): TransferRequest =>
    new TransferRequestBuilder().withCurrency('GBP').build(),

  // Invalid transfer scenarios
  insufficientFundsTransfer: (): TransferRequest =>
    new TransferRequestBuilder().withAmount(2000.00).build(),

  negativeAmountTransfer: (): TransferRequest =>
    new TransferRequestBuilder().withAmount(-100.00).build(),

  zeroAmountTransfer: (): TransferRequest =>
    new TransferRequestBuilder().withAmount(0).build(),

  sameAccountTransfer: (): TransferRequest =>
    new TransferRequestBuilder()
      .withFromAccount('ACC001')
      .withToAccount('ACC001')
      .build(),

  // Form input scenarios
  validFormInputs: (): FormInputs =>
    new FormInputsBuilder().build(),

  emptyFromAccount: (): FormInputs =>
    new FormInputsBuilder().withFromAccount('').build(),

  emptyToAccount: (): FormInputs =>
    new FormInputsBuilder().withToAccount('').build(),

  shortFromAccount: (): FormInputs =>
    new FormInputsBuilder().withFromAccount('AB').build(),

  shortToAccount: (): FormInputs =>
    new FormInputsBuilder().withToAccount('XY').build(),

  sameAccountFormInputs: (): FormInputs =>
    new FormInputsBuilder()
      .withFromAccount('ACC001')
      .withToAccount('ACC001')
      .build(),

  insufficientFundsFormInputs: (): FormInputs =>
    new FormInputsBuilder().withAmount(2000.00).build(),
};
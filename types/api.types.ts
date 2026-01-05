/**
 * API Type Definitions for Online Banking Fund Transfer
 */

export type Currency = 'USD' | 'EUR' | 'GBP';

export type TransactionStatus = 'completed' | 'pending' | 'failed';

export interface TransferRequest {
  from_account: string;
  to_account: string;
  amount: number;
  currency: Currency;
}

export interface TransferSuccessResponse {
  transaction_id: string;
  success: true;
  new_balance: number;
  timestamp: string;
}

export interface TransferErrorResponse {
  success: false;
  error: string;
  current_balance: number;
}

export type TransferResponse = TransferSuccessResponse | TransferErrorResponse;

export interface AccountBalanceResponse {
  account_id: string;
  balance: number;
  currency: Currency;
  last_updated: string;
}

export interface TransactionDetailsResponse {
  transaction_id: string;
  from_account: string;
  to_account: string;
  amount: number;
  currency: Currency;
  status: TransactionStatus;
  timestamp: string;
}

export interface FormInputs {
  fromAccount: string;
  toAccount: string;
  amount: number;
  currency: Currency;
}

export interface ValidationError {
  field: string;
  message: string;
}